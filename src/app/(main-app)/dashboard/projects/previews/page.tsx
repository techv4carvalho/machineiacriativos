'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import Link from 'next/link';
import { Building2, ChevronRight, CalendarCheck2, Search, Folder } from 'lucide-react';
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function PreviewsPage() {
  const { user, userProfile } = useAuth();
  const [partners, setPartners] = useState<{id: string, nome_empresa: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchPartners = async () => {
      if (user && userProfile) {
        try {
          const data = await studioService.getAssignedPartners(userProfile);
          setPartners(data);
        } catch (error) {
          console.error('Error fetching partners:', error);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchPartners();
  }, [user, userProfile]);

  const filteredPartners = partners.filter(p => 
    p.nome_empresa.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      <AdminHeader 
        title="Previews por Cliente"
        description="Selecione um cliente para visualizar os conteúdos pendentes de aprovação."
        icon={CalendarCheck2}
      >
        <div className="relative flex-1 md:w-64">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-gray-100 rounded-2xl focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red outline-none transition-all text-sm font-medium shadow-sm"
          />
        </div>
      </AdminHeader>

      {/* Grid de Partners Premium */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card-premium p-8 h-64 animate-pulse"></div>
          ))
        ) : filteredPartners.length === 0 ? (
           <div className="col-span-full py-24 text-center bg-white/60 backdrop-blur-xl rounded-3xl border border-dashed border-gray-200">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
               <Folder className="w-10 h-10 text-gray-200" />
             </div>
             <h3 className="text-xl font-title text-gray-900">Nenhum Cliente Encontrado</h3>
             <p className="text-gray-400 mt-2 max-w-xs mx-auto">
               {searchTerm ? `Não encontramos resultados para "${searchTerm}"` : "Você ainda não tem clientes (partners) atribuídos."}
             </p>
           </div>
        ) : (
          filteredPartners.map((partner) => (
            <Link 
              key={partner.id} 
              href={`/dashboard/projects/previews/${partner.id}`}
              className="group card-premium p-6 md:p-8 relative overflow-hidden transition-all block flex flex-col h-full"
            >
              {/* Card Decoration */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-brand-red/10 transition-colors duration-500"></div>
              
              <div className="flex items-center gap-4 mb-6 relative z-10 flex-1">
                <div className="shrink-0 w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 group-hover:bg-brand-red/5 group-hover:border-brand-black/20 transition-all duration-500">
                  <Building2 className="w-6 h-6 text-gray-400 group-hover:text-brand-red transition-colors" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm md:text-base font-bold text-gray-900 group-hover:text-brand-red transition-colors line-clamp-2 leading-tight">
                    {partner.nome_empresa}
                  </h3>
                  <p className="text-[10px] md:text-xs text-gray-400 font-medium mt-0.5">Visualizar aprovações</p>
                </div>
              </div>

              <div className="mt-auto pt-5 border-t border-gray-50 relative z-10">
                <div className="w-full flex items-center justify-between text-[11px] md:text-xs font-bold text-gray-400 group-hover:text-brand-red transition-all">
                  <span className="uppercase tracking-wider">Acessar Painel</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
