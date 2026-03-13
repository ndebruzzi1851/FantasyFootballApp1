import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { errorHandler } from './middleware/errorHandler.js';
import { up } from './db/migrations/001_initial_schema.js';
import db from './db/connection.js';
import logger from './utils/logger.js';

// Run migrations and seed
import { NFL_TEAMS, PLATFORMS } from 'shared';

up(db);

const insertTeam = db.prepare(
  'INSERT OR IGNORE INTO nfl_teams (abbreviation, name, city, conference, division) VALUES (?, ?, ?, ?, ?)'
);
const insertPlatform = db.prepare(
  'INSERT OR IGNORE INTO fantasy_platforms (name) VALUES (?)'
);
db.transaction(() => {
  for (const team of NFL_TEAMS) {
    insertTeam.run(team.abbreviation, team.name, team.city, team.conference, team.division);
  }
  for (const platform of PLATFORMS) {
    insertPlatform.run(platform);
  }
})();

// Import routes
import playersRouter from './routes/players.js';
import nflTeamsRouter from './routes/nflTeams.js';
import fantasyLeaguesRouter from './routes/fantasyLeagues.js';
import fantasyTeamsRouter from './routes/fantasyTeams.js';
import syncRouter from './routes/sync.js';
import importRouter from './routes/import.js';
import dashboardRouter from './routes/dashboard.js';

const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// Routes
app.get('/api/v1/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/v1/players', playersRouter);
app.use('/api/v1/nfl-teams', nflTeamsRouter);
app.use('/api/v1/fantasy/leagues', fantasyLeaguesRouter);
app.use('/api/v1/fantasy/teams', fantasyTeamsRouter);
app.use('/api/v1/sync', syncRouter);
app.use('/api/v1/import', importRouter);
app.use('/api/v1/dashboard', dashboardRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  logger.info(`Server running on http://localhost:${config.port}`);
});
