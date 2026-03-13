import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

router.get('/summary', (_req, res) => {
  const totalPlayers = (db.prepare('SELECT COUNT(*) as count FROM nfl_players').get() as any).count;
  const totalLeagues = (db.prepare('SELECT COUNT(*) as count FROM fantasy_leagues').get() as any).count;
  const totalMatchups = (db.prepare('SELECT COUNT(*) as count FROM fantasy_matchups').get() as any).count;
  const seasonsCount = (db.prepare('SELECT COUNT(DISTINCT season) as count FROM fantasy_leagues').get() as any).count;

  const recentMatchups = db.prepare(`
    SELECT m.*, ht.team_name as home_team_name, at.team_name as away_team_name
    FROM fantasy_matchups m
    JOIN fantasy_teams ht ON m.home_team_id = ht.id
    JOIN fantasy_teams at ON m.away_team_id = at.id
    ORDER BY m.season DESC, m.week DESC
    LIMIT 10
  `).all();

  res.json({
    data: { totalPlayers, totalLeagues, totalMatchups, seasonsCount, recentMatchups },
  });
});

export default router;
