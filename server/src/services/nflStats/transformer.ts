export function transformTeamRoster(rosterData: any, nflTeamDbId: number) {
  const athletes = rosterData.athletes || [];
  const players: any[] = [];

  for (const group of athletes) {
    for (const athlete of group.items || []) {
      players.push({
        espn_id: String(athlete.id),
        full_name: athlete.fullName || athlete.displayName,
        position: group.position || athlete.position?.abbreviation || 'UNK',
        nfl_team_id: nflTeamDbId,
        status: athlete.status?.type || 'active',
        headshot_url: athlete.headshot?.href || null,
      });
    }
  }
  return players;
}

export function transformNflTeam(teamData: any) {
  const team = teamData.team || teamData;
  return {
    abbreviation: team.abbreviation,
    name: team.shortDisplayName || team.name,
    city: team.location,
  };
}
