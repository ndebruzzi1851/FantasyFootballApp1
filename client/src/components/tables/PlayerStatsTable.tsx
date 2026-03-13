import DataTable from './DataTable';
import type { PlayerSeasonStats } from '../../types';
import { createColumnHelper } from '@tanstack/react-table';

const col = createColumnHelper<PlayerSeasonStats>();

const columns = [
  col.accessor('season', { header: 'Season' }),
  col.accessor('games_played', { header: 'GP' }),
  col.accessor('pass_yards', { header: 'Pass Yds' }),
  col.accessor('pass_tds', { header: 'Pass TD' }),
  col.accessor('interceptions', { header: 'INT' }),
  col.accessor('rush_yards', { header: 'Rush Yds' }),
  col.accessor('rush_tds', { header: 'Rush TD' }),
  col.accessor('receptions', { header: 'Rec' }),
  col.accessor('rec_yards', { header: 'Rec Yds' }),
  col.accessor('rec_tds', { header: 'Rec TD' }),
  col.accessor('fantasy_pts_ppr', { header: 'PPR Pts', cell: (info) => info.getValue()?.toFixed(1) }),
];

interface Props {
  stats: PlayerSeasonStats[];
}

export default function PlayerStatsTable({ stats }: Props) {
  return <DataTable columns={columns} data={stats} />;
}
