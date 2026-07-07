import React from 'react';
import { Zap } from 'lucide-react';

interface MetricsBarProps {
  generatedCount: number;
  limit: number;
}

export function MetricsBar({ 
  generatedCount, 
  limit 
}: MetricsBarProps) {
  const isUnlimited = limit >= 999999;
  return (
    <div className="bg-white/50 backdrop-blur-sm py-2.5 px-5 md:py-3 md:px-6 border border-gray-200 rounded-xl flex items-center justify-between gap-4 w-full sm:w-auto h-full">
       <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
         <Zap className="w-3.5 h-3.5 md:w-4 md:h-4 opacity-60" />
         Imagens Geradas
       </span>
       <div className="flex items-center gap-1.5">
          <span className="text-lg md:text-xl font-black text-gray-900 leading-none">{generatedCount}</span>
          {isUnlimited ? (
            <span className="text-[9px] md:text-[10px] font-bold text-green-600 bg-green-50 shadow-sm border border-green-100 px-1.5 py-0.5 rounded-md uppercase tracking-wider flex items-center">
              FULL
            </span>
          ) : (
            <span className="text-[9px] md:text-[10px] font-bold text-gray-600 bg-white shadow-sm border border-gray-200/60 px-1.5 py-0.5 rounded-md uppercase tracking-wider flex items-center">
              <span className="text-gray-400 mr-0.5">/</span>
              {limit}
            </span>
          )}
       </div>
    </div>
  );
}
