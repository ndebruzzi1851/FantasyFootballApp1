import api from './client';

export async function getPlayers(params?: { search?: string; position?: string; team?: string; page?: number; limit?: number }) {
  const { data } = await api.get('/players', { params });
  return data;
}

export async function getPlayer(id: number) {
  const { data } = await api.get(`/players/${id}`);
  return data;
}

export async function getPlayerStats(id: number, season?: number) {
  const { data } = await api.get(`/players/${id}/stats`, { params: { season } });
  return data;
}

export async function getPlayerWeekly(id: number, season?: number) {
  const { data } = await api.get(`/players/${id}/weekly`, { params: { season } });
  return data;
}

export async function getPlayerFantasyHistory(id: number) {
  const { data } = await api.get(`/players/${id}/fantasy-history`);
  return data;
}
