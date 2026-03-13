import { Router } from 'express';
import db from '../db/connection.js';
import * as sleeperClient from '../services/sleeper/client.js';
import * as sleeperTransformer from '../services/sleeper/transformer.js';
import * as espnClient from '../services/espn/client.js';
import * as espnTransformer from '../services/espn/transformer.js';
import * as nflClient from '../services/nflStats/client.js';
import * as nflTransformer from '../services/nflStats/transformer.js';
import logger from '../utils/logger.js';

const router = Router();

router.post('/sleeper', async (req, res) => {
  const { leagueId, season } = req.body;
  if (!leagueId) { res.status(400).json({ error: 'leagueId required' }); return; }

  const job = db.prepare(
    "INSERT INTO import_jobs (source, status) VALUES ('sleeper_sync', 'processing')"
  ).run();
  const jobId = job.lastInsertRowid;

  try {
    const platformId = (db.prepare("SELECT id FROM fantasy_platforms WHERE name = 'sleeper'").get() as any).id;
    const league = await sleeperClient.getLeague(leagueId);
    const leagueData = sleeperTransformer.transformLeague(league, platformId);
    const actualSeason = season || parseInt(league.season);
    leagueData.season = actualSeason;

    const insertLeague = db.prepare(`
      INSERT OR IGNORE INTO fantasy_leagues (platform_id, external_league_id, name, season, num_teams, scoring_type, playoff_start_week, regular_season_weeks)
      VALUES (@platform_id, @external_league_id, @name, @season, @num_teams, @scoring_type, @playoff_start_week, @regular_season_weeks)
    `);
    insertLeague.run(leagueData);
    const leagueRow = db.prepare(
      'SELECT id FROM fantasy_leagues WHERE platform_id = ? AND external_league_id = ? AND season = ?'
    ).get(platformId, leagueData.external_league_id, actualSeason) as any;
    const leagueDbId = leagueRow.id;

    const [rosters, users] = await Promise.all([
      sleeperClient.getLeagueRosters(leagueId),
      sleeperClient.getLeagueUsers(leagueId),
    ]);

    const teams = sleeperTransformer.transformTeams(rosters, users, leagueDbId);
    const insertTeam = db.prepare(`
      INSERT OR IGNORE INTO fantasy_teams (fantasy_league_id, external_team_id, team_name, owner_name, regular_season_wins, regular_season_losses, regular_season_ties, total_points_for, total_points_against)
      VALUES (@fantasy_league_id, @external_team_id, @team_name, @owner_name, @regular_season_wins, @regular_season_losses, @regular_season_ties, @total_points_for, @total_points_against)
    `);
    for (const t of teams) insertTeam.run(t);

    const dbTeams = db.prepare('SELECT id, external_team_id FROM fantasy_teams WHERE fantasy_league_id = ?').all(leagueDbId) as any[];
    const teamMap = new Map(dbTeams.map((t: any) => [t.external_team_id, t.id]));

    const totalWeeks = leagueData.regular_season_weeks || 14;
    let matchupCount = 0;
    const insertMatchup = db.prepare(`
      INSERT OR IGNORE INTO fantasy_matchups (fantasy_league_id, season, week, matchup_type, home_team_id, away_team_id, home_score, away_score, is_complete)
      VALUES (@fantasy_league_id, @season, @week, @matchup_type, @home_team_id, @away_team_id, @home_score, @away_score, @is_complete)
    `);

    for (let week = 1; week <= totalWeeks + 4; week++) {
      try {
        const weekMatchups = await sleeperClient.getLeagueMatchups(leagueId, week);
        if (!weekMatchups || weekMatchups.length === 0) break;
        const transformed = sleeperTransformer.transformMatchups(weekMatchups, leagueDbId, actualSeason, week, teamMap);
        for (const m of transformed) {
          insertMatchup.run(m);
          matchupCount++;
        }
      } catch { break; }
    }

    db.prepare("UPDATE import_jobs SET status = 'complete', rows_imported = ?, completed_at = datetime('now') WHERE id = ?")
      .run(matchupCount + teams.length, jobId);

    res.json({ data: { jobId: Number(jobId), leagueDbId, teamsImported: teams.length, matchupsImported: matchupCount } });
  } catch (err: any) {
    logger.error({ err }, 'Sleeper sync failed');
    db.prepare("UPDATE import_jobs SET status = 'error', error_message = ?, completed_at = datetime('now') WHERE id = ?")
      .run(err.message, jobId);
    res.status(500).json({ error: 'Sync failed', message: err.message });
  }
});

router.post('/espn', async (req, res) => {
  const { leagueId, season, espnS2, swid } = req.body;
  if (!leagueId || !season) { res.status(400).json({ error: 'leagueId and season required' }); return; }

  const job = db.prepare(
    "INSERT INTO import_jobs (source, status) VALUES ('espn_sync', 'processing')"
  ).run();
  const jobId = job.lastInsertRowid;

  try {
    const platformId = (db.prepare("SELECT id FROM fantasy_platforms WHERE name = 'espn'").get() as any).id;
    const data = await espnClient.getLeague({ leagueId, season, espnS2, swid });
    const leagueData = espnTransformer.transformLeague(data, platformId);

    db.prepare(`
      INSERT OR IGNORE INTO fantasy_leagues (platform_id, external_league_id, name, season, num_teams, scoring_type, playoff_start_week, regular_season_weeks)
      VALUES (@platform_id, @external_league_id, @name, @season, @num_teams, @scoring_type, @playoff_start_week, @regular_season_weeks)
    `).run(leagueData);

    const leagueRow = db.prepare(
      'SELECT id FROM fantasy_leagues WHERE platform_id = ? AND external_league_id = ? AND season = ?'
    ).get(platformId, leagueData.external_league_id, leagueData.season) as any;
    const leagueDbId = leagueRow.id;

    const teams = espnTransformer.transformTeams(data, leagueDbId);
    const insertTeam = db.prepare(`
      INSERT OR IGNORE INTO fantasy_teams (fantasy_league_id, external_team_id, team_name, owner_name, regular_season_wins, regular_season_losses, regular_season_ties, total_points_for, total_points_against, final_standing)
      VALUES (@fantasy_league_id, @external_team_id, @team_name, @owner_name, @regular_season_wins, @regular_season_losses, @regular_season_ties, @total_points_for, @total_points_against, @final_standing)
    `);
    for (const t of teams) insertTeam.run(t);

    const dbTeams = db.prepare('SELECT id, external_team_id FROM fantasy_teams WHERE fantasy_league_id = ?').all(leagueDbId) as any[];
    const teamMap = new Map(dbTeams.map((t: any) => [t.external_team_id, t.id]));

    const matchups = espnTransformer.transformMatchups(data, leagueDbId, season, teamMap);
    const insertMatchup = db.prepare(`
      INSERT OR IGNORE INTO fantasy_matchups (fantasy_league_id, season, week, matchup_type, home_team_id, away_team_id, home_score, away_score, is_complete)
      VALUES (@fantasy_league_id, @season, @week, @matchup_type, @home_team_id, @away_team_id, @home_score, @away_score, @is_complete)
    `);
    for (const m of matchups) insertMatchup.run(m);

    db.prepare("UPDATE import_jobs SET status = 'complete', rows_imported = ?, completed_at = datetime('now') WHERE id = ?")
      .run(matchups.length + teams.length, jobId);

    res.json({ data: { jobId: Number(jobId), leagueDbId, teamsImported: teams.length, matchupsImported: matchups.length } });
  } catch (err: any) {
    logger.error({ err }, 'ESPN sync failed');
    db.prepare("UPDATE import_jobs SET status = 'error', error_message = ?, completed_at = datetime('now') WHERE id = ?")
      .run(err.message, jobId);
    res.status(500).json({ error: 'Sync failed', message: err.message });
  }
});

router.post('/nfl-stats', async (req, res) => {
  const job = db.prepare(
    "INSERT INTO import_jobs (source, status) VALUES ('nfl_stats_sync', 'processing')"
  ).run();
  const jobId = job.lastInsertRowid;

  try {
    const teamsData = await nflClient.getTeams();
    let playerCount = 0;

    for (const teamWrapper of teamsData) {
      const team = teamWrapper.team || teamWrapper;
      const abbr = team.abbreviation;
      const teamRow = db.prepare('SELECT id FROM nfl_teams WHERE abbreviation = ?').get(abbr) as any;
      if (!teamRow) continue;

      try {
        const roster = await nflClient.getTeamRoster(String(team.id));
        const players = nflTransformer.transformTeamRoster(roster, teamRow.id);

        const insertPlayer = db.prepare(`
          INSERT OR IGNORE INTO nfl_players (espn_id, full_name, position, nfl_team_id, status, headshot_url)
          VALUES (@espn_id, @full_name, @position, @nfl_team_id, @status, @headshot_url)
        `);
        for (const p of players) { insertPlayer.run(p); playerCount++; }
      } catch (err) {
        logger.warn({ err, team: abbr }, 'Failed to fetch roster');
      }
    }

    db.prepare("UPDATE import_jobs SET status = 'complete', rows_imported = ?, completed_at = datetime('now') WHERE id = ?")
      .run(playerCount, jobId);

    res.json({ data: { jobId: Number(jobId), playersImported: playerCount } });
  } catch (err: any) {
    logger.error({ err }, 'NFL stats sync failed');
    db.prepare("UPDATE import_jobs SET status = 'error', error_message = ?, completed_at = datetime('now') WHERE id = ?")
      .run(err.message, jobId);
    res.status(500).json({ error: 'Sync failed', message: err.message });
  }
});

router.get('/status/:jobId', (req, res) => {
  const job = db.prepare('SELECT * FROM import_jobs WHERE id = ?').get(req.params.jobId);
  if (!job) { res.status(404).json({ error: 'Job not found' }); return; }
  res.json({ data: job });
});

export default router;
