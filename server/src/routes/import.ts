import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import db from '../db/connection.js';
import { previewFile, executeImport } from '../services/importService.js';
import logger from '../utils/logger.js';

const upload = multer({ dest: 'server/data/uploads/' });
const router = Router();

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) { res.status(400).json({ error: 'No file uploaded' }); return; }

  const job = db.prepare(
    "INSERT INTO import_jobs (source, filename, status) VALUES ('csv', ?, 'pending')"
  ).run(req.file.originalname);

  try {
    const preview = previewFile(req.file.path, req.file.mimetype);
    res.json({
      data: {
        jobId: Number(job.lastInsertRowid),
        filepath: req.file.path,
        filename: req.file.originalname,
        ...preview,
      },
    });
  } catch (err: any) {
    logger.error({ err }, 'File parse failed');
    res.status(400).json({ error: 'Failed to parse file', message: err.message });
  }
});

router.post('/execute', (req, res) => {
  const { jobId, filepath, columnMapping, targetTable } = req.body;
  if (!filepath || !columnMapping || !targetTable) {
    res.status(400).json({ error: 'filepath, columnMapping, and targetTable required' });
    return;
  }

  const allowedTables = [
    'nfl_players', 'nfl_player_season_stats', 'nfl_player_weekly_stats',
    'nfl_team_season_stats', 'fantasy_leagues', 'fantasy_teams',
    'fantasy_matchups', 'fantasy_rosters',
  ];
  if (!allowedTables.includes(targetTable)) {
    res.status(400).json({ error: 'Invalid target table' });
    return;
  }

  try {
    db.prepare("UPDATE import_jobs SET status = 'processing' WHERE id = ?").run(jobId);
    const imported = executeImport(filepath, 'text/csv', columnMapping, targetTable, db);
    db.prepare("UPDATE import_jobs SET status = 'complete', rows_imported = ?, completed_at = datetime('now') WHERE id = ?")
      .run(imported, jobId);
    res.json({ data: { jobId, rowsImported: imported } });
  } catch (err: any) {
    logger.error({ err }, 'Import execution failed');
    db.prepare("UPDATE import_jobs SET status = 'error', error_message = ? WHERE id = ?").run(err.message, jobId);
    res.status(500).json({ error: 'Import failed', message: err.message });
  }
});

router.get('/jobs', (_req, res) => {
  const jobs = db.prepare('SELECT * FROM import_jobs ORDER BY created_at DESC LIMIT 50').all();
  res.json({ data: jobs });
});

router.get('/templates/:type', (req, res) => {
  const templates: Record<string, string> = {
    player_stats: 'player_name,season,games_played,pass_yards,pass_tds,interceptions,rush_yards,rush_tds,receptions,rec_yards,rec_tds,fantasy_pts_ppr',
    matchups: 'season,week,home_team,away_team,home_score,away_score',
    rosters: 'team_name,player_name,season,week,slot,points_scored',
  };
  const template = templates[req.params.type];
  if (!template) { res.status(404).json({ error: 'Template not found' }); return; }
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=${req.params.type}_template.csv`);
  res.send(template + '\n');
});

export default router;
