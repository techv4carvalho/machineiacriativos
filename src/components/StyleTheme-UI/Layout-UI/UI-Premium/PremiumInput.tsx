import React, { InputHTMLAttributes } from 'react';
import { LucideIcon } from 'lucide-react';

interface PremiumInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  helperText?: string;
}

export function PremiumInput({
  label,
  icon: Icon,
  error,
  helperText,
  className = '',
  ...props
}: PremiumInputProps) {
  return (
    <div className={`w-full ${className}`}>
      <label className="block text-[10px] md:text-xs font-title font-medium uppercase tracking-wide text-white mb-1.5 flex items-center gap-2 h-[18px]">
        {Icon && <Icon className="w-4 h-4 text-gray-300" />}
        {label}
      </label>
      <div className="relative">
        <input
          className={`
            w-full bg-white/5 border rounded-md px-3 py-2 font-title text-[12px] text-white backdrop-blur-md
            transition-all duration-300 focus:outline-none 
            ${error 
              ? 'border-red-500 focus:border-red-500 focus:ring-0 focus:ring-red-500/50' 
              : 'border-white/5 focus:border-brand-red focus:ring-0 focus:ring-brand-red/50'
            }
            ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {helperText && !error && <p className="text-xs text-gray-400 mt-1">{helperText}</p>}
    </div>
  );
}
