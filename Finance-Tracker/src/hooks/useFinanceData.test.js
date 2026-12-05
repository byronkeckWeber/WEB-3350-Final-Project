import { act, renderHook, waitFor } from '@testing-library/react';
import { useFinanceData } from './useFinanceData';
import { fakeFirebase, logIn } from '../testHelpers';

const DATA = {
  incomes: {
    i1: { type: 'Paycheck', source: 'Matt', amount: 2000, date: '2026-12-01' },
    i2: { type: 'Side income', source: 'Byron', amount: '500', date: '2026-12-02' },
  },
  categories: {
    c1: { name: 'Fuel', allocated: 160 },
  },
  expenses: {
    e1: { categoryId: 'c1', amount: '60', date: '2026-12-01' },
    e2: { categoryId: 'c1', amount: 40.5, date: '2026-12-03' },
  },
};

describe('useFinanceData', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('loads incomes, expenses and categories, and the totals add up correctly', async () => {
    // Arrange
    logIn();
    vi.stubGlobal('fetch', fakeFirebase(DATA));

    // Act
    const { result } = renderHook(() => useFinanceData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Assert
    expect(result.current.incomes).toHaveLength(2);
    expect(result.current.expenses).toHaveLength(2);
    expect(result.current.categories).toHaveLength(1);
    expect(result.current.totals).toEqual({
      totalIncome: 2500,
      totalSpent: 100.5,
      remaining: 2399.5,
      percentSaved: 96,
    });
  });

  test('someone who is not logged in gets empty lists and no request is made', () => {
    // Arrange
    const fetchMock = fakeFirebase(DATA);
    vi.stubGlobal('fetch', fetchMock);

    // Act
    const { result } = renderHook(() => useFinanceData());

    // Assert
    expect(result.current.loading).toBe(false);
    expect(result.current.incomes).toEqual([]);
    expect(result.current.totals.totalIncome).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('adding an expense sends it to Firebase and updates the totals', async () => {
    // Arrange
    logIn();
    const fetchMock = fakeFirebase(DATA);
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useFinanceData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Act
    await act(async () => {
      await result.current.addItem('expenses', { categoryId: 'c1', amount: 99.5 });
    });

    // Assert
    const postCall = fetchMock.mock.calls.find(
      ([, options]) => options?.method === 'POST',
    );
    expect(postCall[0]).toContain('/expenses.json?auth=tok');
    await waitFor(() => expect(result.current.expenses).toHaveLength(3));
    expect(result.current.totals.totalSpent).toBe(200);
  });

  test('updating and deleting an income refreshes the list and the totals', async () => {
    // Arrange
    logIn();
    vi.stubGlobal('fetch', fakeFirebase(DATA));
    const { result } = renderHook(() => useFinanceData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Act
    await act(async () => {
      await result.current.updateItem('incomes', 'i1', { amount: 3000 });
    });

    // Assert
    await waitFor(() => expect(result.current.totals.totalIncome).toBe(3500));

    // Act
    await act(async () => {
      await result.current.deleteItem('incomes', 'i2');
    });

    // Assert
    await waitFor(() => expect(result.current.incomes).toHaveLength(1));
    expect(result.current.totals.totalIncome).toBe(3000);
  });
});
