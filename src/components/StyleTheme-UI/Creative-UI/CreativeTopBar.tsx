import React from 'react';
import { BatteryCharging, FileStack, Settings } from 'lucide-react';
import { BentoCard } from '@/components/StyleTheme-UI/Layout-UI/BentoCard';

export interface CreativeTopBarProps {
  generatedCount: number;
  totalLimit: number;
}

export function CreativeTopBar({
  generatedCount,
  totalLimit,
}: CreativeTopBarProps) {
  return (
    <BentoCard className="w-full sm:w-auto !h-auto rounded-lg" innerClassName="!p-3 md:!p-6 justify-center">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="relative w-10 h-10 shrink-0 rounded-md transition-all duration-300 ease-out border border-white/10 flex items-center justify-center">
             <BatteryCharging className="w-5 h-5 text-white/50" />
          </div>
          <div>
            <h3 className="font-medium font-title text-white text-md md:text-lg leading-tight mb-0.5">Limites</h3>
            <p className="text-gray-400 font-sans text-[10px] md:text-xs font-medium">Consumo disponível</p>
          </div>
        </div>
        
        <div className="flex items-center w-full sm:w-auto">
           <div className="flex flex-col bg-black/80 backdrop-blur-md border border-white/10 rounded-md px-4 py-2 w-full sm:w-[130px] card-dark-glass shadow-sm">
             <span className="text-[10px] text-gray-400 font-title font-medium uppercase tracking-wider flex items-center gap-1 mb-1 truncate">
               Imagens
             </span>
             <div className="flex items-center justify-between gap-2">
               <span className="text-title text-white leading-none truncate">{generatedCount}</span>
               {totalLimit >= 999999 ? (
                 <span className="text-[8px] font-bold text-green-400 bg-green-400/10 border border-green-500/20 px-1.5 py-0.5 rounded uppercase shrink-0">FULL</span>
               ) : (
                 <span className="text-[8px] font-bold text-gray-400 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded uppercase shrink-0">/ {totalLimit}</span>
               )}
             </div>
           </div>
        </div>
      </div>
    </BentoCard>
  );
}
