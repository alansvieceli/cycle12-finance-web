import { expect, test } from 'vitest';
import {
  calculateSubscriptionsMonthlyTotal,
  calculateSubscriptionsSalaryShare,
  calculateSubscriptionsYearlyTotal,
  groupSubscriptionsByTag,
  toSubscriptionChartPoints,
  toSubscriptionGroupChartPoints,
  UNTAGGED_SUBSCRIPTION_GROUP,
} from './subscriptions';

test('groups subscriptions and keeps them outside account calculations', () => {
  const subscriptions = [
    { amount: 50, id: 'netflix', name: 'Netflix', tag: ' Streaming ' },
    { amount: 30, id: 'music', name: 'Música' },
  ];
  expect(calculateSubscriptionsMonthlyTotal(subscriptions)).toBe(80);
  expect(groupSubscriptionsByTag(subscriptions).map((group) => group.tag)).toEqual([
    'Streaming',
    UNTAGGED_SUBSCRIPTION_GROUP,
  ]);
  expect(calculateSubscriptionsYearlyTotal(subscriptions)).toBe(960);
  expect(calculateSubscriptionsSalaryShare(80, 0)).toBeNull();
  expect(calculateSubscriptionsSalaryShare(80, 800)).toBe(0.1);
  expect(
    toSubscriptionChartPoints([
      { amount: 0, id: 'free', name: 'Grátis' },
      { amount: 10, color: '#abc', id: 'paid', name: 'Pago' },
    ]),
  ).toEqual([{ categoryId: 'paid', color: '#abc', label: 'Pago', value: 10 }]);
  expect(toSubscriptionGroupChartPoints(subscriptions)).toHaveLength(2);
});
