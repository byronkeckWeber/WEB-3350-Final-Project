import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import RootLayout from './pages/RootLayout';
import HomePage from './pages/HomePage';
import AuthPage, { action as authAction } from './pages/AuthPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    id: 'root',
    children: [{ index: true, element: <HomePage /> }],
  },
  {
    path: 'auth',
    element: <AuthPage />,
    action: authAction,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
