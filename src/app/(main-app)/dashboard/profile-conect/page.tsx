'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Sparkles, Calendar, ArrowRight, Instagram } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { BrandProfile } from '@/types';

export default function ProfileConnectPage() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<BrandProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfiles = useCallback(async () => {
    if (!user) return;
    try {
      const data = await studioService.getBrandProfiles(user.uid);
      setProfiles(data);
    } catch (error) {
      console.error('Error loading brand profiles:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadProfiles();
    }
  }, [user, loadProfiles]);

  return (
    <div className="space-y-8 animate-fade-in pb-10 p-2 md:p-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="text-left">
          <h1 className="text-3xl font-bold font-title text-gray-900 tracking-tight">Studio Instagram</h1>
          <p className="text-gray-400 font-sans text-md">Conecte sua estratégia com a sua conta do instagram, gerencie e agende seus posts.</p>
        </div>
        
       
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 flex flex-col overflow-hidden border border-gray-100">
        {/* Premium Dark Header */}
        <div className="bg-[#0B0E14] p-4 sm:p-5 text-white relative overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-black-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            
            <div className="relative z-10 flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-inner">
                      <Instagram className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 font-sans" />
                </div>
                <div>
                      <h2 className="text-lg sm:text-xl font-title font-medium">Seus Perfis</h2>
                </div>
            </div>
        </div>

        {/* Content Body */}
        <div className="p-3.5 sm:p-5">
          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : profiles.length > 0 ? (
            <div className="flex flex-col space-y-2">
              {profiles.map(profile => {
                 return (
                  <Link 
                    key={profile.id} 
                    href={`/dashboard/profile-conect/${profile.id}`}
                    className="bg-white p-2.5 sm:p-3.5 rounded-2xl border border-red-100 shadow-sm hover:border-brand-red hover:shadow-[0_4px_20px_-4px_rgba(168,85,247,0.1)] transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 w-full">
                      {/* Premium Dark Blur Icon */}
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#0B0E14]/90 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-lg shadow-red-900/10 shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <Instagram className="w-4 h-4 sm:w-5.5 sm:h-5.5 text-red-400" />
                      </div>

                      <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                               <h3 className="font-bold text-gray-900 text-sm sm:text-base group-hover:text-brand-red transition-colors truncate">
                                  {profile.name}
                               </h3>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                               {profile.nicho && (
                                   <span className="flex items-center gap-1 text-[10px] sm:text-xs text-gray-400 font-medium whitespace-nowrap">
                                      {profile.nicho}
                                   </span>
                               )}
                          </div>
                      </div>
                  </div>

                    <div className="flex items-center justify-between gap-4 pt-2 mt-1 sm:pt-0 sm:mt-0 sm:pl-3.5 border-t sm:border-t-0 sm:border-l border-gray-50 w-full sm:w-auto">
                      <button className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-white bg-brand-red hover:bg-white transition-colors px-4 py-2 rounded-lg shadow-sm shadow-brand-black/20">
                        Programar Post
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Link>
                 );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden p-4 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-gray-400" />
              </div>
              <h3 className="text-xl font-title font-semibold text-gray-900 mb-2">Nenhum perfil encontrado</h3>
              <p className="text-gray-400 font-sans font-medium text-sm mb-4">
                Comece criando seu primeiro perfil de marca para conectar ao Instagram.
              </p>
              <Link href="/dashboard/projects/new">
                <button
                  className="px-6 py-2 bg-white border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Criar Perfil
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
