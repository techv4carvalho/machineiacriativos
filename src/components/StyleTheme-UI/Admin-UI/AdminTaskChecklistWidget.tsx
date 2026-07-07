import React, { useEffect, useState } from 'react';
import { MoreHorizontal, CheckSquare, Square, Clock, Plus, Trash2, Tag, ListTodo, Calendar as CalendarIcon } from 'lucide-react';
import { TaskItem } from '@/types';
import { getTasks, addTask, toggleTask, deleteTask } from '@/lib/firebase/firebaseService';
import { auth } from '@/lib/firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { ThemeConfirmModal } from '../ThemeConfirmModal';

export function AdminTaskChecklistWidget() {
  const getCurrentDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [selectedTag, setSelectedTag] = useState('Geral');
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [showOptions, setShowOptions] = useState(false);
  
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchData();
      } else {
        setTasks([]);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const fetchedTasks = await getTasks();
    setTasks(fetchedTasks || []);
    setLoading(false);
  };

  const getTagColor = (tag: string) => {
      switch(tag) {
          case 'Urgente': return 'text-brand-red bg-brand-red/10 border border-brand-red/20';
          case 'Importante': return 'text-brand-red-dark bg-brand-red-dark/10 border border-brand-red-dark/20';
          case 'Revisão': return 'text-blue-400 bg-blue-500/10 border border-blue-500/20';
          default: return 'text-gray-400 bg-white/5 border border-white/10';
      }
  }

  const handleAddTask = async () => {
    if (!newTaskText.trim() || !user) return;

    try {
      const formatDate = (dateString: string) => {
        if (!dateString) return '--:--';
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('pt-BR'); 
      };

      const newTask: Omit<TaskItem, 'id' | 'userId' | 'createdAt'> = {
        text: newTaskText,
        completed: false,
        tag: selectedTag,
        tagColor: getTagColor(selectedTag),
        time: formatDate(selectedDate)
      };
      
      await addTask(newTask);
      setNewTaskText('');
      setSelectedTag('Geral');
      setSelectedDate(getCurrentDate());
      setShowOptions(false);
      fetchData(); 
    } catch (error) {
      console.error("Error adding task", error);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: boolean) => {
    try {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !currentStatus } : t));
      await toggleTask(taskId, !currentStatus);
    } catch (error) {
      console.error("Error toggling task", error);
      fetchData(); 
    }
  };

  const confirmDeleteTask = async () => {
      if (!taskToDelete) return;
      try {
          setTasks(prev => prev.filter(t => t.id !== taskToDelete));
          await deleteTask(taskToDelete);
          setTaskToDelete(null);
      } catch (error) {
          console.error("Error deleting task", error);
          fetchData();
      }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  return (
    <div className="flex flex-col h-[600px] lg:h-auto overflow-hidden w-full relative">
      
      {/* Premium Dark Header */}
      <div className="flex items-center justify-between z-10 px-1 mb-4">
          <div className="flex items-center gap-4">
              <div 
                  className="relative w-12 h-12 rounded-2xl transition-all duration-300 ease-out border border-transparent flex items-center justify-center bg-[#151515]"
                  style={{ boxShadow: "4px 4px 8px #0a0a0a, -4px -4px 8px #222222" }}
              >
                  <ListTodo className="w-5 h-5 text-brand-red-dark" />
              </div>
              <div>
                  <h3 className="font-title font-normal text-white text-base leading-tight">Tarefas Administrativas</h3>
                  <p className="text-gray-400 font-sans text-[10px] md:text-xs font-medium">
                      {tasks.filter(t => !t.completed).length} pendentes
                  </p>
              </div>
          </div>
          <button className="p-2 hover:bg-white/10 rounded-md text-gray-400 hover:text-white transition-all">
            <MoreHorizontal className="w-5 h-5" />
          </button>
      </div>

      {/* Main Content Area in Dark Glass */}
      <div className="flex-1 card-dark-glass rounded-3xl flex flex-col overflow-hidden relative">
          
          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-2">
            {loading ? (
               <div className="flex justify-center items-center h-full text-gray-400 text-xs animate-pulse">Carregando tarefas...</div>
            ) : tasks.length === 0 ? (
                <div className="flex flex-col justify-center items-center h-full text-gray-400 gap-3">
                    <ListTodo className="w-8 h-8 opacity-20" />
                    <div className="text-center">
                        <p className="text-xs font-medium text-gray-400">Tudo pronto!</p>
                        <p className="text-[10px] text-gray-400 mt-1">Sem tarefas pendentes.</p>
                    </div>
                </div>
            ) : (
                 tasks.map((task) => (
                    <div 
                    key={task.id} 
                    className={`
                        group flex items-start gap-3 p-3 md:p-4 rounded-xl border transition-all duration-200
                        ${task.completed 
                        ? 'bg-white/5 border-white/5 opacity-60' 
                        : 'bg-white/10 border-white/10 hover:border-brand-red-dark/30 hover:bg-white/10'
                        }
                    `}
                    >
                    <button 
                        onClick={() => handleToggleTask(task.id, task.completed)}
                        className="mt-0.5 text-gray-400 hover:text-brand-red-dark transition-colors shrink-0"
                    >
                        {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-brand-red-dark" />
                        ) : (
                        <Square className="w-4 h-4" />
                        )}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                        <p className={`text-xs md:text-sm font-medium leading-relaxed ${task.completed ? 'text-gray-400 line-through decoration-brand-red-dark' : 'text-gray-200'}`}>
                        {task.text}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                        {task.tag && (
                            <span className={`text-[9px] md:text-[10px] px-1.5 py-0.5 rounded font-bold tracking-wide ${task.tagColor || 'bg-white/5 text-gray-400 border border-white/10'}`}>
                                {task.tag}
                            </span>
                        )}
                        <span className="text-[9px] md:text-[10px] text-gray-400 flex items-center gap-1 ml-auto font-medium">
                            {task.time !== '--:--' && <Clock className="w-2.5 h-2.5" />}
                            {task.time !== '--:--' ? task.time : ''}
                        </span>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setTaskToDelete(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-brand-red hover:bg-white/5 transition-all rounded-md"
                        title="Excluir"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    </div>
                ))
            )}
          </div>
          
          {/* Footer / Add Action */}
          <div className="p-3 md:p-4 border-t border-white/10 bg-white/5 relative z-20">
            <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        placeholder="Nova tarefa..." 
                        className="flex-1 p-2 md:p-3 bg-white/5 border border-white/10 rounded-md text-xs md:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-red-dark/50 transition-all card-dark-glass"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setShowOptions(true)}
                    />
                    <button 
                        onClick={handleAddTask}
                        disabled={!newTaskText.trim()}
                        className="flex items-center gap-1.5 px-4 md:px-5 bg-brand-red-dark text-white text-xs md:text-sm font-sans rounded-md hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                    >
                    <Plus className="w-4 h-4" />
                    </button>
                </div>

                {/* Options (Tag & Date) */}
                {showOptions && (
                    <div className="flex items-center gap-2 animate-in slide-in-from-top-1 mt-1">
                        <div className="relative">
                            <select
                                value={selectedTag}
                                onChange={(e) => setSelectedTag(e.target.value)}
                                className="appearance-none pl-7 pr-6 py-1.5 bg-white/5 border border-white/10 rounded-md text-[10px] md:text-xs font-bold text-gray-300 focus:outline-none focus:border-brand-red-dark/50 cursor-pointer hover:bg-white/10 transition-colors card-dark-glass"
                            >
                                <option value="Geral" className="bg-[#151515] text-gray-300">Geral</option>
                                <option value="Urgente" className="bg-[#151515] text-brand-red">Urgente</option>
                                <option value="Importante" className="bg-[#151515] text-brand-red-dark">Importante</option>
                                <option value="Revisão" className="bg-[#151515] text-blue-400">Revisão</option>
                            </select>
                            <Tag className="w-3 h-3 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        </div>

                        <div className="relative">
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="pl-7 pr-2 py-1.5 bg-white/5 border border-white/10 rounded-md text-[10px] md:text-xs font-bold text-gray-300 focus:outline-none focus:border-brand-red-dark/50 cursor-pointer hover:bg-white/10 transition-colors card-dark-glass"
                                style={{ colorScheme: 'dark' }}
                            />
                             <CalendarIcon className="w-3 h-3 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                )}
            </div>
          </div>
      </div>

      <ThemeConfirmModal 
        isOpen={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDeleteTask}
        title="Excluir Tarefa"
        message="Tem certeza que deseja remover esta tarefa de forma permanente?"
        confirmText="Excluir"
        isDanger
      />
    </div>
  );
}
