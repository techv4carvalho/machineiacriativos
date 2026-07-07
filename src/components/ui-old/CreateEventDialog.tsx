'use client';

import React, { useState } from 'react';
import { X, Calendar, Clock, Tag, Loader2 } from 'lucide-react';
import { addCalendarEvent } from '@/lib/firebase/firebaseService';

interface CreateEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: Date;
  onEventCreated?: () => void;
}

export function CreateEventDialog({ isOpen, onClose, selectedDate, onEventCreated }: CreateEventDialogProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'post' | 'meeting' | 'urgent' | 'review'>('post');
  // Initialize time with current São Paulo time
  const [time, setTime] = useState(() => {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Sao_Paulo' });
  });
  const [loading, setLoading] = useState(false);

  // Format date for display
  const formattedDate = selectedDate ? selectedDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }) : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedDate) return;

    setLoading(true);
    try {
      // Merge selectedDate with time input
      const [hours, minutes] = time.split(':').map(Number);
      const eventDate = new Date(selectedDate);
      eventDate.setHours(hours, minutes);

      await addCalendarEvent({
        title,
        type,
        date: eventDate,
      });
      
      setTitle('');
      setType('post');
      if (onEventCreated) onEventCreated();
      onClose();
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Erro ao criar evento. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative animate-scale-in z-10">
        
        {/* Premium Dark Header - Matches Agenda */}
        <div className="bg-[#0B0E14] p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-inner">
                <Calendar className="w-5 h-5 text-red-400" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Novo Evento</h3>
                <p className="text-[10px] text-gray-400 font-medium">Adicione à sua agenda</p>
             </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Date & Time Display */}
          <div className="flex gap-4">
             <div className="flex-1 p-3 bg-black-50 rounded-xl flex items-center gap-3 text-red-700 text-xs font-bold border border-red-100">
               <Calendar className="w-4 h-4 shrink-0" />
               <span className="capitalize truncate">{formattedDate}</span>
             </div>
             <div className="w-32">
                <div className="p-3 bg-gray-50 rounded-xl flex items-center gap-2 border border-gray-200 focus-within:ring-2 focus-within:ring-red-100 focus-within:border-red-500 transition-all">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <input 
                        type="time" 
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="bg-transparent text-xs font-bold text-gray-900 outline-none w-full"
                        required
                    />
                </div>
             </div>
          </div>

          {/* Title Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Título do Evento</label>
            <input
              type="text"
              placeholder="Ex: Post sobre IA, Reunião com Cliente..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-900 focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-brand-red outline-none transition-all placeholder:text-gray-400"
              autoFocus
              required
            />
          </div>

          {/* Type Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tipo</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'post', label: 'Post', color: 'bg-black-500 text-white shadow-brand-black/20' },
                { id: 'meeting', label: 'Reunião', color: 'bg-blue-500 text-white shadow-blue-900/10' },
                { id: 'urgent', label: 'Urgente', color: 'bg-red-600 text-white shadow-brand-black/20' },
                { id: 'review', label: 'Revisão', color: 'bg-red-600 text-white shadow-brand-black/20' },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setType(option.id as any)}
                  className={`
                    px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm
                    ${type === option.id 
                      ? `${option.color} shadow-lg scale-[1.02]` 
                      : 'bg-white border border-gray-100 text-gray-400 hover:bg-gray-50'}
                  `}
                >
                  <div className={`w-2 h-2 rounded-full ${type === option.id ? 'bg-white' : option.color.split(' ')[0]}`}></div>
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 text-sm font-bold text-gray-400 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !title}
              className="flex-1 px-4 py-3 text-sm font-bold text-white bg-[#0B0E14] rounded-xl hover:bg-gray-900 hover:shadow-lg hover:shadow-gray-900/20 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                    <Calendar className="w-4 h-4" />
                    Criar Evento
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
