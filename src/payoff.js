/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const LIMIT = 600; // 50 years: whatever is open after that never ends
const KURUS = 0.005;
const sum = (list, key) => list.reduce((total, item) => total + item[key], 0);

export const minimums = (debts) => sum(debts, 'minPayment');
export const balances = (debts) => sum(debts, 'balance');
export const yearlyRate = (monthly) => ((1 + monthly / 100) ** 12 - 1) * 100;

const ORDERS = {
  rate: (a, b) => b.interestRateMonthly - a.interestRateMonthly || a.balance - b.balance,
  size: (a, b) => a.balance - b.balance || b.interestRateMonthly - a.interestRateMonthly
};

/**
 * Month by month: interest is added, every debt gets its minimum, the rest of the budget goes to the first open debt.
 * The payment of a closed debt stays in the budget, which is what makes both methods work.
 */
export function payoff(debts, { order = 'rate', budget = minimums(debts), lump = 0 } = {}) {
  const open = debts.filter((debt) => debt.balance > 0).map((debt) => ({ ...debt })).sort(ORDERS[order]);
  const months = [];
  const ends = {};
  const pay = (debt, amount, month) => {
    const paid = Math.min(Math.max(amount, 0), debt.balance);
    debt.balance -= paid;
    month.paid += paid;
    month.payments[debt.id] = (month.payments[debt.id] ?? 0) + paid;
    if (debt.balance < KURUS) { debt.balance = 0; ends[debt.id] ??= months.length; }
    return paid;
  };

  const start = { paid: 0, interest: 0, payments: {} };
  for (const debt of open) lump -= pay(debt, lump, start);
  months.push({ ...start, left: balances(open) });

  while (balances(open) > 0 && months.length <= LIMIT) {
    const month = { paid: 0, interest: 0, payments: {} };
    const due = open.filter((debt) => debt.balance > 0);
    for (const debt of due) {
      const added = debt.balance * debt.interestRateMonthly / 100;
      debt.balance += added;
      month.interest += added;
    }
    let left = budget;
    for (const debt of due) left -= pay(debt, Math.min(debt.minPayment, left), month);
    for (const debt of due) left -= pay(debt, left, month);
    months.push({ ...month, left: balances(open) });
  }
  return { order: open.map((debt) => debt.id), months, ends, count: months.length - 1, interest: sum(months, 'interest'), endless: balances(open) > 0, change: Math.max(0, lump) };
}

/** A loan offer used to close debts. Its installment comes out of the same monthly budget. */
export function withLoan(debts, { amount, installment, term, order, budget }) {
  const now = payoff(debts, { order, budget });
  const rest = payoff(debts, { order, budget: budget - installment, lump: amount });
  const open = debts.filter((debt) => !(rest.ends[debt.id] === 0));
  const cost = installment * term - amount;
  return { cost, now, rest, saved: now.interest - rest.interest - cost, uncovered: rest.months[0].left, minimumNow: minimums(debts), minimumThen: minimums(open) + installment };
}

const positive = (value) => Number.isFinite(value) && value >= 0;

/** A saved file comes from outside, so only known fields with sane values get in. */
export function readProfile(text) {
  const { monthlyNetIncome, monthlyFixedExpenses, emergencyFund, extraPayment = 0, debts } = JSON.parse(text);
  const sane = [monthlyNetIncome, monthlyFixedExpenses, emergencyFund, extraPayment].every(positive) && Array.isArray(debts)
    && debts.every((debt) => typeof debt?.name === 'string' && [debt.balance, debt.minPayment, debt.interestRateMonthly].every(positive) && debt.interestRateMonthly <= 100);
  if (!sane) throw new Error('not a payoff file');
  return {
    monthlyNetIncome, monthlyFixedExpenses, emergencyFund, extraPayment,
    debts: debts.filter((debt) => debt.balance > 0).slice(0, 50).map(({ name, type, balance, minPayment, interestRateMonthly }) => ({ id: crypto.randomUUID(), name: name.slice(0, 60), type: String(type), balance, minPayment, interestRateMonthly }))
  };
}
