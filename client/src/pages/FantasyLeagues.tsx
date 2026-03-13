import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getFantasyLeagues } from '../api/fantasy';
import DataTable from '../components/tables/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { createColumnHelper } from '@tanstack/react-table';
import type { FantasyLeague } from '../types';

const col = createColumnHelper<FantasyLeague>();

export default function FantasyLeagues() {
  const [platform, setPlatform] = useState('');
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['fantasyLeagues', platform],
    queryFn: () => getFantasyLeagues({ platform: platform || undefined }),
  });

  const columns = [
    col.accessor('name', {
      header: 'League Name',
      cell: (info) => (
        <button className="text-emerald-400 hover:underline" onClick={() => navigate(`/fantasy/leagues/${info.row.original.id}`)}>
          {info.getValue()}
        </button>
      ),
    }),
    col.accessor('platform_name', { header: 'Platform' }),
    col.accessor('season', { header: 'Season' }),
    col.accessor('num_teams', { header: 'Teams' }),
    col.accessor('scoring_type', { header: 'Scoring' }),
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Fantasy Leagues</h1>
      <select value={platform} onChange={(e) => setPlatform(e.target.value)}
        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white">
        <option value="">All Platforms</option>
        <option value="espn">ESPN</option>
        <option value="yahoo">Yahoo</option>
        <option value="sleeper">Sleeper</option>
        <option value="manual">Manual</option>
      </select>
      {isLoading ? <LoadingSpinner /> : <DataTable columns={columns} data={data?.data || []} />}
    </div>
  );
}
