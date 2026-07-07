import React from "react";
import { UserCircle, Save } from "lucide-react";
import { PremiumInput } from "@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumInput";
import { PremiumSelect } from "@/components/StyleTheme-UI/Layout-UI/UI-Premium/PremiumSelect";

interface ProfileFormData {
  firstName: string;
  lastName: string;
  cargo: string;
}

interface ProfileFormProps {
  formData: ProfileFormData;
  setFormData: (data: ProfileFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
}

export function ProfileForm({ formData, setFormData, onSubmit, saving }: ProfileFormProps) {
  return (
    <div className="md:col-span-2">
      <form onSubmit={onSubmit} className="card-dark-glass rounded-2xl md:rounded-3xl shadow-2xl border border-white/10 overflow-hidden h-full flex flex-col">
        {/* Cabeçalho do Form */}
        <div className="p-4 md:p-6 border-b border-white/10 bg-black/50 flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-black/50 flex items-center justify-center border border-white/10 shrink-0 shadow-inner">
            <UserCircle className="w-5 h-5 md:w-6 md:h-6 text-gray-500" />
          </div>
          <h3 className="text-base md:text-xl font-title text-white">Dados do Usuário</h3>
        </div>
        
        {/* Corpo do Form */}
        <div className="p-4 md:p-8 space-y-4 md:space-y-6">
          <div className="grid grid-cols-2 gap-3 md:gap-6">
            <PremiumInput 
              label="Nome"
              required 
              type="text" 
              value={formData.firstName} 
              onChange={e => setFormData({...formData, firstName: e.target.value})} 
              placeholder="Primeiro nome" 
            />
            <PremiumInput 
              label="Sobrenome"
              required 
              type="text" 
              value={formData.lastName} 
              onChange={e => setFormData({...formData, lastName: e.target.value})} 
              placeholder="Último nome" 
            />
          </div>

          <div className="pt-2">
            <PremiumSelect 
              label="Cargo"
              value={formData.cargo} 
              onChange={e => setFormData({...formData, cargo: e.target.value})}
              options={[
                { label: "CEO / SOCIO", value: "CEO / SOCIO" },
                { label: "Gerente / Líder", value: "Gerente / Líder" },
                { label: "Estrategista", value: "Estrategista" },
                { label: "Gestor de Tráfego", value: "Gestor de Tráfego" },
                { label: "DEVELOPER / TI", value: "DEVELOPER / TI" },
                { label: "Designer", value: "Designer" },
                { label: "Social Media", value: "Social Media" }
              ]}
            />
          </div>
        </div>

        {/* Rodapé do Form */}
        <div className="p-4 md:p-6 border-t border-white/10 bg-black/50 flex justify-end mt-auto">
          <button 
            disabled={saving} 
            type="submit" 
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 md:px-8 md:py-3 text-sm md:text-base font-sans font-medium bg-brand-red-dark text-white rounded-xl md:rounded-2xl hover:opacity-90 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(97,18,8,0.5)] active:scale-95"
          >
            <Save className="w-4 h-4 md:w-5 md:h-5" />
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}
