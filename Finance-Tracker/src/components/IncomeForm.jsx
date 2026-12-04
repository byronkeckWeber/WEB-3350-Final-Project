import { useForm } from '../hooks/useForm';
import { today } from '../utils/finance-utils';

const TYPES = ['Paycheck', 'Tax Refund', 'Gift', 'Other'];

export default function IncomeForm({
  initialValues = { type: 'Paycheck', source: '', date: today(), amount: '' },
  submitLabel = 'Add income',
  onSubmit,
}) {
  const { values, handleChange } = useForm(initialValues);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ ...values, amount: Number(values.amount) });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="type">Income type</label>
        <select id="type" name="type" value={values.type} onChange={handleChange}>
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="source">Income source</label>
        <input id="source" name="source" required value={values.source} onChange={handleChange} />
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
