"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Star, EyeOff, Eye, GripVertical, FileText, Settings, Plus, Folder, ChevronRight, File } from "lucide-react";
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

export interface BrandProfile {
  id: string;
  name: string;
  brandName?: string;
}

export interface Partner {
  id: string;
  nome_empresa: string;
  status_partner?: string;
  [key: string]: any;
}

interface PremiumFileTreeProps {
  partners: Partner[];
  brandsMap?: Record<string, BrandProfile[]>;
  squadName?: string;
  onAction?: (action: 'edit' | 'team' | 'credentials', partner: Partner) => void;
  onSelectFile?: (partner: Partner, brand: BrandProfile | undefined, fileType: 'about' | 'briefing' | 'style') => void;
  onNewClick?: () => void;
}

const fileTypeMetadata: Record<string, { name: string; ext: string }> = {
  'about': { name: 'Briefing Cliente', ext: 'md' },
  'briefing': { name: 'Briefing Marca', ext: 'md' },
  'style': { name: 'Briefing Style', ext: 'md' },
};

// Icons replaced with lucide-react Equivalents

const TreeItem = ({
  id,
  name,
  type,
  depth = 0,
  children,
  onClickFile,
  isPartnerFolder,
  isSelected,
  isExpanded,
  toggle,
  isHiddenFolder,
  toggleFavorite,
  toggleHidden,
  isFavorite,
  dragHandleProps,
  isDragging
}: any) => {
  const isFolder = type === "folder";
  const childArray = React.Children.toArray(children);
  const hasChildren = childArray.length > 0;

  return (
    <div className="flex flex-col">
      <div
        onClick={() => {
          if (isFolder) {
            if (isHiddenFolder) return;
            if (toggle) toggle(id);
          } else if (onClickFile) {
            onClickFile();
          }
        }}
        style={{ paddingLeft: depth === 0 ? '12px' : depth === 2 ? '8px' : `${depth * 16 + 8}px` }}
        className={`
          group flex items-center gap-2 ${depth === 0 ? 'py-2 px-2' : 'py-[6px] px-1'} mx-1 rounded-md cursor-pointer select-none transition-colors duration-150
          hover:bg-white/5 active:scale-[0.98]
          ${isSelected ? 'bg-white/10' : ''}
          ${isDragging ? 'opacity-50 ring-2 ring-white/50' : ''}
        `}
      >
        <span className={`w-3 flex items-center justify-center text-[#6b7280] transition-opacity ${isFolder && hasChildren ? 'opacity-100' : 'opacity-0'}`}>
          <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
        </span>

        <span className={`flex items-center ${isFolder ? (isHiddenFolder ? 'text-[#4b5563]' : 'text-brand-red') : 'text-gray-400 opacity-60'} ${isHiddenFolder ? 'opacity-70' : ''}`}>
          {isFolder ? <Folder className="w-3.5 h-3.5" fill="currentColor" strokeWidth={1.5} /> : <Folder className="w-3.5 h-3.5" strokeWidth={1.5} />}
        </span>

        <span
          className={`
            text-[13px] tracking-tight whitespace-nowrap flex-1
            ${depth === 0 ? 'font-medium text-gray-200' : isFolder ? 'font-medium' : 'font-normal'}
            ${isHiddenFolder ? 'text-gray-600' : ''}
          `}
          style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}
        >
          {name}
        </span>

        {isPartnerFolder && (
          <div className="flex items-center gap-1 transition-opacity pr-1">
            <button onClick={(e) => { e.stopPropagation(); toggleFavorite(id); }} className="px-1 hover:scale-110 transition-transform" title="Favoritar">
              <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} className={isFavorite ? 'text-[#F54814]' : 'text-gray-500 hover:text-gray-300'} />
            </button>

            <button onClick={(e) => { e.stopPropagation(); toggleHidden(id); }} className="px-1 hover:scale-110 transition-transform" title={isHiddenFolder ? "Mostrar" : "Ocultar"}>
              {isHiddenFolder ? <Eye size={14} className="text-gray-600 hover:text-gray-300" /> : <EyeOff size={14} className="text-gray-600 hover:text-gray-300" />}
            </button>
          </div>
        )}

        {dragHandleProps && (
          <div 
            {...dragHandleProps} 
            onClick={(e) => e.stopPropagation()} 
            className="transition-all duration-200 cursor-grab active:cursor-grabbing text-gray-700 hover:text-[#F54814] hover:bg-[#F54814]/10 p-1 rounded-md"
          >
            <GripVertical size={16} />
          </div>
        )}
      </div>

      {isFolder && hasChildren && (
        <div className={`overflow-hidden transition-all duration-300 ease-in-out origin-top ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
          {children}
        </div>
      )}
    </div>
  );
};

const SortableTreeItem = (props: any) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.sortableId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <TreeItem {...props} isDragging={isDragging} dragHandleProps={props.isDraggable ? { ...attributes, ...listeners } : undefined} />
    </div>
  );
};

export const PremiumFileTree: React.FC<PremiumFileTreeProps> = ({ partners, brandsMap = {}, squadName, onAction, onSelectFile, onNewClick }) => {
  const router = useRouter();
  
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ "root-clientes": true });
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const partnerId = searchParams.get('partnerId');
      const brandId = searchParams.get('brandId');
      const tab = searchParams.get('tab');
      if (partnerId && tab) {
        const fileId = `file-${tab}-${brandId || partnerId}`;
        setSelected(fileId);
        setExpanded(prev => ({ ...prev, [`folder-${partnerId}`]: true }));
      }
    }
  }, []);

  const handleFileClick = (fileId: string, partner: Partner, brand: BrandProfile | undefined, fType: string) => {
    setSelected(fileId);
    if (onSelectFile) onSelectFile(partner, brand, fType as any);
    
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('partnerId', partner.id);
      if (brand?.id) url.searchParams.set('brandId', brand.id);
      else url.searchParams.delete('brandId');
      url.searchParams.set('tab', fType);
      window.history.replaceState({}, '', url.toString());
    }
  };
  
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  const [partnerOrder, setPartnerOrder] = useState<string[]>([]);
  const fileOrder = ['about', 'briefing', 'style'];

  // Initialize partner order and load saved preferences
  useEffect(() => {
    const savedPartnerOrder = localStorage.getItem('partnerOrder');
    if (savedPartnerOrder) {
      const parsed = JSON.parse(savedPartnerOrder);
      // Merge new partners not in saved order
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

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('favorites', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const toggleHidden = (id: string) => {
    setHidden(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        // Force collapse when hidden
        setExpanded(exp => ({ ...exp, [id]: false }));
      }
      localStorage.setItem('hidden', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const toggle = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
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
      return;
    }
  };

  // Sort partners based on manual order or favorites
  let displayPartners = [...partners].sort((a, b) => {
    const aIndex = partnerOrder.indexOf(a.id);
    const bIndex = partnerOrder.indexOf(b.id);
    return aIndex !== -1 && bIndex !== -1 ? aIndex - bIndex : 0;
  });

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="card-dark-glass rounded-lg w-full flex-1 overflow-hidden flex flex-col shadow-2xl border border-white/5 bg-black/80 backdrop-blur-md font-sans">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
          <span className="text-xs font-title font-medium text-gray-300 uppercase tracking-wider">PROJETOS MARCA</span>
          <button 
            onClick={onNewClick}
            className="flex items-center gap-1.5 px-3 py-1 uppercase card-dark-glass border border-white/10 text-white text-[10px] font-title rounded-sm hover:bg-brand-red/80 transition-all active:scale-95"
          >
            <Plus className="w-3 h-3" />
            <span>Projeto</span>
          </button>
        </div>
        <div className="flex flex-col py-2 overflow-y-auto custom-scrollbar flex-1">
          
          <TreeItem 
            id="root-clientes" 
            name={`Squad ${squadName || 'Geral'}`} 
            type="folder" 
            depth={0}
            isExpanded={expanded["root-clientes"]}
            toggle={toggle}
          >
            <SortableContext items={displayPartners.map(p => `partner-${p.id}`)} strategy={verticalListSortingStrategy}>
              {displayPartners.map((partner) => {
                const brands = brandsMap[partner.id] || [];
                const folderId = `folder-${partner.id}`;
                
                return (
                  <SortableTreeItem 
                    key={folderId}
                    sortableId={`partner-${partner.id}`}
                    id={folderId}
                    name={partner.nome_empresa || 'Sem Nome'} 
                    type="folder" 
                    depth={1}
                    isPartnerFolder={true}
                    isSelected={selected === folderId}
                    isExpanded={expanded[folderId]}
                    toggle={toggle}
                    isHiddenFolder={hidden.has(folderId)}
                    isFavorite={favorites.has(folderId)}
                    toggleFavorite={() => toggleFavorite(folderId)}
                    toggleHidden={() => toggleHidden(folderId)}
                    isDraggable={true}
                  >
                      {brands.length > 0 ? (
                        brands.map(brand => (
                          <div key={`brand-${brand.id}`} className="flex flex-col ml-[30px] mr-2 py-1 border-l border-white/10 pl-2">
                            {fileOrder.map(fType => {
                              const meta = fileTypeMetadata[fType];
                              const fileId = `file-${fType}-${brand.id}`;
                              return (
                                <TreeItem 
                                  key={fileId}
                                  id={fileId}
                                  name={meta.name}
                                  type="file" 
                                  depth={2} 
                                  isSelected={selected === fileId}
                                  onClickFile={() => handleFileClick(fileId, partner, brand, fType)}
                                />
                              );
                            })}
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col ml-[30px] mr-2 py-1 border-l border-white/10 pl-2">
                          {fileOrder.map(fType => {
                            const meta = fileTypeMetadata[fType];
                            const fileId = `file-${fType}-${partner.id}`;
                            return (
                              <TreeItem 
                                key={fileId}
                                id={fileId}
                                name={meta.name} 
                                type="file" 
                                depth={2} 
                                isSelected={selected === fileId}
                                onClickFile={() => handleFileClick(fileId, partner, undefined, fType)}
                              />
                            );
                          })}
                        </div>
                      )}
                  </SortableTreeItem>
                );
              })}
            </SortableContext>

            {partners.length === 0 && (
              <div className="text-gray-400 text-[13px] italic pl-[40px] py-2" style={{ fontFamily: "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace" }}>
                Nenhum Cliente Encontrado
              </div>
            )}
          </TreeItem>
        </div>
      </div>
    </DndContext>
  );
};
