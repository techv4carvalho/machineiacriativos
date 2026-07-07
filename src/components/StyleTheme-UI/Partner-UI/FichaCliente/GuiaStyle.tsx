import React, { useState, useEffect } from 'react';
import { Save, Palette, Type, Layout, RefreshCw, AlertCircle, Upload, Plus, CheckCircle2, X } from 'lucide-react';
import { FichaClienteProps } from './CardProfile';
import { studioService } from '@/services/studioService';
import { useComunicUser } from '../../Layout-UI/ComunicUser';
import Image from 'next/image';
import { ModalTitle } from './ModalTitle';

const GOOGLE_FONTS_HEADING = [
  'Inter', 'Montserrat', 'Outfit', 'Playfair Display', 'Poppins', 
  'Roboto', 'Oswald', 'Raleway', 'Lora', 'Merriweather', 
  'Bebas Neue', 'Syne', 'Unbounded', 'Geist Sans', 'Plus Jakarta Sans', 'Cinzel'
];

const GOOGLE_FONTS_BODY = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Poppins', 'Nunito', 
  'Noto Sans', 'Source Sans Pro', 'Geist Sans', 'Plus Jakarta Sans', 'PT Sans'
];

export function StyleSection({ partner, brand }: FichaClienteProps) {
  const { showComunic } = useComunicUser();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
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
  const [savedStyles, setSavedStyles] = useState<any[]>([]);
  const [expandedStyleId, setExpandedStyleId] = useState<string | null>(null);

  const profileId = brand?.id || 'main';

  useEffect(() => {
    if (partner?.id && profileId) {
      const loadStyle = async () => {
        setLoading(true);
        try {
          const data = await studioService.getVisualIdentity(partner.id, profileId);
          if (data) {
            if (data.themeLight) {
              const { secondaryColor, ...restLight } = data.themeLight as any;
              setThemeLight(restLight as any);
            }
            if (data.themeDark) {
              const { secondaryColor, ...restDark } = data.themeDark as any;
              setThemeDark(restDark as any);
            }
            if (data.fontHeading) {
              setFontHeading(data.fontHeading);
              setIsCustomHeading(!GOOGLE_FONTS_HEADING.includes(data.fontHeading));
            }
            if (data.fontBody) {
              setFontBody(data.fontBody);
              setIsCustomBody(!GOOGLE_FONTS_BODY.includes(data.fontBody));
            }
            setLogo(data.logo || '');
            setLogoSpec(data.logoSpec || null);
            if (data.products && Array.isArray(data.products)) {
              setProducts(data.products);
            }
          }
          const stylesData = await studioService.getStyleDesigns(partner.id);
          setSavedStyles(stylesData || []);
        } catch (error) {
          console.error('Error loading client style:', error);
          showComunic('Erro ao carregar Ficha Style.', 'error');
        } finally {
          setLoading(false);
        }
      };
      loadStyle();
    }
  }, [partner?.id, profileId, showComunic]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) {
      showComunic("Por favor, selecione apenas arquivos de imagem.", "error");
      return;
    }
    setAnalyzingLogo(true);
    try {
      const compressedDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const maxSize = 800;
            if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
            else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('No canvas context');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/webp', 0.8));
          };
          img.onerror = reject;
          if (event.target?.result) img.src = event.target.result as string;
          else reject('Failed to read file');
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const base64String = compressedDataUrl.split(',')[1];
      const spec = await studioService.analyzeLogoWithAI(base64String, 'image/webp');
      setLogo(compressedDataUrl);
      setLogoSpec(spec);
      await studioService.saveBrandLogo(partner.id, profileId, compressedDataUrl, spec);
      
      try {
        await studioService.updateBrandProfile('', '', profileId, { logoUrl: compressedDataUrl }, partner.id);
      } catch (e) {
        console.error("Erro ao atualizar logoUrl na marca:", e);
      }

      showComunic("Logotipo analisado e salvo com sucesso!", "success");
    } catch (err) {
      console.error(err);
      showComunic("Erro ao processar imagem do logo pela IA.", "error");
    } finally {
      setAnalyzingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setLogo('');
    setLogoSpec(null);
    try {
      await studioService.removeBrandLogo(partner.id, profileId);
      await studioService.updateBrandProfile('', '', profileId, { logoUrl: '' }, partner.id);
      showComunic("Logotipo removido com sucesso!", "success");
    } catch (err) {
      console.error("Erro ao remover logo:", err);
    }
  };

  const handleAddProduct = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !newProductName.trim()) {
      if (!newProductName.trim()) showComunic("Digite o nome do produto antes de enviar a imagem.", "error");
      return;
    }
    const file = files[0];
    if (!file.type.startsWith("image/")) {
      showComunic("Por favor, selecione apenas arquivos de imagem.", "error");
      return;
    }
    setAnalyzingProduct(true);
    try {
      const compressedDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            const maxSize = 800;
            if (width > height && width > maxSize) { height *= maxSize / width; width = maxSize; } 
            else if (height > maxSize) { width *= maxSize / height; height = maxSize; }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('No canvas context');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          };
          img.onerror = reject;
          if (event.target?.result) img.src = event.target.result as string;
          else reject('Failed to read file');
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const base64String = compressedDataUrl.split(',')[1];
      const spec = await studioService.analyzeProductWithAI(base64String, 'image/jpeg', newProductName);
      
      const newProduct = {
        id: Date.now().toString(),
        name: newProductName,
        base64: base64String,
        mimeType: 'image/jpeg',
        spec: spec
      };

      const updatedProducts = [...products, newProduct];
      setProducts(updatedProducts);
      setNewProductName('');
      await studioService.addProductModel(partner.id, profileId, newProduct);
      showComunic("Produto analisado e salvo com sucesso!", "success");
    } catch (err) {
      console.error(err);
      showComunic("Erro ao processar imagem ou salvar no banco.", "error");
    } finally {
      setAnalyzingProduct(false);
    }
  };

  const handleRemoveProduct = async (idToRemove: string) => {
    setProducts(products.filter(p => p.id !== idToRemove));
    try {
      await studioService.removeProductModel(partner.id, profileId, idToRemove);
      showComunic("Produto removido com sucesso!", "success");
    } catch (err) {
      console.error(err);
      showComunic("Erro ao remover produto.", "error");
    }
  };

  const handleSave = async () => {
    if (!partner?.id) return;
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
      await studioService.updateVisualIdentity(partner.id, profileId, stylePayload);
      showComunic('Ficha Style salva com sucesso.', "success");
    } catch (error) {
      console.error('Error saving client style:', error);
      showComunic('Erro ao salvar Ficha Style.', "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <link 
        rel="stylesheet" 
        href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontHeading)}:wght@600;700&family=${encodeURIComponent(fontBody)}:wght@400;500&display=swap`} 
      />

      <div className="space-y-8 md:space-y-10">
        <ModalTitle
          title="Briefing Style"
          buttonText="Salvar"
          buttonIcon={<Save className="w-4 h-4" />}
          onButtonClick={handleSave}
          isLoading={saving}
          disabled={loading}
        />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 card-dark-glass rounded-2xl">
          <RefreshCw className="w-8 h-8 text-brand-red-dark animate-spin mb-4" />
          <p className="text-gray-400 text-sm">Carregando especificações de estilo...</p>
        </div>
      ) : (
        <div className="card-dark-glass rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
                <Palette className="w-5 h-5 md:w-5 md:h-5 text-brand-red" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-title font-medium text-white">
                   Perfil Estilo
                </h3>
                <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">
                  Defina a identidade visual padrão do cliente a ser aplicada nas gerações
                </p>
              </div>
            </div>
          </div>

          {(!themeLight.primaryColor || (themeLight.colorBackground === '#f7f9fc' && themeLight.colorTexto === '#110b0d' && fontHeading === 'Inter')) && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-md flex gap-3 text-amber-500 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold">Atenção:</span> Este cliente está usando a Ficha Style padrão. Personalize as cores e fontes de acordo com a marca dele para garantir melhores resultados na IA.
              </div>
            </div>
          )}

          {/* Logo Section */}
          <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
              <Layout className="w-4 h-4 text-gray-600" />
              <h3 className="font-title text-white text-md">Logotipo da Marca</h3>
            </div>

            <div className="flex items-center gap-4 p-2 bg-[#0a0a0a]/50 rounded-md border border-white/5 shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
              {logo ? (
                <div className="relative group w-12 h-12 rounded-md overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center shrink-0">
                  <Image src={logo} alt="Logo" width={48} height={48} className="w-full h-full object-contain p-1" />
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[9px] font-medium"
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <label className={`w-12 h-12 border-2 border-dashed border-white/20 rounded-md hover:border-brand-red-dark/50 cursor-pointer flex flex-col items-center justify-center transition-all bg-white/5 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/5 shrink-0 ${analyzingLogo ? 'opacity-50 cursor-wait' : ''}`}>
                  {analyzingLogo ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span className="text-[9px] font-sans mt-1 uppercase tracking-tight">
                    {analyzingLogo ? 'Logo' : ''}
                  </span>
                  <input type="file" accept="image/*" onChange={handleLogoChange} disabled={analyzingLogo} className="hidden" />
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
          <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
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
                    if (e.target.value === 'custom') { setIsCustomHeading(true); setFontHeading(''); } 
                    else { setIsCustomHeading(false); setFontHeading(e.target.value); }
                  }}
                  className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none font-title text-white transition-colors [&>option]:bg-[#151515]"
                >
                  {GOOGLE_FONTS_HEADING.map(f => <option key={f} value={f}>{f}</option>)}
                  <option value="custom">Personalizada...</option>
                </select>
                {isCustomHeading && (
                  <input 
                    type="text" placeholder="Nome fonte"
                    value={fontHeading} onChange={(e) => setFontHeading(e.target.value)}
                    className="w-full px-3 py-2 mt-2 bg-white/15 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] font-medium text-white placeholder-gray-400 transition-colors"
                  />
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-sans text-gray-400 uppercase tracking-wider">Fonte de Corpo</label>
                <select
                  value={isCustomBody ? 'custom' : fontBody}
                  onChange={(e) => {
                    if (e.target.value === 'custom') { setIsCustomBody(true); setFontBody(''); } 
                    else { setIsCustomBody(false); setFontBody(e.target.value); }
                  }}
                  className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none font-title text-white transition-colors [&>option]:bg-[#151515]"
                >
                  {GOOGLE_FONTS_BODY.map(f => <option key={f} value={f}>{f}</option>)}
                  <option value="custom">Personalizada...</option>
                </select>
                {isCustomBody && (
                  <input 
                    type="text" placeholder="Nome da fonte"
                    value={fontBody} onChange={(e) => setFontBody(e.target.value)}
                    className="w-full px-3 py-2 mt-2 bg-white/15 border border-white/10 rounded-sm text-sm focus:ring-0 focus:border-brand-red-dark outline-none shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] font-medium text-white placeholder-gray-400 transition-colors"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Color Palette Section */}
          <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-gray-600" />
                <h3 className="font-title text-white text-md">Cores da Marca</h3>
              </div>
            </div>

            {/* LIGHT THEME */}
            <div className="space-y-4">
              <h4 className="text-xs font-title font-medium text-gray-400 uppercase tracking-wider">Light Theme</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="flex items-center justify-between gap-2 p-2 bg-black/50 rounded-md border border-white/10">
                  <div className="flex flex-col gap-1 w-20">
                    <h4 className="text-[10px] font-title text-white">Cor Principal</h4>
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
          <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2">
              <Layout className="w-4 h-4 text-gray-600" />
              <h3 className="font-title text-white text-md">Ficha Produtos</h3>
            </div>

            <div className="space-y-2">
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
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <input 
                    type="file" accept="image/*" className="hidden" 
                    onChange={handleAddProduct}
                    onClick={(e) => { if (!newProductName.trim()) { e.preventDefault(); showComunic("Digite o nome do produto antes de enviar a imagem.", "error"); } }}
                    disabled={analyzingProduct}
                  />
                </label>
              </div>

              {products.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                  {products.map((prod) => (
                    <div key={prod.id} className="flex items-start gap-3 p-3 bg-[#0a0a0a]/50 rounded-md border border-white/5 relative group shadow-[inset_0_1px_4px_rgba(0,0,0,0.5)]">
                      <div className="w-12 h-12 rounded-sm bg-black/50 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center p-1">
                        <Image src={`data:${prod.mimeType};base64,${prod.base64}`} alt={prod.name} width={48} height={48} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-title text-gray-200 truncate flex items-center gap-2">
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
                        className="absolute top-2 right-2 p-1 bg-red-500/20 text-red-400 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/40"
                        title="Remover produto"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Style Designs Section */}
          <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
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
      )}
      
      {viewingSpec && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setViewingSpec(null)}>
          <div className="card-dark-glass border border-white/10 rounded-2xl w-full max-w-2xl p-6 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
              <h3 className="text-lg font-title font-medium text-white">Spec JSON Analisado (IA)</h3>
              <button onClick={() => setViewingSpec(null)} className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <pre className="text-xs text-green-400 font-mono whitespace-pre-wrap bg-black/50 p-4 rounded-xl overflow-x-auto">
              {JSON.stringify(viewingSpec, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
