import api from './client';

export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/import/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function executeImport(jobId: number, filepath: string, columnMapping: Record<string, string>, targetTable: string) {
  const { data } = await api.post('/import/execute', { jobId, filepath, columnMapping, targetTable });
  return data;
}

export async function getImportJobs() {
  const { data } = await api.get('/import/jobs');
  return data;
}

export async function syncSleeper(body: { leagueId: string; season?: number }) {
  const { data } = await api.post('/sync/sleeper', body);
  return data;
}

export async function syncEspn(body: { leagueId: string; season: number; espnS2?: string; swid?: string }) {
  const { data } = await api.post('/sync/espn', body);
  return data;
}

export async function syncNflStats() {
  const { data } = await api.post('/sync/nfl-stats', {});
  return data;
}
