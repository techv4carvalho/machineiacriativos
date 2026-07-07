"use client";

import React from "react";
import {
  Plug,
  Calendar,
  HardDrive,
  CheckCircle2,
  Instagram,
  Search,
  Palette,
  Layers,
  Clock,
  Code2,
  BarChart3,
  Brain,
  Sparkles,
  AlertTriangle
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";

export default function IntegrationConfigPage() {
  const integrations = [
    {
      id: "google-calendar",
      name: "Google Agenda",
      description: "Sincronização de cronogramas de postagem e reuniões de alinhamento.",
      icon: Calendar,
      status: "pending",
    },
    {
      id: "google-drive",
      name: "Google Drive",
      description: "Armazenamento estruturado de assets, fotos e vídeos brutos dos clientes.",
      icon: HardDrive,
      status: "pending",
    },
    {
      id: "ai-google-gemini",
      name: "AI - GOOGLE GEMINI",
      description: "Geração de textos, ideias e suporte criativo com o modelo avançado do Google.",
      icon: Sparkles,
      status: "active",
    },
    {
      id: "ai-open-ia",
      name: "AI - OPEN-IA",
      description: "Integração com GPT para processamento de linguagem natural e copys.",
      icon: Brain,
      status: "active",
    },
    {
      id: "ai-antropic",
      name: "AI - ANTROPIC",
      description: "Uso do modelo Claude para revisões detalhadas e análises de contexto longo.",
      icon: Layers,
      status: "payment_required",
    },
    {
      id: "canva",
      name: "Canva API",
      description: "Integração nativa para edição e exportação direta de criativos aprovados.",
      icon: Palette,
      status: "development",
    },
    {
      id: "instagram",
      name: "Instagram API",
      description: "Agendamento automático de conteúdos e monitoramento de engajamento.",
      icon: Instagram,
      status: "pending",
    },
  ];

  const handleConnect = (id: string, name: string) => {
    alert(
      `Integração [${name}]: Em desenvolvimento para o ambiente de produção.`,
    );
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
            <CheckCircle2 className="w-3 h-3" />
            Ativo
          </span>
        );
      case 'development':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">
            <Code2 className="w-3 h-3" />
            Em Desenvolvimento
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
            <Clock className="w-3 h-3" />
            Pendente
          </span>
        );
      case 'payment_required':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-lg">
            <AlertTriangle className="w-3 h-3" />
            Liberar Pagamento
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
            Inativo
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12 animate-fade-in p-2 md:p-6">
      <AdminHeader
        title="Integrações"
        description="Conecte e gerencie as ferramentas do ecossistema V4 Studio para automatizar fluxos e centralizar dados."
        icon={Plug}
      />

      <div className="grid grid-cols-1 gap-6 max-w-5xl">
        {integrations.map((int) => (
          <div
            key={int.id}
            className="card-premium p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between group"
          >
            <div className="flex items-center gap-6">
              {/* Ícone Estilo: Clean minimalist */}
              <div className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
                <int.icon className="w-8 h-8 md:w-10 md:h-10 text-brand-red" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1.5">
                  <h3 className="font-title font-bold text-gray-900 text-lg md:text-xl tracking-tight">
                    {int.name}
                  </h3>
                  {renderStatusBadge(int.status)}
                </div>
                <p className="text-sm md:text-base text-gray-400 max-w-xl leading-relaxed font-sans font-medium">
                  {int.description}
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto flex justify-end shrink-0">
              <button
                onClick={() => handleConnect(int.id, int.name)}
                className={int.status === 'active' ? "btn-secondary w-full md:w-auto" : int.status === 'payment_required' ? "btn-premium-admin bg-red-600 hover:bg-red-700 w-full md:w-auto" : "btn-premium-admin w-full md:w-auto"}
              >
                {int.status === 'active' ? 'Configurar' : int.status === 'payment_required' ? 'Pagar Agora' : 'Conectar'}
              </button>
            </div>
          </div>
        ))}

        {/* Footer Area */}
        <div className="relative overflow-hidden bg-gray-50/50 border-2 border-dashed border-gray-200 rounded-2xl md:rounded-3xl p-8 md:p-12 text-center mt-4">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-red/5 blur-3xl -mr-16 -mt-16 rounded-full"></div>
          <div className="relative space-y-6">
            <div>
              <h4 className="text-lg font-title font-bold text-gray-900 mb-2">
                Sugira uma Integração
              </h4>
              <p className="text-sm text-gray-400 font-medium leading-relaxed max-w-md mx-auto">
                Precisa conectar outra ferramenta? Fale com nosso time de produto para avaliarmos a inclusão no roadmap.
              </p>
            </div>

            <a 
              href="https://forms.gle/6ASR89F49rcKdYMF9" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-10 py-4 bg-[#0B0E14] border border-gray-800 rounded-xl text-sm font-bold text-brand-red hover:bg-black hover:scale-[1.02] transition-all shadow-2xl active:scale-95 mx-auto uppercase tracking-widest"
            >
              Enviar Sugestão
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


