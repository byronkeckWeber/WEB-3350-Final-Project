import { Link } from 'react-router-dom';
import { useFinance } from '../context/FinanceContext';
import { categoryRows, formatMoney } from '../utils/finance-utils';
import SummaryBar from '../components/SummaryBar';
import DataGate from '../components/DataGate';

export default function HomePage() {
  const { categories, expenses, totals, loading, error } = useFinance();
  const rows = categoryRows(categories, expenses);

  return (
    <DataGate loading={loading} error={error}>
      <h1>Dashboard</h1>
      <SummaryBar totals={totals} />

      <h2>Overview</h2>
      {rows.length === 0 ? (
        <p>
          No categories yet. <Link to="/budget">Set up your budget</Link> to get started.
        </p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li key={row.id}>
              <label htmlFor={`progress-${row.id}`}>{row.name}</label>{' '}
              <progress id={`progress-${row.id}`} value={row.spent} max={row.allocated || 1} />{' '}
              {formatMoney(row.spent)} / {formatMoney(row.allocated)}
            </li>
          ))}
        </ul>
      )}

      <p>
        <Link to="/expenses">Add an expense</Link> | <Link to="/income">Add income</Link> |{' '}
        <Link to="/budget">Edit budget</Link>
      </p>
    </DataGate>
  );
}
