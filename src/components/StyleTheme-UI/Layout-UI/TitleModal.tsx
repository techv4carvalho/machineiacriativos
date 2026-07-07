import React, { ReactNode } from 'react';

export interface TitleModalProps {
  title: ReactNode;
  rightContent?: ReactNode;
  className?: string;
}

export function TitleModal({ title, rightContent, className = '' }: TitleModalProps) {
  return (
    <div className={`relative -mx-4 md:-mx-8 flex flex-col lg:flex-row lg:items-center justify-between rounded-2xl gap-4 bg-white/5 backdrop-blur-x2 py-3 px-4 md:px-8 border-b border-white/5 shadow-md z-[50] ${className}`}>
      <div className="text-left flex-1 min-w-0">
        <h1 className="text-sm font-title text-white drop-shadow-md truncate">
          {title}
        </h1>
      </div>
      
      {rightContent && (
        <div className="shrink-0 mt-2 lg:mt-0 flex items-center">
          {rightContent}
        </div>
      )}
    </div>
  );
}
