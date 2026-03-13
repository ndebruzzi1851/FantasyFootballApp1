import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

router.get('/head-to-head', (req, res) => {
  const { team1, team2 } = req.query;
  if (!team1 || !team2) {
    res.status(400).json({ error: 'team1 and team2 query params required' });
    return;
  }

  const matchups = db.prepare(`
    SELECT m.*, ht.team_name as home_team_name, at.team_name as away_team_name
    FROM fantasy_matchups m
    JOIN fantasy_teams ht ON m.home_team_id = ht.id
    JOIN fantasy_teams at ON m.away_team_id = at.id
    WHERE (m.home_team_id = ? AND m.away_team_id = ?)
       OR (m.home_team_id = ? AND m.away_team_id = ?)
    ORDER BY m.season DESC, m.week ASC
  `).all(team1, team2, team2, team1);

  const t1 = db.prepare('SELECT * FROM fantasy_teams WHERE id = ?').get(team1);
  const t2 = db.prepare('SELECT * FROM fantasy_teams WHERE id = ?').get(team2);

  res.json({ data: { team1: t1, team2: t2, matchups } });
});

router.get('/:id', (req, res) => {
  const team = db.prepare(`
    SELECT ft.*, fl.name as league_name, fl.season as league_season, fp.name as platform_name
    FROM fantasy_teams ft
    JOIN fantasy_leagues fl ON ft.fantasy_league_id = fl.id
    JOIN fantasy_platforms fp ON fl.platform_id = fp.id
    WHERE ft.id = ?
  `).get(req.params.id);
  if (!team) { res.status(404).json({ error: 'Team not found' }); return; }
  res.json({ data: team });
});

router.get('/:id/matchups', (req, res) => {
  const matchups = db.prepare(`
    SELECT m.*, ht.team_name as home_team_name, at.team_name as away_team_name
    FROM fantasy_matchups m
    JOIN fantasy_teams ht ON m.home_team_id = ht.id
    JOIN fantasy_teams at ON m.away_team_id = at.id
    WHERE m.home_team_id = ? OR m.away_team_id = ?
    ORDER BY m.season DESC, m.week ASC
  `).all(req.params.id, req.params.id);
  res.json({ data: matchups });
});

router.get('/:id/roster', (req, res) => {
  const { season, week } = req.query;
  let query = 'SELECT * FROM fantasy_rosters WHERE fantasy_team_id = ?';
  const params: any[] = [req.params.id];
  if (season) { query += ' AND season = ?'; params.push(parseInt(season as string)); }
  if (week) { query += ' AND week = ?'; params.push(parseInt(week as string)); }
  query += ' ORDER BY season DESC, week ASC, points_scored DESC';
  res.json({ data: db.prepare(query).all(...params) });
});

export default router;
