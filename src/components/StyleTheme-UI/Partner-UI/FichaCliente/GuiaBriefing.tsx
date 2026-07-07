// src/components/themeStyle/FichaCliente/EditBrandModal.tsx

import React, { useState, useEffect } from 'react';
import { X, Save, Link2, LayoutGrid } from 'lucide-react';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { useComunicUser } from '../../Layout-UI/ComunicUser';
import { PremiumSelect } from '../../Layout-UI/UI-Premium/PremiumSelect';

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

interface EditBrandModalProps {
  isOpen: boolean;
  onClose: () => void;
  partner: any;
  brand: any;
  onSuccess?: () => void;
}

export function EditBrandModal({ isOpen, onClose, partner, brand, onSuccess }: EditBrandModalProps) {
  const { showComunic } = useComunicUser();
  const [loading, setLoading] = useState(false);
  const [isCustomSpecialty, setIsCustomSpecialty] = useState(false);
  const [formData, setFormData] = useState({
    // Informações Básicas
    brandName: '',
    brandNiche: '',
    brandSpecialty: '',
    brandWebsite: '',
    // Links Internos
    internalInstagram: '',
    internalWhatsapp: '',
    internalDrive: '',
    internalLinkedin: '',
    internalGoogle: ''
  });

  useEffect(() => {
    if (isOpen) {
      const loadedSpecialty = brand?.brandSpecialty || '';
      const isCustom = loadedSpecialty !== '' && !SPECIALTY_OPTIONS.some(opt => opt.value === loadedSpecialty && opt.value !== 'Outro');
      setIsCustomSpecialty(isCustom);

      setFormData({
        brandName: brand?.brandName || '',
        brandNiche: brand?.brandNiche || '',
        brandSpecialty: loadedSpecialty,
        brandWebsite: brand?.brandWebsite || '',
        internalInstagram: brand?.internalInstagram || '',
        internalWhatsapp: brand?.internalWhatsapp || '',
        internalDrive: brand?.internalDrive || '',
        internalLinkedin: brand?.internalLinkedin || '',
        internalGoogle: brand?.internalGoogle || ''
      });
    }
  }, [isOpen, brand]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!partner?.id) return;
    try {
      setLoading(true);
      const brandId = brand?.id || 'main'; // default to 'main' if it doesn't exist
      const brandRef = doc(db, 'partners', partner.id, 'brandProfiles', brandId);

      // If brand doesn't exist, we use setDoc with merge, otherwise updateDoc
      // But updateDoc fails if the doc doesn't exist. So setDoc(..., { merge: true }) is safer.
      await setDoc(brandRef, {
        brandName: formData.brandName,
        brandNiche: formData.brandNiche,
        brandSpecialty: formData.brandSpecialty,
        brandWebsite: formData.brandWebsite,
        internalInstagram: formData.internalInstagram,
        internalWhatsapp: formData.internalWhatsapp,
        internalDrive: formData.internalDrive,
        internalLinkedin: formData.internalLinkedin,
        internalGoogle: formData.internalGoogle,
        updatedAt: new Date()
      }, { merge: true });

      if (onSuccess) onSuccess();
      showComunic("Informações salvas com sucesso!", "success");
      onClose();
    } catch (error) {
      console.error("Error saving brand info:", error);
      showComunic("Erro ao salvar as informações. Tente novamente.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#141417] border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between p-6 border-b border-white/5">
          <div>
            <h2 className="text-2xl md:text-3xl font-title font-medium text-white mb-2">Editar Informações da Marca</h2>
            <p className="text-sm text-gray-400">Atualize os links internos e dados básicos do cliente</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-8 flex-1">
          
          {/* Informações Básicas */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-title font-medium text-white mb-4">
              <LayoutGrid className="w-5 h-5 text-brand-red" />
              Briefing Marca
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Nome da Marca</label>
                <input
                  type="text"
                  name="brandName"
                  value={formData.brandName}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="Ex: Contx-IA"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Nicho</label>
                <input
                  type="text"
                  name="brandNiche"
                  value={formData.brandNiche}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="Ex: Tecnologia"
                />
              </div>
              <div className={isCustomSpecialty ? "md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4" : ""}>
                {isCustomSpecialty ? (
                  <>
                    <PremiumSelect
                      label="Especialidade"
                      name="brandSpecialtySelect"
                      value="Outro"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== 'Outro') {
                          setIsCustomSpecialty(false);
                          setFormData(prev => ({ ...prev, brandSpecialty: val }));
                        }
                      }}
                      options={SPECIALTY_OPTIONS}
                    />
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1.5">Qual?</label>
                      <input
                        type="text"
                        name="brandSpecialty"
                        value={formData.brandSpecialty}
                        onChange={handleChange}
                        className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                        placeholder="Especifique a especialidade..."
                      />
                    </div>
                  </>
                ) : (
                  <PremiumSelect
                    label="Especialidade"
                    name="brandSpecialtySelect"
                    value={formData.brandSpecialty || ''}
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
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Website</label>
                <input
                  type="text"
                  name="brandWebsite"
                  value={formData.brandWebsite}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          {/* Links Internos */}
          <div>
            <h3 className="flex items-center gap-2 text-lg font-title font-medium text-white mb-4">
              <Link2 className="w-5 h-5 text-brand-red" />
              Links Internos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">WhatsApp (Interno)</label>
                <input
                  type="text"
                  name="internalWhatsapp"
                  value={formData.internalWhatsapp}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="Ex: 5511999999999"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Drive da Conta</label>
                <input
                  type="text"
                  name="internalDrive"
                  value={formData.internalDrive}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="Link do Google Drive"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Instagram</label>
                <input
                  type="text"
                  name="internalInstagram"
                  value={formData.internalInstagram}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="URL do perfil"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">LinkedIn</label>
                <input
                  type="text"
                  name="internalLinkedin"
                  value={formData.internalLinkedin}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="URL do perfil"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Google Meu Negócio</label>
                <input
                  type="text"
                  name="internalGoogle"
                  value={formData.internalGoogle}
                  onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-2.5 text-white backdrop-blur-md focus:outline-none focus:border-brand-red focus:ring-0 focus:ring-brand-red transition-all duration-300"
                  placeholder="URL do GMB"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-[#1A1A1E]">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-brand-red text-white rounded-md text-sm font-title font-medium hover:brightness-110 shadow-[0_0_10px_rgba(245,72,20,0.3)] transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Salvar Alterações
          </button>
        </div>

      </div>
    </div>
  );
}
