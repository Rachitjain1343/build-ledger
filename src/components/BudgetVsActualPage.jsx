import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { api } from '../lib/api';

export default function BudgetVsActualPage({ currentProject, onUpdated }) {
  const stageCosts = currentProject?.stageCosts || [];
  const canEdit = currentProject.role !== 'viewer';
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: currentProject.name, initialBudget: currentProject.initialBudget, budget: currentProject.budget, contractors: currentProject.contractors });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function startEditing() {
    setForm({ name: currentProject.name, initialBudget: currentProject.initialBudget, budget: currentProject.budget, contractors: currentProject.contractors });
    setEditing(true);
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api(`/api/projects/${currentProject.id}`, { method: 'PATCH', body: JSON.stringify(form) });
      onUpdated(result.project);
      setEditing(false);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="section-heading">
        <div>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>Budget vs Actual Variance Analysis</h2>
        <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Detailed cost deviation tracking for {currentProject.name}</span>
        </div>
        {canEdit && <button className="primary-button" onClick={startEditing}>Manage budget</button>}
      </div>

      {editing && <form className="entry-form" onSubmit={save}>
        <h3>Project budget and details</h3>
        <div className="form-grid">
          <label>Project name<input required maxLength="120" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Initial estimate (₹)<input type="number" min="0" step="0.01" required value={form.initialBudget} onChange={e => setForm({ ...form, initialBudget: e.target.value })} /></label>
          <label>Current budget (₹)<input type="number" min="0" step="0.01" required value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} /></label>
          <label>Contractor teams<input type="number" min="0" step="1" required value={form.contractors} onChange={e => setForm({ ...form, contractors: e.target.value })} /></label>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button className="secondary-button" type="button" onClick={() => setEditing(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
      </form>}

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Project costs" style={{ backgroundColor: 'var(--paper)', borderRadius: 'var(--radius)', padding: '20px', border: '1px solid var(--line)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--subtle)', color: 'var(--muted)', textAlign: 'left' }}>
              <th style={{ paddingBottom: '12px' }}>Stage Name</th>
              <th style={{ paddingBottom: '12px' }}>Category</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Material Cost</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Labor Cost</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Total Actual</th>
              <th style={{ paddingBottom: '12px', textAlign: 'center' }}>Variance Status</th>
            </tr>
          </thead>
          <tbody>
            {stageCosts.map((row, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid var(--canvas)' }}>
                <td style={{ padding: '14px 0', fontWeight: '600', color: 'var(--ink)' }}>{row.stage}</td>
                <td style={{ padding: '14px 0', color: 'var(--muted)' }}>{row.category}</td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', color: 'var(--muted)' }}>₹{row.materialCost?.toLocaleString('en-IN')}</td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', color: 'var(--muted)' }}>₹{row.laborCost?.toLocaleString('en-IN')}</td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', fontWeight: '700', color: 'var(--ink)' }}>₹{row.totalCost?.toLocaleString('en-IN')}</td>
                <td style={{ padding: '14px 0', textAlign: 'center' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: row.status === 'Over Budget' ? 'var(--negative-wash)' : 'var(--positive-wash)',
                    color: row.status === 'Over Budget' ? 'var(--negative)' : 'var(--positive)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    {row.status === 'Over Budget' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {stageCosts.length === 0 && <p className="empty-state">No expenses have been recorded against this budget.</p>}
      </div>
    </div>
  );
}
