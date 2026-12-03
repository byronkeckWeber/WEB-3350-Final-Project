import { useFinanceData } from '../hooks/useFinanceData';

export default function HomePage() {
  const {
    incomes,
    categories,
    expenses,
    totals,
    loading,
    addItem,
    updateItem,
    deleteItem,
  } = useFinanceData();

  if (loading) return <p>loading...</p>;

  return (
    <div>
      <p>
        Income: ${totals.totalIncome} | Spent: ${totals.totalSpent} | Remaining: $
        {totals.remaining} | Saved: {totals.percentSaved}%
      </p>

      <button
        onClick={() =>
          addItem('incomes', {
            type: 'Paycheck',
            source: 'Matt',
            date: '12/01',
            amount: 2000,
          })
        }
      >
        Add Income
      </button>

      {incomes.map((income) => (
        <div key={income.id}>
          {income.type} - ${income.amount}
          <button
            onClick={() =>
              updateItem('incomes', income.id, {
                amount: Number(income.amount) + 100,
              })
            }
          >
            +$100
          </button>
          <button onClick={() => deleteItem('incomes', income.id)}>X</button>
        </div>
      ))}

      <button
        onClick={() =>
          addItem('categories', {
            name: 'Fuel',
            allocated: 160,
          })
        }
      >
        Add Category
      </button>

      {categories.map((category) => (
        <div key={category.id}>
          {category.name} - ${category.allocated}
          <button
            onClick={() =>
              updateItem('categories', category.id, {
                allocated: Number(category.allocated) + 100,
              })
            }
          >
            +$100
          </button>
          <button onClick={() => deleteItem('categories', category.id)}>X</button>
        </div>
      ))}

      <button
        disabled={!categories.length}
        onClick={() =>
          addItem('expenses', {
            categoryId: categories[2].id,
            amount: 60,
            date: '12/01',
          })
        }
      >
        Add Expense
      </button>

      {expenses.map((expense) => {
        const categoryName =
          categories.find((category) => category.id === expense.categoryId)?.name ||
          'Unknown';

        return (
          <div key={expense.id}>
            {categoryName} - ${expense.amount}
            <button
              onClick={() =>
                updateItem('expenses', expense.id, {
                  amount: Number(expense.amount) + 10,
                })
              }
            >
              +$10
            </button>
            <button onClick={() => deleteItem('expenses', expense.id)}>X</button>
          </div>
        );
      })}
    </div>
  );
}
