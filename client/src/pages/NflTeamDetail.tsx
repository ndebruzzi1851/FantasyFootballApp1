import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getNflTeam, getNflTeamStats, getNflTeamPlayers } from '../api/teams';
import TeamCard from '../components/cards/TeamCard';
import SeasonBarChart from '../components/charts/SeasonBarChart';
import DataTable from '../components/tables/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { createColumnHelper } from '@tanstack/react-table';

export default function NflTeamDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: teamData, isLoading } = useQuery({
    queryKey: ['nflTeam', id],
    queryFn: () => getNflTeam(Number(id)),
  });

  const { data: statsData } = useQuery({
    queryKey: ['nflTeamStats', id],
    queryFn: () => getNflTeamStats(Number(id)),
  });

  const { data: playersData } = useQuery({
    queryKey: ['nflTeamPlayers', id],
    queryFn: () => getNflTeamPlayers(Number(id)),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!teamData?.data) return <p className="text-slate-500">Team not found</p>;

  const team = teamData.data;
  const stats = statsData?.data || [];
  const winsChartData = stats.map((s: any) => ({ label: String(s.season), value: s.wins }));

  const col = createColumnHelper<any>();
  const playerCols = [
    col.accessor('full_name', { header: 'Name' }),
    col.accessor('position', { header: 'Position' }),
    col.accessor('status', { header: 'Status' }),
  ];

  const statsCols = [
    col.accessor('season', { header: 'Season' }),
    col.accessor('wins', { header: 'W' }),
    col.accessor('losses', { header: 'L' }),
    col.accessor('ties', { header: 'T' }),
    col.accessor('points_for', { header: 'PF' }),
    col.accessor('points_against', { header: 'PA' }),
    col.accessor('playoff_result', { header: 'Playoffs' }),
  ];

  return (
    <div className="space-y-6">
      <TeamCard name={`${team.city} ${team.name}`} subtitle={`${team.conference} ${team.division} | ${team.abbreviation}`} />
      <SeasonBarChart data={winsChartData} title="Wins by Season" />
      <h2 className="text-lg font-semibold">Season History</h2>
      <DataTable columns={statsCols} data={stats} />
      <h2 className="text-lg font-semibold">Current Roster</h2>
      <DataTable columns={playerCols} data={playersData?.data || []} />
    </div>
  );
}
