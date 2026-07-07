import React, { useState, useEffect, useCallback } from 'react';
import { Users, Plus } from 'lucide-react';
import { FichaClienteProps } from './CardProfile';
import { ModalTitle } from './ModalTitle';
import { TeamManagementModal } from '../TeamManagementModal';
import { useComunicUser } from '../../Layout-UI/ComunicUser';
import { studioService } from '@/services/studioService';

export function TimeSection({ partner, brand }: FichaClienteProps) {
  const [showTeamModal, setShowTeamModal] = useState(false);
  const { showComunic } = useComunicUser();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    if (!partner?.id) return;
    try {
      setLoading(true);
      const data = await studioService.getPartnerMembers(partner.id);
      setMembers(data);
    } catch (error) {
      console.error("Erro ao carregar membros:", error);
    } finally {
      setLoading(false);
    }
  }, [partner?.id]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleNotify = (title: string, message: string, type: "success" | "error" | "info" | "warning") => {
    const messageType = type === "warning" ? "info" : type;
    showComunic(`${title}: ${message}`, messageType);
  };

  return (
    <div className="space-y-8 md:space-y-10">
      <ModalTitle
        title="Time V4"
        buttonText="Novo Membro"
        buttonIcon={<Plus className="w-4 h-4" />}
        onButtonClick={() => setShowTeamModal(true)}
      />

      <div className="card-dark-glass rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 bg-black/50 border border-white/10 rounded-md flex items-center justify-center">
              <Users className="w-5 h-5 md:w-5 md:h-5 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-title font-medium text-white">
                Membros do Time
              </h3>
              <p className="text-[10px] md:text-xs font-sans text-gray-400 mt-1">
                Gerencie os colaboradores com acesso a este parceiro
              </p>
            </div>
          </div>
        </div>

        <div className="bg-black/50 p-4 rounded-md border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <Users className="w-4 h-4 text-gray-600" />
            <h3 className="font-title text-white text-md">Equipe V4</h3>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-center bg-white/5 rounded-md">
              <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-400 text-xs font-sans">Carregando membros...</p>
            </div>
          ) : members.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center bg-white/5 border border-white/10 border-dashed rounded-md">
              <div className="w-10 h-10 rounded-md bg-white/5 flex items-center justify-center mb-3 border border-white/10">
                <Users className="w-5 h-5 text-gray-400" />
              </div>
              <h4 className="text-white font-title text-sm mb-1">Nenhum membro ativo</h4>
              <p className="text-gray-400 text-xs font-sans max-w-sm">
                Nenhum colaborador foi adicionado ao time deste parceiro ainda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {members.map((member) => (
              <div key={member.id} className="p-3 bg-white/5 rounded-md border border-white/10 shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)] transition-all hover:border-white/20 flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-[12px] font-title text-gray-400 uppercase shrink-0 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                  {member.email.substring(0, 2)}
                </div>
                <div className="min-w-0 flex-1 flex flex-col items-start">
                  <p className="text-sm font-title text-gray-200 break-all group-hover:text-white transition-colors leading-tight">{member.email}</p>
                  <span className="text-[9px] font-sans text-brand-red-dark font-medium uppercase tracking-wider mt-1">
                    {member.role || 'MEMBRO'}
                  </span>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      </div>

      {showTeamModal && partner && (
        <TeamManagementModal 
          partner={partner} 
          onClose={() => {
            setShowTeamModal(false);
            loadMembers();
          }}
          onNotify={handleNotify}
        />
      )}
    </div>
  );
}
