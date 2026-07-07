// src/components/studio/CreativePostLegend.tsx

import React, { useRef } from 'react';
import { PenTool, Image as ImageIcon, Upload, X, Plus, Loader2, Fingerprint, ImagePlus, Quote, TextInitial } from 'lucide-react';
import { resizeImage } from '@/lib/imageUtils';
import { useComunicUser } from '@/components/StyleTheme-UI/Layout-UI/ComunicUser';
import { PremiumSelect } from '@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumSelect';
import { PremiumTextArea } from '@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumTextArea';

export interface CreativePostLegendProps {
  contextText: string;
  setContextText: (text: string) => void;
  postName?: string;
  setPostName?: (name: string) => void;
  postImages: any[];
  setPostImages: React.Dispatch<React.SetStateAction<any[]>>;
  showStudioGallery: boolean;
  setShowStudioGallery: React.Dispatch<React.SetStateAction<boolean>>;
  selectedPartnerId: string;
  setPartnerId?: (id: string) => void;
  partners?: {id: string, nome_empresa: string}[];
  isEditorialLocked?: boolean;
  loadingGroups: boolean;
  studioGroups: any[];
  selectedStudioGroup: any;
  setSelectedStudioGroup: (group: any) => void;
  onGenerate?: () => void;
  loading?: boolean;
  hideContext?: boolean;
  hideGenerateButton?: boolean;
  hideHeader?: boolean;
}

export function CreativePostLegend({
  contextText,
  setContextText,
  postName,
  setPostName,
  postImages,
  setPostImages,
  showStudioGallery,
  setShowStudioGallery,
  selectedPartnerId,
  setPartnerId,
  partners,
  isEditorialLocked,
  loadingGroups,
  studioGroups,
  selectedStudioGroup,
  setSelectedStudioGroup,
  onGenerate,
  loading = false,
  hideContext = false,
  hideGenerateButton = false,
  hideHeader = false
}: CreativePostLegendProps) {
  const { showComunic } = useComunicUser();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    
    const currentCount = postImages.length;
    const allowedFiles = files.slice(0, 5 - currentCount);
    
    allowedFiles.forEach(async (file, index) => {
      try {
        const { base64, mimeType } = await resizeImage(file);
        setPostImages(prev => {
          if (prev.length >= 5) return prev;
          return [...prev, {
            id: `upload-${index}-${Date.now()}-${Math.random()}`,
            type: 'base64',
            base64: base64,
            mimeType: mimeType
          }];
        });
      } catch (error) {
        console.error('Erro ao processar imagem:', error);
      }
    });
  };

  return (
    <div className="group p-6 md:p-8 relative overflow-hidden transition-all flex flex-col h-full card-dark-glass border-white/10 rounded-[24px] shadow-md hover:shadow-lg">
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
      
      {!hideHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/20 relative z-10">
          <div className="flex items-center gap-4">
             <div className="relative w-10 h-10 rounded-lg transition-all duration-300 ease-out border border-white/10 flex items-center justify-center bg-white/5">
             <TextInitial className="w-5 h-5 text-gray-400" />
          </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-title font-medium text-white text-lg leading-tight">
                Studio Legendas
              </h2>
            </div>
          </div>
          

          {/* CLIENTE DO POST SELECT - Lista Pequena Lateral */}
          {partners && setPartnerId && !isEditorialLocked && (
            <div className="w-full sm:w-48 shrink-0 relative z-50">
              <PremiumSelect
                value={selectedPartnerId || 'uso-pessoal'}
                onChange={(e) => setPartnerId(e.target.value)}
                options={[
                  { label: "Uso Pessoal", value: "uso-pessoal" },
                  ...partners.map(p => ({ label: p.nome_empresa, value: p.id }))
                ]}
              />
            </div>
          )}
        </div>
      )}
      
      <div className="space-y-6 flex-1 relative z-10">
        
        {/* Se hideHeader for true, a seleção de cliente (se necessária) deve aparecer aqui (Fallback) */}
        {hideHeader && partners && setPartnerId && !isEditorialLocked && (
          <div className="space-y-1.5">
            <PremiumSelect
              value={selectedPartnerId || 'uso-pessoal'}
              onChange={(e) => setPartnerId(e.target.value)}
              options={[
                { label: "Uso Pessoal", value: "uso-pessoal" },
                ...partners.map(p => ({ label: p.nome_empresa, value: p.id }))
              ]}
            />
          </div>
        )}

        {!hideContext && (
          <div className="space-y-2">
            <PremiumTextArea
              label="TEMA: (OPCIONAL)"
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder="Descreva o assunto e tópicos sobre o conteúdo"
              style={{ minHeight: '128px' }}
            />
          </div>
        )}

        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-[11px] font-title font-medium text-white uppercase tracking-wide whitespace-nowrap">
                Slides {postImages.length}/5:
              </label>
            </div>
            
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[10px] font-title text-white uppercase bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-sm border border-white/10 transition-all flex items-center gap-1.5 hover:opacity-90 shadow-md"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>
              <input type="file" multiple accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />

              <button 
                type="button"
                onClick={() => setShowStudioGallery(prev => !prev)}
                className="text-[10px] font-title text-white uppercase bg-white/5 hover:bg-white/10 px-3 py-1 rounded-sm border border-white/10 transition-all flex items-center gap-1.5 hover:opacity-90 shadow-md"
              >
                <ImageIcon className="w-3 h-3" />
                Studio
              </button>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar min-h-[110px] items-center">
            {postImages.map((img, i) => (
              <div key={img.id} className="relative h-20 w-20 rounded-md overflow-hidden border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center shrink-0 group shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={img.type === 'url' ? img.url : `data:${img.mimeType || 'image/png'};base64,${img.base64}`} 
                  className="h-full w-full object-cover" 
                  alt={`Slide ${i + 1}`} 
                />
                <button 
                  type="button"
                  onClick={() => setPostImages(prev => prev.filter(item => item.id !== img.id))}
                  className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-brand-red rounded-full text-white shadow-sm hover:scale-110 transition-all z-10"
                  title="Excluir Imagem"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-[9px] text-white font-sans text-center py-0.5">
                  Slides {i + 1}
                </div>
              </div>
            ))}
            
            {postImages.length > 0 && postImages.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-20 w-20 rounded-md border border-dashed border-white/40 hover:border-brand-red bg-transparent flex flex-col items-center justify-center shrink-0 hover:bg-white/5 text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-title mt-1">Adicionar</span>
              </button>
            )}
            
            {postImages.length === 0 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex flex-col items-center justify-center text-gray-400 py-6 hover:text-white border border-dashed border-white/40 rounded-md bg-transparent hover:bg-white/5 transition-all cursor-pointer min-h-[84px] w-full"
              >
                <Plus className="w-6 h-6 mb-1 text-gray-400" />
                <span className="text-xs font-title text-gray-400">Nenhum slide. Clique para adicionar (até 5)</span>
              </button>
            )}
          </div>
        </div>

        {showStudioGallery && (
          <div className="space-y-2 border-t border-white/5 pt-4 animate-fade-in">
            <label className="text-[11px] font-title text-white uppercase tracking-wide">Importar do Studio</label>
            {!selectedPartnerId || selectedPartnerId === 'uso-pessoal' ? (
              <div className="text-xs text-gray-400 font-title py-4">Por favor, selecione um cliente para ver as imagens do Studio.</div>
            ) : loadingGroups ? (
              <div className="text-xs text-gray-400 font-title flex items-center gap-2 py-2"><Loader2 className="w-4 h-4 animate-spin text-brand-red"/> Carregando do Studio...</div>
            ) : studioGroups.length === 0 ? (
              <div className="text-xs font-title text-gray-400 py-2">Nenhuma imagem gerada encontrada para este cliente no Studio.</div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {studioGroups.map(group => {
                  const isSelected = selectedStudioGroup?.groupId === group.groupId;
                  return (
                    <div 
                      key={group.groupId} 
                      onClick={() => {
                        setSelectedStudioGroup(group);
                        if (setPostName && group.postName) {
                          setPostName(group.postName);
                        } else if (setPostName) {
                          setPostName(group.groupId);
                        }
                        const groupImages = group.images.slice(0, 5).map((img: any, idx: number) => ({
                          id: `studio-${group.groupId}-${idx}-${Date.now()}`,
                          type: 'url',
                          url: img.url,
                          originalPrompt: img.originalPrompt,
                          refinedPrompt: img.refinedPrompt,
                          storagePath: img.storagePath
                        }));
                        setPostImages(groupImages);
                      }}
                      className={`relative h-24 w-24 rounded-md overflow-hidden border-2 cursor-pointer shrink-0 transition-all ${isSelected ? 'border-brand-red ring-2 ring-brand-red/20' : 'border-white/10 hover:border-brand-red/50'}`}
                    >
                      {group.images[0] && (
                        <> 
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={group.images[0].url} className="h-full w-full object-cover" alt="Group" />
                        </>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-black/80 p-1.5 text-[9px] text-white font-bold text-center flex flex-col">
                        <span>{group.isCarousel ? 'Carrossel' : 'Post Único'}</span>
                        <span className="text-white/70 font-sans">{group.images.length} imgs</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {!hideGenerateButton && (
        <div className="mt-auto pt-5 border-t border-white/10 relative z-10 flex flex-col gap-2">
          <button 
            onClick={() => {
              if (!contextText.trim() && postImages.length === 0) {
                showComunic('Por favor, adicione um Assunto/Tema ou pelo menos um Slide (imagem) para gerar a legenda.', 'error');
                return;
              }
              if (onGenerate) onGenerate();
            }}
            disabled={loading}
            className={`w-full text-center text-white text-sm font-title px-4 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-brand-red transition-all flex items-center justify-center gap-2 ${
              (!contextText.trim() && postImages.length === 0) 
                ? 'bg-white/5 text-gray-600 cursor-not-allowed' 
                : 'bg-black hover:opacity-90 shadow-md'
            }`}
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin font-sans text-white" /> Gerando Legenda...</>

            ) : (
             <span>Gerar Legenda</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
