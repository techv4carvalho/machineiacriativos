'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import { FileText, Target, ChevronRight, Edit2, Check, X, ArrowLeft, Folder } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/firebase/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

export default function FolderContentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const partnerId = searchParams.get('partnerId');
  const monthKey = searchParams.get('month'); // e.g. "06-2026"
  
  const { user, userProfile } = useAuth();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [partnerInfo, setPartnerInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Edit State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState<string>('');

  const handleStartEditing = (e: React.MouseEvent, project: Project) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingProjectId(project.id);
    setEditNameValue(project.name);
  };

  const handleSaveName = async (e: React.MouseEvent, project: Project) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editNameValue.trim() || editNameValue.trim() === project.name) {
      setEditingProjectId(null);
      return;
    }
    
    try {
      await studioService.updateProject(project.id, { name: editNameValue.trim() }, partnerId || undefined);
      setProjects(prev => prev.map(p => p.id === project.id ? { ...p, name: editNameValue.trim() } : p));
      setEditingProjectId(null);
    } catch (err) {
      console.error('Error saving project name:', err);
    }
  };

  const handleCancelEditing = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingProjectId(null);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!user || !userProfile || !partnerId || !monthKey) return;
      setLoading(true);
      try {
        // Fetch partner details
        const pDoc = await getDoc(doc(db, 'partners', partnerId));
        if (pDoc.exists()) setPartnerInfo(pDoc.data());

        // Fetch projects
        const allProjects = await studioService.getProjectsByPartner(partnerId, user.email || undefined);
        
        // Filter by monthKey
        const filtered = allProjects.filter((p: Project) => {
          let dateObj = p.createdAt;
          if (!dateObj) return false;
          if (dateObj.toDate) dateObj = dateObj.toDate();
          else if (typeof dateObj === 'string') dateObj = new Date(dateObj);
          
          if (!(dateObj instanceof Date)) return false;
          
          const mKey = `${String(dateObj.getMonth() + 1).padStart(2, '0')}-${dateObj.getFullYear()}`;
          return mKey === monthKey;
        });

        setProjects(filtered);
      } catch (error) {
        console.error('Error fetching folder content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, userProfile, partnerId, monthKey]);

  // Formatar monthKey para label legível (ex: "06-2026" -> "Junho 2026")
  const formatMonthLabel = (mKey: string) => {
    if (!mKey) return '';
    const [monthStr, yearStr] = mKey.split('-');
    const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const monthIndex = parseInt(monthStr, 10) - 1;
    return `${months[monthIndex] || ''} ${yearStr}`;
  };

  const folderLabel = formatMonthLabel(monthKey || '');

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)] p-4 md:p-8 animate-fade-in w-full max-w-6xl mx-auto">
      
      {/* Header Premium */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 card-dark-glass p-4 md:p-5 rounded-2xl md:rounded-3xl shadow-sm relative z-50 mb-4 md:mb-6 border border-white/5">
        <div className="flex items-center gap-4">
           <Link href={`/dashboard/studio?id=${partnerId}&tab=generate`} className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-white/5 text-gray-400 self-start mt-1 md:mt-2">
             <ArrowLeft className="w-5 h-5" />
           </Link>
           <div>
             <h3 className="text-base md:text-lg font-title font-normal text-white flex items-center gap-3 md:gap-4">
               <div className="w-8 h-8 md:w-10 md:h-10 rounded-md flex items-center justify-center shrink-0">
                 <Folder className="w-5 h-5 md:w-6 md:h-6 text-brand-red" fill="currentColor" strokeWidth={1} />
               </div>
                Projetos: {folderLabel}
             </h3>
           </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 w-full card-dark-glass rounded-2xl md:rounded-3xl p-4 md:p-8 flex flex-col border border-white/5 bg-black/80 backdrop-blur-md relative shadow-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F54814]"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 md:p-12 text-center">
            <FileText className="w-8 h-8 md:w-10 md:h-10 text-gray-400 mb-3 md:mb-4" />
            <h4 className="text-base md:text-lg text-gray-300 font-bold mb-1">Nenhum projeto encontrado</h4>
            <p className="text-xs md:text-sm text-gray-400">Esta pasta não possui conteúdos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {projects.map(project => (
              <Link key={project.id} href={`/dashboard/projects/${project.id}?partnerId=${partnerId}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between p-4 md:p-5 rounded-xl md:rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group">
                  <div className="flex items-start gap-4 mb-4 md:mb-0">
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-md bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                      <FileText className="w-4 h-4 md:w-5 md:h-5 text-gray-400 group-hover:scale-110 transition-transform" />
                    </div>
                    <div>
                      {editingProjectId === project.id ? (
                        <div className="flex items-center gap-2 mb-1" onClick={e => e.preventDefault()}>
                           <input
                             autoFocus
                             type="text"
                             className="bg-black/50 border border-white/20 text-white text-lg font-title font-bold rounded px-2 py-0.5 focus:outline-none focus:border-[#F54814]"
                             value={editNameValue}
                             onChange={(e) => setEditNameValue(e.target.value)}
                             onClick={e => { e.preventDefault(); e.stopPropagation(); }}
                             onKeyDown={(e) => {
                               if (e.key === 'Enter') handleSaveName(e as any, project);
                               if (e.key === 'Escape') handleCancelEditing(e as any);
                             }}
                           />
                           <button onClick={(e) => handleSaveName(e, project)} className="p-1.5 bg-green-500/20 text-green-400 hover:bg-green-500/40 rounded transition-colors">
                             <Check className="w-4 h-4" />
                           </button>
                           <button onClick={handleCancelEditing} className="p-1.5 bg-red-500/20 text-red-400 hover:bg-red-500/40 rounded transition-colors">
                             <X className="w-4 h-4" />
                           </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 mb-1 group/title">
                          <h4 className="text-white font-title font-bold text-base md:text-lg group-hover:text-[#F54814] transition-colors">
                            {project.name}
                          </h4>
                          <button 
                            onClick={(e) => handleStartEditing(e, project)}
                            className="p-1 transition-colors text-gray-400 hover:text-[#F54814]"
                            title="Editar Nome do Projeto"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 md:gap-3 text-[10px] md:text-xs text-gray-400 font-medium mt-2">
                        {project.strategicObjective && (
                          <span className="flex items-center gap-1.5 px-2 py-1 rounded-md truncate max-w-[250px] shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full text-n bg-[#F54814]"></span>
                            {Array.isArray(project.strategicObjective) ? project.strategicObjective.join(', ') : project.strategicObjective}
                          </span>
                        )}
                        
                        {project.toneOfVoice && (
                          <span className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-md truncate max-w-[180px] shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F54814]"></span>
                            {project.toneOfVoice}
                          </span>
                        )}

                        <span className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-md shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F54814]"></span>
                          {project.postsCount || 0} Posts
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 self-end md:self-auto">
                     <div className="text-right text-[10px] md:text-xs text-gray-400 mr-2">
                       {project.createdAt?.toDate ? project.createdAt.toDate().toLocaleDateString('pt-BR') : new Date(project.createdAt).toLocaleDateString('pt-BR')}
                     </div>
                     <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-[#F54814]/10 group-hover:border-[#F54814]/30 transition-all">
                       <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-gray-400 group-hover:text-[#F54814]" />
                     </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
