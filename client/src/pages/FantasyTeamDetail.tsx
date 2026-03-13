import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getFantasyTeam, getFantasyTeamMatchups, getFantasyTeamRoster } from '../api/fantasy';
import TeamCard from '../components/cards/TeamCard';
import StatCard from '../components/cards/StatCard';
import MatchupTable from '../components/tables/MatchupTable';
import PerformanceLineChart from '../components/charts/PerformanceLineChart';
import DataTable from '../components/tables/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { createColumnHelper } from '@tanstack/react-table';

export default function FantasyTeamDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: teamData, isLoading } = useQuery({
    queryKey: ['fantasyTeam', id],
    queryFn: () => getFantasyTeam(Number(id)),
  });

  const { data: matchupsData } = useQuery({
    queryKey: ['fantasyTeamMatchups', id],
    queryFn: () => getFantasyTeamMatchups(Number(id)),
  });

  const { data: rosterData } = useQuery({
    queryKey: ['fantasyTeamRoster', id],
    queryFn: () => getFantasyTeamRoster(Number(id)),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!teamData?.data) return <p className="text-slate-500">Team not found</p>;

  const team = teamData.data;
  const matchups = matchupsData?.data || [];

  const weeklyScores = matchups.map((m: any) => {
    const isHome = m.home_team_id === Number(id);
    return { label: `S${m.season} W${m.week}`, value: isHome ? m.home_score : m.away_score };
  });

  const col = createColumnHelper<any>();
  const rosterCols = [
    col.accessor('player_name', { header: 'Player' }),
    col.accessor('season', { header: 'Season' }),
    col.accessor('week', { header: 'Week' }),
    col.accessor('slot', { header: 'Slot' }),
    col.accessor('points_scored', { header: 'Points', cell: (info) => info.getValue()?.toFixed(1) }),
  ];

  return (
    <div className="space-y-6">
      <TeamCard
        name={team.team_name}
        subtitle={`${team.league_name || ''} (${team.platform_name || ''})`}
        record={`${team.regular_season_wins}-${team.regular_season_losses}-${team.regular_season_ties}`}
        points={team.total_points_for}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Wins" value={team.regular_season_wins} />
        <StatCard label="Losses" value={team.regular_season_losses} />
        <StatCard label="Points For" value={team.total_points_for?.toFixed(1)} />
        <StatCard label="Points Against" value={team.total_points_against?.toFixed(1)} />
      </div>
      <PerformanceLineChart data={weeklyScores} title="Weekly Scores" />
      <h2 className="text-lg font-semibold">Matchup History</h2>
      <MatchupTable matchups={matchups} />
      <h2 className="text-lg font-semibold">Roster</h2>
      <DataTable columns={rosterCols} data={rosterData?.data || []} />
    </div>
  );
}
