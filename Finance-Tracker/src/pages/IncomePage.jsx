import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { formatMoney } from '../utils/finance-utils';
import SummaryBar from '../components/SummaryBar';
import DataGate from '../components/DataGate';
import Modal from '../components/Modal';
import IncomeForm from '../components/IncomeForm';

export default function IncomePage() {
  const { incomes, totals, loading, error, addItem, deleteItem } = useFinance();
  const [showModal, setShowModal] = useState(false);

  const handleAdd = async (income) => {
    await addItem('incomes', income);
    setShowModal(false);
  };

  return (
    <DataGate loading={loading} error={error}>
      <h1>Income</h1>

      {incomes.length === 0 ? (
        <p>No income recorded yet.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Income Type</th><th>Income Source</th><th>Date</th><th>Amount</th><th>Delete</th></tr>
          </thead>
          <tbody>
            {incomes.map((income) => (
              <tr key={income.id}>
                <td><Link to={`/income/${income.id}`}>{income.type}</Link></td>
                <td>{income.source}</td>
                <td>{income.date}</td>
                <td>{formatMoney(income.amount)}</td>
                <td>
                  <button aria-label={`Delete ${income.type} from ${income.source}`} onClick={() => deleteItem('incomes', income.id)}>X</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button onClick={() => setShowModal(true)}>Add Income</button>
      {showModal && (
        <Modal title="Add Income" onClose={() => setShowModal(false)}>
          <IncomeForm onSubmit={handleAdd} />
        </Modal>
      )}

      <SummaryBar totals={totals} />
    </DataGate>
  );
}
