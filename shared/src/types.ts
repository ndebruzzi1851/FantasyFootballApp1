export interface NflTeam {
  id: number;
  abbreviation: string;
  name: string;
  city: string;
  conference: string;
  division: string;
}

export interface Player {
  id: number;
  externalId?: string;
  sleeperId?: string;
  espnId?: string;
  yahooId?: string;
  fullName: string;
  position: string;
  nflTeamId?: number;
  nflTeam?: NflTeam;
  status?: string;
  headshotUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlayerSeasonStats {
  id: number;
  nflPlayerId: number;
  season: number;
  gamesPlayed: number;
  passYards: number;
  passTds: number;
  interceptions: number;
  passAttempts: number;
  passCompletions: number;
  rushYards: number;
  rushTds: number;
  rushAttempts: number;
  receptions: number;
  recYards: number;
  recTds: number;
  targets: number;
  fgMade: number;
  fgAttempted: number;
  xpMade: number;
  fumblesLost: number;
  twoPtConversions: number;
  fantasyPtsStandard: number;
  fantasyPtsHalfPpr: number;
  fantasyPtsPpr: number;
}

export interface PlayerWeeklyStats extends Omit<PlayerSeasonStats, 'id'> {
  id: number;
  week: number;
  opponentTeamId?: number;
}

export interface NflTeamSeasonStats {
  id: number;
  nflTeamId: number;
  season: number;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  totalYards: number;
  passingYards: number;
  rushingYards: number;
  turnovers: number;
  sacks: number;
  playoffResult?: string;
}

export interface FantasyLeague {
  id: number;
  platformId: number;
  platformName?: string;
  externalLeagueId?: string;
  name: string;
  season: number;
  numTeams?: number;
  scoringType?: string;
  playoffStartWeek?: number;
  regularSeasonWeeks?: number;
  createdAt?: string;
}

export interface FantasyTeam {
  id: number;
  fantasyLeagueId: number;
  externalTeamId?: string;
  teamName: string;
  ownerName?: string;
  finalStanding?: number;
  regularSeasonWins: number;
  regularSeasonLosses: number;
  regularSeasonTies: number;
  totalPointsFor: number;
  totalPointsAgainst: number;
  playoffResult?: string;
  createdAt?: string;
  league?: FantasyLeague;
}

export interface FantasyMatchup {
  id: number;
  fantasyLeagueId: number;
  season: number;
  week: number;
  matchupType: string;
  homeTeamId: number;
  awayTeamId: number;
  homeScore?: number;
  awayScore?: number;
  isComplete: boolean;
  homeTeam?: FantasyTeam;
  awayTeam?: FantasyTeam;
}

export interface FantasyRoster {
  id: number;
  fantasyTeamId: number;
  nflPlayerId?: number;
  playerName: string;
  season: number;
  week: number;
  slot?: string;
  pointsScored: number;
}

export interface ImportJob {
  id: number;
  source: string;
  filename?: string;
  status: 'pending' | 'processing' | 'complete' | 'error';
  rowsImported: number;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
}

export interface DashboardSummary {
  totalPlayers: number;
  totalLeagues: number;
  totalMatchups: number;
  seasonsCount: number;
  recentMatchups: FantasyMatchup[];
}
