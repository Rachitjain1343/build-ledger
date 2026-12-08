import EmptyState from './EmptyState';
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { api } from '../lib/api';

export default function CostsPage({ currentProject, onUpdated, startNewExpense }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [editingId, setEditingId] = useState(startNewExpense && currentProject.role !== 'viewer' ? 'new' : null);
  const [form, setForm] = useState({ stage: '', category: '', materialCost: '', laborCost: '', status: 'In Progress' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const canEdit = currentProject.role !== 'viewer';
  const stageCosts = currentProject?.stageCosts || [];
  const categories = [...new Set(stageCosts.map(row => row.category))];

  const filteredCosts = stageCosts.filter(item =>
    (!category || item.category === category) &&
    (item.stage.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  function edit(row) {
    setEditingId(row.id);
    setForm({ stage: row.stage, category: row.category, materialCost: row.materialCost, laborCost: row.laborCost, status: row.status });
    setError('');
  }

  function add() {
    setEditingId('new');
    setForm({ stage: '', category: '', materialCost: '', laborCost: '', status: 'In Progress' });
    setError('');
  }

  async function saveExpense(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const creating = editingId === 'new';
      const path = `/api/projects/${currentProject.id}/expenses${creating ? '' : `/${editingId}`}`;
      const result = await api(path, { method: creating ? 'POST' : 'PATCH', body: JSON.stringify(form) });
      onUpdated(result.project);
      setForm({ stage: '', category: '', materialCost: '', laborCost: '', status: 'In Progress' });
      setEditingId(null);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>Itemized Expense Ledger</h2>
          <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Detailed material and labor transactions for {currentProject.name}</span>
        </div>
        {canEdit && <button className="primary-button" onClick={add}>
          <Plus size={16} /> Add Expense
        </button>}
      </div>

      {editingId && <form className="entry-form" onSubmit={saveExpense}>
        <h3>{editingId === 'new' ? 'Add expense' : 'Edit expense'}</h3>
        <div className="form-grid">
          <label>Stage or item<input required maxLength="120" value={form.stage} autoFocus onChange={e => setForm({ ...form, stage: e.target.value })} /></label>
          <label>Category<input required maxLength="80" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} /></label>
          <label>Material cost (₹)<input type="number" required min="0" step="0.01" value={form.materialCost} onChange={e => setForm({ ...form, materialCost: e.target.value })} /></label>
          <label>Labor cost (₹)<input type="number" required min="0" step="0.01" value={form.laborCost} onChange={e => setForm({ ...form, laborCost: e.target.value })} /></label>
          <label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>In Progress</option><option>Completed</option><option>Over Budget</option></select></label>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setEditingId(null)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save expense'}</button></div>
      </form>}

      {/* Filter & Search Bar */}
      <div style={{ backgroundColor: 'var(--paper)', padding: '16px', borderRadius: 'var(--radius)', border: '1px solid var(--line)', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--canvas)', padding: '8px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--line)', flex: 1 }}>
          <Search size={16} color="var(--muted)" />
          <input
            type="text"
            aria-label="Search expenses by stage or category" placeholder="Search by stage or category"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '13px', width: '100%', color: 'var(--ink)' }}
          />
        </div>
        <select aria-label="Filter category" value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select>
      </div>

      {/* Ledger Table */}
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Project costs" style={{ backgroundColor: 'var(--paper)', borderRadius: 'var(--radius)', padding: '20px', border: '1px solid var(--line)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--subtle)', color: 'var(--muted)', textAlign: 'left' }}>
              <th style={{ paddingBottom: '12px' }}>Stage Item</th>
              <th style={{ paddingBottom: '12px' }}>Category</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Material Cost</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Labor Cost</th>
              <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Total Expense</th>
              <th style={{ paddingBottom: '12px', textAlign: 'center' }}>Status</th>
              {canEdit && <th style={{ paddingBottom: '12px', textAlign: 'right' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filteredCosts.map((row, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid var(--canvas)' }}>
                <td style={{ padding: '14px 0', fontWeight: '600', color: 'var(--ink)' }}>{row.stage}</td>
                <td style={{ padding: '14px 0', color: 'var(--muted)' }}>
                  <span style={{ backgroundColor: 'var(--subtle)', padding: '4px 8px', borderRadius: 'var(--radius)', fontSize: '11px', color: 'var(--muted)', fontWeight: '500' }}>
                    {row.category}
                  </span>
                </td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', color: 'var(--muted)' }}>₹{row.materialCost?.toLocaleString('en-IN')}</td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', color: 'var(--muted)' }}>₹{row.laborCost?.toLocaleString('en-IN')}</td>
                <td className="figure" style={{ padding: '14px 0', textAlign: 'right', fontWeight: '700', color: 'var(--ink)' }}>₹{row.totalCost?.toLocaleString('en-IN')}</td>
                <td style={{ padding: '14px 0', textAlign: 'center' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: row.status === 'Completed' ? 'var(--positive-wash)' : row.status === 'Over Budget' ? 'var(--negative-wash)' : 'var(--accent-wash)',
                    color: row.status === 'Completed' ? 'var(--positive)' : row.status === 'Over Budget' ? 'var(--negative)' : 'var(--accent-ink)'
                  }}>
                    {row.status}
                  </span>
                </td>
                {canEdit && <td style={{ padding: '14px 0', textAlign: 'right' }}><button className="text-button" onClick={() => edit(row)}>Edit</button></td>}
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCosts.length === 0 && (stageCosts.length === 0
          ? <EmptyState title="No expenses recorded">Material and labour costs will appear here.</EmptyState>
          : <EmptyState title="No matching expenses" action={<button className="text-button" onClick={() => { setSearchTerm(''); setCategory(''); }}>Clear filters</button>}>
            Try another stage or category.
          </EmptyState>)}
      </div>
    </div>
  );
}
