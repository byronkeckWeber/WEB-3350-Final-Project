import {
  calcTotals,
  categoryRows,
  formatMoney,
  round2,
  sumRows,
  toNumber,
} from './finance-utils';

describe('calcTotals', () => {
  test('income, spending, remaining and percent saved add up correctly', () => {
    // Arrange
    const incomes = [{ amount: 2000 }, { amount: '500' }];
    const expenses = [{ amount: '60' }, { amount: 40.5 }];

    // Act
    const totals = calcTotals(incomes, expenses);

    // Assert
    expect(totals).toEqual({
      totalIncome: 2500,
      totalSpent: 100.5,
      remaining: 2399.5,
      percentSaved: 96,
    });
  });

  test('decimal amounts do not leave floating point noise', () => {
    // Arrange
    const incomes = [{ amount: 0.1 }, { amount: 0.2 }];
    const expenses = [{ amount: 10.1 }, { amount: 20.2 }];

    // Act
    const totals = calcTotals(incomes, expenses);

    // Assert
    expect(totals.totalIncome).toBe(0.3);
    expect(totals.totalSpent).toBe(30.3);
    expect(totals.remaining).toBe(-30);
  });

  test('with no income the percent saved is 0 instead of a huge negative number', () => {
    // Arrange / Act
    const totals = calcTotals([], [{ amount: 25 }]);

    // Assert
    expect(totals.percentSaved).toBe(0);
    expect(totals.remaining).toBe(-25);
  });

  test('spending more than the income gives a negative percent saved', () => {
    // Arrange / Act
    const totals = calcTotals([{ amount: 100 }], [{ amount: 150 }]);

    // Assert
    expect(totals.percentSaved).toBe(-50);
  });

  test('empty lists give all zeros', () => {
    // Arrange / Act
    const totals = calcTotals([], []);

    // Assert
    expect(totals).toEqual({
      totalIncome: 0,
      totalSpent: 0,
      remaining: 0,
      percentSaved: 0,
    });
  });
});

describe('categoryRows and sumRows', () => {
  const categories = [
    { id: 'c1', name: 'Fuel', allocated: '100' },
    { id: 'c2', name: 'Groceries', allocated: 300 },
    { id: 'c3', name: 'Fun', allocated: 50 },
  ];
  const expenses = [
    { categoryId: 'c1', amount: 40 },
    { categoryId: 'c1', amount: '20.25' },
    { categoryId: 'c2', amount: 120 },
    { categoryId: 'deleted-category', amount: 999 },
  ];

  test('each category gets what was spent on it and what is left of its limit', () => {
    // Arrange / Act
    const rows = categoryRows(categories, expenses);

    // Assert
    expect(rows).toEqual([
      { id: 'c1', name: 'Fuel', allocated: 100, spent: 60.25, remaining: 39.75 },
      { id: 'c2', name: 'Groceries', allocated: 300, spent: 120, remaining: 180 },
      { id: 'c3', name: 'Fun', allocated: 50, spent: 0, remaining: 50 },
    ]);
  });

  test('a category that is over its limit shows a negative remaining amount', () => {
    // Arrange / Act
    const [row] = categoryRows(
      [{ id: 'c1', name: 'Fuel', allocated: 50 }],
      [{ categoryId: 'c1', amount: 80 }],
    );

    // Assert
    expect(row.remaining).toBe(-30);
  });

  test('the table total adds up every row', () => {
    // Arrange
    const rows = categoryRows(categories, expenses);

    // Act
    const total = sumRows(rows);

    // Assert
    expect(total).toEqual({ allocated: 450, spent: 180.25, remaining: 269.75 });
  });
});

describe('number helpers', () => {
  test('formatMoney always shows a dollar sign and two decimals', () => {
    // Arrange / Act / Assert
    expect(formatMoney(5)).toBe('$5.00');
    expect(formatMoney('12.5')).toBe('$12.50');
    expect(formatMoney(undefined)).toBe('$0.00');
  });

  test('toNumber turns bad values into 0 and round2 rounds to cents', () => {
    // Arrange / Act / Assert
    expect(toNumber('abc')).toBe(0);
    expect(toNumber('42')).toBe(42);
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(10.555)).toBe(10.56);
  });
});
