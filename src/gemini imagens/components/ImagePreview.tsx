import React from 'react';
import Image from 'next/image';

interface ImagePreviewProps {
  imageUrl?: string;
  isGenerating: boolean;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  imageUrl,
  isGenerating
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
         <h2 className="text-lg font-semibold text-gray-900">Visualização</h2>
         {imageUrl && (
           <a 
            href={imageUrl} 
            download="generated-image.png"
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
             </svg>
             Download
           </a>
         )}
      </div>

      <div className="flex-1 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 overflow-hidden relative flex items-center justify-center group">
        {isGenerating ? (
          <div className="text-center p-8">
            <div className="relative w-20 h-20 mx-auto mb-4">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-200 rounded-full opacity-25"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <h3 className="text-gray-900 font-medium mb-1">A mágica está acontecendo</h3>
            <p className="text-gray-400 text-sm">Gerando imagem...</p>
          </div>
        ) : imageUrl ? (
          <Image 
            src={imageUrl} 
            alt="Generated content" 
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="text-center p-8 text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-medium">Nenhuma imagem gerada</p>
            <p className="text-sm mt-1">Preencha o formulário para começar</p>
          </div>
        )}
      </div>
    </div>
  );
};