export default function StatCard({ title, value, subtext }) {
  return (
    <div className="metric">
      <dt>{title}</dt>
      <dd className="figure">{value}</dd>
      {subtext && <dd className="metric-note">{subtext}</dd>}
    </div>
  );
}
