import React, { useEffect, useState } from 'react';
import { Users, Briefcase, Image as ImageIcon, Calendar } from 'lucide-react';
import { adminService, DashboardStats } from '@/services/adminService';

export const AdminHeaderMetrics = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminService.getStats();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return null;

  const metricItems = [
    { label: 'Clientes', value: stats?.clientesAtivos || 0, icon: Briefcase },
    { label: 'Colaboradores', value: stats?.colaboradoresAtivos || 0, icon: Users },
    { label: 'Imagens', value: stats?.imagensGeradas || 0, icon: ImageIcon },
    { label: 'Conteúdos', value: stats?.calendariosGerados || 0, icon: Calendar }
  ];

  return (
    <div className="flex gap-3 items-center flex-wrap justify-end">
      {metricItems.map((metric, i) => {
        return (
          <div key={i} className="flex flex-col bg-white/5 border border-white/5 rounded-2xl px-4 py-2.5 w-[150px] md:w-[180px] shrink-0 card-dark-glass">
             <span className="text-[9px] md:text-[10px] text-gray-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1.5 truncate">
               {metric.label}
             </span>
             <div className="flex items-center justify-between gap-2">
               <span className="text-xl md:text-2xl font-black text-white leading-none truncate">{metric.value}</span>
             </div>
          </div>
        )
      })}
    </div>
  )
}
