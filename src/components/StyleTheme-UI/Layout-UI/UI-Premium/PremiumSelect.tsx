import React, { SelectHTMLAttributes } from 'react';
import { LucideIcon, ChevronDown } from 'lucide-react';

interface PremiumSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  icon?: LucideIcon;
  options: { label: string; value: string }[];
  error?: string;
}

export function PremiumSelect({
  label,
  icon: Icon,
  options,
  error,
  className = '',
  ...props
}: PremiumSelectProps) {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-[10px] md:text-xs font-title uppercase tracking-wide text-white font-medium mb-1.5 flex items-center gap-2 h-[18px]">
          {Icon && <Icon className="w-4 h-4 text-gray-400" />}
          {label}
        </label>
      )}
      <div className="relative">
        <select
          className={`
            w-full bg-white/5 border rounded-md px-3 py-2 font-title text-[12px] font-medium text-white backdrop-blur-md
            appearance-none transition-all duration-300 focus:outline-none 
            ${error 
              ? 'border-red-500 focus:border-red-500 focus:ring-0 focus:ring-red-500/50' 
              : 'border-white/5 focus:border-brand-red focus:ring-0 focus:ring-brand-red/50'
            }
            ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          {...props}
        >
          <option value="" disabled className="bg-[#1a1a1a] font-title text-white">Selecione...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#1a1a1a] font-title text-white">
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
          <ChevronDown className="w-4 h-4 text-brand-red" />
        </div>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
