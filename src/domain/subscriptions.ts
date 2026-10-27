import { type CategoryChartPoint, CHART_PALETTE } from './chart-data';
import type { Subscription } from './types';

const MONTHS_IN_YEAR = 12;
export const UNTAGGED_SUBSCRIPTION_GROUP = 'Outros';
export type SubscriptionGroup = {
  tag: string;
  subscriptions: Subscription[];
  total: number;
};

export function groupSubscriptionsByTag(
  subscriptions: Subscription[],
): SubscriptionGroup[] {
  const byTag = new Map<string, Subscription[]>();
  for (const subscription of subscriptions) {
    const tag = subscription.tag?.trim() || UNTAGGED_SUBSCRIPTION_GROUP;
    byTag.set(tag, [...(byTag.get(tag) ?? []), subscription]);
  }
  return [...byTag.entries()]
    .map(([tag, members]) => ({
      subscriptions: [...members].sort((a, b) => b.amount - a.amount),
      tag,
      total: members.reduce((sum, subscription) => sum + subscription.amount, 0),
    }))
    .sort((a, b) => b.total - a.total);
}

export function calculateSubscriptionsMonthlyTotal(subscriptions: Subscription[]) {
  return subscriptions.reduce((total, subscription) => total + subscription.amount, 0);
}

export function calculateSubscriptionsYearlyTotal(subscriptions: Subscription[]) {
  return calculateSubscriptionsMonthlyTotal(subscriptions) * MONTHS_IN_YEAR;
}

export function calculateSubscriptionsSalaryShare(
  monthlyTotal: number,
  monthlySalary: number,
) {
  return monthlySalary > 0 ? monthlyTotal / monthlySalary : null;
}

export function toSubscriptionChartPoints(
  subscriptions: Subscription[],
): CategoryChartPoint[] {
  return groupSubscriptionsByTag(
    subscriptions.filter((subscription) => subscription.amount > 0),
  )
    .flatMap((group) => group.subscriptions)
    .map((subscription, index) => ({
      categoryId: subscription.id,
      color: subscription.color ?? CHART_PALETTE[index % CHART_PALETTE.length],
      label: subscription.name,
      value: subscription.amount,
    }));
}

export function toSubscriptionGroupChartPoints(
  subscriptions: Subscription[],
): CategoryChartPoint[] {
  return groupSubscriptionsByTag(
    subscriptions.filter((subscription) => subscription.amount > 0),
  ).map((group, index) => ({
    categoryId: group.tag,
    color: CHART_PALETTE[index % CHART_PALETTE.length],
    label: group.tag,
    value: group.total,
  }));
}
