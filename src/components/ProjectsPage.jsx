import { useState } from 'react';
import { Building2, ArrowRight, Plus } from 'lucide-react';
import { api } from '../lib/api';

export default function ProjectsPage({ projects, onCreated, setSelectedProjectId, setActivePage }) {
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', initialBudget: '', budget: '', contractors: 0 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api('/api/projects', { method: 'POST', body: JSON.stringify(form) });
      onCreated(result.project);
      setCreating(false);
      setForm({ name: '', initialBudget: '', budget: '', contractors: 0 });
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="section-heading">
        <div>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>All Active Projects</h2>
        <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Select a project to view its real-time cost ledger and stage progress</span>
        </div>
        <button className="primary-button" onClick={() => setCreating(!creating)}><Plus size={16} /> New Project</button>
      </div>

      {creating && <form className="entry-form" onSubmit={create}>
        <h3>New project</h3>
        <div className="form-grid">
          <label>Project name<input required maxLength="120" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Initial budget (₹)<input type="number" min="0" step="0.01" required value={form.initialBudget} onChange={e => setForm({ ...form, initialBudget: e.target.value })} /></label>
          <label>Current budget (₹)<input type="number" min="0" step="0.01" required value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} /></label>
          <label>Contractor teams<input type="number" min="0" step="1" required value={form.contractors} onChange={e => setForm({ ...form, contractors: e.target.value })} /></label>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setCreating(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Create project'}</button></div>
      </form>}

      <div className="project-grid">
        {Object.entries(projects).map(([key, project]) => (
          <div key={key} style={{
            backgroundColor: 'var(--paper)',
            borderRadius: 'var(--radius)',
            padding: '20px',
            border: '1px solid var(--line)',
            display: 'flex',
            flexDirection: 'column',
            justify: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{ backgroundColor: 'var(--accent-wash)', padding: '10px', borderRadius: 'var(--radius)' }}>
                  <Building2 size={20} color="var(--accent-ink)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>{project.name}</h3>
                  <span className={project.statusBadge === 'Over Budget' ? 'is-negative' : 'is-positive'}>{project.statusBadge}</span>
                  <span className="role-badge" style={{ marginLeft: 8 }}>{project.role}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '16px 0', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Total Budget:</span>
                  <strong className="figure" style={{ color: 'var(--ink)' }}>{project.revisedDesignerBudget}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Spent to Date:</span>
                  <strong className="figure" style={{ color: 'var(--accent-ink)' }}>{project.totalSpentToDate}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Remaining:</span>
                  <strong className="figure" style={{ color: 'var(--positive)' }}>{project.remainingBudget}</strong>
                </div>
              </div>
            </div>

            <button 
              onClick={() => {
                setSelectedProjectId(key);
                setActivePage('dashboard');
              }}
              style={{
                backgroundColor: 'var(--canvas)',
                border: '1px solid var(--line)',
                padding: '10px',
                borderRadius: 'var(--radius)',
                color: 'var(--accent-ink)',
                fontWeight: '600',
                fontSize: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              Open Dashboard <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
