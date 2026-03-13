import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlayers } from '../api/players';
import { getNflTeams } from '../api/teams';
import DataTable from '../components/tables/DataTable';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useDebounce } from '../hooks/useDebounce';
import { createColumnHelper } from '@tanstack/react-table';
import type { Player } from '../types';

const col = createColumnHelper<Player>();

export default function PlayerLookup() {
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState('');
  const [team, setTeam] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);
  const navigate = useNavigate();

  const { data: teamsData } = useQuery({ queryKey: ['nflTeams'], queryFn: getNflTeams });
  const { data, isLoading } = useQuery({
    queryKey: ['players', debouncedSearch, position, team, page],
    queryFn: () => getPlayers({ search: debouncedSearch || undefined, position: position || undefined, team: team || undefined, page, limit: 25 }),
  });

  const columns = [
    col.accessor('full_name', {
      header: 'Name',
      cell: (info) => (
        <button className="text-emerald-400 hover:underline" onClick={() => navigate(`/players/${info.row.original.id}`)}>
          {info.getValue()}
        </button>
      ),
    }),
    col.accessor('position', { header: 'Position' }),
    col.accessor('team_abbr', { header: 'Team', cell: (info) => info.getValue() || 'FA' }),
    col.accessor('status', { header: 'Status', cell: (info) => info.getValue() || 'active' }),
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Players</h1>
      <div className="flex gap-3">
        <input
          type="text" placeholder="Search players..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select value={position} onChange={(e) => { setPosition(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white">
          <option value="">All Positions</option>
          {['QB', 'RB', 'WR', 'TE', 'K', 'DEF'].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={team} onChange={(e) => { setTeam(e.target.value); setPage(1); }}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white">
          <option value="">All Teams</option>
          {(teamsData?.data || []).map((t: any) => <option key={t.id} value={t.id}>{t.abbreviation}</option>)}
        </select>
      </div>
      {isLoading ? <LoadingSpinner /> : (
        <>
          <DataTable columns={columns} data={data?.data || []} />
          <Pagination page={page} totalPages={data?.totalPages || 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
