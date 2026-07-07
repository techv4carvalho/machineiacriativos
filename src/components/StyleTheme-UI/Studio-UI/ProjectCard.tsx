import React from 'react';
import { Project } from '@/types';
import { Calendar, MoreVertical, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const clientId = (project as any).clientId;
  const isImported = (project as any).isImported || (project as any).origin === 'sync_purchase';
  
  const href = isImported
    ? `/dashboard/history/${project.id}`
    : (project.partnerId 
        ? `/dashboard/projects/${project.id}?partnerId=${project.partnerId}`
        : (clientId 
            ? `/dashboard/projects/${project.id}?clientId=${clientId}`
            : `/dashboard/projects/${project.id}`));

  return (
    <Link href={href} className="block h-full">
      <div className="bg-white rounded-2xl border border-gray-200 transition-all duration-300 group p-4 md:p-6 flex flex-col h-full cursor-pointer">
        <div className="flex justify-between items-start mb-4">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-[#0B0E14] flex items-center justify-center border border-white/5 text-color-icon">
            <Calendar className="w-4 h-4 md:w-5 md:h-5" />
          </div>
          <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
            <MoreVertical className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
        
        <h3 className="font-title font-bold text-base md:text-lg text-gray-900 mb-1 line-clamp-1 group-hover:text-brand-red transition-colors">
          {project.name}
        </h3>
        <p className="text-[10px] md:text-xs text-gray-400 mb-4 font-medium">
          Editado em: {new Date(project.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
        </p>
        
        <div className="flex-1 space-y-2.5 mb-6">
          <div className="flex items-start gap-2 text-[11px] md:text-xs text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
            <p className="line-clamp-2 leading-relaxed">Posicionamento: <span className="font-semibold text-gray-700">{(project as any).selectedPositioning?.description || 'N/A'}</span></p>
          </div>
          <div className="flex items-start gap-2 text-[11px] md:text-xs text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
            <p className="line-clamp-1">Temas: <span className="font-semibold text-gray-700">{(project as any).selectedThemes?.length || 0} selecionados</span></p>
          </div>
        </div>
        
        <div className="mt-auto pt-4 border-t border-brand-black/10 flex justify-between items-center">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide ${
            project.status === 'active' ? 'bg-green-50 text-green-700' : 
            project.status === 'error' ? 'bg-black-50 text-red-700' : 'bg-blue-50 text-blue-700'
          }`}>
            {project.status === 'active' ? 'Ativo' : project.status === 'error' ? 'Erro' : 'Em andamento'}
          </span>
          <div className="w-8 h-8 rounded-lg bg-[#0B0E14] flex items-center justify-center group-hover:scale-110 transition-all border border-white/5 text-color-icon">
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
