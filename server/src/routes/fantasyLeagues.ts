import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

router.get('/', (req, res) => {
  const { platform, season } = req.query;
  let query = `
    SELECT fl.*, fp.name as platform_name
    FROM fantasy_leagues fl
    JOIN fantasy_platforms fp ON fl.platform_id = fp.id
    WHERE 1=1
  `;
  const params: any[] = [];
  if (platform) { query += ' AND fp.name = ?'; params.push(platform); }
  if (season) { query += ' AND fl.season = ?'; params.push(parseInt(season as string)); }
  query += ' ORDER BY fl.season DESC, fl.name';
  res.json({ data: db.prepare(query).all(...params) });
});

router.get('/:id', (req, res) => {
  const league = db.prepare(`
    SELECT fl.*, fp.name as platform_name
    FROM fantasy_leagues fl
    JOIN fantasy_platforms fp ON fl.platform_id = fp.id
    WHERE fl.id = ?
  `).get(req.params.id);
  if (!league) { res.status(404).json({ error: 'League not found' }); return; }

  const teams = db.prepare(`
    SELECT * FROM fantasy_teams
    WHERE fantasy_league_id = ?
    ORDER BY COALESCE(final_standing, 999), total_points_for DESC
  `).all(req.params.id);

  res.json({ data: { ...league as any, teams } });
});

router.get('/:id/matchups', (req, res) => {
  const { week } = req.query;
  let query = `
    SELECT m.*, ht.team_name as home_team_name, at.team_name as away_team_name
    FROM fantasy_matchups m
    JOIN fantasy_teams ht ON m.home_team_id = ht.id
    JOIN fantasy_teams at ON m.away_team_id = at.id
    WHERE m.fantasy_league_id = ?
  `;
  const params: any[] = [req.params.id];
  if (week) { query += ' AND m.week = ?'; params.push(parseInt(week as string)); }
  query += ' ORDER BY m.week, m.id';
  res.json({ data: db.prepare(query).all(...params) });
});

export default router;
