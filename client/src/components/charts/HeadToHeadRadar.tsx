import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  data: { stat: string; team1: number; team2: number }[];
  team1Name: string;
  team2Name: string;
}

export default function HeadToHeadRadar({ data, team1Name, team2Name }: Props) {
  if (data.length === 0) return <p className="text-slate-500 text-sm">No data available</p>;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <h3 className="text-sm font-medium text-slate-400 mb-4">Head to Head Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="stat" stroke="#94a3b8" fontSize={12} />
          <PolarRadiusAxis stroke="#475569" fontSize={10} />
          <Radar name={team1Name} dataKey="team1" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
          <Radar name={team2Name} dataKey="team2" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
