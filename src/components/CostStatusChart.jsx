export default function CostStatusChart({ spent, budget, spentLabel, balanceLabel, overBudget }) {
  const percentage = budget > 0 ? spent / budget * 100 : null;
  const label = percentage === null ? 'No revised budget set' : new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(percentage) + '% utilised';

  return (
    <section className="panel utilisation" aria-labelledby="utilisation-title">
      <div className="utilisation-heading">
        <h2 id="utilisation-title">Budget utilisation</h2>
        <strong className={'figure ' + (overBudget ? 'is-negative' : 'is-positive')}>{label}</strong>
      </div>
      <div className={'utilisation-track ' + (overBudget ? 'utilisation-over' : '')} aria-hidden="true">
        <span style={{ width: Math.min(percentage ?? (spent > 0 ? 100 : 0), 100) + '%' }} />
      </div>
      <div className="utilisation-labels figure">
        <span>{spentLabel} spent</span>
        <span className={overBudget ? 'is-negative' : 'is-positive'}>{overBudget ? balanceLabel.replace('-', '') + ' over budget' : balanceLabel + ' available'}</span>
      </div>
    </section>
  );
}
