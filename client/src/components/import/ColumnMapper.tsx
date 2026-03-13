interface Props {
  sourceColumns: string[];
  targetFields: string[];
  mapping: Record<string, string>;
  onChange: (mapping: Record<string, string>) => void;
}

export default function ColumnMapper({ sourceColumns, targetFields, mapping, onChange }: Props) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-slate-400">Map columns to database fields</h4>
      {sourceColumns.map((col) => (
        <div key={col} className="flex items-center gap-4">
          <span className="text-sm text-slate-300 w-40 truncate">{col}</span>
          <span className="text-slate-500">→</span>
          <select
            value={mapping[col] || ''}
            onChange={(e) => onChange({ ...mapping, [col]: e.target.value })}
            className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-white"
          >
            <option value="">Skip</option>
            {targetFields.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
