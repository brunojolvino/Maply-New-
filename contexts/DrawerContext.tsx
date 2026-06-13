import React, { createContext, useContext, useState, useCallback } from 'react';

type Ctx = { open: boolean; openDrawer: () => void; closeDrawer: () => void };
const DrawerCtx = createContext<Ctx | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openDrawer = useCallback(() => setOpen(true), []);
  const closeDrawer = useCallback(() => setOpen(false), []);
  return <DrawerCtx.Provider value={{ open, openDrawer, closeDrawer }}>{children}</DrawerCtx.Provider>;
}

export function useDrawer() {
  const v = useContext(DrawerCtx);
  if (!v) throw new Error('useDrawer must be used inside DrawerProvider');
  return v;
}
