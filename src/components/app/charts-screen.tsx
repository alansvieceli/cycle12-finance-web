import type { CSSProperties, ReactNode } from 'react';
import { createProjectionMonths } from '@/domain/calculations';
import {
  buildCurrentMonthCategoryChartData,
  buildMonthlyCommitmentChartData,
  buildSurplusShortfallChartData,
  calculateBalanceTotal,
  calculateNegativeBalanceTotal,
} from '@/domain/chart-data';
import {
  formatMonthLabel,
  maskCurrency,
  percentageFormatter,
} from '@/domain/formatters';
import {
  calculateSubscriptionsMonthlyTotal,
  calculateSubscriptionsSalaryShare,
  calculateSubscriptionsYearlyTotal,
  toSubscriptionChartPoints,
  toSubscriptionGroupChartPoints,
} from '@/domain/subscriptions';
import type { FinanceState } from '@/domain/types';

type ChartsScreenProps = { state: FinanceState; valuesHidden: boolean };
type Formatter = (value: number | null) => string;
type Point = { color?: string; key: string; label: string; value: number };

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
  const monthlyTotal = calculateSubscriptionsMonthlyTotal(state.subscriptions);
  const salaryShare = calculateSubscriptionsSalaryShare(
    monthlyTotal,
    state.settings.monthlySalary,
  );
  const goal = state.settings.commitmentGoal;
  const formatCurrency: Formatter = (value) =>
    value === null ? '—' : maskCurrency(value, valuesHidden);
  // 10% headroom keeps the goal marker inside the track when it is the largest value.
  const commitmentScale =
    1.1 *
    Math.max(...commitment.map((point) => point.percentage ?? 0), goal / 100, 0.01);

  return (
    <div className="workspace-main charts-main">
      <div className="summary-heading">
        <h1>Gráficos</h1>
        <p>{formatMonthLabel(months[0].year, months[0].month)}</p>
      </div>
      <div className="charts-grid">
        <ChartPanel title="Comprometimento mensal">
          <div aria-label="Gráfico de Comprometimento mensal" role="img">
            <ul className="bar-list">
              {commitment.map((point) => (
                <li key={point.key}>
                  <span className="bar-label">{point.label}</span>
                  <i className="bar-track">
                    <b
                      className="bar-fill"
                      style={{
                        background: point.color === '#F5F7FA' ? undefined : point.color,
                        width: `${((point.percentage ?? 0) / commitmentScale) * 100}%`,
                      }}
                    />
                    {goal > 0 ? (
                      <span
                        className="goal-marker"
                        style={{ left: `${(goal / 100 / commitmentScale) * 100}%` }}
                      />
                    ) : null}
                  </i>
                  <strong>
                    {point.percentage === null
                      ? '—'
                      : percentageFormatter.format(point.percentage)}
                  </strong>
                </li>
              ))}
            </ul>
          </div>
          {goal > 0 ? <p className="chart-legend">| meta {goal}%</p> : null}
        </ChartPanel>
        <ChartPanel title="Saldo mensal">
          <dl className="chart-stats">
            <div>
              <dt>Saldo do período</dt>
              <dd>{formatCurrency(calculateBalanceTotal(balance))}</dd>
            </div>
            <div>
              <dt>Soma dos negativos</dt>
              <dd className="negative">
                {formatCurrency(calculateNegativeBalanceTotal(balance))}
              </dd>
            </div>
          </dl>
          <DivergingList formatValue={formatCurrency} points={balance} />
        </ChartPanel>
        <ChartPanel title="Gastos por categoria">
          <BarList
            formatValue={formatCurrency}
            points={categories.map((point) => ({ ...point, key: point.categoryId }))}
          />
        </ChartPanel>
        <ChartPanel title="Assinaturas por grupo">
          <dl className="chart-stats">
            <div>
              <dt>Por mês</dt>
              <dd>{formatCurrency(monthlyTotal)}</dd>
            </div>
            <div>
              <dt>Por ano</dt>
              <dd>
                {formatCurrency(calculateSubscriptionsYearlyTotal(state.subscriptions))}
              </dd>
            </div>
          </dl>
          <DonutChart
            formatValue={formatCurrency}
            points={subscriptionGroups.map((point) => ({
              ...point,
              key: point.categoryId,
            }))}
          />
          <p className="chart-legend">
            {salaryShare === null
              ? 'Defina o salário em Ajustes para ver o peso no salário.'
              : `Equivale a ${percentageFormatter.format(salaryShare)} do salário.`}
          </p>
        </ChartPanel>
      </div>
      <ChartPanel title="Assinaturas">
        <dl className="chart-stats">
          <div>
            <dt>Por mês</dt>
            <dd>{formatCurrency(monthlyTotal)}</dd>
          </div>
        </dl>
        <DonutChart
          formatValue={formatCurrency}
          points={subscriptions.map((point) => ({ ...point, key: point.categoryId }))}
        />
      </ChartPanel>
    </div>
  );
}

function ChartPanel({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="summary-panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

type ListProps = { formatValue: Formatter; points: Point[] };

function BarList({ formatValue, points }: ListProps) {
  if (points.length === 0) return <EmptyChart />;
  const maximum = Math.max(...points.map((point) => Math.abs(point.value)), 1);
  return (
    <ul className="bar-list">
      {points.map((point) => (
        <li key={point.key}>
          <span
            className="bar-label dotted"
            style={{ '--dot': point.color } as CSSProperties}
          >
            {point.label}
          </span>
          <i className="bar-track">
            <b
              className="bar-fill"
              style={{
                background: point.color,
                width: `${(Math.abs(point.value) / maximum) * 100}%`,
              }}
            />
          </i>
          <strong>{formatValue(point.value)}</strong>
        </li>
      ))}
    </ul>
  );
}

function DivergingList({ formatValue, points }: ListProps) {
  if (points.length === 0) return <EmptyChart />;
  const maximum = Math.max(...points.map((point) => Math.abs(point.value)), 1);
  return (
    <ul aria-label="Gráfico de Saldo mensal" className="bar-list">
      {points.map((point) => (
        <li key={point.key}>
          <span className="bar-label">{point.label}</span>
          <i className="bar-track diverging">
            <b
              className={`bar-fill ${point.value < 0 ? 'negative-bar' : 'positive-bar'}`}
              style={{ width: `${(Math.abs(point.value) / maximum) * 50}%` }}
            />
          </i>
          <strong className={point.value < 0 ? 'negative' : 'positive'}>
            {formatValue(point.value)}
          </strong>
        </li>
      ))}
    </ul>
  );
}

type DonutProps = { formatValue: Formatter; points: Required<Point>[] };

function DonutChart({ formatValue, points }: DonutProps) {
  const total = points.reduce((sum, point) => sum + point.value, 0);
  if (total <= 0) return <EmptyChart />;
  let start = 0;
  const slices = points.map((point) => {
    const end = start + (point.value / total) * 100;
    const slice = `${point.color} ${start}% ${end}%`;
    start = end;
    return slice;
  });
  return (
    <div className="donut-layout">
      <div
        aria-hidden="true"
        className="donut"
        style={{ background: `conic-gradient(${slices.join(', ')})` }}
      />
      <ul className="donut-legend">
        {points.map((point) => (
          <li key={point.key} style={{ '--dot': point.color } as CSSProperties}>
            <span>{point.label}</span>
            <strong>{formatValue(point.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyChart() {
  return <p className="empty-chart">Sem dados para exibir.</p>;
}
