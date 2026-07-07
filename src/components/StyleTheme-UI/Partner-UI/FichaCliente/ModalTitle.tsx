import React from 'react';

interface ModalTitleProps {
  title: string;
  buttonText?: string;
  buttonIcon?: React.ReactNode;
  onButtonClick?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function ModalTitle({
  title,
  buttonText,
  buttonIcon,
  onButtonClick,
  isLoading,
  disabled
}: ModalTitleProps) {
  return (
    <div className="mb-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl md:text-3xl font-title font-medium text-white">
          {title}
        </h2>
        {buttonText && onButtonClick && (
          <button
            onClick={onButtonClick}
            disabled={disabled || isLoading}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-red text-white rounded-md text-sm font-title font-medium hover:brightness-110 transition-all disabled:opacity-50 shadow-[0_0_10px_rgba(245,72,20,0.3)] shrink-0"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              buttonIcon
            )}
            <span className="truncate">{buttonText}</span>
          </button>
        )}
      </div>
      <div className="w-10 h-1 bg-brand-red rounded-full" />
    </div>
  );
}
