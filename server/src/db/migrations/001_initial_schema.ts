import type Database from 'better-sqlite3';

export function up(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS nfl_teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      abbreviation TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      conference TEXT NOT NULL,
      division TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS nfl_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT,
      sleeper_id TEXT,
      espn_id TEXT,
      yahoo_id TEXT,
      full_name TEXT NOT NULL,
      position TEXT NOT NULL,
      nfl_team_id INTEGER REFERENCES nfl_teams(id),
      status TEXT DEFAULT 'active',
      headshot_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS nfl_player_season_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nfl_player_id INTEGER NOT NULL REFERENCES nfl_players(id),
      season INTEGER NOT NULL,
      games_played INTEGER DEFAULT 0,
      pass_yards INTEGER DEFAULT 0,
      pass_tds INTEGER DEFAULT 0,
      interceptions INTEGER DEFAULT 0,
      pass_attempts INTEGER DEFAULT 0,
      pass_completions INTEGER DEFAULT 0,
      rush_yards INTEGER DEFAULT 0,
      rush_tds INTEGER DEFAULT 0,
      rush_attempts INTEGER DEFAULT 0,
      receptions INTEGER DEFAULT 0,
      rec_yards INTEGER DEFAULT 0,
      rec_tds INTEGER DEFAULT 0,
      targets INTEGER DEFAULT 0,
      fg_made INTEGER DEFAULT 0,
      fg_attempted INTEGER DEFAULT 0,
      xp_made INTEGER DEFAULT 0,
      fumbles_lost INTEGER DEFAULT 0,
      two_pt_conversions INTEGER DEFAULT 0,
      fantasy_pts_standard REAL DEFAULT 0,
      fantasy_pts_half_ppr REAL DEFAULT 0,
      fantasy_pts_ppr REAL DEFAULT 0,
      UNIQUE(nfl_player_id, season)
    );

    CREATE TABLE IF NOT EXISTS nfl_player_weekly_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nfl_player_id INTEGER NOT NULL REFERENCES nfl_players(id),
      season INTEGER NOT NULL,
      week INTEGER NOT NULL,
      opponent_team_id INTEGER REFERENCES nfl_teams(id),
      pass_yards INTEGER DEFAULT 0,
      pass_tds INTEGER DEFAULT 0,
      interceptions INTEGER DEFAULT 0,
      rush_yards INTEGER DEFAULT 0,
      rush_tds INTEGER DEFAULT 0,
      receptions INTEGER DEFAULT 0,
      rec_yards INTEGER DEFAULT 0,
      rec_tds INTEGER DEFAULT 0,
      targets INTEGER DEFAULT 0,
      fumbles_lost INTEGER DEFAULT 0,
      fantasy_pts_standard REAL DEFAULT 0,
      fantasy_pts_half_ppr REAL DEFAULT 0,
      fantasy_pts_ppr REAL DEFAULT 0,
      UNIQUE(nfl_player_id, season, week)
    );

    CREATE TABLE IF NOT EXISTS nfl_team_season_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nfl_team_id INTEGER NOT NULL REFERENCES nfl_teams(id),
      season INTEGER NOT NULL,
      wins INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      ties INTEGER DEFAULT 0,
      points_for INTEGER DEFAULT 0,
      points_against INTEGER DEFAULT 0,
      total_yards INTEGER DEFAULT 0,
      passing_yards INTEGER DEFAULT 0,
      rushing_yards INTEGER DEFAULT 0,
      turnovers INTEGER DEFAULT 0,
      sacks INTEGER DEFAULT 0,
      playoff_result TEXT DEFAULT 'none',
      UNIQUE(nfl_team_id, season)
    );

    CREATE TABLE IF NOT EXISTS fantasy_platforms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS fantasy_leagues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform_id INTEGER NOT NULL REFERENCES fantasy_platforms(id),
      external_league_id TEXT,
      name TEXT NOT NULL,
      season INTEGER NOT NULL,
      num_teams INTEGER,
      scoring_type TEXT DEFAULT 'standard',
      playoff_start_week INTEGER,
      regular_season_weeks INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(platform_id, external_league_id, season)
    );

    CREATE TABLE IF NOT EXISTS fantasy_teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fantasy_league_id INTEGER NOT NULL REFERENCES fantasy_leagues(id),
      external_team_id TEXT,
      team_name TEXT NOT NULL,
      owner_name TEXT,
      final_standing INTEGER,
      regular_season_wins INTEGER DEFAULT 0,
      regular_season_losses INTEGER DEFAULT 0,
      regular_season_ties INTEGER DEFAULT 0,
      total_points_for REAL DEFAULT 0,
      total_points_against REAL DEFAULT 0,
      playoff_result TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fantasy_matchups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fantasy_league_id INTEGER NOT NULL REFERENCES fantasy_leagues(id),
      season INTEGER NOT NULL,
      week INTEGER NOT NULL,
      matchup_type TEXT DEFAULT 'regular',
      home_team_id INTEGER NOT NULL REFERENCES fantasy_teams(id),
      away_team_id INTEGER NOT NULL REFERENCES fantasy_teams(id),
      home_score REAL,
      away_score REAL,
      is_complete INTEGER DEFAULT 0,
      UNIQUE(fantasy_league_id, season, week, home_team_id, away_team_id)
    );

    CREATE TABLE IF NOT EXISTS fantasy_rosters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fantasy_team_id INTEGER NOT NULL REFERENCES fantasy_teams(id),
      nfl_player_id INTEGER REFERENCES nfl_players(id),
      player_name TEXT NOT NULL,
      season INTEGER NOT NULL,
      week INTEGER NOT NULL,
      slot TEXT,
      points_scored REAL DEFAULT 0,
      UNIQUE(fantasy_team_id, season, week, player_name, slot)
    );

    CREATE TABLE IF NOT EXISTS import_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      filename TEXT,
      status TEXT DEFAULT 'pending',
      rows_imported INTEGER DEFAULT 0,
      error_message TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_nfl_players_name ON nfl_players(full_name);
    CREATE INDEX IF NOT EXISTS idx_nfl_players_position ON nfl_players(position);
    CREATE INDEX IF NOT EXISTS idx_nfl_players_team ON nfl_players(nfl_team_id);
    CREATE INDEX IF NOT EXISTS idx_nfl_players_sleeper ON nfl_players(sleeper_id);
    CREATE INDEX IF NOT EXISTS idx_nfl_players_espn ON nfl_players(espn_id);
    CREATE INDEX IF NOT EXISTS idx_weekly_stats_season_week ON nfl_player_weekly_stats(season, week);
    CREATE INDEX IF NOT EXISTS idx_weekly_stats_player ON nfl_player_weekly_stats(nfl_player_id);
    CREATE INDEX IF NOT EXISTS idx_season_stats_player ON nfl_player_season_stats(nfl_player_id, season);
    CREATE INDEX IF NOT EXISTS idx_fantasy_leagues_platform ON fantasy_leagues(platform_id, season);
    CREATE INDEX IF NOT EXISTS idx_fantasy_teams_league ON fantasy_teams(fantasy_league_id);
    CREATE INDEX IF NOT EXISTS idx_fantasy_matchups_teams ON fantasy_matchups(home_team_id, away_team_id);
    CREATE INDEX IF NOT EXISTS idx_fantasy_matchups_week ON fantasy_matchups(fantasy_league_id, season, week);
    CREATE INDEX IF NOT EXISTS idx_fantasy_rosters_team_week ON fantasy_rosters(fantasy_team_id, season, week);
  `);
}
