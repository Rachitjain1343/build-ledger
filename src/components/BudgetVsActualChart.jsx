import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import Panel from './Panel';

export default function BudgetVsActualChart({ data, budget, isLakhs }) {
  const unit = isLakhs ? 'L' : 'Cr';
  const target = budget / (isLakhs ? 100000 : 10000000);
  return (
    <Panel title="Cumulative costs" className="overview-trend">
      <p className="chart-note">Recorded expense sequence · amounts in {isLakhs ? 'lakhs' : 'crores'} · dashed line shows the revised budget</p>
      <div className="overview-chart" role="img" aria-label={'Cumulative recorded costs. Revised budget: ' + target + ' ' + unit + '. Recorded total: ' + data.at(-1)?.ActualSpent + ' ' + unit + '.'}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 15, left: 0, bottom: 8 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="stage" stroke="var(--muted)" fontSize={11} tickLine={false} minTickGap={32} />
            <YAxis stroke="var(--muted)" fontSize={11} unit={unit} domain={[0, Math.max(target, data.at(-1)?.ActualSpent ?? 0, 0.01)]} />
            <Tooltip formatter={value => ['₹' + value + ' ' + unit, 'Recorded costs']} />
            <ReferenceLine y={target} stroke="var(--accent-ink)" strokeDasharray="5 4" />
            <Line type="linear" dataKey="ActualSpent" name="Recorded costs" stroke="var(--positive)" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
