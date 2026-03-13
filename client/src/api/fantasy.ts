import api from './client';

export async function getFantasyLeagues(params?: { platform?: string; season?: number }) {
  const { data } = await api.get('/fantasy/leagues', { params });
  return data;
}

export async function getFantasyLeague(id: number) {
  const { data } = await api.get(`/fantasy/leagues/${id}`);
  return data;
}

export async function getFantasyLeagueMatchups(id: number, week?: number) {
  const { data } = await api.get(`/fantasy/leagues/${id}/matchups`, { params: { week } });
  return data;
}

export async function getFantasyTeam(id: number) {
  const { data } = await api.get(`/fantasy/teams/${id}`);
  return data;
}

export async function getFantasyTeamMatchups(id: number) {
  const { data } = await api.get(`/fantasy/teams/${id}/matchups`);
  return data;
}

export async function getFantasyTeamRoster(id: number, season?: number, week?: number) {
  const { data } = await api.get(`/fantasy/teams/${id}/roster`, { params: { season, week } });
  return data;
}

export async function getHeadToHead(team1: number, team2: number) {
  const { data } = await api.get('/fantasy/teams/head-to-head', { params: { team1, team2 } });
  return data;
}
