"use client"

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

type Font = 'font-poppins' | 'font-inter' | 'font-roboto' | 'font-lora';

interface FontContextType {
  font: Font;
  setFont: (font: Font) => void;
}

const FontContext = createContext<FontContextType | undefined>(undefined);

export function FontProvider({ children }: { children: ReactNode }) {
  const [font, setFont] = useState<Font>('font-poppins');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('font-poppins', 'font-inter', 'font-roboto', 'font-lora');
    root.classList.add(font);
  }, [font]);

  const value = { font, setFont };

  return (
    <FontContext.Provider value={value}>
      {children}
    </FontContext.Provider>
  );
}

export function useFont() {
  const context = useContext(FontContext);
  if (context === undefined) {
    throw new Error('useFont must be used within a FontProvider');
  }
  return context;
}
