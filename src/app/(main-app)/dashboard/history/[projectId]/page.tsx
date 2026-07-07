'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, Download, Share2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import CalendarExportView from '@/components/StyleTheme-UI/Content-UI/CalendarExportView';

export default function HistoryProjectPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const projectId = params.projectId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && projectId) {
      // Usando getProjectById diretamente para evitar subscription e qualquer risco de trigger em tempo real
      // Embora subscription seja apenas leitura, getProjectById é mais "frio"
      studioService.getProjectById(projectId)
        .then((data) => {
          if (!data) {
            setError('Projeto não encontrado.');
          } else {
            setProject(data);
          }
        })
        .catch((err) => {
          console.error("Erro ao buscar projeto:", err);
          setError('Erro ao carregar projeto.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [user, projectId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-page-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-page-bg p-8 flex flex-col items-center justify-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-xl font-bold text-gray-900 mb-2">Ops! Algo deu errado.</h1>
        <p className="text-gray-400 mb-6">{error}</p>
        <Link href="/dashboard/studio">
          <button className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Voltar para o Studio
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-10 p-2 md:p-8">
        <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">

        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/studio" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold border border-blue-200">
                  Histórico / Importado
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                <span>Criado em {project.createdAt?.toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors">
              <Share2 className="w-4 h-4" />
              Compartilhar
            </button>
            <button className="px-4 py-2 bg-brand-red text-white rounded-lg text-sm font-medium hover:bg-white flex items-center gap-2 transition-colors shadow-sm">
              <Download className="w-4 h-4" />
              Exportar Calendário
            </button>
          </div>
        </div>

        {/* Strategy Summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Estratégia do Projeto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-400 mb-1">Posicionamento</p>
              <p className="font-medium text-gray-900">
                {(project as any).selectedPositioning?.title || 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-1">Temas</p>
              <div className="flex flex-wrap gap-2">
                {(project as any).selectedThemes?.map((theme: string) => (
                  <span key={theme} className="px-2 py-1 bg-black-50 text-red-700 rounded text-xs font-medium border border-red-100">
                    {theme}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Grid - PURELY STATIC */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-red" />
              Posts do Histórico ({project.calendar?.length || 0})
            </h2>
          </div>

          {!project.calendar || project.calendar.length === 0 ? (
             <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <p className="text-gray-400">Nenhum post encontrado neste histórico.</p>
             </div>
          ) : (
            <CalendarExportView posts={project.calendar} />
          )}
        </div>

      </div>
    </div>
  );
}
