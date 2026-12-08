import { CheckCircle2, Clock } from 'lucide-react';

export default function StagesPage({ currentProject }) {
  const stageCosts = currentProject?.stageCosts || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--ink)', margin: 0 }}>Construction Stages</h2>
        <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Lifecycle phase monitoring for {currentProject.name}</span>
      </div>

      <div className="two-column-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        {stageCosts.map((stage, idx) => (
          <div key={idx} style={{ backgroundColor: 'var(--paper)', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                backgroundColor: stage.status === 'Completed' ? 'var(--positive-wash)' : stage.status === 'In Progress' ? 'var(--accent-wash)' : 'var(--negative-wash)',
                padding: '10px',
                borderRadius: 'var(--radius)'
              }}>
                {stage.status === 'Completed' ? <CheckCircle2 size={20} color="var(--positive)" /> : <Clock size={20} color="var(--accent-ink)" />}
              </div>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--ink)', margin: 0 }}>{stage.stage}</h4>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Category: {stage.category}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong className="figure" style={{ fontSize: '14px', color: 'var(--ink)', display: 'block' }}>₹{stage.totalCost?.toLocaleString('en-IN')}</strong>
              <span style={{ fontSize: '11px', fontWeight: '600', color: stage.status === 'Completed' ? 'var(--positive)' : 'var(--accent-ink)' }}>{stage.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
