"use client";

import React, { useState, useEffect, useMemo } from "react";
import { adminService } from "@/services/adminService";
import { 
  Download, 
  Link as LinkIcon, 
  AlertCircle, 
  BarChart2, 
  Filter, 
  PieChart, 
  MousePointer2, 
  Calendar as CalendarIcon,
  RefreshCw,
  Search
} from "lucide-react";

interface UtmData {
  id: string;
  email: string;
  createdAt: string | null;
  type: string;
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
}

import { AdminHeader } from "@/components/admin/AdminHeader";

export default function UtmsPage() {
  const [loadingExport, setLoadingExport] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [data, setData] = useState<UtmData[]>([]);
  
  // Default to last 30 days
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    return firstDay.toISOString().split('T')[0]; // Format YYYY-MM-DD
  });
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const fetchData = React.useCallback(async () => {
    try {
      setLoadingData(true);
      const result = await adminService.getUtmStats(startDate, endDate);
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch UTM stats", error);
      alert("Erro ao carregar dados do dashboard.");
    } finally {
      setLoadingData(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateSheet = async () => {
    const SPREADSHEET_ID = "1u2r6WoNwvVB7sZaCPcCHUt5910Z0A690soIUI7wXbNw";
    
    if (!confirm(`Isso irá exportar dados de Previews e Cadastros (Users) para a planilha: ${SPREADSHEET_ID}. Deseja continuar?`)) {
      return;
    }

    try {
      setLoadingExport(true);
      const result: any = await adminService.exportUTMs(startDate, endDate);
      
      if (result.success) {
         alert(`Sucesso! Planilha atualizada com ${result.count} novos registros.`);
      } else {
         alert("Nenhum dado novo encontrado para o período ou erro desconhecido.");
      }
    } catch (error) {
      console.error("Failed to update sheet", error);
      alert("Erro ao atualizar planilha. Verifique logs do console.");
    } finally {
      setLoadingExport(false);
    }
  };

  const stats = useMemo(() => {
    const total = data.length;
    
    const countBy = (field: keyof UtmData) => {
      const counts: Record<string, number> = {};
      data.forEach(item => {
        const val = item[field];
        if (val && val !== "") {
          counts[val] = (counts[val] || 0) + 1;
        }
      });
      return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    };

    const topSource = countBy('source')[0];
    const topMedium = countBy('medium')[0];
    const topCampaign = countBy('campaign')[0];

    return {
      total,
      topSource: topSource ? { name: topSource[0], count: topSource[1] } : { name: "-", count: 0 },
      topMedium: topMedium ? { name: topMedium[0], count: topMedium[1] } : { name: "-", count: 0 },
      topCampaign: topCampaign ? { name: topCampaign[0], count: topCampaign[1] } : { name: "-", count: 0 },
    };
  }, [data]);

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-in fade-in duration-500">
      <AdminHeader 
        title="Rastreamento UTM"
        description="Análise de origem de tráfego de usuários cadastrados. Monitore o ROI de campanhas e canais de aquisição."
        icon={LinkIcon}
      >
        <div className="flex flex-wrap items-center gap-3 bg-white p-2.5 md:p-3 rounded-2xl border border-gray-100 shadow-xl shadow-gray-200/50">
           <div className="flex items-center gap-2 px-3">
              <CalendarIcon className="w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="text-xs md:text-sm border-none focus:ring-0 p-0 text-gray-900 font-bold bg-transparent w-28 md:w-32 cursor-pointer"
              />
              <span className="text-gray-200">|</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="text-xs md:text-sm border-none focus:ring-0 p-0 text-gray-900 font-bold bg-transparent w-28 md:w-32 cursor-pointer"
              />
           </div>
           
           <button 
             onClick={fetchData}
             disabled={loadingData}
             className="p-2.5 hover:bg-gray-50 rounded-xl transition-all text-gray-400 hover:text-brand-red active:scale-95"
             title="Atualizar dados"
           >
             <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${loadingData ? 'animate-spin' : ''}`} />
           </button>
           <div className="h-6 w-px bg-gray-100 mx-1" />
           <button
             onClick={handleUpdateSheet}
             disabled={loadingExport}
             className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 px-4 py-2 md:px-6 md:py-2.5 rounded-xl md:rounded-2xl transition-all text-[10px] md:text-xs font-bold active:scale-95 border border-green-100"
             title="Exportar para Google Sheets"
           >
             <Download className="w-3.5 h-3.5" />
             {loadingExport ? "Sincronizando..." : "Sheets"}
           </button>
        </div>
      </AdminHeader>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Total Card */}
        <div className="card-premium p-6 md:p-8 relative overflow-hidden group hover:border-red-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 md:p-6 opacity-20 group-hover:opacity-100 transition-opacity">
             <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-black-50 flex items-center justify-center text-brand-red">
               <BarChart2 className="w-5 h-5 md:w-6 md:h-6" />
             </div>
          </div>
          <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wide mb-2 md:mb-3">Total Rastreado</p>
          <h3 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">{stats.total}</h3>
          <p className="text-[10px] md:text-xs text-green-600 font-bold mt-2 md:mt-3 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            leads com UTM
          </p>
        </div>

        {/* Top Source */}
        <div className="card-premium p-6 md:p-8 relative overflow-hidden group hover:border-red-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 md:p-6 opacity-20 group-hover:opacity-100 transition-opacity">
             <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-black-50 flex items-center justify-center text-brand-red">
               <LinkIcon className="w-5 h-5 md:w-6 md:h-6" />
             </div>
          </div>
          <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wide mb-2 md:mb-3">Top Origem (Source)</p>
          <h3 className="text-lg md:text-2xl font-bold text-gray-900 truncate pr-10" title={stats.topSource.name}>{stats.topSource.name}</h3>
          <p className="text-[10px] md:text-xs text-gray-400 font-medium mt-2 md:mt-3">{stats.topSource.count} conversões</p>
          {stats.topSource.name !== '-' && (
             <div className="w-full bg-gray-50 h-1.5 mt-4 md:mt-6 rounded-full overflow-hidden">
                <div className="bg-brand-red h-full rounded-full transition-all duration-1000" style={{ width: `${stats.total > 0 ? (stats.topSource.count / stats.total) * 100 : 0}%` }}></div>
             </div>
          )}
        </div>

        {/* Top Medium */}
        <div className="card-premium p-6 md:p-8 relative overflow-hidden group hover:border-red-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 md:p-6 opacity-20 group-hover:opacity-100 transition-opacity">
             <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-black-50 flex items-center justify-center text-brand-red">
               <Filter className="w-5 h-5 md:w-6 md:h-6" />
             </div>
          </div>
          <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wide mb-2 md:mb-3">Top Mídia (Medium)</p>
          <h3 className="text-lg md:text-2xl font-bold text-gray-900 truncate pr-10" title={stats.topMedium.name}>{stats.topMedium.name}</h3>
          <p className="text-[10px] md:text-xs text-gray-400 font-medium mt-2 md:mt-3">{stats.topMedium.count} conversões</p>
          {stats.topMedium.name !== '-' && (
             <div className="w-full bg-gray-50 h-1.5 mt-4 md:mt-6 rounded-full overflow-hidden">
                <div className="bg-brand-red h-full rounded-full transition-all duration-1000" style={{ width: `${stats.total > 0 ? (stats.topMedium.count / stats.total) * 100 : 0}%` }}></div>
             </div>
          )}
        </div>

        {/* Top Campaign */}
        <div className="card-premium p-6 md:p-8 relative overflow-hidden group hover:border-red-100 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 md:p-6 opacity-20 group-hover:opacity-100 transition-opacity">
             <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-black-50 flex items-center justify-center text-brand-red">
               <PieChart className="w-5 h-5 md:w-6 md:h-6" />
             </div>
          </div>
          <p className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wide mb-2 md:mb-3">Top Campanha</p>
          <h3 className="text-lg md:text-2xl font-bold text-gray-900 truncate pr-10" title={stats.topCampaign.name}>{stats.topCampaign.name}</h3>
          <p className="text-[10px] md:text-xs text-gray-400 font-medium mt-2 md:mt-3">{stats.topCampaign.count} conversões</p>
          {stats.topCampaign.name !== '-' && (
             <div className="w-full bg-gray-50 h-1.5 mt-4 md:mt-6 rounded-full overflow-hidden">
                <div className="bg-brand-red h-full rounded-full transition-all duration-1000" style={{ width: `${stats.total > 0 ? (stats.topCampaign.count / stats.total) * 100 : 0}%` }}></div>
             </div>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div className="card-premium">
        <div className="p-4 md:p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-sm md:text-base text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 bg-black-50 rounded-xl flex items-center justify-center">
                <MousePointer2 className="w-5 h-5 text-brand-red" />
              </div>
              Detalhamento de Tráfego
            </h3>
            <div className="text-[10px] md:text-xs text-gray-400 font-bold uppercase tracking-wider">
              Últimos 2000 registros
            </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[10px] md:text-xs text-gray-400 uppercase bg-gray-50 border-b border-gray-100 tracking-wider">
              <tr>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Data</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Email</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Source</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Medium</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Campaign</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Term</th>
                <th className="px-4 py-3 md:px-8 md:py-6 font-bold">Content</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loadingData ? (
                 <tr>
                    <td colSpan={7} className="px-4 py-16 md:px-8 text-center text-gray-400">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <RefreshCw className="w-6 h-6 md:w-8 md:h-8 animate-spin text-brand-red opacity-50" />
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Sincronizando banco...</span>
                      </div>
                    </td>
                 </tr>
              ) : data.length === 0 ? (
                 <tr>
                    <td colSpan={7} className="px-4 py-16 md:px-8 text-center text-gray-300 font-medium">
                       Nenhum dado encontrado com UTMs neste período.
                    </td>
                 </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-900 font-bold whitespace-nowrap text-xs md:text-sm">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('pt-BR') : '-'}
                      <div className="text-[9px] md:text-[10px] text-gray-400 font-medium uppercase">{item.createdAt ? new Date(item.createdAt).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'}) : ''}</div>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      <div className="text-gray-900 font-bold truncate max-w-[150px] md:max-w-[200px] text-xs md:text-sm group-hover:text-brand-red transition-colors" title={item.email}>{item.email}</div>
                      <div className="text-[9px] md:text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.type}</div>
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5">
                      {item.source ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] md:text-xs font-bold bg-black-50 text-red-700 border border-red-100 uppercase tracking-wide">
                          {item.source}
                        </span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-600 font-medium text-[11px] md:text-xs">{item.medium || <span className="text-gray-300">-</span>}</td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-600 font-medium text-[11px] md:text-xs">{item.campaign || <span className="text-gray-300">-</span>}</td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-600 font-medium text-[11px] md:text-xs truncate max-w-[100px] md:max-w-[150px]" title={item.term}>{item.term || <span className="text-gray-300">-</span>}</td>
                    <td className="px-4 py-3 md:px-8 md:py-5 text-gray-600 font-medium text-[11px] md:text-xs truncate max-w-[100px] md:max-w-[150px]" title={item.content}>{item.content || <span className="text-gray-300">-</span>}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>


    </div>
  );
}
