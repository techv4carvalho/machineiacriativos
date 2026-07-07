import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Wand2, ArrowRight, ArrowLeft, LayoutTemplate, Palette, Settings, X, Upload, AlertCircle, ImagePlus, MousePointerClick, ImageUp, Pipette, Globe, Layers, Type, Loader2, ChevronDown, MonitorPlay, Undo2, Redo2, Grid2x2Plus, Paintbrush, Repeat, Crop, ImageUpscale, Maximize2, Minimize2 } from "lucide-react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { getApp } from "firebase/app";
import Link from "next/link";
import { toast } from "sonner";
import { GenerationParams } from "@/types";
import { PremiumSelect } from '@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumSelect';

interface ImageGeneratorProps {
  onGenerate: (params: GenerationParams) => void;
  isGenerating: boolean;
  initialContext?: string;
  postTitle?: string;
  postContent?: string;
  clientStyle?: {
    fontHeading?: string;
    fontBody?: string;
    primaryColor?: string;
    colorBackground?: string;
    colorTexto?: string;
    products?: any[];
    themeLight?: any;
    themeDark?: any;
    logo?: string;
    logoSpec?: any;
  };
  onOpenStyleModal: () => void;
  onOpenAIConfigModal: () => void;
  projectId?: string;
  postId?: string;
  partnerId?: string;
  assignedPartners?: { id: string; nome_empresa: string }[];
  setPartnerId?: (id: string) => void;
}

const STYLES = [
  { id: "minimalista", label: "Minimalista", description: "Design minimalista sofisticado e elegante. Foco na clareza visual e equilíbrio, com composição estruturada e atraente. Uso estratégico de respiro sem esvaziar a imagem. Formas limpas e paleta harmoniosa. A imagem deve ter presença visual forte e elementos definidos, livre de poluição, rica em classe." },
  { id: "ilustracao", label: "Ilustração 3D", description: "Ilustração 3D premium de altíssimo padrão para ícones e elementos visuais. Estilo corporativo tech, moderno e luxuoso (CGI avançado, renderização Octane). Materiais sofisticados como vidro fosco, metais e luzes emissivas sutis (neon). Iluminação dramática de estúdio com alto contraste. Design focado em inovação e tecnologia, mantendo um visual estritamente profissional e elegante. Sem aspecto infantil ou cartoon." },
  { id: "social-media", label: "Social Media", description: "Design visual de alto impacto para redes sociais. Composição vibrante e moderna, feita para prender a atenção (scroll-stopping). Estética premium de agência criativa, cores atraentes e iluminação impecável. Elementos dinâmicos, foco perfeito no assunto principal e áreas de respiro (safe zones) projetadas para inclusão de textos. Qualidade de altíssimo nível, transmitindo sofisticação e engajamento imediato." },
  { id: "anuncios", label: "Anúncios", description: "Design de anúncio comercial de alta Gerar Conversão. Otimizado para campanhas de marketing digital. Layout visual limpo e profissional com uma estrutura de resposta direta persuasiva. Alto contraste, hierarquia visual focada, ponto focal claro para o produto ou tema. Qualidade de agência de publicidade premium, elegante, moderno, pronto para sobreposições de texto." },
];

const SIZES = [
  { id: "1:1", label: "Post 1:1" },
  { id: "9:16", label: "Story 9:16" },
];

export function ImageGenerator({
  onGenerate,
  isGenerating,
  initialContext = "",
  postTitle,
  postContent,
  clientStyle,
  onOpenStyleModal,
  onOpenAIConfigModal,
  projectId,
  postId,
  partnerId,
  assignedPartners = [],
  setPartnerId,
}: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState(initialContext);
  const [style, setStyle] = useState(""); // Default to empty
  const [size, setSize] = useState<GenerationParams["size"] | "">("");
  const [copyText, setCopyText] = useState("");
  const [themeStyle, setThemeStyle] = useState<'light' | 'dark'>('light');
  const [fontStyle, setFontStyle] = useState<'heading' | 'body'>('heading');
  const [additionalStyleSpec, setAdditionalStyleSpec] = useState("");
  const [refImages, setRefImages] = useState<{ name: string; base64: string; mimeType: string }[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [productFidelity, setProductFidelity] = useState<'strict' | 'flexible' | 'reference'>('strict');
  const [language, setLanguage] = useState("pt-br");
  const [quantity, setQuantity] = useState<number | "">("");
  const [noText, setNoText] = useState(false);
  const [noLogo, setNoLogo] = useState(true);
  const [isFreeCreation, setIsFreeCreation] = useState(false);

  // Layout states
  const [activeMenu, setActiveMenu] = useState<'style' | 'language' | 'layers' | 'text' | 'reference' | null>(null);
  const [showSpecificText, setShowSpecificText] = useState(false);
  const [isSlideTextExpanded, setIsSlideTextExpanded] = useState(false);
  const [showTextInstructions, setShowTextInstructions] = useState(false);
  const [showStyleAlert, setShowStyleAlert] = useState(false);
  const [showLayersAlert, setShowLayersAlert] = useState(false);
  const [isInputExpanded, setIsInputExpanded] = useState(false);

  const toggleMenu = (menu: 'style' | 'language' | 'layers' | 'text' | 'reference') => {
    setActiveMenu(prev => prev === menu ? null : menu);
  };

  // Suggestion State
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Saved Styles
  const [savedStyles, setSavedStyles] = useState<any[]>([]);

  const hasContext = Boolean((postTitle && postContent) || initialContext);

  useEffect(() => {
    import('@/services/studioService').then(({ studioService }) => {
      studioService.getStyleDesigns(partnerId || 'uso-pessoal').then(setSavedStyles);
    });
  }, [partnerId]);

  const fetchSuggestions = React.useCallback(async () => {
    setIsLoadingSuggestions(true);
    setShowSuggestions(true);
    try {
      const app = getApp();
      const functions = getFunctions(app, "southamerica-east1");
      const suggestFn = httpsCallable(functions, "suggestImagePrompts");

      const result = await suggestFn({
        postTitle,
        postContent,
        theme: "Social Media",
      });

      const data = result.data as any;
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error("Erro ao buscar sugestões:", error);
      setShowSuggestions(false);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, [postTitle, postContent]);

  useEffect(() => {
    if (postTitle && postContent) {
      fetchSuggestions();
    }
  }, [postTitle, postContent, fetchSuggestions]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlQty = urlParams.get("quantity");
      if (urlQty) {
        const qtyNum = Number(urlQty);
        if ([1, 3, 5].includes(qtyNum)) {
          setQuantity(qtyNum);
        }
      }
      const urlLang = urlParams.get("language");
      if (urlLang && ["pt-br", "en", "es"].includes(urlLang)) {
        setLanguage(urlLang);
      }
      const urlNoText = urlParams.get("noText");
      if (urlNoText === "true") {
        setNoText(true);
      }
      const urlNoLogo = urlParams.get("noLogo");
      if (urlNoLogo === "true") {
        setNoLogo(true);
      }
    }
  }, []);

  const handleSelectSuggestion = (selectedPrompt: string) => {
    setPrompt(selectedPrompt);
    setShowSuggestions(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    if (refImages.length + newFiles.length > 3) {
      toast.error("Você pode selecionar no máximo 3 imagens de referência.");
      return;
    }

    newFiles.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Por favor, selecione apenas arquivos de imagem.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(",")[1];
        setRefImages((prev) => [
          ...prev,
          {
            name: file.name,
            base64: base64String,
            mimeType: file.type,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setRefImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    
    if (!style) {
      setShowStyleAlert(true);
      setTimeout(() => setShowStyleAlert(false), 4000);
      return;
    }

    if (!quantity || !size) {
      setShowLayersAlert(true);
      setTimeout(() => setShowLayersAlert(false), 4000);
      return;
    }
    
    const FULL_SPECIFICATIONS: Record<string, string> = {
      'minimalista': 'Design minimalista sofisticado e elegante. Foco na clareza visual e equilíbrio, mantendo uma composição estruturada e atraente. Uso estratégico de espaços de respiro (negative space) sem esvaziar a imagem. Formas limpas, texturas premium e paleta de cores harmoniosa com contrastes pontuais. Estética editorial moderna. A imagem deve ter presença visual marcante e elementos perfeitamente definidos, totalmente livre de poluição, rica em detalhes sofisticados e estilo.',
      'ilustracao': 'Ilustração 3D premium de altíssimo padrão para ícones e elementos visuais. Estilo corporativo tech, moderno e luxuoso (CGI avançado, renderização Octane). Materiais sofisticados como vidro fosco, metais e luzes emissivas sutis (neon). Iluminação dramática de estúdio com alto contraste. Design focado em inovação e tecnologia, mantendo um visual estritamente profissional e elegante. Sem aspecto infantil ou cartoon.',
      'social-media': 'Design visual de alto impacto para redes sociais. Composição vibrante e moderna, feita para prender a atenção (scroll-stopping). Estética premium de agência criativa, cores atraentes e iluminação impecável. Elementos dinâmicos, foco perfeito no assunto principal e áreas de respiro (safe zones) projetadas para inclusão de textos. Qualidade de altíssimo nível, transmitindo sofisticação e engajamento imediato.',
      'anuncios': 'Design de anúncio comercial de alta Gerar Conversão. Otimizado para campanhas de marketing digital. Layout visual limpo e profissional com uma estrutura de resposta direta persuasiva. Alto contraste, hierarquia visual focada, ponto focal claro para o produto ou tema. Qualidade de agência de publicidade premium, elegante, moderno, pronto para sobreposições de texto.',
    };

    const fullStyleDirective = FULL_SPECIFICATIONS[style] || style;

    let resolvedThemeStyle: any = undefined;
    let resolvedFontStyle: string | undefined = undefined;

    if (clientStyle) {
      if (themeStyle === 'dark' && clientStyle.themeDark) {
        resolvedThemeStyle = clientStyle.themeDark;
      } else if (clientStyle.themeLight) {
        resolvedThemeStyle = clientStyle.themeLight;
      } else {
        resolvedThemeStyle = clientStyle;
      }
      
      resolvedThemeStyle = {
        primaryColor: resolvedThemeStyle.primaryColor,
        colorBackground: resolvedThemeStyle.colorBackground,
        colorTexto: resolvedThemeStyle.colorTexto
      };

      resolvedFontStyle = `${clientStyle.fontHeading || 'Padrão'} & ${clientStyle.fontBody || 'Padrão'}`;
    }

    const payload: GenerationParams = {
      prompt,
      style: fullStyleDirective,
      size: size as GenerationParams["size"],
      language,
      quantity: quantity as number,
      productFidelity,
    };

    if (resolvedThemeStyle) payload.themeStyle = resolvedThemeStyle;
    if (resolvedFontStyle) payload.fontStyle = resolvedFontStyle;
    if (additionalStyleSpec) {
      payload.additionalStyleSpec = additionalStyleSpec;
      const selectedStyle = savedStyles.find(s => s.styleSpec === additionalStyleSpec);
      if (selectedStyle) {
        payload.styleName = selectedStyle.tag || selectedStyle.name;
      }
    }

    // Only apply copyText if the UI specific text is toggled open and has content
    if (showSpecificText && copyText && !noText && copyText.trim() !== '') {
      payload.copyText = copyText;
    }

    if (refImages && refImages.length > 0) {
      payload.refImages = refImages;
    }

    if (selectedProductId && clientStyle?.products) {
      const productAsset = clientStyle.products.find(p => p.id === selectedProductId);
      if (productAsset) {
        payload.productAsset = productAsset;
      }
    }

    if (noText) {
      payload.noText = true;
    }

    onGenerate(payload);
  };

  

  return (
    <div className="card-dark-glass border border-white/5 shadow-md rounded-2xl md:rounded-3xl p-4 md:p-6 h-full min-h-[800px] flex flex-col overflow-hidden relative group">
       
       <div className="mb-4 shrink-0 flex flex-col sm:flex-row justify-between items-start gap-4">
         <div className="flex-1">
            <h2 className="text-base md:text-lg font-medium font-title text-white flex items-center gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-md bg-black/50 flex items-center justify-center border border-white/10 shrink-0 shadow-inner">
                <ImagePlus className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
              </div>
              Studio Criativo
            </h2>
         </div>
         <div className="flex flex-wrap items-center gap-3">
            {/* Toggle Post | Manual */}
            <div className="flex bg-black/50 border border-white/10 p-1 rounded-md shadow-inner">
              <Link 
                href={`/dashboard/studio?id=${projectId || ''}`}
                className="px-4 py-1.5 text-[10px] font-title font-medium uppercase tracking-widest rounded-sm text-white hover:text-white transition-colors flex items-center justify-center"
              >
                Post
              </Link>
              <div 
                className="px-4 py-1.5 text-[10px] font-title font-medium uppercase tracking-widest rounded-sm bg-white/10 border border-white/10 text-white flex items-center justify-center"
              >
                Manual
              </div>
            </div>
         </div>
       </div>

       {/* Compact Top Config Bar */}
       <div className="mb-4 flex flex-col sm:flex-row gap-3 bg-black/50 rounded-md border border-white/5 p-3 shrink-0 relative z-20">
         <div className="flex-1 relative">
           <PremiumSelect 
             value={partnerId || ""}
             onChange={(e) => setPartnerId && setPartnerId(e.target.value)}
             options={[
               { label: "Uso Pessoal", value: "" },
               ...assignedPartners.map(p => ({ label: p.nome_empresa, value: p.id }))
             ]}
           />
         </div>
         
         <div className="flex items-center gap-2 shrink-0">
           {(clientStyle?.themeLight || clientStyle?.themeDark) && (
             <div className="flex bg-black/50 p-1 rounded-md border border-white/5 h-[34px]">
               <button
                 type="button"
                 onClick={() => setThemeStyle('light')}
                 className={`px-3 flex items-center justify-center text-[10px] font-title font-medium rounded-sm transition-all ${themeStyle === 'light' ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
               >
                 LIGHT
               </button>
               <button
                 type="button"
                 onClick={() => setThemeStyle('dark')}
                 className={`px-3 flex items-center justify-center text-[10px] font-title font-medium rounded-sm transition-all ${themeStyle === 'dark' ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
               >
                 DARK
               </button>
             </div>
           )}
           <button
             type="button"
             id="btn-client-style"
             onClick={onOpenStyleModal}
             className="flex items-center justify-center gap-1.5 px-3 py-2 text-[10px] font-title font-medium text-gray-300 bg-black/50 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px]"
             title="Perfil Estilo"
           > 
             <Palette className="w-4 h-4 text-gray-400" /> 
             ID
           </button>
           <button
             type="button"
             onClick={onOpenAIConfigModal}
             className="flex items-center justify-center p-2 text-xs font-sans text-gray-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 rounded-md transition-all shadow-sm h-[34px] w-[34px]"
             title="Configuração da IA"
           >
             <Settings className="w-4 h-4 text-gray-400" />
           </button>
         </div>
       </div>

       {/* Expandable Prompt Bar */}
       <div className="flex-1 w-full relative z-20 flex flex-col min-h-0">
         <div className={`w-full h-full p-2 sm:p-3 shadow-elevated bg-black/50 backdrop-blur-[10px] border border-white/10 rounded-xl relative transition-all duration-500 shadow-2xl flex flex-col`}>
           
           {/* Active Menus and Extra Context */}
           <div className="shrink-0 flex flex-col gap-2 max-h-[350px] overflow-y-auto custom-scrollbar">
              {showSuggestions && !isGenerating && (
                 <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-2xl animate-fade-in text-white mb-2">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-gray-400" />
                        Sugestões de Prompt
                      </h3>
                      <button onClick={() => setShowSuggestions(false)} className="text-gray-500 hover:text-white"><X className="w-4 h-4" /></button>
                    </div>
                    {isLoadingSuggestions ? (
                      <div className="py-8 flex flex-col items-center justify-center">
                        <Loader2 className="w-6 h-6 text-brand-red animate-spin mb-3" />
                        <p className="text-xs text-gray-400 font-medium">Analisando contexto...</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {suggestions.map((option, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleSelectSuggestion(option.description)}
                            className="group p-3 rounded-md border border-white/5 hover:border-brand-red/50 bg-black/50 hover:bg-white/5 cursor-pointer transition-all"
                          >
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[9px] font-bold text-gray-400">Opção {idx + 1}</span>
                              <ArrowRight className="w-3 h-3 text-gray-500 group-hover:text-brand-red transition-colors" />
                            </div>
                            <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">{option.description}</p>
                          </div>
                        ))}
                      </div>
                    )}
                 </div>
              )}

              {activeMenu === 'reference' && (
                 <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-2xl animate-fade-in text-white mb-2">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xs font-medium font-title uppercase tracking-wider text-gray-300 flex items-center gap-2">
                        <Upload className="w-3.5 h-3.5 text-gray-400" />
                        REFERÊNCIA VISUAL
                      </h3>
                      <button onClick={() => setActiveMenu(null)} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded-md transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                    
                    <div className="space-y-3">
                      {/* Image Upload Section */}
                      <div className="bg-black/50 border border-white/5 rounded-md p-3 relative shadow-inner">
                        <div className="flex justify-between items-center mb-3">
                          <label className="flex items-center gap-1.5 text-[10px] font-title font-medium text-gray-300 uppercase tracking-wide">
                             Enviar Referência
                          </label>
                          <label className="text-[9px] font-bold bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded-sm transition-colors uppercase tracking-wide flex items-center gap-1 cursor-pointer">
                            <Upload className="w-3 h-3" />
                            Upload
                            <input 
                              type="file"
                              className="hidden"
                              accept="image/*"
                              multiple
                              onChange={handleFileChange}
                            />
                          </label>
                        </div>
                        
                        {/* Selected Images Preview */}
                        {refImages.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {refImages.map((img: any, i) => (
                              <div key={i} className="relative w-12 h-12 rounded-md overflow-hidden border border-white/20 group">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`data:${img.mimeType};base64,${img.base64}`} alt="ref" className="w-full h-full object-cover" />
                                <button 
                                  onClick={() => handleRemoveImage(i)}
                                  className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X className="w-4 h-4 text-white" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[10px] text-gray-500 text-center py-2 border border-dashed border-white/10 rounded-md">
                            Nenhuma imagem selecionada
                          </div>
                        )}
                      </div>

                      {/* Product Select Section */}
                      <div className="bg-black/50 border border-white/5 rounded-md p-3 relative shadow-inner">
                        <div className="flex justify-between items-center mb-3">
                          <label className="flex items-center gap-1.5 text-[10px] font-title font-medium text-gray-300 uppercase tracking-wide">
                             Produto da Marca
                          </label>
                          <button 
                            type="button"
                            onClick={onOpenStyleModal}
                            className="text-[9px] font-bold bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded-sm transition-colors uppercase tracking-wide"
                            title="Ficha Style"
                          >
                            + Novo
                          </button>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          {clientStyle?.products && clientStyle.products.length > 0 ? (
                            <select
                              value={selectedProductId}
                              onChange={(e) => setSelectedProductId(e.target.value)}
                              className="w-full p-2 rounded-md bg-black/50 border border-white/10 text-[10px] md:text-xs font-sans font-medium text-white outline-none focus:border-brand-red"
                            >
                              <option value="">(Sem produto vinculado)</option>
                              {clientStyle.products.map((p: any) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          ) : (
                            <div className="text-[10px] text-gray-500 mb-1">
                              Nenhum produto cadastrado.
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[9px] font-bold text-gray-500 uppercase">Modelo Pendente:</span>
                            <div className="bg-black/30 border border-white/5 text-[9px] text-gray-400 px-2 py-1 rounded">Produto</div>
                          </div>
                        </div>
                      </div>
                    </div>
                 </div>
              )}

              {activeMenu === 'style' && (
                 <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-2xl animate-fade-in text-white mb-2">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xs font-medium font-title uppercase tracking-wider text-gray-300 flex items-center gap-2">
                        <Paintbrush className="w-3.5 h-3.5 text-brand-red" />
                        ESTILO VISUAL
                      </h3>
                      <button onClick={() => setActiveMenu(null)} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded-md transition-colors"><X className="w-4 h-4" /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                      {STYLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setStyle(s.id);
                            setShowStyleAlert(false);
                          }}
                          className={`p-4 text-left rounded-xl border transition-all flex flex-col justify-start gap-2 shadow-sm ${
                            style === s.id
                              ? "border-brand-red bg-brand-red/10 scale-[0.98]"
                              : "border-white/5 hover:border-white/20 bg-black/50 hover:bg-black/60"
                          }`}
                        >
                          <span className={`font-title font-medium text-xs ${style === s.id ? "text-white" : "text-white"}`}>
                            {s.label}
                          </span>
                          <p className={`text-[10px] font-sans ${style === s.id ? "text-gray-400" : "text-gray-400"}`}>
                            {s.description}
                          </p>
                        </button>
                      ))}
                    </div>
                    
                    {savedStyles.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10">
                        <div className="col-span-2">
                          <label className="block text-[9px] font-title font-medium text-gray-400 mb-1.5 uppercase">Ficha Style</label>
                          <select
                            value={additionalStyleSpec}
                            onChange={(e) => setAdditionalStyleSpec(e.target.value)}
                            className="w-full p-2 rounded-md bg-black/50 border border-white/10 text-[10px] md:text-xs font-medium text-white outline-none focus:border-brand-red"
                          >
                            <option value="">(Sem Ficha)</option>
                            {savedStyles.map((s) => (
                              <option key={s.id} value={s.styleSpec}>{s.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                 </div>
              )}

              {activeMenu === 'text' && (
                 <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-2xl animate-fade-in text-white mb-2">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xs font-title uppercase tracking-wider text-gray-300 flex items-center gap-2 relative">
                        <Type className="w-3.5 h-3.5 text-gray-400" /> Textos e Idioma
                        <button 
                          type="button"
                          onClick={() => setShowTextInstructions(!showTextInstructions)}
                          className="hover:scale-110 transition-transform"
                        >
                          <AlertCircle className="w-3.5 h-3.5 text-brand-red cursor-pointer" />
                        </button>
                        
                        {/* Tooltip de Instruções */}
                        <div className={`absolute left-0 top-full mt-2 w-[280px] bg-zinc-800 border border-white/10 rounded-md p-3 shadow-2xl transition-all z-50 text-left ${showTextInstructions ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                          <div className="flex justify-between items-center mb-2">
                            <p className="text-[10px] font-bold text-white font-sans tracking-wide">
                              Instruções de Preenchimento
                            </p>
                            <button onClick={() => setShowTextInstructions(false)} className="text-gray-500 hover:text-white">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[9px] text-gray-300 font-sans mb-2 leading-relaxed">
                            Para gerar 1 IMAGEM/POST livremente, preencha:
                          </p>
                          <div className="flex flex-col gap-1.5 mb-2 pl-2 border-l border-brand-red">
                            <p className="text-[9px] text-gray-300 font-sans leading-relaxed">
                              <span className="font-bold text-white">DESCRIÇÃO VISUAL &rarr;</span> Cena desejada com detalhes.
                            </p>
                            <p className="text-[9px] text-gray-300 font-sans leading-relaxed">
                              <span className="font-bold text-white">TEXTO ESPECÍFICO &rarr;</span> Texto da Imagem.
                            </p>
                          </div>
                          <p className="text-[9px] text-brand-red font-sans font-medium bg-brand-red/10 p-1.5 rounded-sm border border-brand-red/20">
                            * &quot;slide-01 a 05&quot; apenas para gerar múltiplas imagens.
                          </p>
                        </div>
                      </h3>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-bold text-gray-500">{!noText ? 'ON' : 'OFF'}</span>
                          <button
                            type="button"
                            onClick={() => setNoText(!noText)}
                            className={`w-9 h-5 rounded-full relative transition-colors ${!noText ? 'bg-brand-red' : 'bg-gray-700'}`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${!noText ? 'left-[18px]' : 'left-1'}`} />
                          </button>
                        </div>
                        <button onClick={() => setActiveMenu(null)} className="text-gray-500 hover:text-white"><X className="w-4 h-4" /></button>
                      </div>
                    </div>
                    
                    <div className="mb-4 flex items-center justify-between bg-black/50 p-2 rounded-md border border-white/5">
                      <label className="text-[10px] font-title font-medium text-gray-400 uppercase tracking-wide">Idioma Principal</label>
                      <div className="flex gap-1 bg-black/50 p-0.5 rounded-md border border-white/5">
                        {[{id: 'pt-br', label: 'PT-BR'}, {id: 'en', label: 'EN'}, {id: 'es', label: 'ES'}].map(l => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setLanguage(l.id)}
                            className={`px-3 py-1 text-[10px] font-title rounded-sm transition-all ${language === l.id ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                          >
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-black/50 border border-white/5 rounded-md p-3 relative shadow-inner">
                      <div className={`flex justify-between items-center ${isSlideTextExpanded ? 'mb-3' : ''}`}>
                        <label className="flex items-center gap-1.5 text-[10px] font-title font-medium text-gray-300 uppercase tracking-wide">
                           Adicionar Texto
                        </label>
                        <button 
                          type="button"
                          onClick={() => setIsSlideTextExpanded(!isSlideTextExpanded)}
                          className="text-[9px] font-bold bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded-sm transition-colors uppercase tracking-wide"
                        >
                          {isSlideTextExpanded ? 'Recolher' : 'Inserir'}
                        </button>
                      </div>
                      {isSlideTextExpanded && (
                        <textarea
                          value={copyText}
                          onChange={(e) => setCopyText(e.target.value)}
                          disabled={noText}
                          className={`w-full h-24 p-3 rounded-md border border-white/5 bg-black/50 outline-none text-[10px] placeholder:text-[12px] leading-relaxed resize-none text-gray-200 focus:border-white/20 transition-all custom-scrollbar ${noText ? 'opacity-30 cursor-not-allowed' : ''}`}
                          placeholder={noText ? "Textos desabilitados pela chave acima." : "Exemplo para aplicar texto no slide: \nSlide-01 - Titulo: copy - Subtitulo: copy"}
                        />
                      )}
                    </div>
                 </div>
              )}

              {activeMenu === 'layers' && (
                 <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-md p-4 shadow-2xl animate-fade-in text-white mb-2">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xs font-medium font-title uppercase tracking-wider text-gray-300 flex items-center gap-2">
                        <Crop className="w-3.5 h-3.5 text-gray-400" />
                         PROPORÇÃO SLIDES
                      </h3>
                      <button onClick={() => setActiveMenu(null)} className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded-md transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-black/50 p-2 rounded-md border border-white/5 gap-2 sm:gap-0">
                        <label className="text-[10px] font-title font-medium text-gray-400 uppercase tracking-wide">Quantidade de Slides</label>
                        <div className="flex gap-1 bg-black/50 p-0.5 rounded-md border border-white/5">
                          {[1, 3, 5].map(q => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => {
                                setQuantity(q);
                                setShowLayersAlert(false);
                              }}
                              className={`px-3 py-1 text-[10px] font-title rounded-sm transition-all ${quantity === q ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                            >
                              {q} {q === 1 ? 'Slide' : 'Slides'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-black/50 p-2 rounded-md border border-white/5 gap-2 sm:gap-0">
                        <label className="text-[10px] font-title font-medium text-gray-400 uppercase tracking-wide">Formato Design</label>
                        <div className="flex gap-1 bg-black/50 p-0.5 rounded-md border border-white/5">
                          {SIZES.map(s => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => {
                                setSize(s.id as any);
                                setShowLayersAlert(false);
                              }}
                              className={`px-3 py-1 text-[10px] font-title rounded-sm transition-all ${size === s.id ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                 </div>
              )}

              {refImages.length > 0 && (
                 <div className="mb-2 bg-black/20 p-3 rounded-md border border-white/5">
                   <div className="flex justify-between items-center mb-2">
                     <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Referências ({refImages.length}/3)</label>
                   </div>
                   <div className="flex gap-2">
                      {refImages.map((img: any, index) => (
                        <div key={index} className="relative group w-12 h-12 rounded-md overflow-hidden border border-white/10 shadow-sm flex items-center justify-center bg-black/50 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`data:${img.mimeType};base64,${img.base64}`} alt={img.name} className="object-cover w-full h-full" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                   </div>
                 </div>
              )}


           </div>

           <div className="relative z-10 flex flex-col flex-1 min-h-0">
             {/* Toolbar */}
              <div className="shrink-0 flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2 text-white pl-1">
                  <span className="text-[11px] font-title font-bold uppercase tracking-widest">DIRETRIZ VISUAL</span>
                  <button 
                    type="button" 
                    onClick={() => setIsInputExpanded(!isInputExpanded)} 
                    className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    title={isInputExpanded ? "Recolher" : "Expandir"}
                  >
                    {isInputExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
               
               {/* Quick Actions (Equalizer Style Toggles) */}
               <div className="flex items-center space-x-1 sm:space-x-2 bg-black/50 rounded-md p-1 border border-white/10">
                 
                 <div className="relative">
                   <button type="button" onClick={() => toggleMenu('style')} className={`p-1.5 sm:p-2 rounded-md transition-colors relative ${activeMenu === 'style' ? 'bg-brand-red/20 text-brand-red shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/10'} ${showStyleAlert ? 'animate-pulse text-brand-red bg-brand-red/10' : ''}`} title="Estilo Visual">
                     <Paintbrush className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                   </button>
                   {showStyleAlert && (
                     <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[160px] bg-brand-red/50 backdrop-blur-md text-white text-[10px] p-2 rounded-lg shadow-xl text-center font-sans animate-fade-in z-50 border border-brand-red/30">
                       <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-red/50 border-r border-b border-brand-red/30 rotate-45"></div>
                       Selecione um estilo visual para continuar.
                     </div>
                   )}
                 </div>

                 <div className="relative">
                   <button type="button" onClick={() => toggleMenu('layers')} className={`p-1.5 sm:p-2 rounded-md transition-colors relative ${activeMenu === 'layers' ? 'bg-white/20 text-white shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/10'} ${showLayersAlert ? 'animate-pulse text-brand-red bg-brand-red/10' : ''}`} title="Formato e Quantidade">
                     <Crop className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                   </button>
                   {showLayersAlert && (
                     <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-[160px] bg-brand-red/50 backdrop-blur-md text-white text-[10px] p-2 rounded-lg shadow-xl text-center font-sans animate-fade-in z-50 border border-brand-red/30">
                       <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-red/50 border-r border-b border-brand-red/30 rotate-45"></div>
                       Selecione os slides e formato das imagens.
                     </div>
                   )}
                 </div>

                 <div className="w-px h-4 bg-white/10 mx-1"></div>
                 
                 <button type="button" onClick={() => toggleMenu('reference')} className={`p-1.5 sm:p-2 rounded-md transition-colors ${activeMenu === 'reference' ? 'bg-brand-red/20 text-brand-red shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/10'}`} title="Referência Visual">
                   <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                 </button>

                 <button type="button" onClick={() => toggleMenu('text')} className={`p-1.5 sm:p-2 rounded-md transition-colors ${activeMenu === 'text' ? 'bg-brand-red/20 text-brand-red shadow-inner' : 'text-gray-400 hover:text-white hover:bg-white/10'}`} title="Textos e Idioma">
                   <Type className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                 </button>

               </div>
             </div>

              {/* Input Area */}
              <div className={`relative flex flex-col transition-all duration-300 ${isInputExpanded ? 'flex-1 min-h-[300px]' : 'h-[160px] shrink-0'}`}>
               {isGenerating && <div className="absolute -inset-[2px] rounded-md input-background-gradient" />}
               
               <div className="rounded-md p-1.5 sm:p-2 flex-1 flex flex-col relative border-white/10 border bg-[#151515] shadow-inner">
                 <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={isGenerating ? "Gerando Imagem..." : (isFreeCreation ? "" : "Selecione um conteúdo gerado ou descreva detalhadamente a cena visual que deseja gerar...")}
                    className={`flex-1 w-full bg-white/10 rounded-md resize-none border-0 focus:ring-0 outline-none text-xs font-title text-gray-400 px-4 py-4 placeholder:text-gray-500 disabled:cursor-not-allowed custom-scrollbar ${
                      isGenerating ? "gradient-text-animated" : ""
                    }`}
                    disabled={isGenerating}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (prompt.trim() || !isFreeCreation) {
                          if (!isGenerating) handleSubmit(e);
                        }
                      }
                    }}
                 />
                 <button
                    type="button"
                    disabled={isGenerating || (isFreeCreation && !prompt.trim())}
                    onClick={handleSubmit}
                    className="shrink-0 h-8 px-4 py-1.5 rounded-md bg-brand-red font-title uppercase text-[11px] text-white border border-white/10 hover:bg-brand-red transition-colors disabled:opacity-50 disabled:bg-white/5 disabled:text-gray-500 disabled:border-white/5 flex items-center justify-center gap-2 shadow-sm self-end mb-1 mr-1 mt-2"
                 >
                    {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span className="hidden sm:inline">{isGenerating ? "Gerando.." : "Gerar"}</span>
                 </button>
               </div>
             </div>
           </div>

         </div>
       </div>

       {/* CSS Injection for Animations */}
       <style dangerouslySetInnerHTML={{ __html: `
        .input-background-gradient {
          background: linear-gradient(45deg, 
            rgba(255, 90, 30, 0.8) 0%,
            rgba(255, 120, 50, 0.8) 25%,
            rgba(255, 150, 80, 0.8) 50%,
            rgba(255, 90, 30, 0.8) 75%,
            rgba(255, 60, 10, 0.8) 100%
          );
          background-size: 400% 400%;
          animation: gradient-rotate 3s ease-in-out infinite;
          z-index: 0;
        }
        
        .gradient-text-animated {
          background: linear-gradient(90deg, 
            rgba(255, 255, 255, 0.3) 0%,
            rgba(255, 255, 255, 0.6) 20%,
            rgba(255, 255, 255, 0.9) 40%,
            rgba(255, 255, 255, 1) 50%,
            rgba(255, 255, 255, 0.9) 60%,
            rgba(255, 255, 255, 0.6) 80%,
            rgba(255, 255, 255, 0.3) 100%
          );
          background-size: 300% 100%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradient-text-flow-rtl 2s linear infinite;
        }
        
        @keyframes gradient-text-flow-rtl {
          0% { background-position: 300% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes gradient-rotate {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}} />
    </div>
  );
}
