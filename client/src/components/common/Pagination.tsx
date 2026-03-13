interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center gap-2 mt-4">
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 bg-slate-700 rounded text-sm disabled:opacity-50 hover:bg-slate-600"
      >
        Prev
      </button>
      <span className="text-sm text-slate-400">Page {page} of {totalPages}</span>
      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 bg-slate-700 rounded text-sm disabled:opacity-50 hover:bg-slate-600"
      >
        Next
      </button>
    </div>
  );
}
