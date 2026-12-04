import { Link } from 'react-router-dom';
import { useForm } from '../hooks/useForm';
import { today } from '../utils/finance-utils';

export default function ExpenseForm({
  categories,
  initialValues = { categoryId: '', date: today(), amount: '' },
  submitLabel = 'Add expense',
  onSubmit,
}) {
  const { values, handleChange } = useForm(initialValues);

  if (categories.length === 0) {
    return (
      <p>
        You need a budget category first. <Link to="/budget">Create one</Link>.
      </p>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ ...values, amount: Number(values.amount) });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="categoryId">Budget category</label>
        <select id="categoryId" name="categoryId" required value={values.categoryId} onChange={handleChange}>
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="date">Date</label>
        <input id="date" name="date" type="date" required value={values.date} onChange={handleChange} />
      </div>
      <div>
        <label htmlFor="amount">Amount</label>
        <input id="amount" name="amount" type="number" min="0.01" step="0.01" required value={values.amount} onChange={handleChange} />
      </div>
      <button type="submit">{submitLabel}</button>
    </form>
  );
}
