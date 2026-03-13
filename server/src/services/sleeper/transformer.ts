export function transformLeague(league: any, platformId: number) {
  return {
    platform_id: platformId,
    external_league_id: league.league_id,
    name: league.name || 'Sleeper League',
    season: parseInt(league.season),
    num_teams: league.total_rosters,
    scoring_type: league.scoring_settings?.rec === 1 ? 'ppr' : league.scoring_settings?.rec === 0.5 ? 'half_ppr' : 'standard',
    playoff_start_week: league.settings?.playoff_week_start,
    regular_season_weeks: league.settings?.playoff_week_start ? league.settings.playoff_week_start - 1 : 14,
  };
}

export function transformTeams(rosters: any[], users: any[], leagueDbId: number) {
  const userMap = new Map<string, any>();
  for (const u of users || []) {
    userMap.set(u.user_id, u);
  }

  return rosters.map((roster: any) => {
    const user = userMap.get(roster.owner_id);
    return {
      fantasy_league_id: leagueDbId,
      external_team_id: String(roster.roster_id),
      team_name: user?.metadata?.team_name || user?.display_name || `Team ${roster.roster_id}`,
      owner_name: user?.display_name || 'Unknown',
      regular_season_wins: roster.settings?.wins || 0,
      regular_season_losses: roster.settings?.losses || 0,
      regular_season_ties: roster.settings?.ties || 0,
      total_points_for: (roster.settings?.fpts || 0) + (roster.settings?.fpts_decimal || 0) / 100,
      total_points_against: (roster.settings?.fpts_against || 0) + (roster.settings?.fpts_against_decimal || 0) / 100,
    };
  });
}

export function transformMatchups(weekMatchups: any[], leagueDbId: number, season: number, week: number, teamMap: Map<string, number>) {
  const paired = new Map<number, any[]>();
  for (const m of weekMatchups) {
    const matchupId = m.matchup_id;
    if (!matchupId) continue;
    if (!paired.has(matchupId)) paired.set(matchupId, []);
    paired.get(matchupId)!.push(m);
  }

  const results: any[] = [];
  for (const [, pair] of paired) {
    if (pair.length !== 2) continue;
    const [a, b] = pair;
    const homeTeamId = teamMap.get(String(a.roster_id));
    const awayTeamId = teamMap.get(String(b.roster_id));
    if (!homeTeamId || !awayTeamId) continue;

    results.push({
      fantasy_league_id: leagueDbId,
      season,
      week,
      matchup_type: 'regular',
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      home_score: a.points || 0,
      away_score: b.points || 0,
      is_complete: (a.points || b.points) ? 1 : 0,
    });
  }
  return results;
}
