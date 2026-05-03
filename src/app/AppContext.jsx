import React, { createContext, useContext } from 'react';
import { useAppModel } from './useAppModel';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const model = useAppModel();
  return <AppContext.Provider value={model}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext deve ser usado dentro de <AppProvider>');
  return ctx;
}

