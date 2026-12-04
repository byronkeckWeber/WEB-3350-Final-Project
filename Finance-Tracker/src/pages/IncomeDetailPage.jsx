import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { formatMoney } from '../utils/finance-utils';
import DataGate from '../components/DataGate';
import IncomeForm from '../components/IncomeForm';

export default function IncomeDetailPage() {
  const { incomeId } = useParams();
  const navigate = useNavigate();
  const { incomes, loading, error, updateItem, deleteItem } = useFinance();
  const [isEditing, setIsEditing] = useState(false);

  const income = incomes.find((i) => i.id === incomeId);

  const handleSave = async (updates) => {
    await updateItem('incomes', incomeId, updates);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await deleteItem('incomes', incomeId);
    navigate('/income');
  };

  return (
    <DataGate loading={loading} error={error}>
      <p><Link to="/income">Back to income</Link></p>

      {!income ? (
        <p role="alert">This income entry could not be found. It may have been deleted.</p>
      ) : isEditing ? (
        <>
          <h1>Edit income</h1>
          <IncomeForm
            initialValues={{
              type: income.type,
              source: income.source,
              date: income.date,
              amount: String(income.amount),
            }}
            submitLabel="Save changes"
            onSubmit={handleSave}
          />
          <button onClick={() => setIsEditing(false)}>Cancel</button>
        </>
      ) : (
        <>
          <h1>Income detail</h1>
          <dl>
            <dt>Type</dt><dd>{income.type}</dd>
            <dt>Source</dt><dd>{income.source}</dd>
            <dt>Date</dt><dd>{income.date}</dd>
            <dt>Amount</dt><dd>{formatMoney(income.amount)}</dd>
          </dl>
          <button onClick={() => setIsEditing(true)}>Edit</button>
          <button onClick={handleDelete}>Delete</button>
        </>
      )}
    </DataGate>
  );
}
