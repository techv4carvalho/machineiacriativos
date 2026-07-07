import React, { useState, useEffect } from 'react';
import { BookOpen, Briefcase, Flag, Save, LayoutGrid, FileText, Building2, MessageSquare, Target, Sparkles, Link2, Settings } from 'lucide-react';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, setDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { FichaClienteProps } from './CardProfile';
import { PremiumInput } from '../../Layout-UI/UI-Premium/PremiumInput';
import { PremiumTextArea } from '../../Layout-UI/UI-Premium/PremiumTextArea';
import { PremiumSelect } from '../../Layout-UI/UI-Premium/PremiumSelect';
import { useComunicUser } from '../../Layout-UI/ComunicUser';
import { ModalTitle } from './ModalTitle';

const SPECIALTY_OPTIONS = [
  { label: 'Profissional Liberal', value: 'Profissional Liberal' },
  { label: 'Infoprodutor', value: 'Infoprodutor' },
  { label: 'E-commerce', value: 'E-commerce' },
  { label: 'Produto Físico', value: 'Produto Físico' },
  { label: 'Produto Digital', value: 'Produto Digital' },
  { label: 'SaaS / Software', value: 'SaaS / Software' },
  { label: 'Serviço Profissional', value: 'Serviço Profissional' },
  { label: 'Negócio Local', value: 'Negócio Local' },
  { label: 'Outro', value: 'Outro' },
];

export function ResumeSection({ partner, brand }: FichaClienteProps) {
  const { showComunic } = useComunicUser();
  const [loadingBrand, setLoadingBrand] = useState(false);
  const [isGeneratingPositioning, setIsGeneratingPositioning] = useState(false);
  const [sugestPosition, setSugestPosition] = useState('');
  const [isCustomSpecialty, setIsCustomSpecialty] = useState(false);
  const [formData, setFormData] = useState({
    brandName: '',
    brandNiche: '',
    brandSpecialty: '',
    brandWebsite: '',
    brandDifferentiator: '',
    idealCustomerProfile: '',
    selectedPositioning: { title: 'Posicionamento Geral', description: '' },
    internalWhatsapp: '',
    internalInstagram: '',
    internalLinkedin: '',
    internalDrive: '',
    internalGoogle: '',
    internalTiktok: ''
  });

  useEffect(() => {
    const loadedSpecialty = brand?.brandSpecialty || '';
    const isCustom = loadedSpecialty !== '' && !SPECIALTY_OPTIONS.some(opt => opt.value === loadedSpecialty && opt.value !== 'Outro');
    setIsCustomSpecialty(isCustom);

    setFormData({
      brandName: brand?.brandName || '',
      brandNiche: brand?.brandNiche || '',
      brandSpecialty: loadedSpecialty,
      brandWebsite: brand?.brandWebsite || '',
      brandDifferentiator: brand?.brandDifferentiator || '',
      idealCustomerProfile: brand?.idealCustomerProfile || '',
      selectedPositioning: brand?.selectedPositioning || { title: 'Posicionamento Geral', description: '' },
      internalWhatsapp: brand?.internalWhatsapp || '',
      internalInstagram: brand?.internalInstagram || '',
      internalLinkedin: brand?.internalLinkedin || '',
      internalDrive: brand?.internalDrive || '',
      internalGoogle: brand?.internalGoogle || '',
      internalTiktok: brand?.internalTiktok || ''
    });
  }, [brand]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePositioningChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData(prev => ({ 
      ...prev, 
      selectedPositioning: { title: 'Posicionamento Geral', description: e.target.value } 
    }));
  };

  const handleGeneratePositioning = async () => {
    if (!formData.brandName || !formData.brandNiche) {
      showComunic("Para gerar um posicionamento, preencha primeiro o 'Nome da Empresa' e o 'Nicho'.", "error");
      return;
    }
    
    setIsGeneratingPositioning(true);
    try {
      const app = getApp();
      const functions = getFunctions(app, "southamerica-east1");
      const generatePositioningFn = httpsCallable(functions, "generateBrandPositioning");

      const result = await generatePositioningFn({
        brandName: formData.brandName,
        brandWebsite: formData.brandWebsite,
        brandSpecialty: formData.brandSpecialty,
        brandNiche: formData.brandNiche,
        brandDifferentiator: formData.brandDifferentiator,
        idealCustomerProfile: formData.idealCustomerProfile,
        sugestPosition
      });

      const data = result.data as any;
      if (data.success && data.positioning) {
        setFormData((prev: any) => ({
          ...prev,
          selectedPositioning: {
            title: 'Posicionamento Geral',
            description: data.positioning
          }
        }));
        showComunic("Posicionamento estratégico gerado pela IA!", "success");
      }
    } catch (error: any) {
      console.error("Erro ao gerar posicionamento:", error);
      showComunic("Falha ao gerar o posicionamento. Tente novamente.", "error");
    } finally {
      setIsGeneratingPositioning(false);
    }
  };

  const handleSaveBrand = async () => {
    if (!partner?.id) return;
    try {
      setLoadingBrand(true);
      const brandId = brand?.id || 'main';
      const brandRef = doc(db, 'partners', partner.id, 'brandProfiles', brandId);

      await setDoc(brandRef, {
        brandName: formData.brandName,
        brandNiche: formData.brandNiche,
        brandSpecialty: formData.brandSpecialty,
        brandWebsite: formData.brandWebsite,
        brandDifferentiator: formData.brandDifferentiator,
        idealCustomerProfile: formData.idealCustomerProfile,
        selectedPositioning: formData.selectedPositioning,
        internalWhatsapp: formData.internalWhatsapp,
        internalInstagram: formData.internalInstagram,
        internalLinkedin: formData.internalLinkedin,
        internalDrive: formData.internalDrive,
        internalGoogle: formData.internalGoogle,
        internalTiktok: formData.internalTiktok,
        updatedAt: new Date()
      }, { merge: true });

      showComunic("Informações da marca salvas com sucesso!", "success");
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error("Error saving brand info:", error);
      showComunic("Erro ao salvar as informações da marca. Tente novamente.", "error");
    } finally {
      setLoadingBrand(false);
    }
  };

  return (
    <div className="space-y-8 md:space-y-10">
      <ModalTitle
        title="Briefing Marca"
        buttonText="Salvar"
        buttonIcon={<Save className="w-4 h-4" />}
        onButtonClick={handleSaveBrand}
        isLoading={loadingBrand}
      />

      {/* Unified Ficha Negócio */}
      <div className="card-dark-glass rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
              <FileText className="w-5 h-5 md:w-5 md:h-5 text-brand-red" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-title font-medium text-white">
                Perfil Negócio
              </h3>
              <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">
              
              </p>
            </div>
          </div>
        </div>

        {/* Links & Redes Sociais */}
        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Link2 className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Rede Social</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PremiumInput
              label="WhatsApp (cliente)"
              name="internalWhatsapp"
              value={formData.internalWhatsapp}
              onChange={handleChange}
              placeholder="Ex: 5511999999999"
            />
            <PremiumInput
              label="Site"
              name="brandWebsite"
              value={formData.brandWebsite}
              onChange={handleChange}
              placeholder="https://..."
            />
            <PremiumInput
              label="Drive"
              name="internalDrive"
              value={formData.internalDrive}
              onChange={handleChange}
              placeholder="Link do Google Drive"
            />
            <PremiumInput
              label="Tiktok"
              name="internalTiktok"
              value={formData.internalTiktok}
              onChange={handleChange}
              placeholder="username"
            />
            <PremiumInput
              label="LinkedIn"
              name="internalLinkedin"
              value={formData.internalLinkedin}
              onChange={handleChange}
              placeholder="username"
            />
            <PremiumInput
              label="Instagram"
              name="internalInstagram"
              value={formData.internalInstagram}
              onChange={handleChange}
              placeholder="username"
            />
          </div>
        </div>

        {/* Detalhes do Negócio */}
        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Building2 className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Detalhes da Empresa</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <PremiumInput
              label="Nome"
              name="brandName"
              value={formData.brandName}
              onChange={handleChange}
              placeholder="Ex: Contx-IA"
            />
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <PremiumSelect
                  label="Especialidade"
                  name="brandSpecialtySelect"
                  value={isCustomSpecialty ? 'Outro' : (formData.brandSpecialty || '')}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'Outro') {
                      setIsCustomSpecialty(true);
                      setFormData(prev => ({ ...prev, brandSpecialty: '' }));
                    } else {
                      setIsCustomSpecialty(false);
                      setFormData(prev => ({ ...prev, brandSpecialty: val }));
                    }
                  }}
                  options={SPECIALTY_OPTIONS}
                />
              </div>
              {isCustomSpecialty && (
                <div className="flex-1">
                  <PremiumInput
                    label="Qual?"
                    name="brandSpecialty"
                    value={formData.brandSpecialty}
                    onChange={handleChange}
                    placeholder="Especifique..."
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <PremiumTextArea
              label="Nicho"
              name="brandNiche"
              value={formData.brandNiche}
              onChange={handleChange}
              rows={2}
              placeholder="Ex: Tecnologia"
            />
            <PremiumTextArea
              label="ICP (Cliente Ideal)"
              name="idealCustomerProfile"
              value={formData.idealCustomerProfile}
              onChange={handleChange}
              rows={2}
              placeholder="Descreva o cliente ideal..."
            />
          </div>

          <PremiumTextArea
            label="Diferencial da empresa"
            name="brandDifferentiator"
            value={formData.brandDifferentiator}
            onChange={handleChange}
            rows={3}
            placeholder="Descreva o diferencial da marca de forma clara e objetiva do benefício exclusivo que diferencia sua marca da concorrência. ."
          />
        </div>

        {/* Posicionamento */}
        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Target className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Studio Posicionamento</h3>
          </div>
          <div className="space-y-6">
            <div className="p-4 bg-white/10 rounded-md border border-brand-red/50">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                  <label className="block text-sm font-title uppercase tracking-wide text-white mb-1.5 flex items-center gap-2 h-[18px] mb-2">
                    <Settings className="w-4 h-4 text-brand-red" />
                    CRIAR NOVO
                  </label>
                  <p className="text-xs text-gray-400">
                    Descreva como a marca gostaria de ser percebida no mercado:
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGeneratePositioning}
                  disabled={isGeneratingPositioning}
                  className="flex items-center justify-center gap-2 px-3 py-1.5 text-white text-xs font-sans border border-white/10 hover:bg-brand-red/50 hover:text-white rounded-md transition-all disabled:opacity-50 shrink-0"
                >
                  {isGeneratingPositioning ? (
                    <>
                      <div className="w-3 h-3 border border-brand-red/30 border-t-brand-red rounded-md animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      {formData.selectedPositioning?.description ? "Gerar Posicionamento" : ""}
                    </>
                  )}
                </button>
              </div>
              <textarea
                placeholder="Ex: Queremos ser vistos como a opção mais premium e inovadora..."
                value={sugestPosition}
                onChange={(e) => {
                  setSugestPosition(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                rows={3}
                className="w-full min-h-[80px] bg-white/5 border border-white/10 rounded-md p-3 md:p-4 text-sm md:text-base text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red/50 transition-all duration-300 overflow-hidden resize-none"
              />
            </div>

            <PremiumTextArea
              label="Posicionamento Estratégico"
              rows={5}
              placeholder="Ex: Marca focada em posicionar profissionais liberais como autoridades em suas áreas..."
              value={formData.selectedPositioning?.description || ''}
              onChange={handlePositioningChange}
            />
          </div>
        </div>
      </div>

    </div>
  );
}
