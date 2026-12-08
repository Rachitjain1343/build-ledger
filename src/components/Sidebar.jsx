const pages = [
  ['dashboard', 'Overview'],
  ['projects', 'Projects'],
  ['costs', 'Cost ledger'],
  ['budget', 'Budget vs actual'],
  ['stages', 'Project stages'],
  ['contracts', 'Contracts'],
  ['reports', 'Reports'],
  ['team', 'Team & roles'],
];

export default function Sidebar({ activePage, setActivePage, userName, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <strong>BUILDLEDGER</strong>
        <span>Construction finance</span>
      </div>
      <nav aria-label="Project navigation">
        {pages.map(([id, label]) => (
          <button type="button" key={id} aria-current={activePage === id ? 'page' : undefined} onClick={() => setActivePage(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="sidebar-account">
        <span>{userName}</span>
        <button type="button" onClick={onLogout}>Log out</button>
      </div>
    </aside>
  );
}
