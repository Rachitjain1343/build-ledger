import Panel from './Panel';
import EmptyState from './EmptyState';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const recordedDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function DashboardTables({ project, onRecordExpense, onOpenLedger, onOpenContracts }) {
  const recentExpenses = project.stageCosts.slice(-6).reverse();
  const revision = project.budget - project.initialBudget;
  const revisionLabel = (revision > 0 ? '+' : '') + money.format(revision);

  return (
    <div className="overview-panels">
      <Panel title="Recent transactions" action={recentExpenses.length > 0 && <button className="text-button" onClick={onOpenLedger}>Open ledger</button>}>
        {recentExpenses.length === 0 ? (
          <EmptyState title="No expenses recorded" action={onRecordExpense && <button className="secondary-button" onClick={onRecordExpense}>Record expense</button>}>
            {onRecordExpense ? 'Add the first material or labour cost to start tracking spend.' : 'Recorded costs will appear here when added by your project team.'}
          </EmptyState>
        ) : (
          <div className="table-scroll recent-table" tabIndex={0} role="region" aria-label="Recent transactions">
            <table>
              <thead><tr><th scope="col">Stage or item</th><th scope="col">Recorded</th><th scope="col">Amount</th></tr></thead>
              <tbody>
                {recentExpenses.map(expense => (
                  <tr key={expense.id}>
                    <td><strong>{expense.stage}</strong><small>{expense.category}</small></td>
                    <td>{expense.createdAt ? recordedDate.format(new Date(expense.createdAt)) : '—'}</td>
                    <td className="figure">{money.format(expense.totalCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Panel title="Project summary">
        <dl className="summary-list">
          <div><dt>Budget revision</dt><dd className="figure">{revisionLabel}</dd></div>
          <div><dt>Active teams</dt><dd className="figure">{project.contractors}</dd></div>
          <div><dt>Recorded spend</dt><dd className="figure">{project.totalSpentToDate}</dd></div>
          <div><dt>Budget status</dt><dd className={project.statusBadge === 'Over Budget' ? 'is-negative' : 'is-positive'}>{project.statusBadge}</dd></div>
        </dl>
      </Panel>
      {project.upcomingPayments.length > 0 && (
        <Panel title="Pending payments" className="overview-payments" action={<button className="text-button" onClick={onOpenContracts}>View contracts</button>}>
          <ul className="payment-list">
            {project.upcomingPayments.map((payment, index) => (
              <li key={index}><div><strong>{payment.item}</strong><small>{payment.vendor} · {payment.dueDate}</small></div><strong className="figure">{payment.balanceDue}</strong></li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
