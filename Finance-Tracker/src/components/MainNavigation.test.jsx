import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import MainNavigation from './MainNavigation';
import { action as logoutAction } from '../pages/logout';

// A small router like the real one: the navigation sits above the page that changes
function renderNavigation(startAt = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <MainNavigation />
            <Outlet />
          </>
        ),
        children: [
          { index: true, element: <h1>Dashboard Page</h1> },
          { path: 'expenses', element: <h1>Expenses Page</h1> },
          { path: 'income', element: <h1>Income Page</h1> },
          { path: 'budget', element: <h1>Budget Page</h1> },
        ],
      },
      { path: 'auth', element: <h1>Auth Page</h1> },
      { path: 'logout', action: logoutAction },
    ],
    { initialEntries: [startAt] },
  );

  return render(<RouterProvider router={router} />);
}

describe('MainNavigation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('shows a link for every page and a Log out button', () => {
    // Arrange
    renderNavigation();

    // Assert
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toHaveTextContent('Dashboard');
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('link', { name: 'Expenses' })).toHaveAttribute(
      'href',
      '/expenses',
    );
    expect(screen.getByRole('link', { name: 'Income' })).toHaveAttribute(
      'href',
      '/income',
    );
    expect(screen.getByRole('link', { name: 'Budget' })).toHaveAttribute(
      'href',
      '/budget',
    );
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });

  test.each([
    ['Expenses', 'Expenses Page'],
    ['Income', 'Income Page'],
    ['Budget', 'Budget Page'],
    ['Dashboard', 'Dashboard Page'],
  ])('clicking %s sends the user to the %s', async (linkName, pageHeading) => {
    // Arrange
    const user = userEvent.setup();
    renderNavigation(linkName === 'Dashboard' ? '/budget' : '/');

    // Act
    await user.click(screen.getByRole('link', { name: linkName }));

    // Assert
    expect(
      await screen.findByRole('heading', { name: pageHeading }),
    ).toBeInTheDocument();
  });

  test('only the link for the current page is highlighted', async () => {
    // Arrange
    const user = userEvent.setup();
    renderNavigation('/');
    const dashboard = screen.getByRole('link', { name: 'Dashboard' });
    const expenses = screen.getByRole('link', { name: 'Expenses' });

    // Assert
    expect(dashboard).toHaveAttribute('aria-current', 'page');
    expect(dashboard).toHaveClass('active');
    expect(dashboard.style.fontWeight).toBe('bold');
    expect(expenses.style.fontWeight).toBe('normal');
    expect(expenses).not.toHaveAttribute('aria-current');

    // Act
    await user.click(expenses);

    // Assert
    expect(expenses).toHaveAttribute('aria-current', 'page');
    expect(expenses).toHaveClass('active');
    expect(dashboard).not.toHaveAttribute('aria-current');
    expect(dashboard).not.toHaveClass('active');
  });

  test('Log out removes the saved login and goes to the login page', async () => {
    // Arrange
    const user = userEvent.setup();
    localStorage.setItem('token', 'tok');
    localStorage.setItem('expiration', '2999-01-01T00:00:00.000Z');
    renderNavigation();

    // Act
    await user.click(screen.getByRole('button', { name: 'Log out' }));

    // Assert
    expect(
      await screen.findByRole('heading', { name: 'Auth Page' }),
    ).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('expiration')).toBeNull();
  });
});
