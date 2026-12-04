export const toNumber = (value) => Number(value) || 0;

// Avoids floating point noise pls don't change
export const round2 = (n) => Math.round(n * 100) / 100;

export const formatMoney = (n) => `$${toNumber(n).toFixed(2)}`;

export const today = () => new Date().toISOString().slice(0, 10);

export function calcTotals(incomes, expenses) {
  const totalIncome = round2(incomes.reduce((s, i) => s + toNumber(i.amount), 0));
  const totalSpent = round2(expenses.reduce((s, e) => s + toNumber(e.amount), 0));
  const remaining = round2(totalIncome - totalSpent);
  const percentSaved =
    totalIncome > 0 ? Math.round((remaining / totalIncome) * 100) : 0;
  return { totalIncome, totalSpent, remaining, percentSaved };
}

export function categoryRows(categories, expenses) {
  return categories.map((c) => {
    const allocated = toNumber(c.allocated);
    const spent = round2(
      expenses
        .filter((e) => e.categoryId === c.id)
        .reduce((s, e) => s + toNumber(e.amount), 0),
    );
    return { ...c, allocated, spent, remaining: round2(allocated - spent) };
  });
}

export function sumRows(rows) {
  const allocated = round2(rows.reduce((s, r) => s + r.allocated, 0));
  const spent = round2(rows.reduce((s, r) => s + r.spent, 0));
  return { allocated, spent, remaining: round2(allocated - spent) };
}
