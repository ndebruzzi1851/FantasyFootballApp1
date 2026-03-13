import api from './client';

export async function getNflTeams() {
  const { data } = await api.get('/nfl-teams');
  return data;
}

export async function getNflTeam(id: number) {
  const { data } = await api.get(`/nfl-teams/${id}`);
  return data;
}

export async function getNflTeamStats(id: number, season?: number) {
  const { data } = await api.get(`/nfl-teams/${id}/stats`, { params: { season } });
  return data;
}

export async function getNflTeamPlayers(id: number) {
  const { data } = await api.get(`/nfl-teams/${id}/players`);
  return data;
}
