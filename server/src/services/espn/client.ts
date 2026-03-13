import axios from 'axios';

interface EspnOptions {
  leagueId: string;
  season: number;
  espnS2?: string;
  swid?: string;
}

export async function getLeague(options: EspnOptions) {
  const { leagueId, season, espnS2, swid } = options;
  const url = `https://lm-api-reads.fantasy.espn.com/apis/v3/games/ffl/seasons/${season}/segments/0/leagues/${leagueId}`;

  const headers: Record<string, string> = {};
  if (espnS2 && swid) {
    headers.Cookie = `espn_s2=${espnS2}; SWID=${swid}`;
  }

  const views = ['mTeam', 'mRoster', 'mMatchup', 'mMatchupScore', 'mSettings'];
  const { data } = await axios.get(url, {
    headers,
    params: { view: views },
  });
  return data;
}
