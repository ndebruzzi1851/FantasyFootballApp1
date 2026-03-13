import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM nfl_teams ORDER BY conference, division, name').all();
  res.json({ data: rows });
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM nfl_teams WHERE id = ?').get(req.params.id);
  if (!row) { res.status(404).json({ error: 'Team not found' }); return; }
  res.json({ data: row });
});

router.get('/:id/stats', (req, res) => {
  const { season } = req.query;
  let query = 'SELECT * FROM nfl_team_season_stats WHERE nfl_team_id = ?';
  const params: any[] = [req.params.id];
  if (season) { query += ' AND season = ?'; params.push(parseInt(season as string)); }
  query += ' ORDER BY season DESC';
  res.json({ data: db.prepare(query).all(...params) });
});

router.get('/:id/players', (req, res) => {
  const rows = db.prepare(`
    SELECT p.*, t.abbreviation as team_abbr
    FROM nfl_players p
    JOIN nfl_teams t ON p.nfl_team_id = t.id
    WHERE p.nfl_team_id = ?
    ORDER BY p.position, p.full_name
  `).all(req.params.id);
  res.json({ data: rows });
});

export default router;
