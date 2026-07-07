// src\components\themeStyle\SidebarProjects.tsx

import React, { useState, useMemo, useEffect } from 'react';
import { Folder, Star, Eye, EyeOff, GripVertical, ChevronRight, ChevronDown, FolderClosed, LayoutList, Calendar, CalendarHeart, CopyPlus, Settings, SlidersHorizontal, FileStack, FolderOpen } from 'lucide-react';
import { GlassInputSearch } from '../GlassInputSearch';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export interface SidebarProjectsProps {
  partners: any[];
  squadName?: string;
  selectedPartnerId: string;
  selectedTab: 'generate' | 'editorial';
  onSelectSubItem: (partnerId: string, tab: 'generate' | 'editorial') => void;
  onToggleField: (partnerId: string, field: string, currentValue: boolean, e: React.MouseEvent) => void;
}

const SortablePartnerItem = ({ id, children }: { id: string, children: (dragProps: any, isDragging: boolean) => React.ReactNode }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      {children({ ...attributes, ...listeners }, isDragging)}
    </div>
  );
};

export function SidebarProjects({
  partners,
  squadName,
  selectedPartnerId,
  selectedTab,
  onSelectSubItem,
  onToggleField,
}: SidebarProjectsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [sortByFavorite, setSortByFavorite] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [isSquadExpanded, setIsSquadExpanded] = useState(true);

  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [partnerOrder, setPartnerOrder] = useState<string[]>([]);

  useEffect(() => {
    const savedPartnerOrder = localStorage.getItem('partnerOrder');
    if (savedPartnerOrder) {
      const parsed = JSON.parse(savedPartnerOrder);
      const newIds = partners.map(p => p.id).filter(id => !parsed.includes(id));
      setPartnerOrder([...parsed, ...newIds]);
    } else {
      setPartnerOrder(partners.map(p => p.id));
    }

    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) setFavorites(new Set(JSON.parse(savedFavorites)));

    const savedHidden = localStorage.getItem('hidden');
    if (savedHidden) setHidden(new Set(JSON.parse(savedHidden)));
  }, [partners]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('favorites', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const toggleHiddenFolder = (id: string, partnerId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHidden(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        setExpandedFolders(exp => ({ ...exp, [partnerId]: false }));
      }
      localStorage.setItem('hidden', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const filteredPartners = useMemo(() => {
    let result = [...partners];

    if (searchTerm) {
      result = result.filter(partner => 
        partner.nome_empresa?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Removed the !showHidden filter so folders just become gray instead of disappearing

    result.sort((a, b) => {
      const aIndex = partnerOrder.indexOf(a.id);
      const bIndex = partnerOrder.indexOf(b.id);
      return aIndex !== -1 && bIndex !== -1 ? aIndex - bIndex : 0;
    });

    if (sortByFavorite) {
      result.sort((a, b) => {
        const aFav = favorites.has(`folder-${a.id}`);
        const bFav = favorites.has(`folder-${b.id}`);
        if (aFav === bFav) return 0;
        return aFav ? -1 : 1;
      });
    }

    return result;
  }, [partners, searchTerm, partnerOrder, favorites, sortByFavorite]);

  const toggleFolder = (partnerId: string, e: React.MouseEvent, isHidden: boolean) => {
    e.stopPropagation();
    if (isHidden) return;
    setExpandedFolders(prev => ({
      ...prev,
      [partnerId]: !prev[partnerId]
    }));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    if (activeId.startsWith('partner-') && overId.startsWith('partner-')) {
      const oldIndex = partnerOrder.indexOf(activeId.replace('partner-', ''));
      const newIndex = partnerOrder.indexOf(overId.replace('partner-', ''));
      const newOrder = arrayMove(partnerOrder, oldIndex, newIndex);
      setPartnerOrder(newOrder);
      localStorage.setItem('partnerOrder', JSON.stringify(newOrder));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex flex-col gap-4 w-full h-full">
        <div className="card-dark-glass rounded-lg w-full flex-1 overflow-hidden flex flex-col shadow-2xl border border-white/5 bg-black/80 backdrop-blur-md font-sans">
          {/* Header da Tree */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
            <span className="text-xs font-title font-medium text-gray-300 uppercase tracking-wider">Editorial Planner</span>
          </div>

          {/* Corpo da Tree */}
          <div className="flex flex-col py-2 overflow-y-auto custom-scrollbar flex-1">
            {/* Squad Root Folder */}
            <div 
              onClick={() => setIsSquadExpanded(!isSquadExpanded)}
              className="group flex items-center gap-2 px-3 py-2 mx-1 cursor-pointer transition-colors hover:bg-white/5 rounded-md select-none"
            >
              {isSquadExpanded ? (
                 <ChevronDown className="w-3.5 h-3.5 text-brand-red transition-transform" />
              ) : (
                 <ChevronRight className="w-3.5 h-3.5 text-brand-red transition-transform" />
              )}
              <Folder className="w-4 h-4 text-brand-red" fill="currentColor" strokeWidth={1.5} />
              <span className="text-[13px] font-medium text-gray-200 tracking-tight" style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}>
                Squad {squadName || 'Geral'}
              </span>
            </div>

            <div className={`flex flex-col overflow-hidden transition-all duration-300 ${isSquadExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
              <SortableContext items={filteredPartners.map(p => `partner-${p.id}`)} strategy={verticalListSortingStrategy}>
                {partners.length === 0 ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-10 mx-2 my-1 rounded-lg animate-pulse bg-white/5 ml-6" />
                  ))
                ) : filteredPartners.length > 0 ? (
                  filteredPartners.map(partner => {
                    const folderId = `folder-${partner.id}`;
                    const isExpanded = expandedFolders[partner.id] || selectedPartnerId === partner.id;
                    const isFav = favorites.has(folderId);
                    const isHiddenFolder = hidden.has(folderId);
                    
                    return (
                      <SortablePartnerItem key={folderId} id={`partner-${partner.id}`}>
                        {(dragProps, isDragging) => (
                          <div className="flex flex-col pl-4">
                            {/* Folder Item */}
                            <div 
                              onClick={(e) => toggleFolder(partner.id, e, isHiddenFolder)}
                              className={`
                                group flex items-center gap-1 py-[6px] px-1 mx-1 rounded-md cursor-pointer select-none transition-colors duration-150
                                hover:bg-white/5 active:scale-[0.98]
                                ${isExpanded ? 'text-white' : ''}
                                ${isDragging ? 'opacity-50 ring-2 ring-white/50' : ''}
                                ${isHiddenFolder ? 'opacity-70' : ''}
                              `}
                            >
                              <span className="w-3 flex items-center justify-center text-[#6b7280]">
                                <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
                              </span>
                              
                              <span className={`flex items-center ${isHiddenFolder ? 'text-[#4b5563]' : 'text-brand-red'}`}>
                                <Folder className="w-3.5 h-3.5" fill="currentColor" strokeWidth={1.5} />
                              </span>
                              
                              <span className={`text-[13px] font-medium tracking-tight whitespace-nowrap flex-1 ${isHiddenFolder ? 'text-gray-600' : 'text-gray-300'}`} style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}>
                                {partner.nome_empresa}
                              </span>

                              {/* Ações sempre visíveis */}
                              <div className="flex items-center gap-1 transition-opacity pr-1">
                                <button 
                                  onClick={(e) => toggleFavorite(folderId, e)}
                                  className="px-1 hover:scale-110 transition-transform"
                                  title={isFav ? "Remover Favorito" : "Favoritar Pasta"}
                                >
                                  <Star size={14} fill={isFav ? 'currentColor' : 'none'} className={isFav ? 'text-brand-red' : 'text-gray-400 hover:text-gray-300'} />
                                </button>
                                <button 
                                  onClick={(e) => toggleHiddenFolder(folderId, partner.id, e)}
                                  className="px-1 hover:scale-110 transition-transform"
                                  title={isHiddenFolder ? "Mostrar Pasta" : "Ocultar Pasta"}
                                >
                                  {isHiddenFolder ? <Eye size={14} className="text-gray-600 hover:text-gray-300" /> : <EyeOff size={14} className="text-gray-600 hover:text-gray-300" />}
                                </button>
                                <div 
                                  {...dragProps}
                                  onClick={(e) => e.stopPropagation()}
                                  className="transition-all duration-200 cursor-grab active:cursor-grabbing text-gray-700 hover:text-brand-red hover:bg-brand-red/10 p-1 rounded-md"
                                  title="Ordenar Manualmente"
                                >
                                  <GripVertical size={16} />
                                </div>
                              </div>
                            </div>

                            {/* Sub-items (Studio Conteúdo, Cronograma) */}
                            {isExpanded && !isHiddenFolder && (
                              <div className="flex flex-col ml-6 mr-2 py-1 border-l border-white/10 pl-2">
                                <div 
                                  onClick={() => onSelectSubItem(partner.id, 'generate')}
                                  className={`
                                    flex items-center gap-2 py-[6px] px-2 rounded-md cursor-pointer select-none transition-colors duration-150
                                    ${selectedPartnerId === partner.id && selectedTab === 'generate'
                                      ? 'bg-white/10 text-[#e5e7eb]'
                                      : 'text-[#9ca3af] hover:bg-white/5 hover:text-[#e5e7eb]'
                                    }
                                  `}
                                >
                                  <Folder className={`w-3.5 h-3.5 shrink-0 ${selectedPartnerId === partner.id && selectedTab === 'generate' ? 'opacity-100' : 'opacity-50'}`} />
                                  <span className="text-[13px] tracking-tight" style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}>Studio Conteúdo</span>
                                </div>
                                
                                <div 
                                  onClick={() => onSelectSubItem(partner.id, 'editorial')}
                                  className={`
                                    flex items-center gap-2 py-[6px] px-2 rounded-md cursor-pointer select-none transition-colors duration-150
                                    ${selectedPartnerId === partner.id && selectedTab === 'editorial'
                                      ? 'bg-white/10 text-[#e5e7eb]'
                                      : 'text-[#9ca3af] hover:bg-white/5 hover:text-[#e5e7eb]'
                                    }
                                  `}
                                >
                                  <Folder className={`w-3.5 h-3.5 shrink-0 ${selectedPartnerId === partner.id && selectedTab === 'editorial' ? 'opacity-100' : 'opacity-50'}`} />
                                  <span className="text-[13px] tracking-tight" style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}>Editorial Planner</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </SortablePartnerItem>
                    );
                  })
                ) : (
                  <div className="py-8 text-center px-4">
                    <span className="text-sm text-gray-400">Nenhuma pasta encontrada.</span>
                  </div>
                )}
              </SortableContext>
            </div>
          </div>
        </div>
      </div>
    </DndContext>
  );
}
