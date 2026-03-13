interface Props {
  name: string;
  subtitle?: string;
  record?: string;
  points?: number;
  onClick?: () => void;
}

export default function TeamCard({ name, subtitle, record, points, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`bg-slate-800 border border-slate-700 rounded-xl p-5 ${onClick ? 'cursor-pointer hover:border-emerald-500 transition-colors' : ''}`}
    >
      <h3 className="font-semibold text-lg">{name}</h3>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
      {record && <p className="text-sm text-emerald-400 mt-2">{record}</p>}
      {points !== undefined && <p className="text-sm text-slate-400">{points.toFixed(1)} pts</p>}
    </div>
  );
}
