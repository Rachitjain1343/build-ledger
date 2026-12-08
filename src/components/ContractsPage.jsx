import { FileText, Calendar } from 'lucide-react';

export default function ContractsPage({ currentProject }) {
  const upcomingPayments = currentProject?.upcomingPayments || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>Vendor Contracts & Agreements</h2>
        <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Active vendor billing and payout schedules for {currentProject.name}</span>
      </div>

      {upcomingPayments.length === 0 && <p className="empty-state">No contractor payments are scheduled for this project.</p>}
      <div className="two-column-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        {upcomingPayments.map((contract, idx) => (
          <div key={idx} style={{ backgroundColor: 'var(--paper)', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ backgroundColor: 'var(--accent-wash)', padding: '10px', borderRadius: 'var(--radius)' }}>
                  <FileText size={20} color="var(--accent-ink)" />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>{contract.item}</h4>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Vendor: {contract.vendor}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', backgroundColor: 'var(--canvas)', borderRadius: 'var(--radius)', fontSize: '12px' }}>
              <div>
                <span style={{ color: 'var(--muted)', display: 'block' }}>Advance Paid</span>
                <strong className="figure" style={{ color: 'var(--positive)' }}>{contract.advancePaid}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: 'var(--muted)', display: 'block' }}>Balance Due</span>
                <strong className="figure" style={{ color: 'var(--negative)' }}>{contract.balanceDue}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)' }}>
              <Calendar size={14} /> Schedule: {contract.dueDate}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
