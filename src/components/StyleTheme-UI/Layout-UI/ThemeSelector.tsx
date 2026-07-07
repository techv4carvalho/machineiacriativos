"use client";
import React, { useState, useEffect } from 'react';
import { Moon, Sun, Check } from 'lucide-react';

export type ThemeMode = 'dark' | 'light';

interface ThemeSelectorProps {
  currentTheme?: ThemeMode;
  onThemeChange?: (theme: ThemeMode) => void;
}

export function ThemeSelector({ currentTheme = 'dark', onThemeChange }: ThemeSelectorProps) {
  const [selected, setSelected] = useState<ThemeMode>(currentTheme);

  const handleSelect = (mode: ThemeMode) => {
    setSelected(mode);
    
    // Apply visual change to the whole app via a body class
    if (typeof window !== 'undefined') {
      if (mode === 'light') {
        document.documentElement.classList.add('light-theme');
      } else {
        document.documentElement.classList.remove('light-theme');
      }
    }

    if (onThemeChange) {
      onThemeChange(mode);
    }
  };

  // Sync initial state if someone reloads
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (document.documentElement.classList.contains('light-theme')) {
        setSelected('light');
      }
    }
  }, []);

  return (
    <div className="card-dark-glass rounded-2xl md:rounded-3xl shadow-2xl border border-white/10 p-4 md:p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full pointer-events-none"></div>
      
      <h3 className="text-sm md:text-base font-title text-white mb-2 flex items-center gap-2 relative z-10">
        <Moon className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
        Aparência
      </h3>
      <p className="text-xs text-gray-400 mb-5 leading-relaxed relative z-10">
        Personalize o estilo visual da sua conta.
      </p>

      <div className="grid grid-cols-2 gap-3 relative z-10">
        {/* Dark Mode Card */}
        <button
          type="button"
          onClick={() => handleSelect('dark')}
          className={`relative p-4 rounded-xl border text-left transition-all duration-300 group overflow-hidden ${
            selected === 'dark' 
              ? 'border-brand-red bg-white/10 shadow-[0_0_15px_rgba(97,18,8,0.2)]' 
              : 'border-white/5 bg-black/40 hover:bg-white/5'
          }`}
        >
          {selected === 'dark' && (
            <div className="absolute top-2 right-2 w-5 h-5 bg-brand-red rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
          
          <div className="w-8 h-8 rounded-lg bg-black border border-white/10 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Moon className="w-4 h-4 text-white" />
          </div>
          
          <h4 className="text-sm font-title font-bold text-white mb-1">Dark Mode</h4>
          <p className="text-[10px] text-gray-400">Visual sofisticado para a noite.</p>
        </button>

        {/* Light Mode Card */}
        <button
          type="button"
          onClick={() => handleSelect('light')}
          className={`relative p-4 rounded-xl border text-left transition-all duration-300 group overflow-hidden ${
            selected === 'light' 
              ? 'border-brand-red bg-white/90 shadow-[0_0_15px_rgba(255,255,255,0.5)]' 
              : 'border-white/20 bg-white/5 hover:bg-white/10'
          }`}
        >
          {selected === 'light' && (
            <div className="absolute top-2 right-2 w-5 h-5 bg-brand-red rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
          
          <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center mb-3 shadow-sm group-hover:scale-105 transition-transform">
            <Sun className="w-4 h-4 text-amber-500" />
          </div>
          
          <h4 className={`text-sm font-title font-bold mb-1 ${selected === 'light' ? 'text-gray-900' : 'text-gray-200'}`}>Light Mode</h4>
          <p className={`text-[10px] ${selected === 'light' ? 'text-gray-600' : 'text-gray-400'}`}>Visual claro e com alto contraste.</p>
        </button>
      </div>
    </div>
  );
}
