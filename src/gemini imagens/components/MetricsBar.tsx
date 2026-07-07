import React from 'react';

interface MetricsBarProps {
  generatedCount: number;
  limit: number;
  onAddImagesClick: () => void;
}

export const MetricsBar: React.FC<MetricsBarProps> = ({
  generatedCount,
  limit,
  onAddImagesClick
}) => {
  const percentage = Math.min((generatedCount / limit) * 100, 100);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="p-3 bg-red-100 rounded-lg">
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <div>
          <h3 className="text-sm font-medium text-gray-400">Imagens Geradas</h3>
          <p className="text-2xl font-bold text-gray-900">
            {generatedCount} <span className="text-sm text-gray-400 font-normal">/ {limit}</span>
          </p>
        </div>
      </div>

      <div className="flex-1 w-full md:max-w-xs mx-4">
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-red-500 to-indigo-600 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-xs text-right mt-1 text-gray-400">{Math.round(percentage)}% utilizado</p>
      </div>

      <button
        onClick={onAddImagesClick}
        className="w-full md:w-auto px-6 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Fazer Upgrade
      </button>
    </div>
  );
};