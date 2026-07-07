import React, { useEffect, useState, useCallback } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MoreVertical, RefreshCw, Plus, Clock, MapPin, Trash2 } from 'lucide-react';
import { CalendarDay, CalendarEvent } from '@/types';
import { studioService } from '@/services/studioService';
import { deleteCalendarEvent } from '@/lib/firebase/firebaseService';
import { CreateEventDialog } from '@/components/ui-old/CreateEventDialog';
import { CalendarSyncModal } from '@/components/ui-old/CalendarSyncModal';
import { useAuth } from '@/providers/auth-provider';
import { ThemeConfirmModal } from '../ThemeConfirmModal';

// Calendar Helper Data
const DAYS_HEADER = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const getEventDotColor = (type: string) => {
    switch (type) {
      case 'post': return 'bg-brand-red-dark';
      case 'meeting': return 'bg-blue-500';
      case 'urgent': return 'bg-brand-red';
      case 'review': return 'bg-brand-red-dark';
      default: return 'bg-gray-400';
    }
  };

export const AdminProductionCalendar: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  
  // Confirm Modal State
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    const fetchedEvents = await studioService.getCalendarEvents();
    setEvents(fetchedEvents);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      fetchEvents();
    } else {
      setEvents([]);
      setLoading(false);
    }
  }, [user, fetchEvents]);

  const generateCalendar = useCallback((date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const days: CalendarDay[] = [];

    // Previous month days
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push({
        day: daysInPrevMonth - i,
        currentMonth: false,
        events: []
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
        const currentDayDate = new Date(year, month, i);
        // Filter events for this day
        const dayEvents = events.filter(evt => {
            if (!evt.date) return false;
            const evtDate = evt.date.toDate ? evt.date.toDate() : new Date(evt.date);
            return evtDate.getDate() === i && evtDate.getMonth() === month && evtDate.getFullYear() === year;
        });

        days.push({
            day: i,
            currentMonth: true,
            events: dayEvents
        });
    }

    // Next month days
    const remainingDays = 42 - days.length; // 6 rows * 7 cols
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        day: i,
        currentMonth: false,
        events: []
      });
    }

    setCalendarDays(days);
  }, [events]);

  useEffect(() => {
    generateCalendar(currentDate);
  }, [currentDate, events, generateCalendar]);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day: number) => {
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      setSelectedDate(newDate);
  };

  const confirmDeleteEvent = async () => {
      if (!eventToDelete) return;
      try {
          await deleteCalendarEvent(eventToDelete);
          fetchEvents();
          setEventToDelete(null);
      } catch(e) {
          console.error("Failed to delete event", e);
      }
  }

  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const currentMonthName = monthNames[currentDate.getMonth()];

  // Filter events for the SELECTED date
  const selectedDateEvents = events.filter(evt => {
      if (!evt.date) return false;
      const evtDate = evt.date.toDate ? evt.date.toDate() : new Date(evt.date);
      return evtDate.getDate() === selectedDate.getDate() && 
             evtDate.getMonth() === selectedDate.getMonth() && 
             evtDate.getFullYear() === selectedDate.getFullYear();
  });

  return (
    <div className="flex flex-col h-full w-full gap-4 relative">
      
      {/* Header Neumorphic */}
      <div className="flex items-center justify-between z-10 px-1">
        <div className="flex items-center gap-4">
          <div 
             className="relative w-12 h-12 rounded-2xl transition-all duration-300 ease-out border border-transparent flex items-center justify-center bg-[#151515]"
             style={{ boxShadow: "4px 4px 8px #0a0a0a, -4px -4px 8px #222222" }}
           >
             <CalendarIcon className="w-5 h-5 text-brand-red-dark" />
          </div>
          <div>
             <h3 className="font-title font-normal text-white text-base leading-tight">Agenda</h3>
             <p className="text-gray-400 font-sans text-[10px] md:text-xs font-medium">Seus eventos e compromissos</p>
          </div>
        </div>
        <div className="flex items-center bg-white/5 p-1 rounded-md border border-white/10 backdrop-blur-md">
            <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded-md text-gray-300 transition-all">
                <ChevronLeft className="w-2 h-2" />
            </button>
            <span className="text-[10px] md:text-xs font-title font-semibold min-w-[100px] text-center capitalize tracking-wide text-white">
                {currentMonthName} {currentDate.getFullYear()}
            </span>
            <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded-md text-gray-300 transition-all">
                <ChevronRight className="w-2 h-2" />
            </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1">
        {/* Calendar Grid */}
        <div className="p-4 md:p-6 card-dark-glass rounded-3xl flex-1 flex flex-col justify-center">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 mb-3">
              {DAYS_HEADER.map((day) => (
              <div key={day} className="text-center text-[10px] md:text-xs font-sans font-medium text-gray-400 uppercase tracking-wider">
                  {day}
              </div>
              ))}
            </div>

            {/* Days */}
            <div className="grid grid-cols-7 gap-y-2 gap-x-1">
              {calendarDays.map((date, i) => {
              const today = new Date();
              const isToday = date.day === today.getDate() && date.currentMonth && currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear();
              
              const isSelected = date.currentMonth && 
                                 date.day === selectedDate.getDate() && 
                                 currentDate.getMonth() === selectedDate.getMonth() && 
                                 currentDate.getFullYear() === selectedDate.getFullYear();

              if (!date.currentMonth) return <div key={i} className="min-h-[36px]"></div>;

              return (
                  <div 
                      key={i} 
                      onClick={() => handleDayClick(date.day)}
                      className="flex flex-col items-center gap-1 cursor-pointer group"
                  >
                      <div className={`
                          w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full text-xs md:text-sm font-bold transition-all duration-300 relative
                          ${isSelected 
                              ? 'bg-brand-red-dark text-white scale-110 z-10 shadow-[0_0_10px_rgba(97,18,8,0.5)]' 
                              : isToday 
                                  ? 'bg-brand-red/20 text-brand-red' 
                                  : 'text-gray-300 hover:bg-white/10'}
                      `}>
                          {date.day}
                          
                          {/* Status Dots */}
                          {!isSelected && date.events.length > 0 && (
                              <div className="absolute -bottom-1 flex gap-0.5">
                                  {date.events.slice(0, 3).map((evt, idx) => (
                                      <div key={idx} className={`w-1 h-1 rounded-full ${getEventDotColor(evt.type)}`} />
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              );
              })}
          </div>
        </div>

        {/* Selected Day Agenda */}
        <div className="p-4 md:p-5 card-dark-glass rounded-3xl flex-1 min-h-[160px] flex flex-col">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm md:text-base font-title font-semibold text-white flex items-center gap-2">
                  Dia {selectedDate.getDate()}
              </h3>
              <button 
                  onClick={() => setIsDialogOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-red-dark text-white text-[10px] md:text-xs font-normal rounded-md hover:opacity-90 transition-all shadow-md"
              >
                  <Plus className="w-3.5 h-3.5" />
                  Novo
              </button>
           </div>

           <div className="space-y-2 overflow-y-auto custom-scrollbar pr-1 flex-1">
               {selectedDateEvents.length === 0 ? (
                   <div className="flex flex-col items-center justify-center py-6 text-gray-400 gap-2 border border-dashed border-white/10 rounded-2xl h-full">
                       <CalendarIcon className="w-6 h-6 opacity-20" />
                       <p className="text-xs font-sans font-medium">Sem compromissos</p>
                   </div>
               ) : (
                   selectedDateEvents.map(evt => (
                       <div key={evt.id} className="flex items-center gap-3 p-3 bg-black/50 border border-white/5 rounded-md transition-all group hover:border-white/10">
                           <div className={`w-2 h-2 rounded-full ${getEventDotColor(evt.type)} shadow-[0_0_5px_currentColor] opacity-80`}></div>
                           <div className="flex-1 min-w-0">
                               <h4 className="font-sans text-white text-xs truncate">{evt.title}</h4>
                               <p className="text-[10px] font-sans text-gray-400 mt-0.5 capitalize">{evt.type}</p>
                           </div>
                           <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button 
                                 onClick={(e) => { e.stopPropagation(); setEventToDelete(evt.id); }}
                                  className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-white/5 rounded-md transition-colors"
                                  title="Excluir"
                               >
                                   <Trash2 className="w-3.5 h-3.5" />
                               </button>
                           </div>
                       </div>
                   ))
               )}
           </div>
        </div>
      </div>

      <CreateEventDialog 
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        selectedDate={selectedDate}
        onEventCreated={fetchEvents}
      />

      <CalendarSyncModal 
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        userId={user?.uid}
      />

      <ThemeConfirmModal 
        isOpen={!!eventToDelete}
        onClose={() => setEventToDelete(null)}
        onConfirm={confirmDeleteEvent}
        title="Excluir Evento"
        message="Deseja realmente excluir este evento?"
        confirmText="Excluir"
        isDanger
      />
    </div>
  );
};
