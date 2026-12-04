import { formatMoney, sumRows } from '../utils/finance-utils';

export default function CategoryTable({ rows, onEdit, onDelete }) {
  if (rows.length === 0) {
    return <p>No budget categories yet. Add one on the Budget page.</p>;
  }

  const total = sumRows(rows);

  return (
    <table>
      <thead>
        <tr>
          <th>Budget Category</th>
          <th>Allocated</th>
          <th>Spent</th>
          <th>Remaining</th>
          {(onEdit || onDelete) && <th>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>{row.name}</td>
            <td>{formatMoney(row.allocated)}</td>
            <td>{formatMoney(row.spent)}</td>
            <td>{formatMoney(row.remaining)}</td>
            {(onEdit || onDelete) && (
              <td>
                {onEdit && <button onClick={() => onEdit(row)}>Edit</button>}
                {onDelete && (
                  <button onClick={() => onDelete(row.id)}>Delete</button>
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th>Total:</th>
          <td>{formatMoney(total.allocated)}</td>
          <td>{formatMoney(total.spent)}</td>
          <td>{formatMoney(total.remaining)}</td>
          {(onEdit || onDelete) && <td />}
        </tr>
      </tfoot>
    </table>
  );
}
