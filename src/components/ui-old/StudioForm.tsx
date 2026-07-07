// src/components/StudioForm.tsx
// src/components/StudioForm.tsx

'use client';
import React, { useState } from 'react';
// import { Button } from './ui/Button'; // Vamos usar o HTML nativo estilizado por enquanto para garantir a aparência nova
import { StudioFormProps } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import { CarouselGenerationPayload, StyleOption, SizeOption, Slide } from '@/types';
import { 
  Image as ImageIcon, Palette, Loader2, CheckCircle, 
  AlertTriangle, PlusCircle, XCircle, Wand2 
} from 'lucide-react';

const StudioForm: React.FC<StudioFormProps> = ({ project }) => {
  const { user } = useAuth();
  
  // --- ESTADOS (Lógica Original Mantida) ---
  const [slides, setSlides] = useState<Slide[]>([
    { id: Date.now() + 1, content: '' },
    { id: Date.now() + 2, content: '' },
    { id: Date.now() + 3, content: '' },
  ]);

  const [color, setColor] = useState('#814AC8');
  const [style, setStyle] = useState<StyleOption>('Minimalista');
  const [size, setSize] = useState<SizeOption>('1080x1080');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newCarouselId, setNewCarouselId] = useState<string | null>(null);

  // --- FUNÇÕES DE MANIPULAÇÃO (Lógica Original Mantida) ---
  const handleSlideContentChange = (id: number, newContent: string) => {
    setSlides(currentSlides =>
      currentSlides.map(slide =>
        slide.id === id ? { ...slide, content: newContent } : slide
      )
    );
  };

  const handleAddSlide = () => {
    setSlides(currentSlides => [
      ...currentSlides,
      { id: Date.now(), content: '' },
    ]);
  };

  const handleRemoveSlide = (id: number) => {
    if (slides.length <= 1) return; 
    setSlides(currentSlides => currentSlides.filter(slide => slide.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMessage("Você precisa estar logado para gerar um carrossel.");
      return;
    }

    setIsLoading(true);
    setIsSuccess(false);
    setErrorMessage(null);
    setNewCarouselId(null); 

    const slideContents = slides.map(slide => slide.content.trim());
    const hasEmptySlide = slideContents.some(content => content === '');

    if (hasEmptySlide) {
      setErrorMessage("Todos os slides devem ser preenchidos.");
      setIsLoading(false);
      return;
    }

    const script = slideContents.join('\n');
    const payload: CarouselGenerationPayload = { script, color, style, size, canvaDesignId: project.canvaDesignId || '' };

    try {
      const token = await user.getIdToken();
      // Simulando delay para você ver o loading
      await new Promise(resolve => setTimeout(resolve, 1500)); 
      
      const response = await fetch('/api/generate-canva', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Ocorreu um erro no servidor.');
      }

      setIsSuccess(true);
      setNewCarouselId(result.carouselId); 

    } catch (error: any) {
      console.error('Falha ao gerar carrossel:', error);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        setIsSuccess(false);
        setNewCarouselId(null);
      }, 5000);
    }
  };

  // --- O NOVO JSX (Layout Premium Light) ---
  return (
      <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* 1. SEÇÃO DE SLIDES (Script) */}
      <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
            <label className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <div className="p-2 bg-black-50 rounded-lg text-red-600">
                <ImageIcon className="h-5 w-5"/>
            </div>
            Roteiro dos Slides
            </label>
            <span className="text-xs text-gray-400 font-medium bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                {slides.length} slides ativos
            </span>
        </div>
        
        <div className="space-y-4">
          {slides.map((slide, index) => (
            <div key={slide.id} className="group relative flex items-start gap-3 transition-all">
               {/* Contador Visual */}
               <div className="flex flex-col items-center gap-1 mt-3">
                   <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-400 text-xs font-bold flex items-center justify-center border border-gray-200">
                       {index + 1}
                   </div>
                   {index < slides.length - 1 && <div className="w-px h-full bg-gray-100 min-h-[40px]"></div>}
               </div>

              <div className="flex-1">
                  <textarea
                    placeholder={index === 0 ? 'Título Principal (Capa)' : `Conteúdo do Slide ${index + 1}`}
                    value={slide.content}
                    onChange={(e) => handleSlideContentChange(slide.id, e.target.value)}
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-0 focus:ring-red-100 focus:border-red-500 outline-none transition-all text-gray-700 font-medium placeholder:text-gray-400 text-sm leading-relaxed resize-y min-h-[100px]"
                    required
                  />
              </div>
              
              <button 
                type="button" 
                onClick={() => handleRemoveSlide(slide.id)} 
                disabled={slides.length <= 1}
                className="mt-3 text-gray-300 hover:text-red-500 disabled:opacity-0 transition-colors p-1"
                title="Remover slide"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
        
        <button 
            type="button" 
            onClick={handleAddSlide} 
            className="w-full mt-6 py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-medium hover:border-red-400 hover:text-red-600 hover:bg-black-50 transition-all flex items-center justify-center gap-2 group"
        >
          <PlusCircle className="h-5 w-5 group-hover:scale-110 transition-transform" />
          Adicionar Novo Slide
        </button>
      </div>

      {/* 2. SEÇÃO DE SELECIONE: Estilo Visual */}
      <div className="bg-white border border-gray-200 p-8 rounded-xl shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
          <div className="p-2 bg-pink-50 rounded-lg text-pink-600">
            <Palette className="h-5 w-5" />
          </div>
          Identidade Visual
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Cor Principal */}
          <div className="space-y-3">
            <label htmlFor="color" className="text-sm font-semibold text-gray-700">Cor da Empresa</label>
            <div className="flex items-center gap-3 p-2 border border-gray-200 rounded-lg bg-gray-50">
                <input 
                type="color" 
                id="color" 
                value={color} 
                onChange={(e) => setColor(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border-none bg-transparent"
                />
                <span className="text-sm text-gray-600 font-mono uppercase">{color}</span>
            </div>
          </div>

          {/* Estilo */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700">Estilo do Layout</label>
            <div className="flex flex-col gap-2">
              {(['Minimalista', 'Visual'] as StyleOption[]).map((opt) => (
                 <button
                    key={opt}
                    type="button" 
                    onClick={() => setStyle(opt)} 
                    className={`px-4 py-2.5 text-sm font-medium rounded-lg border transition-all text-left flex items-center justify-between ${
                        style === opt 
                        ? 'bg-black-50 border-red-200 text-red-700 shadow-sm ring-1 ring-red-100' 
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                 >
                    {opt}
                    {style === opt && <CheckCircle className="w-4 h-4 text-red-600"/>}
                 </button>
              ))}
            </div>
          </div>

          {/* Tamanho */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700">Formato</label>
             <div className="flex flex-col gap-2">
                <button
                    type="button" 
                    onClick={() => setSize('1080x1080')} 
                    className={`px-4 py-2.5 text-sm font-medium rounded-lg border transition-all text-left flex items-center justify-between ${
                        size === '1080x1080' 
                        ? 'bg-black-50 border-red-200 text-red-700 shadow-sm ring-1 ring-red-100' 
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                 >
                    Quadrado (Post)
                    {size === '1080x1080' && <CheckCircle className="w-4 h-4 text-red-600"/>}
                 </button>
                 <button
                    type="button" 
                    onClick={() => setSize('1080x1350')} 
                    className={`px-4 py-2.5 text-sm font-medium rounded-lg border transition-all text-left flex items-center justify-between ${
                        size === '1080x1350' 
                        ? 'bg-black-50 border-red-200 text-red-700 shadow-sm ring-1 ring-red-100' 
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                 >
                    Retrato
                    {size === '1080x1350' && <CheckCircle className="w-4 h-4 text-red-600"/>}
                 </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. AÇÕES FINAIS (Rodapé Flutuante) */}
      <div className="flex flex-col items-center gap-4 pt-4 pb-12">
        {errorMessage && (
          <div className="flex items-center p-4 rounded-lg bg-black-50 border border-red-100 text-red-600 text-sm animate-shake">
            <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {isSuccess && newCarouselId && (
            <div className="flex items-center p-4 rounded-lg bg-green-50 border border-green-100 text-green-700 text-sm animate-fade-in mb-4">
                <CheckCircle className="mr-2 h-5 w-5" />
                <span>Design enviado para o Canva com sucesso! ID: <strong>{newCarouselId}</strong></span>
            </div>
        )}

        <button 
            type="submit" 
            disabled={isLoading}
            className={`
                w-full md:w-auto px-10 py-4 rounded-full font-bold text-base-text shadow-xl shadow-brand-black/20 
                flex items-center justify-center gap-3 transition-all transform hover:scale-105 active:scale-95
                ${isLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
                }
            `}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Gerando.. IA...
            </>
          ) : (
            <>
              <Wand2 className="h-5 w-5" />
              Gerar Design no Canva
            </>
          )}
        </button>
        <p className="text-xs text-gray-400">Isso consumirá 1 crédito da sua conta.</p>
      </div>
    </form>
  );
};

export default StudioForm;
