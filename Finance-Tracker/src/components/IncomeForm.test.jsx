import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IncomeForm from './IncomeForm';
import { today } from '../utils/finance-utils';

function renderForm(props = {}) {
  const onSubmit = vi.fn();
  render(<IncomeForm onSubmit={onSubmit} {...props} />);
  return { onSubmit };
}

describe('IncomeForm', () => {
  test('starts as a Paycheck dated today', () => {
    // Arrange
    renderForm();

    // Assert
    expect(screen.getByLabelText('Income type')).toHaveValue('Paycheck');
    expect(screen.getByLabelText('Date')).toHaveValue(today());
    expect(screen.getByRole('button', { name: 'Add income' })).toBeInTheDocument();
  });

  test('submitting sends the type, source, date and the amount as a number', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    // Act
    await user.selectOptions(screen.getByLabelText('Income type'), 'Gift');
    await user.type(screen.getByLabelText('Income source'), 'Grandma');
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-12-05' },
    });
    await user.type(screen.getByLabelText('Amount'), '150');
    await user.click(screen.getByRole('button', { name: 'Add income' }));

    // Assert
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'Gift',
      source: 'Grandma',
      date: '2026-12-05',
      amount: 150,
    });
  });

  test('the form is not submitted while the source and amount are empty', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    // Act
    await user.click(screen.getByRole('button', { name: 'Add income' }));

    // Assert
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('in edit mode the saved values are filled in and the changed ones are submitted', async () => {
    // Arrange
    const user = userEvent.setup();
    const { onSubmit } = renderForm({
      initialValues: {
        type: 'Tax Refund',
        source: 'IRS',
        date: '2026-04-10',
        amount: '800',
      },
      submitLabel: 'Save changes',
    });

    // Assert
    expect(screen.getByLabelText('Income type')).toHaveValue('Tax Refund');
    expect(screen.getByLabelText('Income source')).toHaveValue('IRS');

    // Act
    await user.clear(screen.getByLabelText('Income source'));
    await user.type(screen.getByLabelText('Income source'), 'State');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    // Assert
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'Tax Refund',
      source: 'State',
      date: '2026-04-10',
      amount: 800,
    });
  });
});
