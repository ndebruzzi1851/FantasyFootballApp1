export function transformLeague(data: any, platformId: number) {
  const settings = data.settings || {};
  return {
    platform_id: platformId,
    external_league_id: String(data.id),
    name: settings.name || 'ESPN League',
    season: data.seasonId || data.season,
    num_teams: settings.size || data.teams?.length,
    scoring_type: detectScoringType(settings),
    playoff_start_week: settings.scheduleSettings?.playoffMatchupPeriodLength,
    regular_season_weeks: settings.scheduleSettings?.matchupPeriodCount || 14,
  };
}

function detectScoringType(settings: any): string {
  const scoringItems = settings.scoringSettings?.scoringItems || [];
  const recItem = scoringItems.find((s: any) => s.statId === 53);
  if (!recItem) return 'standard';
  if (recItem.pointsOverrides?.[53] === 1) return 'ppr';
  if (recItem.pointsOverrides?.[53] === 0.5) return 'half_ppr';
  return 'standard';
}

export function transformTeams(data: any, leagueDbId: number) {
  return (data.teams || []).map((team: any) => ({
    fantasy_league_id: leagueDbId,
    external_team_id: String(team.id),
    team_name: team.name || `${team.location || ''} ${team.nickname || ''}`.trim() || `Team ${team.id}`,
    owner_name: team.owners?.[0] || 'Unknown',
    regular_season_wins: team.record?.overall?.wins || 0,
    regular_season_losses: team.record?.overall?.losses || 0,
    regular_season_ties: team.record?.overall?.ties || 0,
    total_points_for: team.record?.overall?.pointsFor || 0,
    total_points_against: team.record?.overall?.pointsAgainst || 0,
    final_standing: team.playoffSeed || team.rankCalculatedFinal,
  }));
}

export function transformMatchups(data: any, leagueDbId: number, season: number, teamMap: Map<string, number>) {
  const results: any[] = [];
  const schedule = data.schedule || [];

  for (const matchup of schedule) {
    const homeExtId = String(matchup.home?.teamId);
    const awayExtId = String(matchup.away?.teamId);
    const homeTeamId = teamMap.get(homeExtId);
    const awayTeamId = teamMap.get(awayExtId);
    if (!homeTeamId || !awayTeamId) continue;

    results.push({
      fantasy_league_id: leagueDbId,
      season,
      week: matchup.matchupPeriodId,
      matchup_type: matchup.playoffTierType === 'NONE' ? 'regular' : 'playoff',
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      home_score: matchup.home?.totalPoints || 0,
      away_score: matchup.away?.totalPoints || 0,
      is_complete: matchup.winner !== 'UNDECIDED' ? 1 : 0,
    });
  }
  return results;
}
