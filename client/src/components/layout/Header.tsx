import PlayerSearch from '../search/PlayerSearch';

export default function Header() {
  return (
    <header className="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6">
      <div />
      <div className="w-80">
        <PlayerSearch />
      </div>
    </header>
  );
}
