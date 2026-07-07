// src/components/CreateProjectDialog.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { createProject, getClients } from '@/lib/firebase/firebaseService'; 
import { X, Plus, Loader2, Link as LinkIcon, FileText, AlertCircle, Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  clientId?: string; // Agora opcional
  onSuccess?: () => void;
}

export function CreateProjectDialog({ isOpen, onClose, clientId: propClientId, onSuccess }: CreateProjectDialogProps) {
  const { user } = useAuth();
  const router = useRouter();
  
  // Estados do Formulário
  const [name, setName] = useState('');
  const [canvaUrl, setCanvaUrl] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(propClientId || '');
  const [clients, setClients] = useState<any[]>([]);
  
  // Estados de UI
  const [loading, setLoading] = useState(false);
  const [fetchingClients, setFetchingClients] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
      if (isOpen && !propClientId) {
          fetchClients();
      }
      if (propClientId) {
          setSelectedClientId(propClientId);
      }
  }, [isOpen, propClientId]);

  const fetchClients = async () => {
      setFetchingClients(true);
      try {
          const data = await getClients();
          setClients(data);
          if (data.length > 0) {
              setSelectedClientId(data[0].id);
          }
      } catch (err) {
          console.error("Failed to fetch clients", err);
      } finally {
          setFetchingClients(false);
      }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !canvaUrl.trim() || !user || !selectedClientId) return;

    // Extrai o ID do arquivo da URL do Canva (ex: canva.com/design/DAF12345/...)
    let canvaDesignId = '';
    try {
        const urlObj = new URL(canvaUrl);
        const parts = urlObj.pathname.split('/');
        const designIndex = parts.findIndex(p => p === 'design');
        if (designIndex !== -1 && parts[designIndex + 1]) {
            canvaDesignId = parts[designIndex + 1];
        } else {
            throw new Error("ID não encontrado");
        }
    } catch (err) {
        setError("URL do Canva inválida. Certifique-se de copiar o link completo.");
        return;
    }
    // ---------------------------------------------

    setLoading(true);
    setError(null);

    try {
      const projectId = await createProject({
        name,
        canvaDesignId,
        clientId: selectedClientId, 
        userId: user.uid,
        createdAt: new Date(),
        status: 'active',
        postsCount: 0
      });
      
      // Limpa e Fecha
      setName('');
      setCanvaUrl('');
      if (onSuccess) onSuccess();
      onClose();

      // Redirecionar para o Studio
      router.push(`/dashboard/projects/${projectId}?clientId=${selectedClientId}`);

    } catch (err) {
      console.error("Erro ao criar:", err);
      setError("Falha ao criar o projeto no banco de dados.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      {/* Clique fora para fechar (opcional) */}
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-8 relative animate-scale-in z-10 border border-gray-100">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
             <h3 className="text-xl font-bold text-gray-900">Novo Projeto</h3>
             <p className="text-sm text-gray-400">Conecte um design do Canva para começar.</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleCreate} className="space-y-5">
          
          {/* Seleção de Cliente (apenas se não vier via prop) */}
          {!propClientId && (
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">Cliente</label>
                <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        value={selectedClientId}
                        onChange={(e) => setSelectedClientId(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-0 focus:ring-red-100 focus:border-red-500 outline-none transition-all appearance-none"
                        disabled={fetchingClients}
                        required
                    >
                        <option value="" disabled>Selecione um cliente</option>
                        {clients.map(client => (
                            <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                    </select>
                </div>
              </div>
          )}

          {/* Input Nome */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Nome da Campanha</label>
            <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                type="text"
                placeholder="Ex: Conteúdo Instagram - Novembro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-0 focus:ring-red-100 focus:border-red-500 outline-none transition-all"
                autoFocus
                required
                />
            </div>
          </div>

          {/* Input URL Canva */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Link do Design no Canva</label>
            <div className="relative">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                type="url"
                placeholder="https://www.canva.com/design/..."
                value={canvaUrl}
                onChange={(e) => setCanvaUrl(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-0 focus:ring-red-100 focus:border-red-500 outline-none transition-all"
                required
                />
            </div>
            <p className="text-xs text-gray-400 pl-1">
                Copie a URL inteira do seu navegador enquanto visualiza o arquivo.
            </p>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-black-50 text-red-600 text-sm rounded-lg animate-shake">
                <AlertCircle className="w-4 h-4" />
                {error}
            </div>
          )}

          {/* Ações */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !name || !canvaUrl || !selectedClientId}
              className="flex-1 px-4 py-3 text-sm font-bold text-base-text bg-gradient-to-r from-red-600 to-pink-600 rounded-lg hover:shadow-lg hover:shadow-brand-black/20 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Criando...
                  </>
              ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Criar Projeto
                  </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
