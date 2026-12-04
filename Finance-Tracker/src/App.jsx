import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import RootLayout from './pages/RootLayout';
import HomePage from './pages/HomePage';
import ExpensesPage from './pages/ExpensesPage';
import ExpenseDetailPage from './pages/ExpenseDetailPage';
import IncomePage from './pages/IncomePage';
import IncomeDetailPage from './pages/IncomeDetailPage';
import BudgetPage from './pages/BudgetPage';
import ErrorPage from './pages/ErrorPage';
import AuthPage, { action as authAction } from './pages/AuthPage';
import { action as logoutAction } from './pages/logout';
import { checkAuthLoader } from './utils/auth-utils';

const router = createBrowserRouter([
  { path: 'auth', element: <AuthPage />, action: authAction },
  { path: 'logout', action: logoutAction },
  {
    // Everything under "/" is protected: no token redirects to /auth
    path: '/',
    element: <RootLayout />,
    id: 'root',
    loader: checkAuthLoader,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: 'expenses/:expenseId', element: <ExpenseDetailPage /> },
      { path: 'income', element: <IncomePage /> },
      { path: 'income/:incomeId', element: <IncomeDetailPage /> },
      { path: 'budget', element: <BudgetPage /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
