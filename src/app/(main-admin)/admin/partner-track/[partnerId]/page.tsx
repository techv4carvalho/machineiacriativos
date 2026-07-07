"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/firebase/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Save, Link as LinkIcon, Image as ImageIcon, Database, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { AdminHeader } from "@/components/admin/AdminHeader";

export default function PartnerTrackSetupPage() {
  const params = useParams();
  const router = useRouter();
  const partnerId = params.partnerId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [partnerInfo, setPartnerInfo] = useState<any>(null);

  const [formData, setFormData] = useState({
    sheets_tracking_id: "",
    canva_folder_id: ""
  });

  useEffect(() => {
    const fetchPartner = async () => {
      try {
        const docRef = doc(db, "partners", partnerId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          alert("Parceiro não encontrado.");
          router.push("/admin/partner");
          return;
        }

        const data = docSnap.data();
        setPartnerInfo(data);
        setFormData({
          sheets_tracking_id: data.sheets_tracking_id || "",
          canva_folder_id: data.canva_folder_id || ""
        });
      } catch (err) {
        console.error("Erro ao buscar parceiro:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPartner();
  }, [partnerId, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      
      let finalCanvaId = formData.canva_folder_id;
      if (finalCanvaId.includes('canva.com/folder/')) {
        const parts = finalCanvaId.split('canva.com/folder/');
        finalCanvaId = parts[1].split('?')[0];
      }

      const docRef = doc(db, "partners", partnerId);
      await updateDoc(docRef, {
        sheets_tracking_id: formData.sheets_tracking_id,
        canva_folder_id: finalCanvaId
      });

      alert("Configurações de integração salvas com sucesso!");
      setFormData(prev => ({ ...prev, canva_folder_id: finalCanvaId }));
    } catch (err) {
      console.error("Erro ao salvar:", err);
      alert("Erro ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Link 
          href="/admin/partner" 
          className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-100 shadow-sm group"
        >
          <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-brand-red" />
        </Link>
        <div className="h-4 w-px bg-gray-200"></div>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Portfólio de Clientes</span>
      </div>

      <AdminHeader 
        title="Setup de Integração"
        description={`Configure as conexões de dados e assets para ${partnerInfo?.nome_empresa}. Vincule planilhas de rastreio e pastas do Canva.`}
        icon={LinkIcon}
      />

      <form onSubmit={handleSave} className="card-premium overflow-hidden max-w-4xl">
        <div className="p-6 md:p-10 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
          <h3 className="font-title font-bold text-lg text-gray-900">Conexões Estratégicas</h3>
          <div className="flex items-center gap-2 px-3 py-1 bg-brand-red/5 border border-brand-red/10 rounded-lg">
            <div className="w-1.5 h-1.5 bg-brand-red rounded-full animate-pulse"></div>
            <span className="text-[10px] font-bold text-brand-red uppercase tracking-wider">Sync Ativo</span>
          </div>
        </div>

        <div className="p-6 md:p-10 space-y-10">
          {/* Tracking Sheets */}
          <div className="space-y-4">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <Database className="w-5 h-5 text-brand-red" />
              </div>
              Google Sheets Tracking ID
            </label>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium leading-relaxed max-w-2xl">
                ID da planilha de Leads. Isso permite que o sistema capture dados de Gerar Conversão e exiba métricas em tempo real no dashboard do parceiro.
              </p>
              <input 
                type="text" 
                value={formData.sheets_tracking_id} 
                onChange={e => setFormData({...formData, sheets_tracking_id: e.target.value})} 
                className="w-full text-base p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all font-medium text-gray-900" 
                placeholder="Cole o ID da planilha aqui..." 
              />
            </div>
          </div>

          {/* Canva Folder */}
          <div className="space-y-4 pt-4">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-brand-red" />
              </div>
              Repositório Canva (Pasta)
            </label>
            <div className="space-y-2">
              <p className="text-sm text-gray-400 font-medium leading-relaxed max-w-2xl">
                URL ou ID da pasta do Canva para exportação de criativos. Ao aprovar uma arte, o sistema enviará o asset automaticamente para este local.
              </p>
              <input 
                type="text" 
                value={formData.canva_folder_id} 
                onChange={e => setFormData({...formData, canva_folder_id: e.target.value})} 
                className="w-full text-base p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all font-medium text-gray-900" 
                placeholder="Ex: https://www.canva.com/folder/..." 
              />
            </div>
          </div>
        </div>

        <div className="p-6 md:p-10 border-t border-gray-100 bg-gray-50/50 flex justify-end">
          <button 
            disabled={saving} 
            type="submit" 
            className="btn-premium-admin w-full md:w-auto min-w-[240px]"
          >
            <Save className="w-5 h-5" />
            {saving ? "Salvando Alterações..." : "Salvar Configurações"}
          </button>
        </div>
      </form>
    </div>
  );
}

