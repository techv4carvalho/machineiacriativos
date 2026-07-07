import React from 'react';
import type { LucideProps } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  Icon?: React.ComponentType<LucideProps>;
}

export const Input: React.FC<InputProps> = ({ Icon, className = '', ...props }) => {
  return (
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-text-secondary/60" />
        </div>
      )}
      <input
        className={`
          w-full bg-white border border-gray-300 rounded-lg p-3 
          text-gray-900 placeholder-gray-400 
          focus:ring-0 focus:ring-brand-red focus:border-brand-red 
          outline-none transition-colors duration-200 
          disabled:opacity-60 disabled:cursor-not-allowed
          ${Icon ? 'pl-10' : ''} 
          ${className}
        `}
        {...props}
      />
    </div>
  );
};
