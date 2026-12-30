'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearStoredData,
  createSeedData,
  readStoredData,
  writeStoredData
} from '@/lib/store';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let existing = readStoredData();
      if (!existing) {
        existing = await createSeedData();
        writeStoredData(existing);
      }
      if (active) {
        setData(existing);
        setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const updateData = useCallback(updater => {
    setData(prev => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStoredData(next);
      return next;
    });
  }, []);

  const resetData = useCallback(async () => {
    clearStoredData();
    const fresh = await createSeedData();
    writeStoredData(fresh);
    setData(fresh);
  }, []);

  const find = useCallback(
    (table, id) => data?.[table]?.find(item => item.id === id),
    [data]
  );

  const planName = useCallback(
    id => data?.plans?.find(p => p.id === id)?.name || '—',
    [data]
  );

  const memberName = useCallback(
    id => data?.members?.find(m => m.id === id)?.name || 'Deleted member',
    [data]
  );

  return (
    <StoreContext.Provider
      value={{ data, ready, updateData, resetData, find, planName, memberName }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
