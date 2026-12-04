import { Outlet } from 'react-router-dom';
import { FinanceProvider } from '../context/FinanceContext';
import MainNavigation from '../components/MainNavigation';

export default function RootLayout() {
  return (
    <FinanceProvider>
      <MainNavigation />
      <main>
        <Outlet />
      </main>
    </FinanceProvider>
  );
}
