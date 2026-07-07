import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react';
import { BrandProfile } from '@/types';
import { studioService } from '@/services/studioService';
import { useAuth } from '@/providers/auth-provider';
import Link from 'next/link';

export function BrandProfileManager() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<BrandProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock limits for now - in real app this comes from subscription
  const MAX_PROFILES = 5; 

  const loadProfiles = useCallback(async () => {
    if (!user) return;
    try {
      const data = await studioService.getBrandProfiles(user.uid);
      setProfiles(data);
    } catch (error) {
      console.error('Error loading profiles:', error);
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
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-heading font-bold text-gray-900">Briefing Marca</h3>
          <p className="text-sm text-gray-400">Gerencie as Empresas que você cria conteúdo.</p>
        </div>
        <div className="text-sm font-medium bg-black-50 text-red-700 px-3 py-1 rounded-full">
          {profiles.length} / {MAX_PROFILES} Perfis
        </div>
      </div>

      <div className="space-y-3">
        {profiles.map(profile => (
          <div key={profile.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-red-200 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-red-600">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">{profile.name}</h4>
                <p className="text-xs text-gray-400">{profile.especialidade}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-black-50 rounded-lg transition-colors">
                <Edit2 className="w-4 h-4" />
              </button>
              <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-black-50 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {profiles.length < MAX_PROFILES ? (
          <Link 
            href="/dashboard/partners" 
            className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-red-400 hover:text-red-600 hover:bg-black-50 transition-all group"
          >
            <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <div className="text-left">
              <span className="font-medium block">Criar nova estratégia</span>
              <span className="text-xs font-normal opacity-75">Defina o nicho, objetivo do mês e tom de voz</span>
            </div>
          </Link>
        ) : (
          <div className="p-4 bg-yellow-50 text-yellow-700 text-sm rounded-xl text-center">
            Você atingiu o limite de perfis do seu plano.
          </div>
        )}
      </div>
    </div>
  );
}
