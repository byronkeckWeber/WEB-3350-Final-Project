import { useState, useEffect } from 'react';
import { getAuthToken } from '../utils/auth-utils';

const DB_URL = 'https://web3350-final-project-f0df8-default-rtdb.firebaseio.com';

const toArray = (obj) =>
  obj ? Object.entries(obj).map(([id, val]) => ({ id, ...val })) : [];

export function useFinanceData() {
  const token = getAuthToken();
  const isAuthenticated = Boolean(token && token !== 'EXPIRED');

  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(isAuthenticated);

  const fetchData = async () => {
    if (!isAuthenticated) return;
    const response = await fetch(`${DB_URL}/.json?auth=${token}`);
    const data = (await response.json()) || {};

    setIncomes(toArray(data.incomes));
    setCategories(toArray(data.categories));
    setExpenses(toArray(data.expenses));
    setLoading(false);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;

    async function load() {
      const response = await fetch(`${DB_URL}/.json?auth=${token}`);
      const data = (await response.json()) || {};

      if (!ignore) {
        setIncomes(toArray(data.incomes));
        setCategories(toArray(data.categories));
        setExpenses(toArray(data.expenses));
        setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [isAuthenticated, token]);

  const addItem = async (type, item) => {
    if (!isAuthenticated) return;

    await fetch(`${DB_URL}/${type}.json?auth=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    await fetchData();
  };

  const updateItem = async (type, id, updates) => {
    if (!isAuthenticated) return;

    await fetch(`${DB_URL}/${type}/${id}.json?auth=${token}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    await fetchData();
  };

  const deleteItem = async (type, id) => {
    if (!isAuthenticated) return;

    await fetch(`${DB_URL}/${type}/${id}.json?auth=${token}`, {
      method: 'DELETE',
    });
    await fetchData();
  };

  const totalIncome = incomes.reduce((sum, i) => sum + Number(i.amount || 0), 0);
  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const remaining = totalIncome - totalSpent;
  const percentSaved =
    totalIncome > 0 ? Math.round((remaining / totalIncome) * 100) : 0;

  return {
    incomes,
    categories,
    expenses,
    loading,
    totals: { totalIncome, totalSpent, remaining, percentSaved },
    addItem,
    updateItem,
    deleteItem,
  };
}
