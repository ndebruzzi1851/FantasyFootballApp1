import DataTable from './DataTable';
import type { FantasyMatchup } from '../../types';
import { createColumnHelper } from '@tanstack/react-table';

const col = createColumnHelper<FantasyMatchup>();

const columns = [
  col.accessor('season', { header: 'Season' }),
  col.accessor('week', { header: 'Week' }),
  col.accessor('matchup_type', { header: 'Type', cell: (info) => info.getValue()?.charAt(0).toUpperCase() + info.getValue()?.slice(1) }),
  col.accessor('home_team_name', { header: 'Home Team' }),
  col.accessor('home_score', { header: 'Home Score', cell: (info) => info.getValue()?.toFixed(1) }),
  col.accessor('away_team_name', { header: 'Away Team' }),
  col.accessor('away_score', { header: 'Away Score', cell: (info) => info.getValue()?.toFixed(1) }),
];

interface Props {
  matchups: FantasyMatchup[];
}

export default function MatchupTable({ matchups }: Props) {
  return <DataTable columns={columns} data={matchups} />;
}
