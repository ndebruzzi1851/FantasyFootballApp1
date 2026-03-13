import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

router.get('/', (req, res) => {
  const { search, position, team, page = '1', limit = '50' } = req.query;
  const p = Math.max(1, parseInt(page as string));
  const l = Math.min(100, Math.max(1, parseInt(limit as string)));
  const offset = (p - 1) * l;

  let where = 'WHERE 1=1';
  const params: any[] = [];

  if (search) {
    where += ' AND p.full_name LIKE ?';
    params.push(`%${search}%`);
  }
  if (position) {
    where += ' AND p.position = ?';
    params.push(position);
  }
  if (team) {
    where += ' AND p.nfl_team_id = ?';
    params.push(parseInt(team as string));
  }

  const total = db.prepare(`SELECT COUNT(*) as count FROM nfl_players p ${where}`).get(...params) as any;
  const rows = db.prepare(`
    SELECT p.*, t.abbreviation as team_abbr, t.name as team_name, t.city as team_city
    FROM nfl_players p
    LEFT JOIN nfl_teams t ON p.nfl_team_id = t.id
    ${where}
    ORDER BY p.full_name
    LIMIT ? OFFSET ?
  `).all(...params, l, offset);

  res.json({
    data: rows,
    total: total.count,
    page: p,
    limit: l,
    totalPages: Math.ceil(total.count / l),
  });
});

router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT p.*, t.abbreviation as team_abbr, t.name as team_name, t.city as team_city
    FROM nfl_players p
    LEFT JOIN nfl_teams t ON p.nfl_team_id = t.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!row) { res.status(404).json({ error: 'Player not found' }); return; }
  res.json({ data: row });
});

router.get('/:id/stats', (req, res) => {
  const { season } = req.query;
  let query = 'SELECT * FROM nfl_player_season_stats WHERE nfl_player_id = ?';
  const params: any[] = [req.params.id];
  if (season) { query += ' AND season = ?'; params.push(parseInt(season as string)); }
  query += ' ORDER BY season DESC';
  res.json({ data: db.prepare(query).all(...params) });
});

router.get('/:id/weekly', (req, res) => {
  const { season, week } = req.query;
  let query = 'SELECT * FROM nfl_player_weekly_stats WHERE nfl_player_id = ?';
  const params: any[] = [req.params.id];
  if (season) { query += ' AND season = ?'; params.push(parseInt(season as string)); }
  if (week) { query += ' AND week = ?'; params.push(parseInt(week as string)); }
  query += ' ORDER BY season DESC, week ASC';
  res.json({ data: db.prepare(query).all(...params) });
});

router.get('/:id/fantasy-history', (req, res) => {
  const rows = db.prepare(`
    SELECT r.*, m.season, m.week, m.matchup_type, m.home_score, m.away_score,
           ht.team_name as home_team_name, at.team_name as away_team_name,
           ft.team_name as roster_team_name
    FROM fantasy_rosters r
    JOIN fantasy_teams ft ON r.fantasy_team_id = ft.id
    JOIN fantasy_matchups m ON m.fantasy_league_id = ft.fantasy_league_id
      AND m.season = r.season AND m.week = r.week
      AND (m.home_team_id = ft.id OR m.away_team_id = ft.id)
    JOIN fantasy_teams ht ON m.home_team_id = ht.id
    JOIN fantasy_teams at ON m.away_team_id = at.id
    WHERE r.player_name = (SELECT full_name FROM nfl_players WHERE id = ?)
       OR r.nfl_player_id = ?
    ORDER BY r.season DESC, r.week ASC
  `).all(req.params.id, req.params.id);

  res.json({ data: rows });
});

export default router;
