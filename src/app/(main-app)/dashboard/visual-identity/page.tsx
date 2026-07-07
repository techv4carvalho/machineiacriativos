'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { 
  Palette, 
  Save, 
  Type, 
  Layout, 
  FolderOpen,
  Check,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  FolderCog
} from 'lucide-react';
import { studioService } from '@/services/studioService';
import { useAuth } from '@/providers/auth-provider';
import { toast } from 'sonner';
import Link from 'next/link';

export default function VisualIdentityPage() {
  const { user, userProfile } = useAuth();
  const [partners, setPartners] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Config State
  const [config, setConfig] = useState({
    primaryColor: '#000000',
    secondaryColor: '#FFFFFF',
    colorBackground: '#f7f9fc',
    colorTexto: '#110b0d',
    fontHeading: 'Inter',
    fontBody: 'Roboto',
    canvaFolderId: '',
    templatesMap: {
      '1080x1080': '',
      '1080x1350': ''
    }
  });

  useEffect(() => {
    if (userProfile) {
      studioService.getAssignedPartners(userProfile).then(setPartners);
    }
  }, [userProfile]);

  useEffect(() => {
    if (selectedPartnerId) {
      studioService.getBrandProfilesByPartner(selectedPartnerId).then(setProfiles);
    } else {
      setProfiles([]);
    }
  }, [selectedPartnerId]);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studioService.getVisualIdentity(selectedPartnerId, selectedProfileId);
      if (data) {
        setConfig(prev => ({
          ...prev,
          ...data,
          templatesMap: { ...prev.templatesMap, ...data.templatesMap }
        }));
      } else {
        // Reset to default if no config
        setConfig({
          primaryColor: '#000000',
          secondaryColor: '#FFFFFF',
          colorBackground: '#f7f9fc',
          colorTexto: '#110b0d',
          fontHeading: 'Inter',
          fontBody: 'Roboto',
          canvaFolderId: '',
          templatesMap: { '1080x1080': '', '1080x1350': '' }
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [selectedPartnerId, selectedProfileId]);

  useEffect(() => {
    if (selectedPartnerId && selectedProfileId) {
      loadConfig();
    }
  }, [selectedPartnerId, selectedProfileId, loadConfig]);

  const handleSave = async () => {
    if (!selectedPartnerId || !selectedProfileId) return;
    setSaving(true);
    try {
      await studioService.updateVisualIdentity(selectedPartnerId, selectedProfileId, config);
      toast.success("Identidade visual salva com sucesso.");
    } catch (error) {
      toast.error("Falha ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-brand-red/10 rounded-2xl text-brand-red">
            <FolderCog className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-title text-gray-900">Canva.Id</h1>
            <p className="text-gray-400 font-sans">Configure o Blueprint estético para automação no Canva.</p>
          </div>
        </div>
        
        <button 
          onClick={handleSave}
          disabled={saving || !selectedProfileId}
          className="px-6 py-3 bg-brand-gradient text-white rounded-xl font-bold flex items-center gap-2 hover:brightness-110 transition-all shadow-lg disabled:opacity-50"
        >
          {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save className="w-5 h-5" />}
          Salvar Configurações
        </button>
      </div>

      {/* Context Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <Check className="w-4 h-4 text-brand-red" />
            1. Selecione o Parceiro
          </label>
          <select 
            value={selectedPartnerId}
            onChange={(e) => {
              setSelectedPartnerId(e.target.value);
              setSelectedProfileId('');
            }}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-0 focus:ring-brand-red outline-none text-sm font-medium"
          >
            <option value="">Escolha um parceiro...</option>
            {partners.map(p => (
              <option key={p.id} value={p.id}>{p.nome_empresa}</option>
            ))}
          </select>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <Check className="w-4 h-4 text-brand-red" />
            2. Selecione o Perfil de Marca
          </label>
          <select 
            value={selectedProfileId}
            disabled={!selectedPartnerId}
            onChange={(e) => setSelectedProfileId(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-0 focus:ring-brand-red outline-none text-sm font-medium disabled:opacity-50"
          >
            <option value="">Escolha um perfil...</option>
            {profiles.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedProfileId ? (
        <div className="bg-brand-red/5 border border-brand-red/10 rounded-3xl p-12 text-center">
          <AlertCircle className="w-12 h-12 text-brand-red/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">Aguardando Seleção</h3>
          <p className="text-gray-400 max-w-md mx-auto mt-2">
            Selecione um parceiro e um perfil de marca acima para começar a configurar a identidade visual.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Style Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Colors */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <Palette className="w-5 h-5 text-brand-red" />
                <h2 className="text-lg font-bold text-gray-900">Paleta Cromática</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cor Primária</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={config.primaryColor}
                      onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0 overflow-hidden shrink-0"
                    />
                    <input 
                      type="text" 
                      value={config.primaryColor}
                      onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cor Secundária</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={config.secondaryColor}
                      onChange={(e) => setConfig({...config, secondaryColor: e.target.value})}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0 overflow-hidden shrink-0"
                    />
                    <input 
                      type="text" 
                      value={config.secondaryColor}
                      onChange={(e) => setConfig({...config, secondaryColor: e.target.value})}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cor do Fundo</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={config.colorBackground || '#f7f9fc'}
                      onChange={(e) => setConfig({...config, colorBackground: e.target.value})}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0 overflow-hidden shrink-0"
                    />
                    <input 
                      type="text" 
                      value={config.colorBackground || '#f7f9fc'}
                      onChange={(e) => setConfig({...config, colorBackground: e.target.value})}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cor do Texto</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={config.colorTexto || '#110b0d'}
                      onChange={(e) => setConfig({...config, colorTexto: e.target.value})}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0 overflow-hidden shrink-0"
                    />
                    <input 
                      type="text" 
                      value={config.colorTexto || '#110b0d'}
                      onChange={(e) => setConfig({...config, colorTexto: e.target.value})}
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Typography */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <Type className="w-5 h-5 text-brand-red" />
                <h2 className="text-lg font-bold text-gray-900">Tipografia Master</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fonte para Títulos</label>
                  <select 
                    value={config.fontHeading}
                    onChange={(e) => setConfig({...config, fontHeading: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                  >
                    <option value="Inter">Inter (Padrão)</option>
                    <option value="Montserrat">Montserrat</option>
                    <option value="Playfair Display">Playfair Display</option>
                    <option value="Outfit">Outfit</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fonte para Corpo</label>
                  <select 
                    value={config.fontBody}
                    onChange={(e) => setConfig({...config, fontBody: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm"
                  >
                    <option value="Roboto">Roboto (Padrão)</option>
                    <option value="Open Sans">Open Sans</option>
                    <option value="Lato">Lato</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Canva Automation */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Layout className="w-5 h-5 text-brand-red" />
                  <h2 className="text-lg font-bold text-gray-900">Blueprint Canva (Autofill)</h2>
                </div>
                <Link href="https://www.canva.com/developers/docs/connect-api/" target="_blank" className="text-[10px] font-bold text-brand-red flex items-center gap-1 hover:underline uppercase">
                  Docs API <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <FolderOpen className="w-4 h-4" />
                    ID da Pasta de Destino (Canva Folder ID)
                  </label>
                  <input 
                    type="text" 
                    placeholder="Ex: FAHJMUk55_U"
                    value={config.canvaFolderId}
                    onChange={(e) => setConfig({...config, canvaFolderId: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono placeholder:italic"
                  />
                  <p className="text-[10px] text-gray-400">As imagens geradas pela IA serão enviadas automaticamente para esta pasta.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Template ID (1080x1080)</label>
                    <input 
                      type="text" 
                      placeholder="brandtemplate_XYZ123"
                      value={config.templatesMap['1080x1080']}
                      onChange={(e) => setConfig({
                        ...config, 
                        templatesMap: { ...config.templatesMap, '1080x1080': e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Template ID (1080x1350)</label>
                    <input 
                      type="text" 
                      placeholder="brandtemplate_ABC789"
                      value={config.templatesMap['1080x1350']}
                      onChange={(e) => setConfig({
                        ...config, 
                        templatesMap: { ...config.templatesMap, '1080x1350': e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Column */}
          <div className="space-y-6">
            <div className="p-8 rounded-3xl shadow-xl border sticky top-6 transition-all" style={{ backgroundColor: config.colorBackground || '#f7f9fc', color: config.colorTexto || '#110b0d', borderColor: (config.primaryColor || '#000000') + '20' }}>
              <h3 className="text-sm font-bold uppercase tracking-widest opacity-60 mb-8">Preview Estético</h3>
              
              <div className="space-y-10">
                {/* Color preview */}
                <div className="flex gap-2">
                  <div className="flex-1 h-14 rounded-xl shadow-inner border border-black/10" style={{ backgroundColor: config.primaryColor }} title="Primária"></div>
                  <div className="flex-1 h-14 rounded-xl shadow-inner border border-black/10" style={{ backgroundColor: config.secondaryColor }} title="Secundária"></div>
                  <div className="flex-1 h-14 rounded-xl shadow-inner border border-black/10" style={{ backgroundColor: config.colorBackground || '#f7f9fc' }} title="Fundo"></div>
                  <div className="flex-1 h-14 rounded-xl shadow-inner border border-black/10" style={{ backgroundColor: config.colorTexto || '#110b0d' }} title="Texto"></div>
                </div>

                {/* Typography preview */}
                <div className="space-y-4">
                  <p className="text-xs font-bold opacity-60 uppercase tracking-tighter">Exemplo de Título</p>
                  <h1 className="text-4xl font-bold leading-tight" style={{ fontFamily: config.fontHeading }}>
                    Elevando a Experiência da sua Marca
                  </h1>
                  <p className="text-sm opacity-80 leading-relaxed" style={{ fontFamily: config.fontBody }}>
                    O design não é apenas o que parece, mas como funciona e se conecta com o seu público-alvo de forma autêntica.
                  </p>
                </div>

                <div className="pt-8 border-t border-black/10" style={{ borderColor: (config.colorTexto || '#110b0d') + '20' }}>
                  <div className="flex items-center justify-between p-4 bg-black/5 rounded-2xl border border-black/5 group hover:bg-black/10 transition-all cursor-default" style={{ borderColor: (config.colorTexto || '#110b0d') + '10' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-gradient rounded-xl flex items-center justify-center">
                        <Layout className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold" style={{ color: config.colorTexto || '#110b0d' }}>Autofill Ativo</p>
                        <p className="text-[10px] opacity-60 uppercase" style={{ color: config.colorTexto || '#110b0d' }}>Ready for Canva</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-50" style={{ color: config.colorTexto || '#110b0d' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
