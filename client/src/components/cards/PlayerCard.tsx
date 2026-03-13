import type { Player } from '../../types';

interface Props {
  player: Player;
}

export default function PlayerCard({ player }: Props) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex items-center gap-4">
      {player.headshot_url ? (
        <img src={player.headshot_url} alt={player.full_name} className="w-16 h-16 rounded-full object-cover" />
      ) : (
        <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center text-2xl">🏈</div>
      )}
      <div>
        <h2 className="text-xl font-bold">{player.full_name}</h2>
        <p className="text-slate-400">{player.position} {player.team_abbr ? `- ${player.team_city} ${player.team_name}` : '- Free Agent'}</p>
        <span className={`text-xs px-2 py-0.5 rounded ${player.status === 'active' ? 'bg-emerald-900 text-emerald-300' : 'bg-red-900 text-red-300'}`}>
          {player.status || 'Active'}
        </span>
      </div>
    </div>
  );
}
