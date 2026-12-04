import { useForm } from '../hooks/useForm';

export default function CategoryForm({
  initialValues = { name: '', allocated: '' },
  submitLabel = 'Add category',
  onSubmit,
}) {
  const { values, handleChange } = useForm(initialValues);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ name: values.name.trim(), allocated: Number(values.allocated) });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name">Category name</label>
        <input id="name" name="name" required value={values.name} onChange={handleChange} />
      </div>
      <div>
        <label htmlFor="allocated">Monthly limit</label>
        <input id="allocated" name="allocated" type="number" min="0" step="0.01" required value={values.allocated} onChange={handleChange} />
      </div>
      <button type="submit">{submitLabel}</button>
    </form>
  );
}
