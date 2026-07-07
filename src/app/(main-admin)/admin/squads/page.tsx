"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase/firebaseConfig";
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  query, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  orderBy,
  getDoc
} from "firebase/firestore";
import { 
  Users, 
  Plus, 
  Search,
  Edit,
  Trash2,
  X,
  UserPlus,
  UserMinus,
  Folder,
  ChevronRight,
  Shield,
  LayoutGrid,
  Activity
} from "lucide-react";

interface Squad {
  id: string;
  name: string;
  createdAt: any;
  memberCount?: number;
}

interface Collaborator {
  id: string;
  nome: string;
  email: string;
  squad_name: string;
  role: string;
}

export default function SquadsPage() {
  const [squads, setSquads] = useState<Squad[]>([]);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Selected Squad for Edit
  const [selectedSquad, setSelectedSquad] = useState<Squad | null>(null);
  const [squadName, setSquadName] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Squads
      const squadsSnap = await getDocs(query(collection(db, "squads"), orderBy("name")));
      const squadsData: Squad[] = squadsSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Squad[];

      // 2. Fetch All Staff to count them and manage assignments
      const usersSnap = await getDocs(query(collection(db, "users")));
      
      const usersData: Collaborator[] = [];
      usersSnap.docs.forEach(doc => {
        const data = doc.data();
        const isClient = data.access_level === 'client_user' || data.plan === 'user';
        
        if (!isClient) {
          usersData.push({
            id: doc.id,
            nome: data.name || data.nome || "Sem Nome",
            email: data.email || doc.id,
            squad_name: data.squad_name || "",
            role: data.role || "-"
          });
        }
      });

      setCollaborators(usersData);

      // 3. Map counts to squads
      const squadsWithCounts = squadsData.map(squad => ({
        ...squad,
        memberCount: usersData.filter(u => u.squad_name === squad.name).length
      }));

      setSquads(squadsWithCounts);
    } catch (error) {
      console.error("Erro ao buscar squads:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = squadName.trim();
    if (!cleanName) return;

    try {
      setSaving(true);
      
      const squadRef = doc(db, "squads", cleanName);
      
      const existing = await getDoc(squadRef);
      if (existing.exists()) {
        alert("Já existe um squad com este nome.");
        setSaving(false);
        return;
      }

      await setDoc(squadRef, {
        name: cleanName,
        createdAt: Timestamp.now()
      });

      setSquadName("");
      setIsCreateModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Erro ao criar squad:", error);
      alert("Erro ao criar squad. Verifique suas permissões.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSquad = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSquad || !squadName.trim()) return;

    try {
      setSaving(true);
      const oldName = selectedSquad.name;
      const newName = squadName.trim();

      if (oldName === newName && selectedSquad.id === newName) {
        setIsEditModalOpen(false);
        return;
      }

      const newSquadRef = doc(db, "squads", newName);
      const oldSquadRef = doc(db, "squads", selectedSquad.id);

      await setDoc(newSquadRef, {
        name: newName,
        createdAt: selectedSquad.createdAt || Timestamp.now()
      });

      const usersToUpdate = collaborators.filter(u => u.squad_name === oldName);
      const updatePromises = usersToUpdate.map(async user => {
        await updateDoc(doc(db, "users", user.id), { squad_name: newName });
        await setDoc(doc(db, "squads", newName, "members", user.email.toLowerCase()), {
          email: user.email.toLowerCase(),
          uid: user.id,
          name: user.nome,
          role: user.role,
          addedAt: Timestamp.now()
        }, { merge: true });
        await deleteDoc(doc(db, "squads", selectedSquad.id, "members", user.email.toLowerCase()));
      });
      await Promise.all(updatePromises);

      await deleteDoc(oldSquadRef);

      setIsEditModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Erro ao atualizar squad:", error);
      alert("Erro ao atualizar squad.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSquad = async (squadId: string) => {
    if (!confirm("Excluir este squad? Os membros ficarão sem squad vinculado.")) return;
    try {
      setLoading(true);
      const squad = squads.find(s => s.id === squadId);
      if (!squad) return;

      const usersToUpdate = collaborators.filter(u => u.squad_name === squad.name);
      const updatePromises = usersToUpdate.map(async user => {
        await updateDoc(doc(db, "users", user.id), { squad_name: "" });
        await deleteDoc(doc(db, "squads", squadId, "members", user.email.toLowerCase()));
      });
      await Promise.all(updatePromises);

      await deleteDoc(doc(db, "squads", squadId));
      fetchData();
    } catch (error) {
      console.error("Erro ao excluir squad:", error);
    }
  };

  const handleRemoveMember = async (user: Collaborator, squadId: string) => {
    try {
      await updateDoc(doc(db, "users", user.id), { squad_name: "" });
      await deleteDoc(doc(db, "squads", squadId, "members", user.email.toLowerCase()));
      fetchData();
    } catch (error) {
      console.error("Erro ao remover membro:", error);
    }
  };

  const handleAddMember = async (user: Collaborator, squadId: string, squadName: string) => {
    try {
      await updateDoc(doc(db, "users", user.id), { squad_name: squadName });
      await setDoc(doc(db, "squads", squadId, "members", user.email.toLowerCase()), {
        email: user.email.toLowerCase(),
        uid: user.id,
        name: user.nome,
        role: user.role,
        addedAt: Timestamp.now()
      }, { merge: true });
      fetchData();
    } catch (error) {
      console.error("Erro ao adicionar membro:", error);
    }
  };

  const filteredSquads = squads.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    { label: "Total de Squads", value: squads.length },
    { label: "Colaboradores Ativos", value: collaborators.length },
    { label: "Taxa de Ocupação", value: `${Math.round((squads.reduce((acc, s) => acc + (s.memberCount || 0), 0) / (collaborators.length || 1)) * 100)}%` }
  ];

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6 text-white relative z-10 w-full font-sans">
      
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-transparent p-2 md:p-4">
        <div className="text-left">
          <h1 className="text-2xl md:text-4xl font-semibold font-title text-white drop-shadow-md">
            Central Squads
          </h1>
          <p className="text-gray-400 font-sans font-normal mt-2 text-sm md:text-base drop-shadow-md">
            Organize sua força de trabalho em unidades de elite. Gerencie membros e fluxos.
          </p>
        </div>
        
        {/* Métricas no Header */}
        <div className="flex gap-3 items-center flex-wrap justify-end">
          {stats.map((stat, i) => (
            <div key={i} className="flex flex-col bg-white/5 border border-white/5 rounded-2xl px-4 py-2.5 w-[150px] md:w-[180px] shrink-0 card-dark-glass">
               <span className="text-[9px] md:text-[10px] text-gray-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1.5 truncate">
                 {stat.label}
               </span>
               <div className="flex items-center justify-between gap-2">
                 <span className="text-xl md:text-2xl font-black text-white leading-none truncate">{stat.value}</span>
               </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-2 md:p-4">
        <div className="relative flex-1 md:max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar squad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all text-sm font-medium text-white placeholder-gray-500 card-dark-glass"
          />
        </div>
        <button 
          onClick={() => {
            setSquadName("");
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Novo Squad</span>
        </button>
      </div>

      {/* Grid de Squads Premium */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 px-2 md:px-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card-white-glass rounded-3xl p-8 h-64 animate-pulse"></div>
          ))
        ) : filteredSquads.length === 0 ? (
           <div className="col-span-full py-24 text-center card-white-glass rounded-3xl border border-dashed border-white/10">
             <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
               <Folder className="w-10 h-10 text-gray-400" />
             </div>
             <h3 className="text-xl font-bold text-white">Nenhum squad encontrado</h3>
             <p className="text-gray-400 mt-2 max-w-xs mx-auto">
               {searchTerm ? `Não encontramos resultados para "${searchTerm}"` : "Crie seu primeiro squad para começar a organizar a equipe."}
             </p>
           </div>
        ) : (
          filteredSquads.map((squad) => (
            <div 
              key={squad.id} 
              className="group card-white-glass p-6 md:p-8 relative overflow-hidden rounded-3xl hover:border-brand-red-dark/30 transition-all duration-500"
            >
              {/* Card Decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red-dark/20 transition-colors duration-500"></div>
              
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-[#151515] flex items-center justify-center border border-white/5 group-hover:bg-brand-red-dark/10 group-hover:border-brand-red-dark/30 shadow-[2px_2px_5px_#0a0a0a,-2px_-2px_5px_#222222] transition-all duration-500">
                  <Shield className="w-6 h-6 text-gray-400 group-hover:text-brand-red-dark transition-colors" />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button 
                    onClick={() => {
                      setSelectedSquad(squad);
                      setSquadName(squad.name);
                      setIsEditModalOpen(true);
                    }}
                    className="p-2.5 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all"
                    title="Editar"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteSquad(squad.id)}
                    className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 relative z-10">
                <h3 className="text-xl font-bold text-white group-hover:text-brand-red-dark transition-colors truncate">
                  {squad.name}
                </h3>
                <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
                  <Users className="w-4 h-4" />
                  <span>{squad.memberCount} colaboradores ativos</span>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/5 relative z-10">
                <button 
                  onClick={() => {
                    setSelectedSquad(squad);
                    setSquadName(squad.name);
                    setIsEditModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between text-xs font-bold text-gray-400 group-hover:text-brand-red-dark transition-all"
                >
                  <span>Gerenciar Time</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Premium Criar/Editar Squad */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300">
          <div className="card-dark-glass rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] border border-white/10">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-8 md:p-10 border-b border-white/10 bg-[#0a0a0a]/50 relative">
              <div className="relative z-10">
                <h3 className="font-bold text-2xl text-white tracking-tight">
                  {isCreateModalOpen ? "Criar Novo Squad" : `Gestão: ${selectedSquad?.name}`}
                </h3>
                <p className="text-sm text-gray-400 mt-1 font-medium italic">Unidade de elite estratégica V4 Studio.</p>
              </div>
              <button 
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                }} 
                className="relative z-10 p-3 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red-dark/10 blur-3xl rounded-full"></div>
            </div>
            
            <div className="overflow-y-auto p-8 md:p-10 space-y-8 flex-1 custom-scrollbar">
              {/* Nome do Squad */}
              <div className="space-y-3">
                <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-[0.2em] ml-1">Identificação do Squad</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      required 
                      type="text" 
                      value={squadName} 
                      onChange={e => setSquadName(e.target.value)} 
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-md focus:ring-0 focus:ring-brand-red-dark/50 focus:border-brand-red-dark outline-none transition-all text-white font-bold placeholder-gray-600 card-dark-glass" 
                      placeholder="Ex: Atenas, Falcon, Thunder..." 
                    />
                  </div>
                  {isEditModalOpen && (
                    <button 
                      onClick={handleUpdateSquad}
                      disabled={saving || !squadName.trim() || squadName === selectedSquad?.name}
                      className="px-8 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 disabled:opacity-50 transition-all shadow-[0_0_15px_rgba(97,18,8,0.5)] active:scale-95"
                    >
                      {saving ? "Salvando..." : "Atualizar Nome"}
                    </button>
                  )}
                </div>
              </div>

              {/* Gestão de Membros (Apenas no Edit) */}
              {isEditModalOpen && selectedSquad && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-[#151515] p-4 rounded-2xl border border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                        <Users className="w-5 h-5 text-brand-red-dark" />
                      </div>
                      <span className="text-sm font-bold text-gray-300">Membros do Squad</span>
                    </div>
                    <span className="text-[10px] font-bold text-brand-red-dark bg-brand-red-dark/10 px-3 py-1 rounded-full border border-brand-red-dark/20 uppercase tracking-wider">{selectedSquad.memberCount} Membros</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Lista Atual */}
                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Membros Ativos</label>
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {collaborators.filter(u => u.squad_name === selectedSquad.name).length === 0 ? (
                          <div className="text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10 text-gray-400 text-xs italic">
                            Squad vazio.
                          </div>
                        ) : (
                          collaborators.filter(u => u.squad_name === selectedSquad.name).map(user => (
                            <div key={user.id} className="group/item flex justify-between items-center p-4 bg-[#151515] rounded-2xl border border-white/5 hover:border-brand-red-dark/30 transition-all">
                              <div>
                                <div className="text-sm font-bold text-white group-hover/item:text-brand-red-dark transition-colors">{user.nome}</div>
                                <div className="text-[10px] text-gray-400 font-medium">{user.role} • {user.email}</div>
                              </div>
                              <button
                                onClick={() => handleRemoveMember(user, selectedSquad.id)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-md transition-all"
                                title="Remover do Squad"
                              >                                
                                <UserMinus className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Adicionar novos */}
                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Disponíveis na Agência</label>
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {collaborators.filter(u => u.squad_name !== selectedSquad.name).length === 0 ? (
                          <div className="text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10 text-gray-400 text-xs italic">
                            Todos vinculados.
                          </div>
                        ) : (
                          collaborators.filter(u => u.squad_name !== selectedSquad.name).map(user => (
                            <div key={user.id} className="group/item flex justify-between items-center p-4 border border-white/5 bg-transparent rounded-2xl hover:bg-white/5 transition-all">
                              <div>
                                <div className="text-sm font-bold text-gray-300">{user.nome}</div>
                                <div className="text-[10px] text-gray-400 font-medium">
                                  {user.squad_name ? `Atualmente em: ${user.squad_name}` : "Sem squad"}
                                </div>
                              </div>
                              <button
                                onClick={() => handleAddMember(user, selectedSquad.id, selectedSquad.name)}
                                className="p-2 text-gray-400 hover:text-brand-red-dark hover:bg-brand-red-dark/10 rounded-md transition-all"
                                title="Adicionar ao Squad"
                              >                                
                                <UserPlus className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {isCreateModalOpen && (
              <div className="p-8 md:p-10 border-t border-white/10 bg-[#0a0a0a]/50 flex justify-end gap-4">
                <button 
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-8 py-3.5 font-bold text-gray-400 hover:bg-white/5 rounded-md transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleCreateSquad}
                  disabled={saving || !squadName.trim()}
                  className="px-12 py-3.5 bg-brand-red-dark text-white font-bold rounded-md hover:opacity-90 shadow-[0_0_15px_rgba(97,18,8,0.5)] disabled:opacity-50 transition-all active:scale-[0.98]"
                >
                  {saving ? "Gerando....." : "Efetivar Novo Squad"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
