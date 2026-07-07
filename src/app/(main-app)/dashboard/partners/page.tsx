// src\app\(setup-app)\dashboard\partners\page.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Briefcase, 
  Plus, 
  X,  
  Users, 
  Search
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { adminService } from '@/services/adminService';
import { db } from '@/lib/firebase/firebaseConfig';
import { collection, getDocs, doc, setDoc, query, where, orderBy, updateDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { PremiumFileTree } from "@/components/StyleTheme-UI/Partner-UI/ListPartner";
import { FichaCliente } from "@/components/StyleTheme-UI/Partner-UI/FichaCliente";
import { TitleModal } from '@/components/StyleTheme-UI/Layout-UI/TitleModal';
import { useComunicUser } from '@/components/StyleTheme-UI/Layout-UI/ComunicUser';
import { NewPartnerModal } from '@/components/StyleTheme-UI/Partner-UI/NewPartnerModal';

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
  credentials_sent?: boolean;
  createdAt?: any;
}

export default function DashboardPartnersPage() {
  const { user, userProfile } = useAuth();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [brandsMap, setBrandsMap] = useState<Record<string, any[]>>({});
  const [userNames, setUserNames] = useState<Record<string, string>>({});
  const [selectedPartner, setSelectedPartner] = useState<any>(null);
  const [selectedBrand, setSelectedBrand] = useState<any>(null);
  const [selectedFileType, setSelectedFileType] = useState<'about' | 'briefing' | 'style' | 'content'>('about');
  
  const { showComunic } = useComunicUser();
  const [squads, setSquads] = useState<{id: string, name: string}[]>([]);
  const [collaboratorsList, setCollaboratorsList] = useState<{email: string, nome: string, squad_name: string, role?: string}[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome_empresa: "",
    nome_cliente: "",
    responsavel: "",
    email_contato: "",
    plano: "social media",
    squad_name: "Atenas",
    status_partner: "ativo"
  });

  const fetchDropdownData = async () => {
    try {
      const squadsSnap = await getDocs(collection(db, "squads"));
      const squadsData = squadsSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name }));
      setSquads(squadsData);

      const usersSnap = await getDocs(collection(db, "users"));
      const collabList: {email: string, nome: string, squad_name: string, role?: string}[] = [];
      usersSnap.forEach(uDoc => {
        const uEmail = uDoc.id.toLowerCase();
        const uData = uDoc.data();
        const uName = uData.name || uData.nome || `${uData.firstName || ''} ${uData.lastName || ''}`.trim() || uEmail;
        
        const isClient = uData.access_level === 'client_user' || uData.plan === 'user';
        if (!isClient) {
          const squadUpper = (uData.squad_name || "").toUpperCase();
          if (squadUpper !== "MALVATECH" && squadUpper !== "DIRETORIA") {
            collabList.push({ email: uEmail, nome: uName, squad_name: uData.squad_name || "", role: uData.role || "" });
          }
        }
      });
      setCollaboratorsList(collabList.sort((a,b) => a.nome.localeCompare(b.nome)));
    } catch (error) {
      console.error("Erro ao carregar dados do form:", error);
    }
  };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  const handleSubmitNewPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const partnerId = formData.nome_empresa.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);
      const partnerRef = doc(db, "partners", partnerId);
      
      await setDoc(partnerRef, {
        ...formData,
        id: partnerId,
        assigned_to: [],
        createdAt: new Date(),
      });

      const brandProfileRef = doc(db, "partners", partnerId, "brandProfiles", "main");
      await setDoc(brandProfileRef, {
        name: formData.nome_empresa,
        partnerId: partnerId,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'pending_setup'
      });

      showComunic(`O parceiro ${formData.nome_empresa} foi cadastrado com sucesso.`, "success");
      setIsModalOpen(false);
      setFormData({
        nome_empresa: "", nome_cliente: "", responsavel: "", email_contato: "", plano: "social media", squad_name: "Atenas", status_partner: "ativo"
      });
      fetchPartners();
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      showComunic(error.message || "Não foi possível cadastrar o parceiro.", "error");
    } finally {
      setSaving(false);
    }
  };

  const fetchPartners = useCallback(async () => {
    if (!user || !userProfile) return;
    try {
      setLoading(true);
      
      const partnersRef = collection(db, "partners");
      let queryDocs: any[] = [];

      if (userProfile.access_level === 'adm_master') {
        const q = query(partnersRef, orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        queryDocs = snap.docs;
      } else if (userProfile.access_level === 'squad_adm') {
        let emails = [user.email?.toLowerCase()];
        const squadName = userProfile.squad_name;
        if (squadName) {
          try {
            const membersSnap = await getDocs(collection(db, "squads", squadName, "members"));
            membersSnap.forEach(doc => {
              const mEmail = doc.id.toLowerCase();
              if (!emails.includes(mEmail)) {
                emails.push(mEmail);
              }
            });
          } catch (err) {
            console.error("Error fetching squad members:", err);
          }
        }

        const q1 = query(partnersRef, where("squad_name", "==", squadName), orderBy("createdAt", "desc"));
        const snap1 = await getDocs(q1);

        let snap2Docs: any[] = [];
        if (emails.length > 0) {
          const q2 = query(partnersRef, where("created_by", "in", emails.slice(0, 30)));
          const snap2 = await getDocs(q2);
          snap2Docs = snap2.docs;
        }

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2Docs.forEach(doc => partnerMap.set(doc.id, doc));

        // Sort by createdAt descending
        queryDocs = Array.from(partnerMap.values()).sort((a, b) => {
          const aTime = a.data().createdAt?.seconds || 0;
          const bTime = b.data().createdAt?.seconds || 0;
          return bTime - aTime;
        });
      } else {
        // Colaborador vê os que está atribuído ou foi criado por ele
        const email = user.email?.toLowerCase();
        const q1 = query(partnersRef, where("assigned_to", "array-contains", email), orderBy("createdAt", "desc"));
        const snap1 = await getDocs(q1);

        const q2 = query(partnersRef, where("created_by", "==", email), orderBy("createdAt", "desc"));
        const snap2 = await getDocs(q2);

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2.docs.forEach(doc => partnerMap.set(doc.id, doc));

        // Sort by createdAt descending
        queryDocs = Array.from(partnerMap.values()).sort((a, b) => {
          const aTime = a.data().createdAt?.seconds || 0;
          const bTime = b.data().createdAt?.seconds || 0;
          return bTime - aTime;
        });
      }

      const data: Partner[] = [];
      queryDocs.forEach((doc) => {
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
          credentials_sent: item.credentials_sent || false,
          createdAt: item.createdAt
        });
      });
      const bMap: Record<string, any[]> = {};
      await Promise.all(data.map(async (p) => {
        const brandsRef = collection(db, `partners/${p.id}/brandProfiles`);
        const bSnap = await getDocs(brandsRef);
        if (!bSnap.empty) {
          bMap[p.id] = bSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
      }));
      setBrandsMap(bMap);
      setPartners(data);

      // Auto-select based on URL
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        const partnerId = searchParams.get('partnerId');
        const brandId = searchParams.get('brandId');
        const tab = searchParams.get('tab') as any;

        if (partnerId) {
          const foundPartner = data.find(p => p.id === partnerId);
          if (foundPartner) {
            setSelectedPartner(foundPartner);
            if (brandId && bMap[partnerId]) {
              const foundBrand = bMap[partnerId].find(b => b.id === brandId);
              if (foundBrand) setSelectedBrand(foundBrand);
            } else if (bMap[partnerId] && bMap[partnerId].length > 0) {
              setSelectedBrand(bMap[partnerId][0]);
            }
            if (tab) setSelectedFileType(tab);
          }
        }
      }
    } catch (error) {
      console.error("Erro ao buscar parceiros:", error);
    } finally {
      setLoading(false);
    }
  }, [user, userProfile]);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  return (
      <>
        {/* Header */}
        <TitleModal
          title="Studio Projetos"
        />
      <div className="space-y-6 md:space-y-8 pb-12 pt-6 md:pt-8 px-4 md:px-8 animate-fade-in text-white relative z-10 w-full">
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-12rem)] gap-4 md:gap-6 lg:gap-8 w-full">
      {/* Sidebar */}
      <div className="w-full lg:w-80 shrink-0">
        <div className="h-[calc(100vh-8rem)] flex flex-col sticky top-4">
          {loading ? (
            <div className="w-full h-full card-dark-glass rounded-2xl md:rounded-3xl animate-pulse bg-white/5" />
          ) : (
            <PremiumFileTree 
              partners={partners} 
              brandsMap={brandsMap}
              squadName={userProfile?.squad_name || 'Geral'}
              onAction={(action, partner) => {
                console.log("Action triggered:", action, partner);
              }} 
              onSelectFile={(partner, brand, fileType) => {
                setSelectedPartner(partner);
                setSelectedBrand(brand);
                setSelectedFileType(fileType);
              }}
              onNewClick={() => setIsModalOpen(true)}
            />
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full card-dark-glass rounded-2xl md:rounded-3xl p-4 md:p-8 flex flex-col border border-white/5 bg-black/80 backdrop-blur-md relative shadow-2xl">
        {selectedPartner ? (
          <FichaCliente partner={selectedPartner} brand={selectedBrand} initialTab={selectedFileType} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center select-none p-4 md:p-6">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white/5 rounded-full flex items-center justify-center mb-4 md:mb-6 border border-white/10">
              <Briefcase className="w-8 h-8 md:w-10 md:h-10 text-gray-400" />
            </div>
            <h3 className="text-base md:text-xl font-title text-white mb-2">Nenhum Cliente Selecionado</h3>
            <p className="text-xs font-title md:text-sm text-gray-400 max-w-sm">
              Selecione um arquivo na barra lateral para visualizar.
            </p>
          </div>
        )}
      </div>
      </div>

      <NewPartnerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        formData={formData}
        setFormData={setFormData}
        handleSubmit={handleSubmitNewPartner}
        collaboratorsList={collaboratorsList}
        squads={squads}
        userProfile={userProfile}
        saving={saving}
      />
    </div>
    </>
  );
}