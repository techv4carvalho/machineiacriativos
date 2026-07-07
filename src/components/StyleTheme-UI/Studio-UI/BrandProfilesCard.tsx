import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { BrandProfile } from '@/types';

export function BrandProfilesCard() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<BrandProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      studioService.getBrandProfiles(user.uid)
        .then(setProfiles)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900 text-sm">Perfil Empresarial</h3>
        <span className="text-xs font-medium text-red-600 bg-black-50 px-2 py-0.5 rounded-full">
          {loading ? '...' : `${profiles.length}/5 Perfis`}
        </span>
      </div>
      
      <div className="space-y-2 mb-6">
        {profiles.slice(0, 3).map(profile => (
          <Link 
            key={profile.id} 
            href={`/dashboard/projects/new?profileId=${profile.id}`}
            className="block text-xs text-gray-600 bg-gray-50 p-2 rounded-lg border border-gray-100 hover:border-red-200 hover:bg-black-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1">
              <span className="font-bold">{profile.name}</span>
              {((profile as any).isImported || (profile as any).origin === 'sync_purchase') && (
                <span className="text-[10px] font-bold text-red-600 bg-black-50 px-1.5 py-0.5 rounded border border-red-100">
                  Importado
                </span>
              )}
            </div>
            <div className="flex items-center text-gray-400 text-[10px] mt-0.5">
              <span>{profile.especialidade}</span>
            </div>
          </Link>
        ))}
        {profiles.length === 0 && !loading && (
          <p className="text-xs text-gray-400">
            Gerencie os negócios que você cria conteúdo.
          </p>
        )}
      </div>
      
      <Link 
        href="/briefing"
        className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-red-300 hover:bg-black-50/30 transition-all cursor-pointer group"
      >
        <div className="w-10 h-10 bg-[#0B0E14] rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-all border border-white/5">
          <Plus className="w-5 h-5 text-color-icon" />
        </div>
        <h4 className="text-sm font-bold text-gray-900 mb-1">Criar novo perfil</h4>
        <p className="text-[10px] text-gray-400">Defina o nicho, objetivo do mês e tom de voz</p>
      </Link>
    </div>
  );
}
