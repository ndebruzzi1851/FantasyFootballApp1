import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPlayers } from '../../api/players';
import { useDebounce } from '../../hooks/useDebounce';
import type { Player } from '../../types';

export default function PlayerSearch() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ['playerSearch', debouncedQuery],
    queryFn: () => getPlayers({ search: debouncedQuery, limit: 8 }),
    enabled: debouncedQuery.length >= 2,
  });

  const players: Player[] = data?.data || [];

  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Search players..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      {open && players.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-50 max-h-64 overflow-auto">
          {players.map((p) => (
            <button
              key={p.id}
              className="w-full text-left px-4 py-2 hover:bg-slate-600 text-sm flex justify-between"
              onMouseDown={() => { navigate(`/players/${p.id}`); setQuery(''); setOpen(false); }}
            >
              <span className="text-white">{p.full_name}</span>
              <span className="text-slate-400">{p.position} - {p.team_abbr || 'FA'}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
