import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { categoryRows, formatMoney } from '../utils/finance-utils';
import SummaryBar from '../components/SummaryBar';
import CategoryTable from '../components/CategoryTable';
import DataGate from '../components/DataGate';
import Modal from '../components/Modal';
import ExpenseForm from '../components/ExpenseForm';

export default function ExpensesPage() {
  const { categories, expenses, totals, loading, error, addItem } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const rows = categoryRows(categories, expenses);

  const handleAdd = async (expense) => {
    await addItem('expenses', expense);
    setShowModal(false);
  };

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || 'Unknown';

  return (
    <DataGate loading={loading} error={error}>
      <h1>Expenses</h1>
      <CategoryTable rows={rows} />

      <button onClick={() => setShowModal(true)}>Add Expense</button>
      {showModal && (
        <Modal title="Add Expense" onClose={() => setShowModal(false)}>
          <ExpenseForm categories={categories} onSubmit={handleAdd} />
        </Modal>
      )}

      <h2>All expenses</h2>
      {expenses.length === 0 ? (
        <p>No expenses recorded yet.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Category</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {expenses.map((e) => (
              <tr key={e.id}>
                <td>{e.date}</td>
                <td><Link to={`/expenses/${e.id}`}>{categoryName(e.categoryId)}</Link></td>
                <td>{formatMoney(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <SummaryBar totals={totals} />
    </DataGate>
  );
}
