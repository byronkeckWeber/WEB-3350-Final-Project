import { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { categoryRows } from '../utils/finance-utils';
import SummaryBar from '../components/SummaryBar';
import CategoryTable from '../components/CategoryTable';
import DataGate from '../components/DataGate';
import Modal from '../components/Modal';
import CategoryForm from '../components/CategoryForm';

export default function BudgetPage() {
  const { categories, expenses, totals, loading, error, addItem, updateItem, deleteItem } =
    useFinance();
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const rows = categoryRows(categories, expenses);

  const handleAdd = async (category) => {
    await addItem('categories', category);
    setShowAdd(false);
  };

  const handleEdit = async (updates) => {
    await updateItem('categories', editing.id, updates);
    setEditing(null);
  };

  return (
    <DataGate loading={loading} error={error}>
      <h1>Budget</h1>
      <CategoryTable
        rows={rows}
        onEdit={setEditing}
        onDelete={(id) => deleteItem('categories', id)}
      />

      <button onClick={() => setShowAdd(true)}>Add Category</button>
      {showAdd && (
        <Modal title="Add Category" onClose={() => setShowAdd(false)}>
          <CategoryForm onSubmit={handleAdd} />
        </Modal>
      )}
      {editing && (
        <Modal title="Edit Category" onClose={() => setEditing(null)}>
          <CategoryForm
            initialValues={{ name: editing.name, allocated: String(editing.allocated) }}
            submitLabel="Save changes"
            onSubmit={handleEdit}
          />
        </Modal>
      )}

      <SummaryBar totals={totals} />
    </DataGate>
  );
}
