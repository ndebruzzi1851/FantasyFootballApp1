export interface Player {
  id: number;
  full_name: string;
  position: string;
  nfl_team_id?: number;
  team_abbr?: string;
  team_name?: string;
  team_city?: string;
  status?: string;
  headshot_url?: string;
  espn_id?: string;
  sleeper_id?: string;
}

export interface NflTeam {
  id: number;
  abbreviation: string;
  name: string;
  city: string;
  conference: string;
  division: string;
}

export interface PlayerSeasonStats {
  id: number;
  nfl_player_id: number;
  season: number;
  games_played: number;
  pass_yards: number;
  pass_tds: number;
  interceptions: number;
  rush_yards: number;
  rush_tds: number;
  receptions: number;
  rec_yards: number;
  rec_tds: number;
  fantasy_pts_standard: number;
  fantasy_pts_half_ppr: number;
  fantasy_pts_ppr: number;
}

export interface PlayerWeeklyStats extends PlayerSeasonStats {
  week: number;
}

export interface NflTeamSeasonStats {
  id: number;
  nfl_team_id: number;
  season: number;
  wins: number;
  losses: number;
  ties: number;
  points_for: number;
  points_against: number;
  playoff_result?: string;
}

export interface FantasyLeague {
  id: number;
  platform_name: string;
  name: string;
  season: number;
  num_teams?: number;
  scoring_type?: string;
  teams?: FantasyTeam[];
}

export interface FantasyTeam {
  id: number;
  fantasy_league_id: number;
  team_name: string;
  owner_name?: string;
  final_standing?: number;
  regular_season_wins: number;
  regular_season_losses: number;
  regular_season_ties: number;
  total_points_for: number;
  total_points_against: number;
  playoff_result?: string;
  league_name?: string;
  league_season?: number;
  platform_name?: string;
}

export interface FantasyMatchup {
  id: number;
  fantasy_league_id: number;
  season: number;
  week: number;
  matchup_type: string;
  home_team_id: number;
  away_team_id: number;
  home_score?: number;
  away_score?: number;
  home_team_name?: string;
  away_team_name?: string;
  is_complete: number;
}

export interface ImportJob {
  id: number;
  source: string;
  filename?: string;
  status: string;
  rows_imported: number;
  error_message?: string;
  created_at: string;
  completed_at?: string;
}

export interface DashboardSummary {
  totalPlayers: number;
  totalLeagues: number;
  totalMatchups: number;
  seasonsCount: number;
  recentMatchups: FantasyMatchup[];
}
