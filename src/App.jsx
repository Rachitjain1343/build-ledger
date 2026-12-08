import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import BudgetVsActualChart from './components/BudgetVsActualChart';
import CostStatusChart from './components/CostStatusChart';
import DashboardTables from './components/DashboardTables';
import CostsPage from './components/CostsPage';
import ReportsPage from './components/ReportsPage';
import ProjectsPage from './components/ProjectsPage';
import BudgetVsActualPage from './components/BudgetVsActualPage';
import StagesPage from './components/StagesPage';
import ContractsPage from './components/ContractsPage';
import TeamPage from './components/TeamPage';
import EmptyState from './components/EmptyState';
import { api } from './lib/api';

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(() =>
    new URLSearchParams(window.location.search).get('auth_error') === 'google'
      ? 'Google sign-in could not be completed. Please try again.'
      : ''
  );
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const result = await api(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) });
      if (result.confirmationRequired) {
        setMode('login');
        setNotice(result.message);
      } else {
        onAuth(result.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const { url } = await api('/api/auth/google', { method: 'POST' });
      window.location.assign(url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return <div className="auth-screen">
    <div className="auth-card">
      <div className="auth-brand">BUILDLEDGER</div>
      <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      <p>Track construction budgets and expenses in one place.</p>
      <form onSubmit={submit} className="form-stack">
        {mode === 'register' && <label>Name<input required maxLength="100" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength={mode === 'register' ? 8 : 1} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
        {error && <div className="form-error" role="alert">{error}</div>}
        {notice && <div className="form-notice" role="status">{notice}</div>}
        <button className="primary-button" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}</button>
      </form>
      <button type="button" className="secondary-button auth-google-button" disabled={busy} onClick={signInWithGoogle}>
        Continue with Google
      </button>
      <button className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
      </button>
    </div>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState({});
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [expenseEntryProjectId, setExpenseEntryProjectId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/me').then(result => setUser(result.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    api('/api/projects').then(result => {
      setProjects(result.projects);
      setSelectedProjectId(id => result.projects[id] ? id : Object.keys(result.projects)[0] || '');
    }).catch(err => setError(err.message));
  }, [user]);

  async function logout() {
    try {
      await api('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setProjects({});
      setSelectedProjectId('');
      setExpenseEntryProjectId('');
      setActivePage('dashboard');
    } catch (err) { setError(err.message); }
  }

  function updateProject(project) {
    setProjects(previous => ({ ...previous, [project.id]: project }));
    setSelectedProjectId(project.id);
  }

  if (loading) return <div className="loading-screen">Loading BuildLedger…</div>;
  if (!user) return <AuthScreen onAuth={setUser} />;

  const currentProject = projects[selectedProjectId];
  const canRecord = currentProject && currentProject.role !== 'viewer';
  const spent = (currentProject?.stageCosts ?? []).reduce((sum, row) => sum + Math.round(row.totalCost * 100), 0) / 100;
  const overBudget = currentProject?.statusBadge === 'Over Budget';

  function navigate(page) {
    setExpenseEntryProjectId('');
    setActivePage(page);
  }

  function recordExpense() {
    setExpenseEntryProjectId(currentProject.id);
    setActivePage('costs');
  }

  return <div className="app-shell">
    <Sidebar activePage={activePage} setActivePage={navigate} userName={user.name} onLogout={logout} />
    <main className="app-main">
      <header className="top-bar">
        <div>
          <h1>{activePage === 'projects' ? 'Projects' : currentProject?.name || 'BuildLedger'}</h1>
        </div>
        <div className="top-actions">
          {currentProject && <select aria-label="Select project" value={selectedProjectId} onChange={event => {
            setExpenseEntryProjectId('');
            setSelectedProjectId(event.target.value);
          }}>
            {Object.entries(projects).map(([id, project]) => <option key={id} value={id}>{project.name}</option>)}
          </select>}
          {activePage === 'dashboard' && canRecord && <button type="button" className="primary-button" onClick={recordExpense}>Record expense</button>}
        </div>
      </header>
      {error && <div className="form-error" role="alert">{error}</div>}
      {activePage === 'projects' && <ProjectsPage projects={projects} onCreated={updateProject} setSelectedProjectId={setSelectedProjectId} setActivePage={navigate} />}
      {!currentProject && activePage !== 'projects' && <EmptyState title="No projects yet" action={<button className="primary-button" onClick={() => navigate('projects')}>Open projects</button>}>
        Create a project to set a budget and track construction expenses.
      </EmptyState>}
      {currentProject && activePage === 'dashboard' && <div className="overview">
        <dl className="panel metric-strip" aria-label="Project cost summary">
          <StatCard title="Revised budget" value={currentProject.revisedDesignerBudget} subtext={'Initial: ' + currentProject.initialEstimate} />
          <StatCard title="Total spent" value={currentProject.totalSpentToDate} subtext={currentProject.stageCosts.length ? 'Recorded expenses' : 'No recorded expenses'} />
          <StatCard title={overBudget ? 'Budget overrun' : 'Available'} value={overBudget ? currentProject.remainingBudget.replace('-', '') : currentProject.remainingBudget} subtext={currentProject.statusBadge} />
          <StatCard title="Contractors" value={currentProject.contractors} subtext="Active teams" />
        </dl>
        <CostStatusChart spent={spent} budget={currentProject.budget} spentLabel={currentProject.totalSpentToDate} balanceLabel={currentProject.remainingBudget} overBudget={overBudget} />
        <DashboardTables project={currentProject} onRecordExpense={canRecord ? recordExpense : undefined} onOpenLedger={() => navigate('costs')} onOpenContracts={() => navigate('contracts')} />
        {currentProject.stageCosts.length > 0 && <BudgetVsActualChart data={currentProject.chartData} budget={currentProject.budget} isLakhs={currentProject.unit !== 'Cr'} />}
      </div>}
      {currentProject && activePage === 'costs' && <CostsPage key={currentProject.id} currentProject={currentProject} onUpdated={updateProject} startNewExpense={expenseEntryProjectId === currentProject.id} />}
      {currentProject && activePage === 'budget' && <BudgetVsActualPage key={currentProject.id} currentProject={currentProject} onUpdated={updateProject} />}
      {currentProject && activePage === 'stages' && <StagesPage currentProject={currentProject} />}
      {currentProject && activePage === 'contracts' && <ContractsPage currentProject={currentProject} />}
      {currentProject && activePage === 'reports' && <ReportsPage currentProject={currentProject} />}
      {currentProject && activePage === 'team' && <TeamPage currentProject={currentProject} />}
    </main>
  </div>;
}
