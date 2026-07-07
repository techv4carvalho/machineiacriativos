import React, { useEffect, useState } from 'react';
import { FileText, ArrowRight } from 'lucide-react';
import { getRecentProjects } from '@/lib/firebase/firebaseService';
import { auth } from '@/lib/firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import Link from 'next/link';

export const ContentHistory: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
            fetchProjects();
        } else {
            setLoading(false);
        }
    });
    return () => unsubscribe();
  }, []);

  const fetchProjects = async () => {
      setLoading(true);
      const data = await getRecentProjects(5);
      setProjects(data);
      setLoading(false);
  };

  if (loading) {
      return <div className="animate-pulse h-40 bg-gray-50 rounded-xl"></div>;
  }

  if (projects.length === 0) {
      return null; // Don't show if empty
  }

  return (
    <div className="bg-white rounded-2xl md:rounded-3xl border border-border-light shadow-sm overflow-hidden">
      <div className="p-4 md:p-8 border-b border-border-light flex items-center justify-between bg-gray-50/50">
        <h2 className="text-base md:text-xl font-bold text-gray-900">Histórico de Conteúdos</h2>
        <Link href="#" className="text-xs md:text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1">
          Ver todos <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </Link>
      </div>
      
      <div className="divide-y divide-border-light">
        {projects.map((project) => (
          <div key={project.id} className="p-4 md:p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group">
            <div className="flex items-center gap-3 md:gap-4">
              <div className="p-2 md:p-3 bg-black-50 rounded-lg md:rounded-xl text-color-icon group-hover:bg-red-100 transition-colors">
                <FileText className="w-4 h-4 md:w-5 md:h-5" />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-semibold text-gray-900 leading-tight">{project.name}</h3>
                <p className="text-[10px] md:text-xs text-gray-400 flex items-center gap-1.5 md:gap-2 mt-0.5">
                    <span className="font-medium text-gray-600">{project.clientName}</span>
                    <span>•</span>
                    {project.createdAt?.toDate ? new Date(project.createdAt.toDate()).toLocaleDateString('pt-BR') : 'Data desconhecida'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 md:gap-4">
                <span className={`px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[10px] md:text-xs font-bold border tracking-wide uppercase ${
                    project.status === 'active' ? 'bg-green-50 text-green-700 border-green-100' : 
                    project.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                    'bg-gray-50 text-gray-700 border-gray-100'
                }`}>
                    {project.status === 'active' ? 'Em Produção' : project.status}
                </span>
                <Link 
                    href={`/studio/${project.id}?clientId=${project.clientId || ''}`} 
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors bg-gray-50 hover:bg-black-50 rounded-lg md:rounded-xl"
                >
                    <ArrowRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
