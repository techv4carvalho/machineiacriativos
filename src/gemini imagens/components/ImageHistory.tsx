import React from 'react';
import Image from 'next/image';
import { GeneratedImage } from '../types';

interface ImageHistoryProps {
  images: GeneratedImage[];
  onSelect: (image: GeneratedImage) => void;
  onArchive: (id: string) => void;
}

export const ImageHistory: React.FC<ImageHistoryProps> = ({
  images,
  onSelect,
  onArchive
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-full flex flex-col">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Histórico</h2>
      
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-200">
        {images.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">Seu histórico está vazio</p>
          </div>
        ) : (
          images.map((img) => (
            <div 
              key={img.id}
              className="group relative bg-gray-50 rounded-lg overflow-hidden border border-gray-100 transition-all hover:shadow-md cursor-pointer"
              onClick={() => onSelect(img)}
            >
              <div className="aspect-square w-full">
                <Image 
                  src={img.url} 
                  alt={img.prompt} 
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="p-2">
                 <p className="text-xs text-gray-600 line-clamp-2">{img.prompt}</p>
                 <p className="text-[10px] text-gray-400 mt-1">
                   {img.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </p>
              </div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onArchive(img.id);
                }}
                className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black-50"
                title="Excluir"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};