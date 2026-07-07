'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { BrandProfile, Project, CalendarPost } from '@/types';
import { ArrowLeft, Instagram, Image as ImageIcon, Check, Loader2, Save } from 'lucide-react';
import Link from 'next/link';

export default function ProfileDetailPage() {
  const { user, userProfile } = useAuth();
  const params = useParams();
  const profileId = params.brandProfileId as string;
  
  const [profile, setProfile] = useState<BrandProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<CalendarPost[]>([]);

  // Fetch Logic
  useEffect(() => {
    async function loadData() {
        if (!user || !profileId) return;
        try {
            // 1. Get Profile
            const profileData = await studioService.getBrandProfile(profileId);
            setProfile(profileData);

            // 2. Get Related Projects
            // Note: Currently getProjects returns ALL projects. We should filter by brandProfileId if possible, 
            // or we might need to enhance the service to query by profile.
            // For now, let's fetch all and filter in memory (efficiency TODO).
            const allProjects = await studioService.getProjects(user.uid, userProfile);
            const relatedFn = (p: Project) => p.brandProfileId === profileId && p.calendar && p.calendar.length > 0;
            const relatedProjects = allProjects.filter(relatedFn);
            
            setProjects(relatedProjects);

            // 3. Aggregate Posts from latest project (or all?)
            // Let's take the most recent project's calendar for now as the "active" one
            if (relatedProjects.length > 0) {
                const latestProject = relatedProjects[0]; // Assumes service returns sorted desc
                setPosts(latestProject.calendar || []);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }
    loadData();
  }, [user, userProfile, profileId]);


  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-brand-red" /></div>;
  if (!profile) return <div className="p-8">Perfil não encontrado.</div>;

  return (
    <div className="space-y-8 animate-fade-in pb-10 p-2 md:p-6">
        {/* Header */}
        <div className="flex items-center gap-4">
            <Link href="/dashboard/profile-conect" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold font-title text-gray-900">{profile.name}</h1>
              <p className="text-gray-400 font-sans text-sm">{profile.nicho} • {projects.length} Calendários Gerados</p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content: Post Editor */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold font-title mb-4 flex items-center gap-2">
                        <Instagram className="w-5 h-5 text-brand-red" />
                        Gerenciamento de Posts
                    </h2>
                    
                    {posts.length === 0 ? (
                         <div className="text-center py-10 text-gray-400">
                            Nenhum post encontrado para este perfil.
                         </div>
                    ) : (
                        <div className="space-y-6">
                            {posts.map((post, idx) => (
                                <div key={idx} className="border border-gray-100 rounded-xl p-4 hover:border-brand-red/30 transition-colors bg-gray-50/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-xs font-bold text-brand-red bg-red-100 px-2 py-1 rounded uppercase tracking-wide">
                                            {post.day}
                                        </span>
                                        <button className="text-xs text-gray-400 hover:text-brand-red font-medium flex items-center gap-1">
                                            <ImageIcon className="w-3 h-3" /> Adicionar Mídia
                                        </button>
                                    </div>
                                    <h3 className="font-bold text-gray-800 mb-2">{post.postTitle}</h3>
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-400 mb-1">Legenda</label>
                                            <textarea 
                                                className="w-full text-sm text-gray-600 bg-white border border-gray-200 rounded-lg p-3 focus:ring-0 focus:ring-brand-black/20 focus:border-brand-red transition-all resize-y min-h-[100px]"
                                                defaultValue={post.postContent.legenda}
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-400 mb-1">CTA (Chamada para Ação)</label>
                                            <textarea 
                                                className="w-full text-sm text-gray-600 bg-white border border-gray-200 rounded-lg p-3 focus:ring-0 focus:ring-brand-black/20 focus:border-brand-red transition-all resize-y min-h-[60px]"
                                                defaultValue={post.cta}
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-3 flex justify-end">
                                        <button className="text-xs bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-1.5">
                                            <Save className="w-3 h-3" /> Salvar Alterações
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar: Actions & Connected Account */}
            <div className="space-y-6">
                
                {/* Connection Status Card */}
                <div className="bg-gradient-to-br from-[#814AC8] to-[#4F46E5] rounded-2xl p-6 text-white shadow-lg shadow-red-900/20 relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="font-title font-bold text-lg mb-1">Conexão Instagram</h3>
                        <p className="text-white/80 text-sm mb-4">Conecte sua conta para agendar automaticamente.</p>
                        
                        <Link 
                            href={`/api/auth/instagram?strategyId=${profileId}&userId=${user?.uid}`}
                            className="w-full bg-white text-brand-red font-bold py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors shadow-sm flex items-center justify-center gap-2"
                        >
                            <Instagram className="w-4 h-4" />
                            Conectar Conta
                        </Link>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                    <h3 className="font-bold font-title text-gray-900 mb-3">Ações Rápidas</h3>
                    <div className="flex flex-col gap-2">
                         <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-black-50 rounded-xl text-sm font-medium text-gray-700 hover:text-brand-red transition-colors flex items-center gap-3">
                            <ImageIcon className="w-4 h-4" />
                            Galeria de Mídia
                         </button>
                         <button className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-black-50 rounded-xl text-sm font-medium text-gray-700 hover:text-brand-red transition-colors flex items-center gap-3">
                             <Check className="w-4 h-4" />
                             Aprovar Tudo
                         </button>
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
}
