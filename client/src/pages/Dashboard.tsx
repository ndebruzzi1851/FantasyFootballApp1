import { useQuery } from '@tanstack/react-query';
import api from '../api/client';
import StatCard from '../components/cards/StatCard';
import MatchupTable from '../components/tables/MatchupTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { DashboardSummary } from '../types';

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/summary');
      return data.data as DashboardSummary;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Players" value={data?.totalPlayers || 0} />
        <StatCard label="Fantasy Leagues" value={data?.totalLeagues || 0} />
        <StatCard label="Total Matchups" value={data?.totalMatchups || 0} />
        <StatCard label="Seasons Covered" value={data?.seasonsCount || 0} />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Recent Matchups</h2>
        <MatchupTable matchups={data?.recentMatchups || []} />
      </div>
    </div>
  );
}
