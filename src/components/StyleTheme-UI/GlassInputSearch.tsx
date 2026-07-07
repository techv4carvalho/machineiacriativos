import React from 'react';
import { Search } from 'lucide-react';

interface GlassInputSearchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  containerClassName?: string;
  iconClassName?: string;
}

export function GlassInputSearch({
  containerClassName = '',
  iconClassName = '',
  className = '',
  ...props
}: GlassInputSearchProps) {
  return (
    <div className={`relative flex-1 ${containerClassName}`}>
      <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 ${iconClassName}`} />
      <input
        type="text"
        {...props}
        className={`w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 backdrop-blur-md rounded-md focus:ring-0 focus:ring-brand-red/30 focus:border-brand-red outline-none transition-all text-sm font-medium text-white placeholder-gray-500 ${className}`}
      />
    </div>
  );
}
