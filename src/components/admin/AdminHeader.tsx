import React from 'react';
import { LucideIcon } from 'lucide-react';

interface AdminHeaderProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ 
  title, 
  description, 
  icon: Icon, 
  children 
}) => {
  return (
    <div className="header-premium mb-8 md:mb-12">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red/5 blur-[100px] -mr-32 -mt-32 rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-600/5 blur-[100px] -ml-32 -mb-32 rounded-full"></div>
      
      <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="w-12 h-12 flex items-center justify-center">
                <Icon className="w-6 h-6 text-brand-red" />
              </div>
            )}
            <h1 className="text-2xl md:text-4xl font-bold font-title text-gray-900 tracking-tight">
              {title}
            </h1>
          </div>
          <p className="text-gray-400 font-sans text-sm md:text-lg max-w-xl leading-relaxed">
            {description}
          </p>
        </div>

        {children && (
          <div className="flex items-center gap-3 w-full lg:w-auto">
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
