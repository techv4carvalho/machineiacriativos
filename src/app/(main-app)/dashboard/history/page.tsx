'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import CalendarExportView from '@/components/StyleTheme-UI/Content-UI/CalendarExportView';
import { 
  Layout, 
  Calendar, 
  Download, 
  Share2, 
  RefreshCw, 
  Search, 
  ChevronRight, 
  History,
  Clock
} from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Sync State
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncEmail, setSyncEmail] = useState('');
  const [syncLoading, setSyncLoading] = useState(false);

  const loadHistoryProjects = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      // Fetch directly from history collection
      const historyProjects = await studioService.getHistoryProjects(user.uid);
      setProjects(historyProjects);
      
      // Select the first one if none selected
      if (!selectedProject && historyProjects.length > 0) {
        setSelectedProject(historyProjects[0]);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  }, [user, selectedProject]);

  useEffect(() => {
    if (user) {
      loadHistoryProjects();
    }
  }, [user, loadHistoryProjects]);

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!syncEmail) return;

    setSyncLoading(true);
    try {
      const result = await studioService.syncPurchase(syncEmail);
      if (result.success) {
        alert(result.message);
        setIsSyncModalOpen(false);
        setSyncEmail('');
        
        // Reload and try to select the new project
        if (result.projectId) {
           // We need to reload first
           const historyProjects = await studioService.getHistoryProjects(user!.uid);
           setProjects(historyProjects);
           
           const newProject = historyProjects.find(p => p.id === result.projectId);
           if (newProject) {
             setSelectedProject(newProject);
           }
        } else {
          loadHistoryProjects();
        }
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-page-bg">
      
      {/* Sidebar List */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-10">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <History className="w-5 h-5 text-brand-red" />
              Histórico
            </h2>
            <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              {projects.length}
            </span>
          </div>
          
          <button
            onClick={() => setIsSyncModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-all text-sm shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Sincronizar Compra
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
          {loading && projects.length === 0 ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-8 px-4">
              <p className="text-sm text-gray-400 mb-2">Nenhum histórico encontrado.</p>
              <p className="text-xs text-gray-400">Sincronize uma compra para ver seus calendários antigos.</p>
            </div>
          ) : (
            projects.map(project => (
              <div
                key={project.id}
                onClick={() => setSelectedProject(project)}
                className={`p-3 rounded-lg cursor-pointer transition-all border ${
                  selectedProject?.id === project.id
                    ? 'bg-black-50 border-red-200 shadow-sm'
                    : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h3 className={`font-bold text-sm line-clamp-1 ${selectedProject?.id === project.id ? 'text-brand-red' : 'text-gray-900'}`}>
                    {project.name}
                  </h3>
                  <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                    {new Date(project.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                  <p className="line-clamp-1">
                    {(project as any).selectedPositioning?.title || 'Sem posicionamento'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50/50 p-8">
        {selectedProject ? (
          <div className="max-w-5xl mx-auto animate-fade-in space-y-6">
            
            {/* Project Header */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold text-gray-900">{selectedProject.name}</h1>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold border border-blue-200 flex items-center gap-1">
                      <History className="w-3 h-3" />
                      Importado
                    </span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Criado em {new Date(selectedProject.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
                    <Share2 className="w-4 h-4" />
                    Compartilhar
                  </button>
                  <button className="px-4 py-2 bg-brand-red text-white rounded-lg text-sm font-medium hover:bg-white flex items-center gap-2 transition-colors shadow-sm">
                    <Download className="w-4 h-4" />
                    Exportar
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Posicionamento</p>
                  <p className="font-medium text-gray-900">
                    {(selectedProject as any).selectedPositioning?.title || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Temas</p>
                  <div className="flex flex-wrap gap-2">
                    {(selectedProject as any).selectedThemes?.map((theme: string) => (
                      <span key={theme} className="px-2 py-1 bg-black-50 text-red-700 rounded text-xs font-medium border border-red-100">
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Calendar View */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-brand-red" />
                <h2 className="text-lg font-bold text-gray-900">
                  Conteúdo do Calendário
                </h2>
              </div>
              
              {!selectedProject.calendar || selectedProject.calendar.length === 0 ? (
                 <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                    <p className="text-gray-400">Nenhum post encontrado neste histórico.</p>
                 </div>
              ) : (
                <CalendarExportView posts={selectedProject.calendar} />
              )}
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Layout className="w-10 h-10 text-gray-300" />
            </div>
            <p className="text-lg font-medium text-gray-400">Selecione um projeto para visualizar</p>
            <p className="text-sm">Ou sincronize uma nova compra para começar</p>
          </div>
        )}
      </div>

      {/* Sync Modal */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl animate-scale-in">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Sincronizar Compra</h3>
            <p className="text-gray-400 mb-6 text-sm">
              Digite o email utilizado na compra para importar seu perfil e calendário.
            </p>
            
            <form onSubmit={handleSync} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email da Compra</label>
                <input 
                  type="email" 
                  required
                  value={syncEmail}
                  onChange={(e) => setSyncEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-0 focus:ring-brand-red focus:border-transparent outline-none transition-all"
                  placeholder="exemplo@email.com"
                />
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={syncLoading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={syncLoading}
                  className="flex-1 px-4 py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {syncLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Buscando...
                    </>
                  ) : (
                    'Sincronizar'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
