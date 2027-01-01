import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppDatabase } from '../types/models';
import { contentRepository, ContentRepository } from '../data/ContentRepository';

interface ContentContextValue {
  db: AppDatabase;
  repo: ContentRepository;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<AppDatabase>(() => contentRepository.getSnapshot());

  useEffect(() => {
    const unsubscribe = contentRepository.subscribe((nextDb) => {
      setDb({ ...nextDb });
    });
    return unsubscribe;
  }, []);

  return (
    <ContentContext.Provider value={{ db, repo: contentRepository }}>
      {children}
    </ContentContext.Provider>
  );
};

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used within ContentProvider');
  }
  return ctx;
}
