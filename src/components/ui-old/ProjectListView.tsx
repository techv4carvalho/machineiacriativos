'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { 
  CalendarHeart, 
  CalendarCheck2, 
  ArrowRight, 
  FileText, 
  Clock, 
  Search,
  Plus
} from 'lucide-react';
import { studioService } from '@/services/studioService';
import { Project } from '@/types';
import { useAuth } from '@/providers/auth-provider';
import Link from 'next/link';

interface ProjectListViewProps {
  status: 'draft' | 'preview-cliente';
  title: string;
  icon: typeof CalendarHeart;
}

export const ProjectListView: React.FC<ProjectListViewProps> = ({ status, title, icon: Icon }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user, userProfile } = useAuth();

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await studioService.getProjectsByStatus(status, userProfile);
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  }, [status, userProfile]);

  useEffect(() => {
    if (user && userProfile) {
      fetchProjects();
    }
  }, [user, userProfile, fetchProjects]);

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-red/10 rounded-xl text-brand-red">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-title text-gray-900">{title}</h1>
            <p className="text-sm text-gray-400">{projects.length} projeto(s) encontrado(s)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Buscar projeto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-0 focus:ring-brand-red outline-none w-64 bg-white"
            />
          </div>
          <Link href="/dashboard/projects/new">
            <button className="p-2 bg-brand-gradient text-white rounded-xl hover:brightness-110 transition-all">
              <Plus className="w-5 h-5" />
            </button>
          </Link>
        </div>
      </div>

      {/* Projects List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Nenhum projeto em {title}</h3>
            <p className="text-sm text-gray-400 mt-1">Você ainda não possui projetos nesta etapa do fluxo.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filteredProjects.map((project) => (
              <Link 
                key={project.id} 
                href={`/dashboard/projects/${project.id}${project.partnerId ? `?partnerId=${project.partnerId}` : ''}`}
                className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 rounded-xl text-gray-400 group-hover:bg-red-50 group-hover:text-brand-red transition-all">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-brand-red transition-colors">{project.name}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-medium text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {project.createdAt instanceof Date ? project.createdAt.toLocaleDateString('pt-BR') : 'Recent'}
                      </span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        {project.postsCount || 0} Conteúdos
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="hidden md:flex flex-col items-end">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      status === 'draft' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                    }`}>
                      {status === 'draft' ? 'Criação Interna' : 'Aguardando Cliente'}
                    </span>
                  </div>
                  <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-brand-red group-hover:text-white transition-all">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
