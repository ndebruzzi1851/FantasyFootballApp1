import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import PlayerLookup from './pages/PlayerLookup';
import PlayerDetail from './pages/PlayerDetail';
import NflTeams from './pages/NflTeams';
import NflTeamDetail from './pages/NflTeamDetail';
import FantasyLeagues from './pages/FantasyLeagues';
import FantasyTeamDetail from './pages/FantasyTeamDetail';
import HeadToHead from './pages/HeadToHead';
import DataImport from './pages/DataImport';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/players" element={<PlayerLookup />} />
        <Route path="/players/:id" element={<PlayerDetail />} />
        <Route path="/nfl-teams" element={<NflTeams />} />
        <Route path="/nfl-teams/:id" element={<NflTeamDetail />} />
        <Route path="/fantasy/leagues" element={<FantasyLeagues />} />
        <Route path="/fantasy/leagues/:id" element={<FantasyLeagues />} />
        <Route path="/fantasy/teams/:id" element={<FantasyTeamDetail />} />
        <Route path="/fantasy/head-to-head" element={<HeadToHead />} />
        <Route path="/import" element={<DataImport />} />
      </Route>
    </Routes>
  );
}
