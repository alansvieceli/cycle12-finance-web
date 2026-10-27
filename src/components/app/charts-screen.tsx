import { createProjectionMonths } from '@/domain/calculations';
import {
  buildCurrentMonthCategoryChartData,
  buildMonthlyCommitmentChartData,
  buildSurplusShortfallChartData,
} from '@/domain/chart-data';
import {
  formatMonthLabel,
  maskCurrency,
  percentageFormatter,
} from '@/domain/formatters';
import {
  toSubscriptionChartPoints,
  toSubscriptionGroupChartPoints,
} from '@/domain/subscriptions';
import type { FinanceState } from '@/domain/types';

type ChartsScreenProps = { state: FinanceState; valuesHidden: boolean };

export function ChartsScreen({ state, valuesHidden }: ChartsScreenProps) {
  const months = createProjectionMonths(
    new Date(state.settings.windowStartYear, state.settings.windowStartMonth - 1, 1),
    state.settings.summaryVisibleMonthCount,
  );
  const commitment = buildMonthlyCommitmentChartData(state, months);
  const balance = buildSurplusShortfallChartData(state, months);
  const categories = buildCurrentMonthCategoryChartData(state, months[0]);
  const subscriptionGroups = toSubscriptionGroupChartPoints(state.subscriptions);
  const subscriptions = toSubscriptionChartPoints(state.subscriptions);
  const formatCurrency = (value: number | null) =>
    value === null ? '—' : maskCurrency(value, valuesHidden);

  return (
    <div className="workspace-main charts-main">
      <div className="summary-heading">
        <h1>Gráficos</h1>
        <p>{formatMonthLabel(months[0].year, months[0].month)}</p>
      </div>
      <div className="charts-grid">
        <ChartList
          formatValue={(value) =>
            value === null ? '—' : percentageFormatter.format(value)
          }
          points={commitment.map((point) => ({
            label: point.label,
            value: point.percentage,
          }))}
          title="Comprometimento mensal"
        />
        <ChartList
          formatValue={formatCurrency}
          points={balance.map((point) => ({ label: point.label, value: point.value }))}
          title="Saldo mensal"
        />
        <ChartList
          formatValue={formatCurrency}
          points={categories.map((point) => ({
            label: point.label,
            value: point.value,
          }))}
          title="Gastos por categoria"
        />
        <ChartList
          formatValue={formatCurrency}
          points={subscriptionGroups.map((point) => ({
            label: point.label,
            value: point.value,
          }))}
          title="Assinaturas por grupo"
        />
      </div>
      <ChartList
        formatValue={formatCurrency}
        points={subscriptions.map((point) => ({
          label: point.label,
          value: point.value,
        }))}
        title="Assinaturas"
      />
    </div>
  );
}

type ChartListProps = {
  formatValue: (value: number | null) => string;
  points: { label: string; value: number | null }[];
  title: string;
};

function ChartList({ formatValue, points, title }: ChartListProps) {
  const maximum = Math.max(...points.map((point) => Math.abs(point.value ?? 0)), 1);

  return (
    <section className="summary-panel chart-list">
      <h2>{title}</h2>
      {points.length === 0 ? (
        <p className="empty-chart">Sem dados para exibir.</p>
      ) : (
        <div aria-label={`Gráfico de ${title}`} className="chart-bars" role="img">
          <ul>
            {points.map((point) => (
              <li key={point.label}>
                <span>{point.label}</span>
                <i>
                  <b
                    className={
                      point.value !== null && point.value < 0 ? 'negative-bar' : ''
                    }
                    style={{
                      width: `${(Math.abs(point.value ?? 0) / maximum) * 100}%`,
                    }}
                  />
                </i>
                <strong>{formatValue(point.value)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
