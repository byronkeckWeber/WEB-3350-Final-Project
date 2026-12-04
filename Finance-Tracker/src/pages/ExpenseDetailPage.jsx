import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { formatMoney } from '../utils/finance-utils';
import DataGate from '../components/DataGate';
import ExpenseForm from '../components/ExpenseForm';

export default function ExpenseDetailPage() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const { expenses, categories, loading, error, updateItem, deleteItem } = useFinance();
  const [isEditing, setIsEditing] = useState(false);

  const expense = expenses.find((e) => e.id === expenseId);

  const handleSave = async (updates) => {
    await updateItem('expenses', expenseId, updates);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await deleteItem('expenses', expenseId);
    navigate('/expenses');
  };

  return (
    <DataGate loading={loading} error={error}>
      <p><Link to="/expenses">Back to expenses</Link></p>

      {!expense ? (
        <p role="alert">This expense could not be found. It may have been deleted.</p>
      ) : isEditing ? (
        <>
          <h1>Edit expense</h1>
          <ExpenseForm
            categories={categories}
            initialValues={{
              categoryId: expense.categoryId,
              date: expense.date,
              amount: String(expense.amount),
            }}
            submitLabel="Save changes"
            onSubmit={handleSave}
          />
          <button onClick={() => setIsEditing(false)}>Cancel</button>
        </>
      ) : (
        <>
          <h1>Expense detail</h1>
          <dl>
            <dt>Category</dt>
            <dd>{categories.find((c) => c.id === expense.categoryId)?.name || 'Unknown'}</dd>
            <dt>Date</dt>
            <dd>{expense.date}</dd>
            <dt>Amount</dt>
            <dd>{formatMoney(expense.amount)}</dd>
          </dl>
          <button onClick={() => setIsEditing(true)}>Edit</button>
          <button onClick={handleDelete}>Delete</button>
        </>
      )}
    </DataGate>
  );
}
