import React, { useState } from 'react';
import { GenerationParams, AspectRatio } from '../types';

interface ImageGeneratorProps {
  onGenerate: (params: GenerationParams) => Promise<void>;
  isGenerating: boolean;
  initialContext?: string;
}

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  onGenerate,
  isGenerating,
  initialContext = ''
}) => {
  const [prompt, setPrompt] = useState(initialContext);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate({ prompt, aspectRatio });
  };

  const aspectRatios: { value: AspectRatio; label: string; icon: string }[] = [
    { value: "1:1", label: "Quadrado (1:1)", icon: "M4 4h16v16H4z" },
    { value: "16:9", label: "Paisagem (16:9)", icon: "M2 5h20v14H2z" },
    { value: "9:16", label: "Stories (9:16)", icon: "M5 2h14v20H5z" },
    { value: "4:3", label: "Retrato (4:3)", icon: "M3 3h18v18H3z" }, // Approx
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
        Criar Nova Imagem
      </h2>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-5">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            DESCRIÇÃOdo Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder="Descreva a imagem que você quer criar... Ex: Um robô futurista tomando café em Paris ao pôr do sol"
            className="w-full h-40 p-4 border border-gray-200 rounded-lg focus:ring-0 focus:ring-indigo-500 focus:border-transparent resize-none transition-shadow text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Formato
          </label>
          <div className="grid grid-cols-2 gap-2">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio.value}
                type="button"
                disabled={isGenerating}
                onClick={() => setAspectRatio(ratio.value)}
                className={`p-3 rounded-lg border text-sm flex items-center gap-2 transition-all ${
                  aspectRatio === ratio.value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                 <svg className="w-4 h-4 opacity-70" fill="currentColor" viewBox="0 0 24 24">
                   <path d={ratio.icon} />
                 </svg>
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating || !prompt.trim()}
          className={`w-full py-3 px-4 rounded-lg text-white font-medium shadow-sm transition-all flex items-center justify-center gap-2 mt-auto ${
            isGenerating || !prompt.trim()
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-red-600 hover:from-indigo-700 hover:to-red-700 hover:shadow-md'
          }`}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Gerando com Gemini...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Gerar Imagem
            </>
          )}
        </button>
      </form>
    </div>
  );
};