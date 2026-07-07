import React, { useEffect, useState, useCallback } from 'react';
import { TrendingUp, Search, Loader2, TrendingDown, Minus } from 'lucide-react';

const TrendsWidget = () => {
  const [themes, setThemes] = useState<string[]>(['Marketing', 'Design', 'Conteúdo']);
  const [inputValue, setInputValue] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  const fetchTrends = useCallback(async (themesToFetch = themes) => {
    if (themesToFetch.length === 0) return;
    setIsLoading(true);
    setResults([]);
    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ themes: themesToFetch })
      });
      const data = await res.json();
      if (data.data) {
        setResults(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [themes]);

  useEffect(() => {
    if (!hasFetched) {
      fetchTrends(['Marketing', 'Design', 'Conteúdo']);
      setHasFetched(true);
    }
  }, [hasFetched, fetchTrends]);

  const handleAddTheme = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (themes.length < 5 && !themes.includes(inputValue.trim())) {
        setThemes([...themes, inputValue.trim()]);
        setInputValue('');
      }
    }
  };

  const handleRemoveTheme = (themeToRemove: string) => {
    const newThemes = themes.filter(t => t !== themeToRemove);
    setThemes(newThemes);
    setResults(prev => prev.filter(r => r.theme !== themeToRemove));
  };

  return (
    <div className="flex flex-col gap-3 mt-2 flex-1 h-full min-h-0">
      <div className="flex-none flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
        {themes.map(theme => (
          <span key={theme} className="px-2.5 py-1 text-[10px] uppercase font-semibold tracking-wider bg-black text-white rounded-full flex items-center gap-1 border border-white/5">
            {theme}
            <button onClick={() => handleRemoveTheme(theme)} className="opacity-60 hover:opacity-100 transition-opacity">&times;</button>
          </span>
        ))}
      </div>
      
      <div className="flex gap-1.5 items-center">
        <div className="relative flex-1 min-w-0">
          <input 
            type="text" 
            placeholder={themes.length >= 5 ? "Limite (5)" : "Novo tema"}
            className="w-full bg-white/5 border border-white/10 rounded-md py-2 px-3 text-xs text-white focus:outline-none focus:border-brand-red-dark/50 transition-colors disabled:opacity-50"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleAddTheme}
            disabled={isLoading || themes.length >= 5}
          />
        </div>
        
        <button 
          onClick={() => {
            if (inputValue.trim() && themes.length < 5 && !themes.includes(inputValue.trim())) {
              setThemes([...themes, inputValue.trim()]);
              setInputValue('');
            }
          }}
          disabled={!inputValue.trim() || isLoading || themes.length >= 5}
          className="bg-brand-red-dark text-white px-3 py-2 rounded-md transition-colors flex items-center justify-center font-semibold text-xs shrink-0"
        >
          + Add
        </button>

        <button 
          onClick={() => fetchTrends()}
          disabled={themes.length === 0 || isLoading}
          className="bg-black text-white font-semibold text-xs px-4 py-2 rounded-md hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 shrink-0"
        >
          {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          Buscar
        </button>
      </div>
      </div>

      {/* Results List Wrapper (Bulletproof Scroll) */}
      <div className="flex-1 relative min-h-[200px]">
        <div className="absolute inset-0 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-2 pb-2">
        {results.map((res, i) => {
          const isUp = res.value.toLowerCase() === 'breakout' || res.value.includes('+') || res.value === 'Em Alta';
          const isDown = res.value.includes('-');
          const valueColor = isUp ? 'text-brand-red-dark' : isDown ? 'text-red-500' : 'text-gray-400';
          
          return (
            <div key={i} className="flex flex-col bg-white/5 border border-white/5 p-2.5 rounded-xl">
              <span className="text-[9px] text-gray-400 uppercase tracking-widest">{res.theme}</span>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-semibold text-white truncate">{res.query}</span>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <span className={`text-[10px] font-bold ${valueColor}`}>
                    {res.value}
                  </span>
                  {isUp ? (
                    <TrendingUp className={`w-3 h-3 ${valueColor}`} />
                  ) : isDown ? (
                    <TrendingDown className={`w-3 h-3 ${valueColor}`} />
                  ) : (
                    <Minus className={`w-3 h-3 ${valueColor}`} />
                  )}
                </div>
              </div>
            </div>
          )
        })}
        </div>
      </div>
    </div>
  );
};

export const AdminTrendsWidget: React.FC = () => {
  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex flex-col flex-1 pb-4">
        <div className="flex items-center gap-4 mb-4 px-1">
          <div 
            className="relative w-12 h-12 rounded-2xl transition-all duration-300 ease-out border border-transparent flex items-center justify-center bg-[#151515]"
            style={{ boxShadow: "4px 4px 8px #0a0a0a, -4px -4px 8px #222222" }}
          >
            <TrendingUp className="w-5 h-5 text-brand-red-dark" />
          </div>
          <div>
            <h3 className="font-title font-normal text-white text-base leading-tight">Google Trends</h3>
            <p className="text-[10px] text-gray-400 font-sans">Descubra assuntos em alta</p>
          </div>
        </div>

        <TrendsWidget />
      </div>
    </div>
  );
};
