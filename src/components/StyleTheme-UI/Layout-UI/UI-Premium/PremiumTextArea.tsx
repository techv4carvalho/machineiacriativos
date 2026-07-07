import React, { TextareaHTMLAttributes, useEffect, useRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface PremiumTextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  helperText?: string;
}

export function PremiumTextArea({
  label,
  icon: Icon,
  error,
  helperText,
  className = '',
  ...props
}: PremiumTextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [props.value]);
  return (
    <div className={`w-full ${className}`}>
      <label className="block text-[10px] md:text-xs font-title font-medium uppercase tracking-wide text-white mb-1.5 flex items-center gap-2 h-[18px]">
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        {label}
      </label>
      <div className="relative">
        <textarea
          ref={textareaRef}
          className={`
            w-full bg-white/5 border rounded-md px-3 py-1.5 text-[12px] font-title text-white backdrop-blur-md
            transition-colors duration-300 focus:outline-none resize-none overflow-hidden
            ${error 
              ? 'border-red-500 focus:border-red-500 focus:ring-0 focus:ring-red-500/50' 
              : 'border-white/5 focus:border-brand-red focus:ring-0 focus:ring-brand-red/50'
            }
            ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          {...props}
          onChange={(e) => {
            if (textareaRef.current) {
              textareaRef.current.style.height = 'auto';
              textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
            }
            if (props.onChange) {
              props.onChange(e);
            }
          }}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {helperText && !error && <p className="text-xs text-gray-400 mt-1">{helperText}</p>}
    </div>
  );
}
