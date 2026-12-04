import { createContext, useContext } from 'react';
import { useFinanceData } from '../hooks/useFinanceData';

const FinanceContext = createContext(null);

// Loads data once and shares it with every page, so navigating doesn't refetch.
export function FinanceProvider({ children }) {
  const value = useFinanceData();
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside <FinanceProvider>');
  return ctx;
}
