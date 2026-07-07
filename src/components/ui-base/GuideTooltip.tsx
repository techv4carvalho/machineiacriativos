import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface GuideTooltipProps {
  children: React.ReactNode;
  text: string;
  id: string; // Unique ID for persistence
  side?: 'top' | 'right' | 'bottom' | 'left';
}

export const GuideTooltip: React.FC<GuideTooltipProps> = ({ 
  children, 
  text, 
  id, 
  side = 'top' 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(`tooltip_dismissed_${id}`);
    if (dismissed) {
      setIsDismissed(true);
    }
  }, [id]);

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent click (e.g., navigation)
    setIsDismissed(true);
    setIsVisible(false);
    localStorage.setItem(`tooltip_dismissed_${id}`, 'true');
  };

  if (isDismissed) {
    return <>{children}</>;
  }

  // Positioning classes
  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  };

  // Tail classes (simple css arrows)
  const tailClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-red-100 border-x-transparent border-b-transparent border-[6px]',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-red-100 border-y-transparent border-l-transparent border-[6px]',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-red-100 border-x-transparent border-t-transparent border-[6px]',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-red-100 border-y-transparent border-r-transparent border-[6px]',
  };

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}

      {/* Tooltip */}
      {isVisible && (
        <div className={`absolute z-50 w-max max-w-[200px] ${positionClasses[side]} animate-fade-in`}>
          <div className="bg-red-100 text-red-900 text-xs font-semibold px-4 py-3 rounded-2xl shadow-lg relative flex items-center gap-2 border border-red-200/50 backdrop-blur-sm">
            <span>{text}</span>
            <button 
              onClick={handleDismiss}
              className="hover:bg-red-200/50 rounded-full p-1 transition-colors shrink-0"
            >
              <X size={12} />
            </button>
            
            {/* Tail */}
            <div className={`absolute w-0 h-0 ${tailClasses[side]}`}></div>
          </div>
        </div>
      )}
    </div>
  );
};
