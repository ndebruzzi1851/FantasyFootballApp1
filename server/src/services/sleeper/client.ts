import axios from 'axios';
import cache from '../../utils/cache.js';

const api = axios.create({ baseURL: 'https://api.sleeper.app/v1' });

export async function getUser(username: string) {
  const { data } = await api.get(`/user/${username}`);
  return data;
}

export async function getUserLeagues(userId: string, season: number) {
  const { data } = await api.get(`/user/${userId}/leagues/nfl/${season}`);
  return data;
}

export async function getLeague(leagueId: string) {
  const { data } = await api.get(`/league/${leagueId}`);
  return data;
}

export async function getLeagueRosters(leagueId: string) {
  const { data } = await api.get(`/league/${leagueId}/rosters`);
  return data;
}

export async function getLeagueMatchups(leagueId: string, week: number) {
  const { data } = await api.get(`/league/${leagueId}/matchups/${week}`);
  return data;
}

export async function getLeagueUsers(leagueId: string) {
  const { data } = await api.get(`/league/${leagueId}/users`);
  return data;
}

export async function getAllPlayers(): Promise<Record<string, any>> {
  const cached = cache.get<Record<string, any>>('sleeper_players');
  if (cached) return cached;
  const { data } = await api.get('/players/nfl');
  cache.set('sleeper_players', data, 86400);
  return data;
}
