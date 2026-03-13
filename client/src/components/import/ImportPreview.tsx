interface Props {
  headers: string[];
  rows: Record<string, any>[];
}

export default function ImportPreview({ headers, rows }: Props) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-800">
            {headers.map((h) => (
              <th key={h} className="px-3 py-2 text-left text-xs font-medium text-slate-400">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700">
          {rows.map((row, i) => (
            <tr key={i}>
              {headers.map((h) => (
                <td key={h} className="px-3 py-2 text-slate-300 text-xs">{String(row[h] ?? '')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
