import React, { useEffect, useState } from 'react';
import { Target, Calendar, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { ACCESS_LIMITS, AccessLevel } from '@/lib/constants';

export const HeaderMetrics = () => {
  const { user, userProfile, isLoading } = useAuth();
  const [brandsCount, setBrandsCount] = useState<number | null>(null);
  const [imagesCount, setImagesCount] = useState<number>(0);

  useEffect(() => {
    if (userProfile) {
      studioService.getBrandProfiles('', userProfile)
        .then(profiles => setBrandsCount(profiles.length))
        .catch(() => setBrandsCount(0));
    }
    if (user) {
      studioService.getUserMonthlyImagesCount(user.uid)
        .then(count => setImagesCount(count))
        .catch(() => setImagesCount(0));
    }
  }, [userProfile, user]);

  if (isLoading) return null;

  const accessLevel = (userProfile?.access_level || 'collaborator') as AccessLevel;
  const accessLimits = ACCESS_LIMITS[accessLevel] || ACCESS_LIMITS.collaborator;
  const usage: any = userProfile?.usage || {};

  const metricItems = [
    { label: 'Imagens', value: imagesCount, limit: accessLimits.images || 100, icon: ImageIcon },
    { label: 'Marcas', value: brandsCount !== null ? brandsCount : (usage.projects_created_this_month || 0), limit: userProfile?.brandProfiles || accessLimits.projects, icon: Target },
    { label: 'Cronogramas', value: usage.calendars_generated_this_month || 0, limit: userProfile?.content || accessLimits.calendars, icon: Calendar }
  ];

  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-3 w-full sm:w-[180px] shadow-sm card-gray-glass">
      <h3 className="text-[9px] md:text-[10px] text-gray-400 font-sans font-medium mb-2 uppercase tracking-wider">Consumo Disponível</h3>
      <div className="flex flex-col gap-2">
        {metricItems.map((metric, i) => {
          const isUnlimited = metric.limit === Infinity || metric.limit >= 999999;
          const limitValue = metric.limit || 1;
          const progress = isUnlimited ? 100 : Math.min(100, (metric.value / limitValue) * 100);

          return (
            <div key={i} className="flex flex-col group">
               <div className="flex items-center gap-1 mb-1">
                 <metric.icon className="w-3 h-3 text-gray-400" />
                 <span className="text-[10px] text-white font-medium font-sans">{metric.label}</span>
               </div>
               
               <div className="flex items-center gap-2">
                 <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div 
                       className="h-full bg-brand-red rounded-full transition-all duration-500" 
                       style={{ width: `${progress}%` }}
                    />
                 </div>
                 <span className="text-[9px] font-bold text-gray-300 min-w-[30px] text-right">
                   {isUnlimited ? 'FULL' : `${metric.value}/${metric.limit}`}
                 </span>
               </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
