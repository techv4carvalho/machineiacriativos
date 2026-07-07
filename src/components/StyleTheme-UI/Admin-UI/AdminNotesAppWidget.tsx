"use client"

import React, { useState, useEffect } from "react"
import { Plus, Search, ChevronLeft, FileText, Trash2, CheckSquare, Square, Edit3 } from "lucide-react"

import { getNotes, addNote, updateNote, deleteNote } from '@/lib/firebase/firebaseService'
import { auth } from '@/lib/firebase/firebaseConfig'
import { onAuthStateChanged } from 'firebase/auth'

export function AdminNotesAppWidget() {
  const [notes, setNotes] = useState<any[]>([])
  const [selectedNote, setSelectedNote] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isMobile, setIsMobile] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const backdropRef = React.useRef<HTMLDivElement>(null)

  // Auth & Fetch Data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchNotes();
      } else {
        setNotes([]);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    const fetchedNotes = await getNotes();
    setNotes(fetchedNotes || []);
    setLoading(false);
  };

  // Check if mobile on mount and window resize
  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth < 768)
    checkIfMobile()
    window.addEventListener("resize", checkIfMobile)
    return () => window.removeEventListener("resize", checkIfMobile)
  }, [])

  // Format date
  const formatDate = (dateInput: any) => {
    if (!dateInput) return '';
    const date = typeof dateInput === 'string' ? new Date(dateInput) : 
                 (dateInput.toDate ? dateInput.toDate() : new Date(dateInput));
                 
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return "Hoje"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Ontem"
    } else {
      return date.toLocaleDateString("pt-BR", { month: "short", day: "numeric" })
    }
  }

  const filteredNotes = notes.filter(
    (note) =>
      searchQuery === "" ||
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleNoteSelect = (note: any) => {
    setSelectedNote(note)
    setIsEditing(false)
  }

  // Debounced auto-save mechanics could be added here, for now saving directly on blur or change
  const handleNoteChange = async (content: string) => {
    if (!selectedNote) return
    const updatedNote = { ...selectedNote, content };
    
    // Update local state immediately for fast typing
    setNotes(notes.map((n) => (n.id === selectedNote.id ? updatedNote : n)))
    setSelectedNote(updatedNote)

    // Save to Firebase
    try {
        await updateNote(selectedNote.id, { content });
    } catch (e) {
        console.error('Failed to update note content', e);
    }
  }

  const handleTitleChange = async (title: string) => {
    if (!selectedNote) return
    const updatedNote = { ...selectedNote, title };
    
    setNotes(notes.map((n) => (n.id === selectedNote.id ? updatedNote : n)))
    setSelectedNote(updatedNote)

    try {
        await updateNote(selectedNote.id, { title });
    } catch (e) {
        console.error('Failed to update note title', e);
    }
  }

  const handleCreateNote = async () => {
    if (!user) return;
    
    const newNoteData = {
      title: "Nova Nota",
      content: "",
    }
    
    try {
        const docId = await addNote(newNoteData);
        const newNoteWithId = {
            id: docId,
            ...newNoteData,
            date: new Date().toISOString()
        }
        setNotes([newNoteWithId, ...notes])
        setSelectedNote(newNoteWithId)
        setIsEditing(true)
    } catch (error) {
        console.error('Failed to create note', error);
    }
  }

  const handleBackToList = () => {
    setSelectedNote(null)
  }

  const handleDeleteNote = async () => {
    if (!selectedNote) return

    try {
        await deleteNote(selectedNote.id);
        const updatedNotes = notes.filter((note) => note.id !== selectedNote.id)
        setNotes(updatedNotes)
        setSelectedNote(null)
    } catch (e) {
        console.error('Failed to delete note', e);
    }
  }

  const handleInsertCheckbox = () => {
    if (!selectedNote) return;
    setIsEditing(true);
    
    const textarea = document.getElementById('note-textarea') as HTMLTextAreaElement;
    const currentStart = textarea ? textarea.selectionStart : selectedNote.content.length;
    const currentEnd = textarea ? textarea.selectionEnd : selectedNote.content.length;
    
    if (selectedNote.content.trim() === '') {
      handleNoteChange('☐ ');
      setTimeout(() => {
        const ta = document.getElementById('note-textarea') as HTMLTextAreaElement;
        if (ta) {
          ta.focus();
          ta.selectionStart = ta.value.length;
          ta.selectionEnd = ta.value.length;
        }
      }, 50);
      return;
    }

    const lines = selectedNote.content.split('\n');
    
    let targetLineIndex = 0;
    let tempPos = 0;
    for (let i = 0; i < lines.length; i++) {
      const lineLen = lines[i].length + 1; // +1 for \n
      if (currentStart >= tempPos && currentStart < tempPos + lineLen) {
        targetLineIndex = i;
        break;
      }
      tempPos += lineLen;
    }
    if (currentStart === selectedNote.content.length) {
      targetLineIndex = lines.length - 1;
    }

    let modified = false;
    let charsAddedBeforeCursor = 0;
    let currentPos = 0;
    
    const newLines = lines.map((line: string, index: number) => {
      const lineLen = line.length + 1;
      
      if (index !== targetLineIndex) {
        currentPos += lineLen;
        return line;
      }
      
      if (line.trimStart().startsWith('☐ ') || line.trimStart().startsWith('☑ ')) {
        currentPos += lineLen;
        return line;
      }
      
      modified = true;
      if (currentPos <= currentStart) {
        charsAddedBeforeCursor += 2;
      }
      currentPos += lineLen;
      return '☐ ' + line;
    });
    
    if (modified) {
      const newContent = newLines.join('\n');
      handleNoteChange(newContent);
    }
    
    setTimeout(() => {
      const ta = document.getElementById('note-textarea') as HTMLTextAreaElement;
      if (ta) {
        ta.focus();
        ta.selectionStart = currentStart + charsAddedBeforeCursor;
        ta.selectionEnd = currentEnd + charsAddedBeforeCursor;
      }
    }, 50);
  }

  const toggleTask = (indexToToggle: number, currentState: boolean) => {
    if (!selectedNote) return;
    const lines = selectedNote.content.split('\n');
    const line = lines[indexToToggle];
    
    if (currentState) {
      lines[indexToToggle] = line.replace('☑ ', '☐ ');
    } else {
      lines[indexToToggle] = line.replace('☐ ', '☑ ');
    }
    
    const newContent = lines.join('\n');
    handleNoteChange(newContent);
  }

  return (
    <div className="flex flex-col h-[500px] w-full relative">
      {/* Header Neumorphic (Matching Calendar) */}
      <div className="flex items-center justify-between z-10 px-1 mb-4">
        <div className="flex items-center gap-4">
          <div 
             className="relative w-12 h-12 rounded-2xl transition-all duration-300 ease-out border border-transparent flex items-center justify-center bg-[#151515]"
             style={{ boxShadow: "4px 4px 8px #0a0a0a, -4px -4px 8px #222222" }}
           >
             <FileText className="w-5 h-5 text-brand-red-dark" />
          </div>
          <div>
             <h3 className="font-title text-white text-base leading-tight">Minhas Notas</h3>
             <p className="text-gray-400 font-sans text-[10px] md:text-xs font-medium">Crie notas rápidas salve suas ideias e lembretes</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:flex-row gap-4 overflow-hidden">
        
        {/* Left Panel: Notes List (Hidden on mobile if a note is selected) */}
        {(!isMobile || !selectedNote) && (
          <div className={`${isMobile ? 'w-full' : 'w-[40%]'} card-dark-glass rounded-3xl flex flex-col overflow-hidden`}>
            {/* Search & Add */}
            <div className="p-4 border-b border-white/10 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">{filteredNotes.length} Notas</span>
                <button
                  onClick={handleCreateNote}
                  className="p-1.5 bg-brand-red-dark text-white rounded-md hover:opacity-90 transition-all shadow-md"
                  title="Criar Nota"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Pesquisar notas..."
                  className="w-full rounded-md bg-white/5 py-2 pl-9 pr-4 text-xs text-white placeholder-gray-500 border border-white/5 focus:border-brand-red-dark/50 focus:outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <ul className="p-2 space-y-1">
                {filteredNotes.length > 0 ? (
                  filteredNotes.map((note) => (
                    <li key={note.id}>
                      <button
                        className={`w-full px-4 py-3 text-left rounded-md transition-all ${
                          selectedNote?.id === note.id ? "bg-white/10 border border-white/5" : "hover:bg-white/5 border border-transparent"
                        }`}
                        onClick={() => handleNoteSelect(note)}
                      >
                        <h3 className="mb-1 font-title text-sm font-medium text-white truncate">{note.title}</h3>
                        <div className="flex text-[10px] text-gray-400 font-sans">
                          <span className="text-brand-red-dark">{formatDate(note.date)}</span>
                          <span className="mx-1.5 opacity-50">•</span>
                          <span className="truncate">
                            {note.content.substring(0, 30)}
                            {note.content.length > 30 ? "..." : ""}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="flex h-32 items-center justify-center text-xs text-gray-400">Nenhuma nota encontrada</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* Right Panel: Note Editor (Hidden on mobile if no note is selected) */}
        {(!isMobile || selectedNote) && (
          <div className={`${isMobile ? 'fixed inset-0 z-[100] w-full h-[100dvh] bg-black/95 backdrop-blur-2xl animate-in slide-in-from-bottom-8' : 'flex-1 card-dark-glass rounded-3xl'} flex flex-col overflow-hidden relative`}>
            {selectedNote ? (
              <>
                <div className={`p-4 md:p-6 border-b border-white/5 ${isMobile ? 'pt-8' : ''}`}>
                  <div className={`flex items-center justify-between mb-1 ${isMobile ? 'mb-4' : ''}`}>
                    {isMobile && (
                      <button
                        onClick={handleBackToList}
                        className="flex items-center text-xs text-brand-red-dark font-medium bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10 transition-all"
                      >
                        <ChevronLeft className="mr-1 h-4 w-4" />
                        Voltar
                      </button>
                    )}
                    <div className="flex items-center gap-1 ml-auto">
                      <button 
                        onClick={() => setIsEditing(!isEditing)} 
                        className={`transition-colors p-1.5 hover:bg-white/5 rounded-md flex items-center gap-1 ${isEditing ? 'text-brand-red-dark' : 'text-gray-400'}`}
                        title={isEditing ? "Modo Leitura" : "Modo Edição"}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={handleInsertCheckbox} 
                        className="text-gray-400 hover:text-brand-red-dark transition-colors p-1.5 hover:bg-white/5 rounded-md flex items-center gap-1" 
                        title="Adicionar Checkbox"
                      >
                        <CheckSquare className="h-4 w-4" />
                        <span className="text-[10px] hidden md:inline">Checklist</span>
                      </button>
                      <button 
                        onClick={handleDeleteNote} 
                        className="text-gray-400 hover:text-brand-red transition-colors p-1.5 hover:bg-white/5 rounded-md" 
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    className="w-full bg-transparent text-xl font-title font-semibold text-white focus:outline-none placeholder-gray-600 mb-1"
                    value={selectedNote.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Título da nota"
                  />
                  <p className="text-[10px] text-gray-400">{formatDate(selectedNote.date)}</p>
                </div>
                <div className="flex-1 overflow-hidden p-4 md:p-6 relative">
                  {isEditing ? (
                    <div className="relative h-full w-full">
                      <div 
                        ref={backdropRef}
                        className="absolute inset-0 pointer-events-none whitespace-pre-wrap break-words overflow-y-auto custom-scrollbar text-sm leading-relaxed font-sans z-0 p-0 m-0"
                        aria-hidden="true"
                      >
                        {selectedNote.content ? selectedNote.content.split('\n').map((line: string, index: number) => {
                           const match = line.match(/^(\s*)([☐☑]\s)(.*)/);
                           if (match) {
                             const [_, space, box, text] = match;
                             const isChecked = box.trim() === '☑';
                             return (
                               <div key={index}>
                                 <span>{space}</span>
                                 <span className="relative inline-flex items-center justify-center">
                                   <span className="text-transparent">{box}</span>
                                   <span 
                                     className="absolute text-brand-red-dark flex items-center h-full left-0 z-20 pointer-events-auto cursor-pointer hover:scale-110 transition-transform"
                                     onMouseDown={(e) => {
                                        e.preventDefault();
                                        toggleTask(index, isChecked);
                                     }}
                                   >
                                     {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 transition-opacity" />}
                                   </span>
                                 </span>
                                 <span className={isChecked ? "line-through decoration-brand-red-dark text-gray-400" : "text-gray-300"}>{text}</span>
                               </div>
                             );
                           }
                           return <div key={index} className="text-gray-300">{line || <br />}</div>;
                        }) : (
                           <div className="text-gray-400">Comece a digitar...</div>
                        )}
                      </div>
                      <textarea
                        id="note-textarea"
                        className="absolute inset-0 h-full w-full resize-none bg-transparent text-sm leading-relaxed font-sans focus:outline-none custom-scrollbar z-10 p-0 m-0 border-none"
                        style={{ color: 'transparent', caretColor: '#d1d5db' }}
                        value={selectedNote.content}
                        onChange={(e) => handleNoteChange(e.target.value)}
                        onScroll={(e) => {
                           if (backdropRef.current) {
                             backdropRef.current.scrollTop = e.currentTarget.scrollTop;
                           }
                        }}
                        onBlur={() => setIsEditing(false)}
                        placeholder=""
                        spellCheck="false"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div 
                      className="h-full w-full overflow-y-auto custom-scrollbar text-sm leading-relaxed text-gray-300 font-sans cursor-text"
                      onClick={() => setIsEditing(true)}
                    >
                      {selectedNote.content ? selectedNote.content.split('\n').map((line: string, index: number) => {
                        const isUnchecked = line.trimStart().startsWith('☐ ');
                        const isChecked = line.trimStart().startsWith('☑ ');
                        
                        if (isUnchecked || isChecked) {
                          const text = line.replace(/^\s*[☐☑]\s*/, '');
                          return (
                            <div key={index} className="flex items-start gap-3 mb-2 group">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleTask(index, isChecked);
                                }}
                                className="mt-0.5 text-brand-red-dark flex-shrink-0 hover:scale-110 transition-transform"
                              >
                                {isChecked ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 transition-opacity" />}
                              </button>
                              <span className={`flex-1 ${isChecked ? 'line-through decoration-brand-red-dark text-gray-400' : 'text-gray-200'}`}>
                                {text || <span className="opacity-0">vazio</span>}
                              </span>
                            </div>
                          );
                        }
                        
                        return (
                          <div key={index} className="min-h-[24px]">
                            {line || <br />}
                          </div>
                        );
                      }) : (
                        <p className="text-gray-400 italic">Clique aqui para começar a escrever...</p>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400 flex-col gap-3">
                <FileText className="w-8 h-8 opacity-20" />
                <p className="text-xs font-medium">Selecione uma nota ou crie uma nova</p>
                <button
                  onClick={handleCreateNote}
                  className="px-4 py-2 bg-white/5 border border-brand-red-dark rounded-md hover:bg-white/10 text-white text-xs rounded-md transition-all"
                >
                  Criar Nova Nota
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
