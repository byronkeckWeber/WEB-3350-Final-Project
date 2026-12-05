import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ExpensesPage from './ExpensesPage';
import { FinanceProvider } from '../context/FinanceContext';
import { fakeFirebase, logIn } from '../testHelpers';

const DATA = {
  categories: {
    'cat-fuel': { name: 'Fuel', allocated: 100 },
    'cat-food': { name: 'Groceries', allocated: 300 },
  },
  incomes: {
    i1: { type: 'Paycheck', source: 'Matt', amount: 1000, date: '2026-12-01' },
  },
  expenses: {
    e1: { categoryId: 'cat-fuel', amount: 40, date: '2026-12-02' },
  },
};

function renderPage(data = DATA) {
  const fetchMock = fakeFirebase(data);
  vi.stubGlobal('fetch', fetchMock);
  render(
    <MemoryRouter>
      <FinanceProvider>
        <ExpensesPage />
      </FinanceProvider>
    </MemoryRouter>,
  );
  return { fetchMock };
}

function rowFor(text) {
  return screen.getByText(text, { selector: 'td' }).closest('tr');
}

describe('ExpensesPage', () => {
  beforeEach(() => {
    localStorage.clear();
    logIn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('shows Loading first, then the budget table, the expense list and the summary', async () => {
    // Arrange
    renderPage();

    // Assert
    expect(screen.getByRole('status')).toHaveTextContent('Loading...');

    const fuelCell = await screen.findByText('Fuel', { selector: 'td' });
    const fuelRow = within(fuelCell.closest('tr'));
    expect(fuelRow.getByText('$100.00')).toBeInTheDocument();
    expect(fuelRow.getByText('$40.00')).toBeInTheDocument();
    expect(fuelRow.getByText('$60.00')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Fuel' })).toHaveAttribute(
      'href',
      '/expenses/e1',
    );
    expect(within(rowFor('2026-12-02')).getByText('$40.00')).toBeInTheDocument();

    const summary = within(screen.getByRole('table', { name: 'Summary' }));
    expect(summary.getByText('$1000.00')).toBeInTheDocument();
    expect(summary.getByText('$960.00')).toBeInTheDocument();
    expect(summary.getByText('96%')).toBeInTheDocument();
  });

  test('adding an expense saves it to Firebase, closes the form and updates the list and totals', async () => {
    // Arrange
    const user = userEvent.setup();
    const { fetchMock } = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Add Expense' }));
    const dialog = screen.getByRole('dialog', { name: 'Add Expense' });

    // Act
    await user.selectOptions(
      within(dialog).getByLabelText('Budget category'),
      'Groceries',
    );
    fireEvent.change(within(dialog).getByLabelText('Date'), {
      target: { value: '2026-12-04' },
    });
    await user.type(within(dialog).getByLabelText('Amount'), '25.5');
    await user.click(within(dialog).getByRole('button', { name: 'Add expense' }));

    // Assert: saved in Firebase
    const postCall = fetchMock.mock.calls.find(
      ([, options]) => options?.method === 'POST',
    );
    expect(postCall[0]).toContain('/expenses.json?auth=tok');
    expect(JSON.parse(postCall[1].body)).toEqual({
      categoryId: 'cat-food',
      date: '2026-12-04',
      amount: 25.5,
    });

    // Assert: the form closed and the page shows the new data
    expect(
      await screen.findByRole('link', { name: 'Groceries' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(rowFor('2026-12-04')).getByText('$25.50')).toBeInTheDocument();
    expect(
      within(screen.getByRole('table', { name: 'Summary' })).getByText('$65.50'),
    ).toBeInTheDocument();
  });

  test('Cancel closes the form without saving anything', async () => {
    // Arrange
    const user = userEvent.setup();
    const { fetchMock } = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Add Expense' }));

    // Act
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    // Assert
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      fetchMock.mock.calls.filter(([, options]) => options?.method === 'POST'),
    ).toHaveLength(0);
  });

  test('with no budget categories the form asks the user to create one first', async () => {
    // Arrange
    const user = userEvent.setup();
    renderPage({ incomes: {}, expenses: {}, categories: {} });

    // Act
    await user.click(await screen.findByRole('button', { name: 'Add Expense' }));

    // Assert
    expect(screen.getByText(/No budget categories yet/)).toBeInTheDocument();
    expect(screen.getByText('No expenses recorded yet.')).toBeInTheDocument();
    expect(
      within(screen.getByRole('dialog')).getByRole('link', { name: 'Create one' }),
    ).toHaveAttribute('href', '/budget');
  });
});
