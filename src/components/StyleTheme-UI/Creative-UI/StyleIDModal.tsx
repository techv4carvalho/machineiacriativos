import React, { useState, useEffect } from 'react';
import { X, Save, Palette, Type, Layout, RefreshCw, AlertCircle, Upload, Plus, CheckCircle2 } from 'lucide-react';
import { studioService } from '@/services/studioService';
import { toast } from 'sonner';

interface ClientStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnerId: string;
  profileId: string;
  onSaveSuccess?: (updatedStyle: any) => void;
}

const GOOGLE_FONTS_HEADING = [
  'Inter',
  'Montserrat',
  'Outfit',
  'Playfair Display',
  'Poppins',
  'Roboto',
  'Oswald',
  'Raleway',
  'Lora',
  'Merriweather',
  'Bebas Neue',
  'Syne',
  'Unbounded',
  'Geist Sans',
  'Plus Jakarta Sans',
  'Cinzel'
];

const GOOGLE_FONTS_BODY = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Poppins',
  'Nunito',
  'Noto Sans',
  'Source Sans Pro',
  'Geist Sans',
  'Plus Jakarta Sans',
  'PT Sans'
];

export const ClientStyleModal: React.FC<ClientStyleModalProps> = ({
  isOpen,
  onClose,
  partnerId,
  profileId,
  onSaveSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const formatHex = (val: string) => {
    let clean = val.replace(/[^a-fA-F0-9]/g, '');
    return '#' + clean.substring(0, 6);
  };
  
  // Style fields
  const [themeLight, setThemeLight] = useState({
    primaryColor: '#990b0b',
    colorBackground: '#f7f9fc',
    colorTexto: '#110b0d'
  });
  
  const [themeDark, setThemeDark] = useState({
    primaryColor: '#990b0b',
    colorBackground: '#110b0d',
    colorTexto: '#f7f9fc'
  });

  const [fontHeading, setFontHeading] = useState('Inter');
  const [fontBody, setFontBody] = useState('Poppins');
  const [isCustomHeading, setIsCustomHeading] = useState(false);
  const [isCustomBody, setIsCustomBody] = useState(false);
  const [logo, setLogo] = useState('');
  const [logoSpec, setLogoSpec] = useState<any>(null);
  const [analyzingLogo, setAnalyzingLogo] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [newProductName, setNewProductName] = useState('');
  const [analyzingProduct, setAnalyzingProduct] = useState(false);
  const [viewingSpec, setViewingSpec] = useState<any>(null);



  // Style Designs saved globally
  const [savedStyles, setSavedStyles] = useState<any[]>([]);
  const [expandedStyleId, setExpandedStyleId] = useState<string | null>(null);
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');

  // Load existing styles
  useEffect(() => {
    if (isOpen && partnerId && profileId) {
      const loadStyle = async () => {
        setLoading(true);
        try {
          const data = await studioService.getVisualIdentity(partnerId, profileId);
          if (data) {
            if (data.themeLight) {
              setThemeLight(data.themeLight);
            } else {
              setThemeLight({
                primaryColor: data.primaryColor || '#0a0a0a',
                colorBackground: data.colorBackground || '#f7f9fc',
                colorTexto: data.colorTexto || '#110b0d'
              });
            }
            if (data.themeDark) {
              setThemeDark(data.themeDark);
            } else {
              setThemeDark({
                primaryColor: data.primaryColor || '#0a0a0a',
                colorBackground: '#110b0d',
                colorTexto: '#f7f9fc'
              });
            }
            setFontHeading(data.fontHeading || 'Inter');
            setFontBody(data.fontBody || 'Poppins');
            setIsCustomHeading(data.fontHeading ? !GOOGLE_FONTS_HEADING.includes(data.fontHeading) : false);
            setIsCustomBody(data.fontBody ? !GOOGLE_FONTS_BODY.includes(data.fontBody) : false);
            setLogo(data.logo || '');
            setLogoSpec(data.logoSpec || null);
            if (data.products && Array.isArray(data.products)) {
              setProducts(data.products);
            }

          } else {
            // Reset to defaults
            setThemeLight({
              primaryColor: '#990b0b',
              colorBackground: '#f7f9fc',
              colorTexto: '#110b0d'
            });
            setThemeDark({
              primaryColor: '#990b0b',
              colorBackground: '#110b0d',
              colorTexto: '#f7f9fc'
            });
            setFontHeading('Inter');
            setFontBody('Poppins');
            setIsCustomHeading(false);
            setIsCustomBody(false);
            setLogo('');
            setProducts([]);

          }
          
          const stylesData = await studioService.getStyleDesigns(partnerId);
          setSavedStyles(stylesData || []);
        } catch (error) {
          console.error('Error loading client style:', error);
          toast.error('Erro ao carregar Ficha Style.');
        } finally {
          setLoading(false);
        }
      };
      loadStyle();
    }
  }, [isOpen, partnerId, profileId]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione apenas arquivos de imagem.");
      return;
    }

    setAnalyzingLogo(true);
    try {
      // Compress image before analysis to avoid Firestore 1MB limit
      const compressedDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const maxSize = 800;

            if (width > height && width > maxSize) {
              height *= maxSize / width;
              width = maxSize;
            } else if (height > maxSize) {
              width *= maxSize / height;
              height = maxSize;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('No canvas context');
            
            // Draw image directly (maintains transparency for PNG/WEBP)
            ctx.drawImage(img, 0, 0, width, height);
            
            resolve(canvas.toDataURL('image/webp', 0.8));
          };
          img.onerror = reject;
          if (event.target?.result) {
            img.src = event.target.result as string;
          } else {
            reject('Failed to read file');
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const base64String = compressedDataUrl.split(',')[1];
      const mimeType = 'image/webp';

      // Call AI Cloud Function for Logo
      const spec = await studioService.analyzeLogoWithAI(base64String, mimeType);

      setLogo(compressedDataUrl);
      setLogoSpec(spec);

      // Auto-save logo
      await studioService.saveBrandLogo(partnerId, profileId, compressedDataUrl, spec);
      toast.success("Logotipo analisado e salvo com sucesso na subcoleção!");
    } catch (err) {
      console.error("Erro ao processar logo:", err);
      toast.error("Erro ao processar imagem do logo pela IA. Tente novamente.");
    } finally {
      setAnalyzingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setLogo('');
    setLogoSpec(null);
    try {
      await studioService.removeBrandLogo(partnerId, profileId);
      toast.success("Logotipo removido com sucesso!");
    } catch (err) {
      console.error("Erro ao remover logo:", err);
    }
  };

  const handleAddProduct = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !newProductName.trim()) {
      if (!newProductName.trim()) toast.error("Digite o nome do produto antes de enviar a imagem.");
      return;
    }

    const file = files[0];
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor, selecione apenas arquivos de imagem.");
      return;
    }

    setAnalyzingProduct(true);
    try {
      // Compress image before analysis to avoid Firestore 1MB limit
      const compressedDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const maxSize = 800;

            if (width > height && width > maxSize) {
              height *= maxSize / width;
              width = maxSize;
            } else if (height > maxSize) {
              width *= maxSize / height;
              height = maxSize;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('No canvas context');
            
            // Draw white background in case it's a transparent PNG to JPEG
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
          img.onerror = reject;
          if (event.target?.result) {
            img.src = event.target.result as string;
          } else {
            reject('Failed to read file');
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const base64String = compressedDataUrl.split(',')[1];
      const mimeType = 'image/jpeg';

      // Call AI Cloud Function
      const spec = await studioService.analyzeProductWithAI(base64String, mimeType, newProductName);
      
      const newProduct = {
        id: Date.now().toString(),
        name: newProductName,
        base64: base64String,
        mimeType: mimeType,
        spec: spec
      };

      const updatedProducts = [...products, newProduct];
      setProducts(updatedProducts);
      setNewProductName('');

      // Auto-save: Salvar o produto especificamente na nova subcoleção products_models
      await studioService.addProductModel(partnerId, profileId, newProduct);

      toast.success("Produto analisado e salvo com sucesso!");
    } catch (err) {
      console.error("Erro ao analisar produto:", err);
      toast.error("Erro ao processar imagem ou salvar no banco. Tente novamente.");
    } finally {
      setAnalyzingProduct(false);
    }
  };

  const handleRemoveProduct = async (idToRemove: string) => {
    const updatedProducts = products.filter(p => p.id !== idToRemove);
    setProducts(updatedProducts);

    // Auto-save: Remover apenas da subcoleção
    try {
      await studioService.removeProductModel(partnerId, profileId, idToRemove);
      toast.success("Produto removido com sucesso!");
    } catch (err) {
      console.error("Erro ao remover produto:", err);
      toast.error("Erro ao remover produto do banco.");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const stylePayload = {
        themeLight,
        themeDark,
        primaryColor: themeLight.primaryColor,
        colorBackground: themeLight.colorBackground,
        colorTexto: themeLight.colorTexto,
        fontHeading,
        fontBody,
        logo,
        logoSpec,
        products,
      };
      await studioService.updateVisualIdentity(partnerId, profileId, stylePayload);
      toast.success('Ficha Style salva com sucesso.');
      if (onSaveSuccess) {
        onSaveSuccess(stylePayload);
      }
      onClose();
    } catch (error) {
      console.error('Error saving client style:', error);
      toast.error('Erro ao salvar Ficha Style.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[50] flex items-center justify-center p-2 bg-black/80 backdrop-blur-md animate-fade-in duration-300">
      {/* Import selected fonts dynamically in document head if not loaded */}
      <link 
        rel="stylesheet" 
        href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontHeading)}:wght@600;700&family=${encodeURIComponent(fontBody)}:wght@400;500&display=swap`} 
      />

      <div className="card-dark-glass rounded-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10 relative flex flex-col max-h-[90vh]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-black/50 shrink-0 relative z-10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
              <Palette className="text-gray-400 w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-medium text-white font-title tracking-tight">Ficha Style ID</h2>
              <p className="text-xs md:text-sm text-gray-400 font-sans mt-1">Defina a identidade visual padrão do cliente a ser aplicada nas gerações</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
            <X className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        {/* Content Body */}
        {loading ? (
          <div className="flex-1 p-12 flex flex-col items-center justify-center">
            <RefreshCw className="w-10 h-10 text-brand-red animate-spin mb-4" />
            <p className="text-gray-400 text-sm font-medium">Carregando especificações de estilo...</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Fields Column */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Alert for empty config */}
              {(!themeLight.primaryColor || themeLight.colorBackground === '#f7f9fc' && themeLight.colorTexto === '#110b0d' && fontHeading === 'Inter') && (
                <div className="p-4 bg-brand-red-dark/10 border border-brand-red-dark/20 rounded-xl flex gap-3 text-brand-red-dark text-xs">
                  <AlertCircle className="w-5 h-5 shrink-0 text-brand-red-dark" />
                  <div>
                    <span className="font-bold">Atenção:</span> Este cliente está usando a Ficha Style padrão. Personalize as cores e fontes de acordo com a marca dele para garantir melhores resultados na IA.
                  </div>
                </div>
              )}

              {/* Logo Section */}
              <div className="bg-black/50 p-4 rounded-md border border-white/20 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                  <Layout className="w-4 h-4 text-gray-600" />
                  <h3 className="font-title text-white text-md">Logotipo da Marca</h3>
                </div>

                <div className="flex items-center gap-4 p-2 bg-[#0a0a0a]/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                  {logo ? (
                    <div className="relative group w-12 h-12 rounded-md overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logo}
                        alt="Logo do cliente"
                        className="object-contain w-full h-full p-1"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white rounded-lg text-[10px] font-bold"
                      >
                        Remover
                      </button>
                    </div>
                  ) : (
                    <label className={`w-12 h-12 border-2 border-dashed border-white/20 rounded-md hover:border-brand-red-dark/50 cursor-pointer flex flex-col items-center justify-center transition-all bg-white/5 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/5 shrink-0 ${analyzingLogo ? 'opacity-50 cursor-wait' : ''}`}>
                      {analyzingLogo ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span className="text-[9px] font-sans mt-1 uppercase tracking-tight">
                        {analyzingLogo ? 'Logo' : ''}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoChange}
                        disabled={analyzingLogo}
                        className="hidden"
                      />
                    </label>
                  )}

                  <div className="flex-1">
                    <h4 className="text-xs font-title text-gray-200 flex items-center gap-1.5">
                      Logo Padrão
                      {logoSpec && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                    </h4>
                    {logoSpec ? (
                      <p className="text-[10px] text-green-600 font-sans flex items-center gap-1 mt-0.5 cursor-pointer hover:underline" onClick={() => setViewingSpec(logoSpec)}>
                        Especificação JSON
                      </p>
                    ) : (
                      <p className="text-[10px] font-sans text-gray-400 mt-0.5">
                        Insira a versão principal da logo para análise da IA.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Typography Section */}
              <div className="bg-black/50 p-4 rounded-md border border-white/20 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                  <Type className="w-4 h-4 text-gray-600" />
                  <h3 className="font-title text-white text-md">Tipografia</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-title text-gray-400 uppercase tracking-wider">Fonte de Títulos</label>
                    <select
                      value={isCustomHeading ? 'custom' : fontHeading}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setIsCustomHeading(true);
                          setFontHeading('');
                        } else {
                          setIsCustomHeading(false);
                          setFontHeading(e.target.value);
                        }
                      }}
                      className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none font-title text-white transition-colors [&>option]:bg-[#151515]"
                    >
                      {GOOGLE_FONTS_HEADING.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                      <option value="custom">Personalizada...</option>
                    </select>
                    {isCustomHeading && (
                      <input 
                        type="text"
                        placeholder="Nome fonte"
                        value={fontHeading}
                        onChange={(e) => setFontHeading(e.target.value)}
                        className="w-full px-3 py-2 mt-2 bg-white/15 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] font-medium text-white placeholder-gray-400 transition-colors"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-sans text-gray-400 uppercase tracking-wider">Fonte de Corpo</label>
                    <select
                      value={isCustomBody ? 'custom' : fontBody}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setIsCustomBody(true);
                          setFontBody('');
                        } else {
                          setIsCustomBody(false);
                          setFontBody(e.target.value);
                        }
                      }}
                      className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none font-title text-white transition-colors [&>option]:bg-[#151515]"
                    >
                      {GOOGLE_FONTS_BODY.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                      <option value="custom">Personalizada...</option>
                    </select>
                    {isCustomBody && (
                      <input 
                        type="text"
                        placeholder="Nome da fonte"
                        value={fontBody}
                        onChange={(e) => setFontBody(e.target.value)}
                        className="w-full px-3 py-2 mt-2 bg-white/15 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] font-medium text-white placeholder-gray-400 transition-colors"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Color Palette Section */}
              <div className="bg-black/50 p-4 rounded-md border border-white/20 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-gray-600" />
                    <h3 className="font-title text-white text-md">Cores da Marca</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-sans font-bold text-gray-400 uppercase tracking-wide">Preview:</span>
                    <select 
                      value={previewTheme}
                      onChange={(e) => setPreviewTheme(e.target.value as 'light' | 'dark')}
                      className="px-2 py-1 rounded-sm border border-white/20 focus:border-brand-red-dark outline-none text-[10px] font-title bg-black/50 text-white"
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                    </select>
                  </div>
                </div>

                {/* LIGHT THEME */}
                <div className="space-y-4">
                  <h4 className="text-xs font-title font-medium text-gray-400 uppercase tracking-wider">Light Theme</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/10">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-whuite">Cor Principal</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeLight.primaryColor.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeLight({...themeLight, primaryColor: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeLight.primaryColor }} />
                        <input type="color" value={themeLight.primaryColor} onChange={(e) => setThemeLight({...themeLight, primaryColor: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-white">Fundo</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeLight.colorBackground.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeLight({...themeLight, colorBackground: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeLight.colorBackground }} />
                        <input type="color" value={themeLight.colorBackground} onChange={(e) => setThemeLight({...themeLight, colorBackground: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-white">Texto</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeLight.colorTexto.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeLight({...themeLight, colorTexto: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeLight.colorTexto }} />
                        <input type="color" value={themeLight.colorTexto} onChange={(e) => setThemeLight({...themeLight, colorTexto: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* DARK THEME */}
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <h4 className="text-xs font-title font-medium text-gray-400 uppercase tracking-wider">Dark Theme</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/10 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-white">Cor Principal</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeDark.primaryColor.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeDark({...themeDark, primaryColor: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeDark.primaryColor }} />
                        <input type="color" value={themeDark.primaryColor} onChange={(e) => setThemeDark({...themeDark, primaryColor: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-white">Fundo</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeDark.colorBackground.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeDark({...themeDark, colorBackground: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeDark.colorBackground }} />
                        <input type="color" value={themeDark.colorBackground} onChange={(e) => setThemeDark({...themeDark, colorBackground: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="flex flex-col gap-1 w-20">
                        <h4 className="text-[10px] font-title text-white">Texto</h4>
                        <div className="flex items-center bg-white/5 border border-white/10 rounded-sm px-1.5 py-1">
                          <span className="text-[10px] text-gray-500 font-title">#</span>
                          <input type="text" value={themeDark.colorTexto.replace('#', '').toUpperCase()} onChange={(e) => { let val = e.target.value.replace(/[^a-fA-F0-9]/g, ''); setThemeDark({...themeDark, colorTexto: '#' + val.substring(0,6)}); }} maxLength={6} className="w-full bg-transparent text-[10px] font-title uppercase outline-none text-white pl-0.5" />
                        </div>
                      </div>
                      <div className="shrink-0 relative w-8 h-8 rounded-full overflow-hidden shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)] border border-white/10">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: themeDark.colorTexto }} />
                        <input type="color" value={themeDark.colorTexto} onChange={(e) => setThemeDark({...themeDark, colorTexto: e.target.value})} className="absolute -inset-4 w-[200%] h-[200%] opacity-0 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
 {/* Products Section */}
              <div className="bg-black/50 p-4 rounded-md border border-white/20 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                  <Layout className="w-4 h-4 text-gray-600" />
                  <h3 className="font-title text-white text-md">Ficha Produtos</h3>
                </div>

                <div className="space-y-2">
                  {/* Add Product Form */}
                  <div className="flex items-end gap-3 p-2 rounded-md shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                    <div className="flex-1 space-y-1">
                      <label className="text-xs font-title text-gray-400 uppercase tracking-wider">Cadastrar Modelo</label>
                      <input 
                        type="text"
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        placeholder="ex: t-shirt acean"
                        className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-sm text-sm outline-none focus:border-brand-red-dark text-white placeholder-gray-500 transition-colors"
                      />
                    </div>
                    <label 
                      className={`shrink-0 h-[38px] px-4 bg-white/5 hover:bg-white/10 text-white font-sans border border-white/10 rounded-md text-xs flex items-center gap-2 transition-colors ${(analyzingProduct || !newProductName.trim()) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {analyzingProduct ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Analisando...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                        </>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleAddProduct}
                        onClick={(e) => {
                          if (!newProductName.trim()) {
                            e.preventDefault();
                            toast.error("Digite o nome do produto antes de enviar a imagem.");
                          }
                        }}
                        disabled={analyzingProduct}
                      />
                    </label>
                  </div>

                  {/* List of Products */}
                  {products.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                      {products.map((prod) => (
                        <div key={prod.id} className="flex items-start gap-3 p-3 bg-white/5 rounded-md border border-white/10 shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)] relative group hover:border-white/20 transition-all">
                          <div className="w-12 h-12 rounded bg-black/50 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`data:${prod.mimeType};base64,${prod.base64}`} alt={prod.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-title text-gray-200 truncate flex items-center gap-1.5">
                              {prod.name}
                              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                            </h4>
                            <button 
                              type="button"
                              onClick={() => setViewingSpec(prod)}
                              className="text-[10px] text-green-500 font-sans flex items-center gap-1 mt-0.5 hover:underline text-left cursor-pointer transition-colors hover:text-green-400"
                            >
                              ficha spec-json
                            </button>
                          </div>
                          <button 
                            onClick={() => handleRemoveProduct(prod.id)}
                            className="absolute top-2 right-2 p-1 bg-brand-red-dark/10 text-brand-red-dark hover:bg-brand-red-dark hover:text-white rounded transition-colors opacity-0 group-hover:opacity-100"
                            title="Remover produto"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

  {/* Style Designs Section */}
              <div className="bg-black/50 p-4 rounded-md border border-white/20 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                  <Palette className="w-4 h-4 text-gray-600" />
                  <h3 className="font-title text-white text-md">Estilo Design</h3>
                </div>

                {savedStyles.length === 0 ? (
                  <div className="text-center py-4 bg-white/5 rounded-md border border-dashed border-white/20">
                    <p className="text-xs text-gray-400 font-sans">Nenhum estilo design salvo ainda.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {savedStyles.map((style) => (
                      <div key={style.id} className="p-4 bg-white/5 rounded-md border border-white/10 shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)] transition-all hover:border-white/20">
                        <div 
                          className="flex items-center justify-between cursor-pointer group"
                          onClick={() => setExpandedStyleId(expandedStyleId === style.id ? null : style.id)}
                        >
                          <h4 className="text-sm font-title text-gray-200 flex items-center gap-2">
                            {style.name}
                            <span className="text-[9px] font-sans text-white bg-brand-red-dark px-2 py-0.5 rounded-full">
                              STYLE
                            </span>
                          </h4>
                          <span className="text-xs text-gray-400 font-sans group-hover:text-white transition-colors">
                            {expandedStyleId === style.id ? 'Ocultar' : 'Ver spec'}
                          </span>
                        </div>
                        {expandedStyleId === style.id && (
                          <div className="bg-black/50 border border-white/5 rounded-md p-3 mt-3 overflow-x-auto animate-fade-in">
                            <pre className="text-[10px] text-green-400 font-sans">
                              {style.styleSpec}
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>



            {/* Preview Column (Visual Preview) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <div 
                className="flex-1 p-8 rounded-2xl shadow-lg border flex flex-col justify-between min-h-[300px] transition-all duration-300"
                style={{ 
                  backgroundColor: previewTheme === 'dark' ? themeDark.colorBackground : themeLight.colorBackground, 
                  color: previewTheme === 'dark' ? themeDark.colorTexto : themeLight.colorTexto, 
                  borderColor: `${previewTheme === 'dark' ? themeDark.primaryColor : themeLight.primaryColor}20`,
                  fontFamily: fontBody
                }}
              >
                <div>
                  <div className="flex items-center justify-between opacity-70 text-xs font-bold uppercase tracking-wider mb-6">
                    {logo ? (
                      <div className="h-8 max-w-[120px] flex items-center bg-transparent">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={logo} alt="Logo" className="h-full w-auto object-contain max-h-8" />
                      </div>
                    ) : (
                      <span>Preview</span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full border border-current text-[9px]">style</span>
                  </div>
                  <h3 
                    className="text-3xl font-bold leading-tight mb-4 transition-all duration-300"
                    style={{ fontFamily: fontHeading, color: previewTheme === 'dark' ? themeDark.colorTexto : themeLight.colorTexto }}
                  >Estilo Atual
                    
                  </h3>

                  <p className="text-sm opacity-80 leading-relaxed">
                    A IA utilizará essas fontes e cores para compor os criativos, mantendo a consistência da marca do cliente em cada post gerado.
                  </p>
                </div>

                <div className="pt-4 border-t" style={{ borderColor: `${previewTheme === 'dark' ? themeDark.colorTexto : themeLight.colorTexto}15` }}>
                  <button 
                    className="w-full py-3 px-4 rounded-md text-white font-bold text-sm shadow-md transition-all hover:brightness-110 flex items-center justify-center gap-2"
                    style={{ backgroundColor: previewTheme === 'dark' ? themeDark.primaryColor : themeLight.primaryColor }}
                    type="button"
                    onClick={() => {}}
                  >
                    Botão Destaque
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 md:p-6 border-t border-white/10 flex justify-end gap-3 md:gap-4 relative z-10 bg-black/50 shrink-0">
          <button 
            onClick={onClose} 
            className="px-6 py-2.5 text-md font-sans text-gray-400 border border-white/10 hover:bg-white/5 rounded-md transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="px-4 py-1.5 md:px-8 md:py-1.5 text-md bg-brand-red-dark hover:opacity-90 text-white rounded-md font-sans transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 flex items-center gap-2 active:scale-95"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 md:w-5 md:h-5" />
                Salvar
              </>
            )}
          </button>
        </div>
      </div>

      {/* JSON Spec View Modal */}
      {viewingSpec && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="card-dark-glass rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh] border border-white/10">
            <div className="flex justify-between items-center p-4 border-b border-white/10 bg-[#0a0a0a]/50">
              <h3 className="text-sm font-title text-white font-title flex items-center gap-2">
                Especificações Extraídas
              </h3>
              <button
                onClick={() => setViewingSpec(null)}
                className="p-1.5 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-1">
              <div className="mb-4">
                <p className="text-xs font-bold text-gray-400 mb-1">Produto:</p>
                <p className="text-sm text-white">{viewingSpec.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400">JSON Especificação:</p>
                <div className="bg-[#0a0a0a]/80 rounded-xl p-4 overflow-x-auto border border-white/5">
                  <pre className="text-[11px] md:text-xs text-brand-red-dark font-mono leading-relaxed">
                    {JSON.stringify(viewingSpec.spec, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
