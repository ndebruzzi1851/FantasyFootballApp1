import axios from 'axios';

const api = axios.create({
  baseURL: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl',
});

export async function getTeams() {
  const { data } = await api.get('/teams');
  return data.sports?.[0]?.leagues?.[0]?.teams || [];
}

export async function getTeamRoster(teamId: string) {
  const { data } = await api.get(`/teams/${teamId}/roster`);
  return data;
}

export async function getScoreboard(season: number, week: number) {
  const { data } = await api.get('/scoreboard', {
    params: { dates: season, week, seasontype: 2 },
  });
  return data;
}
