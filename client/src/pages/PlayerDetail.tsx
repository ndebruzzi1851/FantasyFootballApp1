import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlayer, getPlayerStats, getPlayerWeekly, getPlayerFantasyHistory } from '../api/players';
import PlayerCard from '../components/cards/PlayerCard';
import PlayerStatsTable from '../components/tables/PlayerStatsTable';
import PerformanceLineChart from '../components/charts/PerformanceLineChart';
import MatchupTable from '../components/tables/MatchupTable';
import SeasonSelector from '../components/common/SeasonSelector';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function PlayerDetail() {
  const { id } = useParams<{ id: string }>();
  const [season, setSeason] = useState(2024);

  const { data: playerData, isLoading } = useQuery({
    queryKey: ['player', id],
    queryFn: () => getPlayer(Number(id)),
  });

  const { data: statsData } = useQuery({
    queryKey: ['playerStats', id],
    queryFn: () => getPlayerStats(Number(id)),
  });

  const { data: weeklyData } = useQuery({
    queryKey: ['playerWeekly', id, season],
    queryFn: () => getPlayerWeekly(Number(id), season),
  });

  const { data: fantasyData } = useQuery({
    queryKey: ['playerFantasyHistory', id],
    queryFn: () => getPlayerFantasyHistory(Number(id)),
  });

  if (isLoading) return <LoadingSpinner />;
  if (!playerData?.data) return <p className="text-slate-500">Player not found</p>;

  const weeklyChartData = (weeklyData?.data || []).map((w: any) => ({
    label: `Wk ${w.week}`,
    value: w.fantasy_pts_ppr,
  }));

  return (
    <div className="space-y-6">
      <PlayerCard player={playerData.data} />

      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">Weekly Performance</h2>
        <SeasonSelector value={season} onChange={setSeason} />
      </div>
      <PerformanceLineChart data={weeklyChartData} title={`${season} Weekly Fantasy Points (PPR)`} />

      <h2 className="text-lg font-semibold">Season Stats</h2>
      <PlayerStatsTable stats={statsData?.data || []} />

      <h2 className="text-lg font-semibold">Fantasy Matchup History</h2>
      <MatchupTable matchups={fantasyData?.data || []} />
    </div>
  );
}
