import type { FantasyMatchup } from '../../types';

interface Props {
  matchups: FantasyMatchup[];
  teamId: number;
}

export default function MatchupHeatmap({ matchups, teamId }: Props) {
  if (matchups.length === 0) return <p className="text-slate-500 text-sm">No matchup data</p>;

  const seasons = [...new Set(matchups.map((m) => m.season))].sort();

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h3 className="text-sm font-medium text-slate-400 mb-4">Win/Loss Heatmap</h3>
      <div className="space-y-2">
        {seasons.map((season) => {
          const seasonMatchups = matchups.filter((m) => m.season === season).sort((a, b) => a.week - b.week);
          return (
            <div key={season} className="flex items-center gap-2">
              <span className="text-xs text-slate-400 w-12">{season}</span>
              <div className="flex gap-1">
                {seasonMatchups.map((m) => {
                  const isHome = m.home_team_id === teamId;
                  const myScore = isHome ? m.home_score : m.away_score;
                  const theirScore = isHome ? m.away_score : m.home_score;
                  const won = (myScore || 0) > (theirScore || 0);
                  return (
                    <div
                      key={m.id}
                      title={`Wk ${m.week}: ${myScore?.toFixed(1)} - ${theirScore?.toFixed(1)}`}
                      className={`w-6 h-6 rounded text-[10px] flex items-center justify-center font-medium ${
                        won ? 'bg-emerald-700 text-emerald-200' : 'bg-red-800 text-red-200'
                      }`}
                    >
                      {m.week}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
