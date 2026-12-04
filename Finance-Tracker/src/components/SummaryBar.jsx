import { formatMoney } from '../utils/finance-utils';

// preview shown on every page
export default function SummaryBar({ totals }) {
  return (
    <table aria-label="Summary">
      <thead>
        <tr>
          <th>Income</th>
          <th>Spent</th>
          <th>Remaining</th>
          <th>% Saved</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{formatMoney(totals.totalIncome)}</td>
          <td>{formatMoney(totals.totalSpent)}</td>
          <td>{formatMoney(totals.remaining)}</td>
          <td>{totals.percentSaved}%</td>
        </tr>
      </tbody>
    </table>
  );
}
