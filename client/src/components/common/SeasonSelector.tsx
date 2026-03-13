interface Props {
  value: number;
  onChange: (season: number) => void;
}

const seasons = Array.from({ length: 11 }, (_, i) => 2025 - i);

export default function SeasonSelector({ value, onChange }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
    >
      {seasons.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
