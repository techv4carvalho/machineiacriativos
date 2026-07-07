// src/components/themeStyle/FichaCliente/GuiaSobre.tsx

import React, { useState, useEffect } from 'react';
import { FileText, Building2, Save, ListCheck } from 'lucide-react';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, setDoc, collection, getDocs } from 'firebase/firestore';
import { FichaClienteProps } from './CardProfile';
import { PremiumInput } from '../../Layout-UI/UI-Premium/PremiumInput';
import { PremiumSelect } from '../../Layout-UI/UI-Premium/PremiumSelect';
import { useComunicUser } from '../../Layout-UI/ComunicUser';
import { ModalTitle } from './ModalTitle';

export function AboutSection({ partner, brand }: FichaClienteProps) {
  const { showComunic } = useComunicUser();
  const [loading, setLoading] = useState(false);
  const [partnerData, setPartnerData] = useState({
    nome_empresa: '',
    nome_cliente: '',
    email_contato: '',
    responsavel: '',
    plano: '',
    squad_name: '',
    status_partner: '',
    assigned_to: ''
  });

  const [usersOptions, setUsersOptions] = useState<{label: string, value: string}[]>([]);
  const [squadsOptions, setSquadsOptions] = useState<{label: string, value: string}[]>([]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const uSnap = await getDocs(collection(db, "users"));
        const uData = uSnap.docs.map(d => {
          const data = d.data();
          return { 
            label: data.name || data.nome || `${data.firstName || ''} ${data.lastName || ''}`.trim() || d.id, 
            value: d.id 
          };
        });
        setUsersOptions(uData);

        const sSnap = await getDocs(collection(db, "squads"));
        const sData = sSnap.docs.map(d => ({ label: d.data().name, value: d.data().name }));
        setSquadsOptions(sData);
      } catch (err) {
        console.error("Error fetching options:", err);
      }
    };
    loadOptions();
  }, []);

  useEffect(() => {
    if (partner) {
      setPartnerData({
        nome_empresa: partner.nome_empresa || '',
        nome_cliente: partner.nome_cliente || '',
        email_contato: partner.email_contato || '',
        responsavel: partner.responsavel || '',
        plano: partner.plano || '',
        squad_name: partner.squad_name || '',
        status_partner: partner.status_partner || 'ativo',
        assigned_to: Array.isArray(partner.assigned_to) ? partner.assigned_to.join(', ') : (partner.assigned_to || '')
      });
    }
  }, [partner]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPartnerData(prev => ({ ...prev, [name]: value }));
  };

  const handleSavePartner = async () => {
    if (!partner?.id) return;
    try {
      setLoading(true);
      const partnerRef = doc(db, 'partners', partner.id);
      
      const assignedToArray = partnerData.assigned_to.split(',').map(email => email.trim()).filter(e => e);

      await setDoc(partnerRef, {
        nome_empresa: partnerData.nome_empresa,
        nome_cliente: partnerData.nome_cliente,
        email_contato: partnerData.email_contato,
        responsavel: partnerData.responsavel,
        plano: partnerData.plano,
        squad_name: partnerData.squad_name,
        status_partner: partnerData.status_partner,
        assigned_to: assignedToArray,
        updatedAt: new Date()
      }, { merge: true });

      showComunic("Dados do parceiro salvos com sucesso!", "success");
      // Give a small delay before reload so the user can see the success toast
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error("Error saving partner info:", error);
      showComunic("Erro ao salvar informações do parceiro.", "error");
    } finally {
      setLoading(false);
    }
  };

  const positioning = brand?.selectedPositioning || {};

  const timelineItems = [
    {
      title: "Segmento",
      period: "Nicho",
      description: brand?.brandNiche || "Nenhum nicho cadastrado."
    },
    {
      title: "Proposta Única de Valor (USP)",
      period: "Proposta de Valor",
      description: brand?.brandDifferentiator || "Ainda não definido."
    },
    {
      title: "Público-Alvo (ICP)",
      period: "Cliente Ideal",
      description: brand?.idealCustomerProfile || "Perfil não definido."
    },
    {
      title: positioning.title || "Posicionamento Marca",
      period: "Ativo",
      description: positioning.description || "Nenhum posicionamento detalhado cadastrado."
    }
  ];

  return (
    <div className="space-y-8 md:space-y-10">
      <ModalTitle
        title="Briefing Cliente"
        buttonText="Salvar"
        buttonIcon={<Save className="w-4 h-4" />}
        onButtonClick={handleSavePartner}
        isLoading={loading}
      />

      {/* Container Principal */}
      <div className="card-dark-glass rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
              <FileText className="w-5 h-5 md:w-5 md:h-5 text-brand-red" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-title font-medium text-white">
                Perfil Cliente
              </h3>
              <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">
               
              </p>
            </div>
          </div>
        </div>

        {/* Editable Partner Data */}
        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <ListCheck className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Informações Cliente</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PremiumInput
              label="Nome da Empresa"
              name="nome_empresa"
              value={partnerData.nome_empresa}
              onChange={handleChange}
            />
            <PremiumInput
              label="Nome do Cliente"
              name="nome_cliente"
              value={partnerData.nome_cliente}
              onChange={handleChange}
            />
            <PremiumInput
              label="Email de Contato"
              name="email_contato"
              type="email"
              value={partnerData.email_contato}
              onChange={handleChange}
            />
            <PremiumSelect
              label="Responsável"
              name="responsavel"
              value={partnerData.responsavel}
              onChange={handleChange}
              options={usersOptions}
            />
            <PremiumSelect
              label="Plano Contratado"
              name="plano"
              value={partnerData.plano}
              onChange={handleChange}
              options={[
                { label: 'Estrategia Completa', value: 'Estrategia Completa' },
                { label: 'Social Media', value: 'Social Media' },
                { label: 'Criativos ADS', value: 'Criativos ADS' },
              ]}
            />
            <PremiumSelect
              label="Nome do Squad"
              name="squad_name"
              value={partnerData.squad_name}
              onChange={handleChange}
              options={squadsOptions}
            />
            <PremiumSelect
              label="Status"
              name="status_partner"
              value={partnerData.status_partner}
              onChange={handleChange}
              options={[
                { label: 'Ativo', value: 'ativo' },
                { label: 'Inativo', value: 'inativo' },
                { label: 'Churn', value: 'churn' },
              ]}
            />
            <PremiumInput
              label="E-mail"
              name="assigned_to"
              value={partnerData.assigned_to}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Marca / Timeline */}
        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <ListCheck className="w-4 h-4 text-gray-600" />
            <h2 className="font-title text-white text-md">Briefing Marca</h2>
          </div>
          <div className="space-y-4">
            {timelineItems.map((item, index) => (
              <div key={index} className="relative pl-5 md:pl-6 pb-6 border-l-2 border-white/10 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-brand-red border-4 border-black shadow-[0_0_10px_rgba(245,72,20,0.3)]" />
                <h4 className="text-base md:text-lg font-title font-medium text-white mb-2">{item.title}</h4>
                <p className="text-xs md:text-sm text-brand-red font-medium mb-2">{item.period}</p>
                <p className="text-xs md:text-sm text-gray-400 font-sans leading-relaxed whitespace-pre-wrap">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
