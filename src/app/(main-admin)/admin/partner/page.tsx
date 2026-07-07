"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase/firebaseConfig";
import { collection, getDocs, doc, setDoc, query, orderBy } from "firebase/firestore";
import { 
  Briefcase, 
  Plus, 
  Building2,
  X,
  ExternalLink,
  Users
} from "lucide-react";
import Link from "next/link";
import { NotificationModal, NotificationType } from "@/components/StyleTheme-UI/Layout-UI/NotificationModal";

interface Partner {
  id: string;
  nome_empresa: string;
  nome_cliente?: string;
  responsavel: string;
  email_contato: string;
  plano: string;
  status_partner: string;
  squad_name: string;
  assigned_to: string[];
  createdAt?: string;
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [squads, setSquads] = useState<{id: string, name: string}[]>([]);
  const [collaboratorsList, setCollaboratorsList] = useState<{email: string, nome: string, squad_name: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Notification Modal State
  const [notification, setNotification] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: NotificationType;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "success"
  });

  const showNotification = (title: string, message: string, type: NotificationType = "success") => {
    setNotification({ isOpen: true, title, message, type });
  };

  // Formulário de novo cliente
  const [formData, setFormData] = useState({
    nome_empresa: "",
    nome_cliente: "",
    responsavel: "",
    email_contato: "",
    plano: "social media",
    squad_name: "Atenas",
    status_partner: "ativo"
  });

  const fetchPartners = async () => {
    try {
      setLoading(true);

      // Fetch Squads
      const squadsSnap = await getDocs(collection(db, "squads"));
      const squadsData = squadsSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
      setSquads(squadsData);

      // Fetch Users for Responsável Select
      const usersSnap = await getDocs(collection(db, "users"));
      const collabList: {email: string, nome: string, squad_name: string}[] = [];
      usersSnap.forEach(uDoc => {
        const uEmail = uDoc.id.toLowerCase();
        const uData = uDoc.data();
        const uName = uData.name || uData.nome || `${uData.firstName || ''} ${uData.lastName || ''}`.trim() || uEmail;
        
        // Espelhar todos os colaboradores cadastrados (evitar clientes)
        const isClient = uData.access_level === 'client_user' || uData.plan === 'user';
        if (!isClient) {
          const squadUpper = (uData.squad_name || "").toUpperCase();
          if (squadUpper !== "MALVATECH" && squadUpper !== "DIRETORIA") {
            collabList.push({ email: uEmail, nome: uName, squad_name: uData.squad_name || "" });
          }
        }
      });
      setCollaboratorsList(collabList.sort((a,b) => a.nome.localeCompare(b.nome)));

      const q = query(collection(db, "partners"));
      const querySnapshot = await getDocs(q);
      
      const data: Partner[] = [];
      querySnapshot.forEach((doc) => {
        const item = doc.data();
        data.push({
          id: doc.id,
          nome_empresa: item.nome_empresa || "Sem Empresa",
          nome_cliente: item.nome_cliente || "",
          responsavel: item.responsavel || "-",
          email_contato: item.email_contato || "-",
          plano: item.plano || "-",
          status_partner: item.status_partner || "ativo",
          squad_name: item.squad_name || "-",
          assigned_to: item.assigned_to || [],
          createdAt: item.createdAt?.toDate?.()?.toISOString() || null
        });
      });
      setPartners(data);
    } catch (error) {
      console.error("Erro ao buscar parceiros:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const partnerId = formData.nome_empresa.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);
      const partnerRef = doc(db, "partners", partnerId);
      
      // 1. Criar o documento do Parceiro
      await setDoc(partnerRef, {
        ...formData,
        id: partnerId,
        assigned_to: [], // Inicia vazio, colaboradores serão adicionados na gestão do projeto
        createdAt: new Date(),
      });

      // 2. Criar a ficha de Perfil de Marca (Brand Profile) inicial vinculada ao parceiro
      // Isso sincroniza as duas coleções desde o nascimento do contrato
      const brandProfileRef = doc(db, "partners", partnerId, "brandProfiles", "main");
      await setDoc(brandProfileRef, {
        name: formData.nome_empresa,
        partnerId: partnerId,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'pending_setup' // Indica que a estratégia ainda precisa ser preenchida
      });

      showNotification("Sucesso!", `O parceiro ${formData.nome_empresa} foi cadastrado com sucesso.`, "success");
      setIsModalOpen(false);
      setFormData({
        nome_empresa: "", nome_cliente: "", responsavel: "", email_contato: "", plano: "social media", squad_name: "Atenas", status_partner: "ativo"
      });
      fetchPartners();
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      showNotification("Erro no Cadastro", error.message || "Não foi possível cadastrar o parceiro.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10 w-full font-sans">
      
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-transparent p-2 md:p-4">
        <div className="text-left">
          <h1 className="text-2xl md:text-4xl font-semibold font-title text-white drop-shadow-md">
            Central Clientes
          </h1>
          <p className="text-gray-400 font-sans font-normal mt-2 text-sm md:text-base drop-shadow-md">
            Controle do portfólio de clientes ativos. Gerencie contratos, squads e equipe alocada.
          </p>
        </div>
        
        {/* Actions no Header */}
        <div className="flex gap-3 items-center justify-end">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Novo Parceiro</span>
          </button>
        </div>
      </div>

      {/* Tabela de Parceiros */}
      <div className="card-dark-glass rounded-3xl border border-white/5 overflow-hidden shadow-xl">
        <div className="p-4 md:p-8 border-b border-white/10 flex justify-between items-center bg-transparent">
            <h3 className="font-bold font-title text-white flex items-center gap-3">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222]">
                <Building2 className="w-5 h-5 text-brand-red-dark" />
              </div>
              Contratos Ativos
            </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] md:text-xs text-gray-400 uppercase bg-white/5 border-b border-white/10 tracking-wider">
              <tr>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Parceiro</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Squad de Atendimento</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Plano Contratado</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Equipe</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Status</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                 <tr>
                    <td colSpan={6} className="px-4 py-10 md:px-8 text-center text-gray-400 font-medium">Carregando portfólio...</td>
                 </tr>
              ) : partners.length === 0 ? (
                 <tr>
                    <td colSpan={6} className="px-4 py-10 md:px-8 text-center text-gray-400 font-medium">Nenhum parceiro cadastrado ainda.</td>
                 </tr>
              ) : (
                partners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <div className="text-white font-bold text-sm md:text-base group-hover:text-brand-red-dark transition-colors">{partner.nome_empresa}</div>
                      <div className="text-[10px] md:text-xs text-gray-400 font-medium">{partner.responsavel} • {partner.email_contato}</div>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] md:text-xs font-bold bg-white/5 text-gray-400 border border-white/10 uppercase tracking-wide">
                        {partner.squad_name}
                      </span>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-300 font-medium capitalize">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] md:text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wide">
                        {partner.plano.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <div className="flex items-center gap-1 text-gray-400 font-medium group-hover:text-gray-300 transition-colors">
                        <Users className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        <span className="text-[10px] md:text-xs">{partner.assigned_to.length} Membros</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[9px] md:text-[10px] font-bold uppercase tracking-wider border ${
                        partner.status_partner === 'ativo' ? 'bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'bg-white/5 text-gray-400 border-white/10'
                      }`}>
                        {partner.status_partner}
                      </span>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-right">
                       <Link href={`/admin/partner-track/${partner.id}`} className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-brand-red-dark hover:text-white hover:bg-brand-red-dark bg-brand-red-dark/10 border border-brand-red-dark/20 px-3 py-1.5 md:px-4 md:py-2 rounded-md transition-all active:scale-95">
                         <ExternalLink className="w-3 h-3 md:w-3.5 md:h-3.5" />
                         Setup
                       </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Cliente */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
          <div className="card-dark-glass rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300 border border-white/10">
            <div className="flex justify-between items-center p-6 md:p-8 border-b border-white/10 bg-[#0a0a0a]/50 relative">
              <div className="relative z-10">
                <h3 className="font-bold text-xl md:text-2xl text-white tracking-tight">Novo Parceiro</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="relative z-10 p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all">
                <X className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-4 md:space-y-6">
              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome da Empresa</label>
                <input required type="text" value={formData.nome_empresa} onChange={e => setFormData({...formData, nome_empresa: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="Ex: Nome Negócio" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Nome do Cliente</label>
                  <input required type="text" value={formData.nome_cliente} onChange={e => setFormData({...formData, nome_cliente: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="Nome do Cliente (Contato)" />
                </div>
                <div>
                  <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">E-mail Corporativo</label>
                  <input required type="email" value={formData.email_contato} onChange={e => setFormData({...formData, email_contato: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all card-dark-glass text-white placeholder-gray-600" placeholder="cliente@email.com" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Responsável (Equipe V4)</label>
                <select required value={formData.responsavel} onChange={e => setFormData({...formData, responsavel: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                  <option value="">Selecione um colaborador</option>
                  {collaboratorsList.map(c => (
                    <option key={c.email} value={c.email}>{c.nome} {c.squad_name ? `(${c.squad_name})` : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Squad Responsável</label>
                <select 
                  required 
                  value={formData.squad_name} 
                  onChange={e => setFormData({...formData, squad_name: e.target.value})} 
                  className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]"
                >
                  <option value="">Selecione um Squad</option>
                  {squads.map(squad => (
                    <option key={squad.id} value={squad.name}>{squad.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] md:text-xs font-bold text-gray-400 mb-1.5 uppercase tracking-wide">Plano de Serviço</label>
                <select value={formData.plano} onChange={e => setFormData({...formData, plano: e.target.value})} className="w-full text-sm md:text-base p-3 md:p-4 border border-white/10 rounded-md outline-none card-dark-glass text-white focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark transition-all cursor-pointer [&>option]:bg-[#151515]">
                  <option value="social media">Social Media</option>
                  <option value="criativos ads">Criativos / Ads</option>
                  <option value="estrategia">Estratégia Completa</option>
                </select>
              </div>

              <div className="pt-6 md:pt-8 border-t border-white/10 flex justify-end gap-3 md:gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-sm md:text-base font-bold text-gray-400 hover:bg-white/5 rounded-md transition-all">
                  Cancelar
                </button>
                <button disabled={saving} type="submit" className="px-6 py-2.5 md:px-10 md:py-3.5 text-sm md:text-base font-bold bg-brand-red-dark text-white rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 active:scale-95">
                  {saving ? "Salvando..." : "Criar Parceiro"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Notification Modal */}
      <NotificationModal 
        isOpen={notification.isOpen}
        onClose={() => setNotification(prev => ({ ...prev, isOpen: false }))}
        title={notification.title}
        message={notification.message}
        type={notification.type}
      />
    </div>
  );
}
