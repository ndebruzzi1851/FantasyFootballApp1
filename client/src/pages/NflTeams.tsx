import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getNflTeams } from '../api/teams';
import TeamCard from '../components/cards/TeamCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { NflTeam } from '../types';

export default function NflTeams() {
  const { data, isLoading } = useQuery({ queryKey: ['nflTeams'], queryFn: getNflTeams });
  const navigate = useNavigate();

  if (isLoading) return <LoadingSpinner />;

  const teams: NflTeam[] = data?.data || [];
  const conferences = ['AFC', 'NFC'];
  const divisions = ['East', 'North', 'South', 'West'];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">NFL Teams</h1>
      {conferences.map((conf) => (
        <div key={conf}>
          <h2 className="text-xl font-semibold text-emerald-400 mb-3">{conf}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {divisions.map((div) => {
              const divTeams = teams.filter((t) => t.conference === conf && t.division === div);
              return (
                <div key={div} className="space-y-2">
                  <h3 className="text-sm font-medium text-slate-400">{conf} {div}</h3>
                  {divTeams.map((t) => (
                    <TeamCard key={t.id} name={`${t.city} ${t.name}`} subtitle={t.abbreviation} onClick={() => navigate(`/nfl-teams/${t.id}`)} />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
