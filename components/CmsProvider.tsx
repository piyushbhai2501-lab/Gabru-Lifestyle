'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { PublicCmsState } from '@/lib/cms-types';

interface CmsContextValue {
  cms: PublicCmsState;
  refreshCms: () => Promise<void>;
  setCms: React.Dispatch<React.SetStateAction<PublicCmsState>>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({
  initialData,
  children,
}: {
  initialData: PublicCmsState;
  children: React.ReactNode;
}) {
  const [cms, setCms] = useState<PublicCmsState>(initialData);

  const refreshCms = useCallback(async () => {
    try {
      const res = await fetch('/api/cms', { cache: 'no-store' });
      if (res.ok) {
        const next = (await res.json()) as PublicCmsState;
        setCms(next);
      }
    } catch (error) {
      console.error('Failed to refresh CMS data:', error);
    }
  }, []);

  return (
    <CmsContext.Provider value={{ cms, refreshCms, setCms }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
