/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { payoff, readProfile, withLoan, yearlyRate } from '../src/payoff.js';

const debt = (id, balance, minPayment, interestRateMonthly) => ({ id, name: id, type: 'credit_card', balance, minPayment, interestRateMonthly });
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);

test('a debt without interest ends after balance / payment months', () => {
  const plan = payoff([debt('a', 1000, 250, 0)]);
  assert.deepEqual([plan.count, plan.interest, plan.endless], [4, 0, false]);
});

test('interest is added before each payment', () => {
  const plan = payoff([debt('a', 1000, 600, 10)]);
  assert.equal(plan.count, 2);
  near(plan.interest, 150);
  near(plan.months[1].left, 500);
  near(plan.months[2].paid, 550);
});

test('the payment of a closed debt goes to the next one', () => {
  const plan = payoff([debt('a', 100, 50, 0), debt('b', 200, 50, 0)]);
  assert.deepEqual([plan.ends, plan.count], [{ a: 2, b: 3 }, 3]);
});

test('the dear debt first never costs more than the small debt first', () => {
  const debts = [debt('card', 65000, 13000, 4.25), debt('loan', 24000, 2000, 3.1), debt('kmh', 40000, 2000, 5)];
  const rate = payoff(debts, { order: 'rate', budget: 23000 });
  const size = payoff(debts, { order: 'size', budget: 23000 });
  assert.deepEqual([rate.order, size.order], [['kmh', 'card', 'loan'], ['loan', 'kmh', 'card']]);
  assert.ok(rate.interest < size.interest);
  for (const plan of [rate, size]) near(plan.months.reduce((total, month) => total + month.paid, 0), 129000 + plan.interest);
});

test('a payment below the interest never ends and is not shown as a long plan', () => {
  assert.equal(payoff([debt('a', 10000, 100, 5)]).endless, true);
  assert.equal(payoff([]).endless, false);
});

test('a lump sum shortens the plan and the rest is given back', () => {
  const debts = [debt('a', 1000, 600, 10)];
  assert.equal(payoff(debts, { lump: 500 }).count, 1);
  const all = payoff(debts, { lump: 1200 });
  assert.deepEqual([all.count, all.change, all.interest], [0, 200, 0]);
});

test('a loan offer is compared with what the current plan costs', () => {
  const debts = [debt('a', 1000, 600, 10)];
  const dear = withLoan(debts, { amount: 1000, installment: 600, term: 2, budget: 600 });
  assert.deepEqual([dear.cost, dear.uncovered, dear.minimumNow, dear.minimumThen], [200, 0, 600, 600]);
  near(dear.saved, -50);
  near(withLoan(debts, { amount: 1000, installment: 550, term: 2, budget: 600 }).saved, 50);
  near(withLoan(debts, { amount: 400, installment: 210, term: 2, budget: 600 }).uncovered, 600);
});

test('the yearly rate is compounded', () => near(yearlyRate(5), 79.5856));

test('a saved file keeps known fields only and broken files are refused', () => {
  const file = { monthlyNetIncome: 1, monthlyFixedExpenses: 2, emergencyFund: 3, riskTolerance: 'X', debts: [{ ...debt('a', 10, 5, 1), extra: 1 }, debt('closed', 0, 5, 1)] };
  const profile = readProfile(JSON.stringify(file));
  assert.deepEqual(Object.keys(profile), ['monthlyNetIncome', 'monthlyFixedExpenses', 'emergencyFund', 'extraPayment', 'debts']);
  assert.deepEqual(profile.debts.map(({ id, ...rest }) => rest), [{ name: 'a', type: 'credit_card', balance: 10, minPayment: 5, interestRateMonthly: 1 }]);
  for (const text of ['', '{}', 'null', JSON.stringify({ ...file, debts: [{ name: 'a', balance: -1, minPayment: 1, interestRateMonthly: 1 }] }), JSON.stringify({ ...file, emergencyFund: 'x' })]) assert.throws(() => readProfile(text));
});
