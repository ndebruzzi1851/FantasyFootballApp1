import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadFile, executeImport, getImportJobs, syncSleeper, syncEspn, syncNflStats } from '../api/import';
import FileDropzone from '../components/import/FileDropzone';
import ImportPreview from '../components/import/ImportPreview';
import ColumnMapper from '../components/import/ColumnMapper';
import DataTable from '../components/tables/DataTable';
import { createColumnHelper } from '@tanstack/react-table';
import type { ImportJob } from '../types';

const TARGET_FIELDS: Record<string, string[]> = {
  fantasy_rosters: ['fantasy_team_id', 'player_name', 'season', 'week', 'slot', 'points_scored'],
  fantasy_matchups: ['fantasy_league_id', 'season', 'week', 'home_team_id', 'away_team_id', 'home_score', 'away_score', 'matchup_type'],
  nfl_player_season_stats: ['nfl_player_id', 'season', 'games_played', 'pass_yards', 'pass_tds', 'interceptions', 'rush_yards', 'rush_tds', 'receptions', 'rec_yards', 'rec_tds', 'fantasy_pts_ppr'],
};

const tabs = ['Upload File', 'Sync Sleeper', 'Sync ESPN', 'Sync NFL Stats'];

export default function DataImport() {
  const [activeTab, setActiveTab] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [targetTable, setTargetTable] = useState('fantasy_rosters');
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [sleeperLeagueId, setSleeperLeagueId] = useState('');
  const [espnLeagueId, setEspnLeagueId] = useState('');
  const [espnSeason, setEspnSeason] = useState('2024');
  const [espnS2, setEspnS2] = useState('');
  const [espnSwid, setEspnSwid] = useState('');
  const [syncResult, setSyncResult] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: jobsData } = useQuery({ queryKey: ['importJobs'], queryFn: getImportJobs });

  const uploadMut = useMutation({
    mutationFn: () => uploadFile(file!),
    onSuccess: (data) => setUploadResult(data.data),
  });

  const executeMut = useMutation({
    mutationFn: () => {
      const filtered = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
      return executeImport(uploadResult.jobId, uploadResult.filepath, filtered, targetTable);
    },
    onSuccess: (data) => {
      setSyncResult(`Imported ${data.data.rowsImported} rows`);
      queryClient.invalidateQueries({ queryKey: ['importJobs'] });
    },
  });

  const sleeperMut = useMutation({
    mutationFn: () => syncSleeper({ leagueId: sleeperLeagueId }),
    onSuccess: (data) => {
      setSyncResult(`Synced: ${data.data.teamsImported} teams, ${data.data.matchupsImported} matchups`);
      queryClient.invalidateQueries({ queryKey: ['importJobs'] });
    },
    onError: (err: any) => setSyncResult(`Error: ${err.response?.data?.message || err.message}`),
  });

  const espnMut = useMutation({
    mutationFn: () => syncEspn({ leagueId: espnLeagueId, season: parseInt(espnSeason), espnS2: espnS2 || undefined, swid: espnSwid || undefined }),
    onSuccess: (data) => {
      setSyncResult(`Synced: ${data.data.teamsImported} teams, ${data.data.matchupsImported} matchups`);
      queryClient.invalidateQueries({ queryKey: ['importJobs'] });
    },
    onError: (err: any) => setSyncResult(`Error: ${err.response?.data?.message || err.message}`),
  });

  const nflMut = useMutation({
    mutationFn: syncNflStats,
    onSuccess: (data) => {
      setSyncResult(`Synced ${data.data.playersImported} players`);
      queryClient.invalidateQueries({ queryKey: ['importJobs'] });
    },
    onError: (err: any) => setSyncResult(`Error: ${err.response?.data?.message || err.message}`),
  });

  const col = createColumnHelper<ImportJob>();
  const jobCols = [
    col.accessor('id', { header: 'ID' }),
    col.accessor('source', { header: 'Source' }),
    col.accessor('filename', { header: 'File', cell: (info) => info.getValue() || '-' }),
    col.accessor('status', {
      header: 'Status',
      cell: (info) => {
        const s = info.getValue();
        const color = s === 'complete' ? 'text-emerald-400' : s === 'error' ? 'text-red-400' : 'text-yellow-400';
        return <span className={color}>{s}</span>;
      },
    }),
    col.accessor('rows_imported', { header: 'Rows' }),
    col.accessor('created_at', { header: 'Date', cell: (info) => new Date(info.getValue()).toLocaleDateString() }),
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Import Data</h1>

      <div className="flex gap-2 border-b border-slate-700 pb-2">
        {tabs.map((tab, i) => (
          <button key={tab} onClick={() => { setActiveTab(i); setSyncResult(null); }}
            className={`px-4 py-2 text-sm rounded-t-lg ${activeTab === i ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'}`}>
            {tab}
          </button>
        ))}
      </div>

      {syncResult && (
        <div className={`p-3 rounded-lg text-sm ${syncResult.startsWith('Error') ? 'bg-red-900/50 text-red-300' : 'bg-emerald-900/50 text-emerald-300'}`}>
          {syncResult}
        </div>
      )}

      {activeTab === 0 && (
        <div className="space-y-4">
          <FileDropzone onDrop={(files) => { setFile(files[0]); setUploadResult(null); }} file={file} />
          {file && !uploadResult && (
            <button onClick={() => uploadMut.mutate()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium">
              {uploadMut.isPending ? 'Uploading...' : 'Upload & Preview'}
            </button>
          )}
          {uploadResult && (
            <>
              <ImportPreview headers={uploadResult.headers} rows={uploadResult.sampleRows} />
              <div className="flex items-center gap-4">
                <label className="text-sm text-slate-400">Target table:</label>
                <select value={targetTable} onChange={(e) => setTargetTable(e.target.value)}
                  className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-white">
                  {Object.keys(TARGET_FIELDS).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <ColumnMapper sourceColumns={uploadResult.headers} targetFields={TARGET_FIELDS[targetTable]} mapping={mapping} onChange={setMapping} />
              <button onClick={() => executeMut.mutate()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium">
                {executeMut.isPending ? 'Importing...' : 'Execute Import'}
              </button>
            </>
          )}
        </div>
      )}

      {activeTab === 1 && (
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Sleeper League ID</label>
            <input value={sleeperLeagueId} onChange={(e) => setSleeperLeagueId(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" placeholder="e.g., 784512345678901234" />
          </div>
          <button onClick={() => sleeperMut.mutate()} disabled={!sleeperLeagueId || sleeperMut.isPending}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium disabled:opacity-50">
            {sleeperMut.isPending ? 'Syncing...' : 'Sync from Sleeper'}
          </button>
        </div>
      )}

      {activeTab === 2 && (
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm text-slate-400 mb-1">ESPN League ID</label>
            <input value={espnLeagueId} onChange={(e) => setEspnLeagueId(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" placeholder="e.g., 12345678" />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Season</label>
            <input value={espnSeason} onChange={(e) => setEspnSeason(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">ESPN S2 Cookie (private leagues only)</label>
            <input value={espnS2} onChange={(e) => setEspnS2(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" placeholder="Optional" />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">SWID Cookie (private leagues only)</label>
            <input value={espnSwid} onChange={(e) => setEspnSwid(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" placeholder="Optional" />
          </div>
          <button onClick={() => espnMut.mutate()} disabled={!espnLeagueId || espnMut.isPending}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium disabled:opacity-50">
            {espnMut.isPending ? 'Syncing...' : 'Sync from ESPN'}
          </button>
        </div>
      )}

      {activeTab === 3 && (
        <div className="space-y-4 max-w-md">
          <p className="text-sm text-slate-400">Fetch current NFL team rosters from ESPN's public API.</p>
          <button onClick={() => nflMut.mutate()} disabled={nflMut.isPending}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm font-medium disabled:opacity-50">
            {nflMut.isPending ? 'Syncing...' : 'Sync NFL Stats'}
          </button>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-3">Import History</h2>
        <DataTable columns={jobCols} data={jobsData?.data || []} />
      </div>
    </div>
  );
}
