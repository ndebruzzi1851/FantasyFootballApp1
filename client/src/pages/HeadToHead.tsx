import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getFantasyLeagues, getFantasyLeague, getHeadToHead } from '../api/fantasy';
import TeamCard from '../components/cards/TeamCard';
import HeadToHeadRadar from '../components/charts/HeadToHeadRadar';
import MatchupTable from '../components/tables/MatchupTable';
import MatchupHeatmap from '../components/charts/MatchupHeatmap';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { FantasyTeam } from '../types';

export default function HeadToHead() {
  const [leagueId, setLeagueId] = useState<number | null>(null);
  const [team1Id, setTeam1Id] = useState<number | null>(null);
  const [team2Id, setTeam2Id] = useState<number | null>(null);

  const { data: leaguesData } = useQuery({
    queryKey: ['fantasyLeagues'],
    queryFn: () => getFantasyLeagues(),
  });

  const { data: leagueData } = useQuery({
    queryKey: ['fantasyLeague', leagueId],
    queryFn: () => getFantasyLeague(leagueId!),
    enabled: !!leagueId,
  });

  const { data: h2hData, isLoading } = useQuery({
    queryKey: ['headToHead', team1Id, team2Id],
    queryFn: () => getHeadToHead(team1Id!, team2Id!),
    enabled: !!team1Id && !!team2Id,
  });

  const leagues = leaguesData?.data || [];
  const teams: FantasyTeam[] = leagueData?.data?.teams || [];
  const matchups = h2hData?.data?.matchups || [];
  const t1 = h2hData?.data?.team1;
  const t2 = h2hData?.data?.team2;

  const radarData = t1 && t2 ? [
    { stat: 'Wins', team1: t1.regular_season_wins, team2: t2.regular_season_wins },
    { stat: 'Pts For', team1: t1.total_points_for / 100, team2: t2.total_points_for / 100 },
    { stat: 'Pts Against', team1: t1.total_points_against / 100, team2: t2.total_points_against / 100 },
  ] : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Head to Head</h1>
      <div className="flex gap-4">
        <select value={leagueId || ''} onChange={(e) => { setLeagueId(Number(e.target.value)); setTeam1Id(null); setTeam2Id(null); }}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white">
          <option value="">Select League</option>
          {leagues.map((l: any) => <option key={l.id} value={l.id}>{l.name} ({l.season})</option>)}
        </select>
        <select value={team1Id || ''} onChange={(e) => setTeam1Id(Number(e.target.value))}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" disabled={!leagueId}>
          <option value="">Team 1</option>
          {teams.map((t) => <option key={t.id} value={t.id}>{t.team_name}</option>)}
        </select>
        <select value={team2Id || ''} onChange={(e) => setTeam2Id(Number(e.target.value))}
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" disabled={!leagueId}>
          <option value="">Team 2</option>
          {teams.filter((t) => t.id !== team1Id).map((t) => <option key={t.id} value={t.id}>{t.team_name}</option>)}
        </select>
      </div>

      {isLoading && <LoadingSpinner />}

      {t1 && t2 && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <TeamCard name={t1.team_name} record={`${t1.regular_season_wins}-${t1.regular_season_losses}`} points={t1.total_points_for} />
            <TeamCard name={t2.team_name} record={`${t2.regular_season_wins}-${t2.regular_season_losses}`} points={t2.total_points_for} />
          </div>
          <HeadToHeadRadar data={radarData} team1Name={t1.team_name} team2Name={t2.team_name} />
          <MatchupHeatmap matchups={matchups} teamId={team1Id!} />
          <MatchupTable matchups={matchups} />
        </>
      )}
    </div>
  );
}
