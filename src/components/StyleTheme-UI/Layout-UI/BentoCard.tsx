import React from 'react';
import { cn } from "@/lib/utils";

interface BentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  colSpan?: 1 | 2 | 3 | 4;
  className?: string;
  innerClassName?: string;
  hasPersistentHover?: boolean;
}

export function BentoCard({ children, colSpan = 1, className, innerClassName, hasPersistentHover = false, ...props }: BentoCardProps) {
  const spanClasses = {
    1: "col-span-1",
    2: "col-span-1 md:col-span-2",
    3: "col-span-1 md:col-span-3",
    4: "col-span-1 md:col-span-4 lg:col-span-4",
  };

  return (
    <div 
      className={cn(
        spanClasses[colSpan],
        "relative h-full w-full",
        "overflow-hidden rounded-2xl md:rounded-3xl p-px bg-white/5 border border-white/5  from-white/20 via-transparent to-transparent",
        className
      )}
      {...props}
    >
      {/* Main Content */}
      <div className={cn("relative z-10 h-full p-4 md:p-6 flex flex-col", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
