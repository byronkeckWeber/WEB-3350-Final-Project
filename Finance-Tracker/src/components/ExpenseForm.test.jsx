import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ExpenseForm from './ExpenseForm';
import { today } from '../utils/finance-utils';

const CATEGORIES = [
  { id: 'cat-fuel', name: 'Fuel' },
  { id: 'cat-food', name: 'Groceries' },
];

function renderForm(props = {}) {
  const onSubmit = vi.fn();
  render(
    <MemoryRouter>
      <ExpenseForm categories={CATEGORIES} onSubmit={onSubmit} {...props} />
    </MemoryRouter>,
  );
  return { onSubmit };
}

describe('ExpenseForm', () => {
  test('submitting sends the category id, the date and the amount as a number', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    // Act
    await user.selectOptions(screen.getByLabelText('Budget category'), 'Groceries');
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-12-01' },
    });
    await user.type(screen.getByLabelText('Amount'), '45.5');
    await user.click(screen.getByRole('button', { name: 'Add expense' }));

    // Assert
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      categoryId: 'cat-food',
      date: '2026-12-01',
      amount: 45.5,
    });
  });

  test('the date starts on today and the category on the empty choice', () => {
    // Arrange
    renderForm();

    // Assert
    expect(screen.getByLabelText('Date')).toHaveValue(today());
    expect(screen.getByLabelText('Budget category')).toHaveValue('');
    expect(
      screen.getByRole('option', { name: 'Select a category' }),
    ).toBeInTheDocument();
  });

  test('the form is not submitted while the category and amount are empty', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    // Act
    await user.click(screen.getByRole('button', { name: 'Add expense' }));

    // Assert
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('with no budget categories it asks the user to create one instead of showing the form', () => {
    // Arrange
    renderForm({ categories: [] });

    // Assert
    expect(screen.getByText(/You need a budget category first/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create one' })).toHaveAttribute(
      'href',
      '/budget',
    );
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument();
  });

  test('in edit mode the saved values are filled in and the button uses the new label', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm({
      initialValues: { categoryId: 'cat-fuel', date: '2026-11-15', amount: '20' },
      submitLabel: 'Save changes',
    });

    // Assert
    expect(screen.getByLabelText('Budget category')).toHaveValue('cat-fuel');
    expect(screen.getByLabelText('Date')).toHaveValue('2026-11-15');
    expect(screen.getByLabelText('Amount')).toHaveValue(20);

    // Act
    await user.clear(screen.getByLabelText('Amount'));
    await user.type(screen.getByLabelText('Amount'), '35');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    // Assert
    expect(onSubmit).toHaveBeenCalledWith({
      categoryId: 'cat-fuel',
      date: '2026-11-15',
      amount: 35,
    });
  });
});
