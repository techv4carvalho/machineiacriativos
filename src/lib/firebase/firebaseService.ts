// src/lib/firebase/firebaseService.ts

import { auth, db } from './firebaseConfig'; 
import { collection, addDoc, getDocs, query, doc, setDoc, getDoc, serverTimestamp, orderBy, where, updateDoc, deleteDoc, limit, getCountFromServer } from 'firebase/firestore';
import { Project, Client, TaskItem, CalendarEvent, MetricItem } from '@/types';

// Helper to get user email safely
const getUserEmail = () => {
  const user = auth.currentUser;
  if (!user || !user.email) return null;
  return user.email.toLowerCase();
};

// ==========================================
// 1. GESTÃO DE CLIENTES (A Nova Camada)
// ==========================================

/**
 * Cria um novo Cliente na carteira da Agência
 */
export const createClient = async (clientData: { name: string, niche: string }) => {
  const user = auth.currentUser;
  const email = getUserEmail();
  if (!user || !email) throw new Error("Usuário não autenticado.");

  try {
    const clientsRef = collection(db, "users", email, "clients");
    const docRef = await addDoc(clientsRef, {
      ...clientData,
      createdAt: serverTimestamp(),
      ownerId: user.uid,
      status: 'active',
      logo: clientData.name.charAt(0).toUpperCase() // Placeholder simples
    });
    return docRef.id;
  } catch (error) {
    console.error("Erro ao criar cliente:", error);
    throw error;
  }
};

/**
 * Busca todos os clientes da Agência
 */
export const getClients = async (): Promise<any[]> => {
  const email = getUserEmail();
  if (!email) return [];

  const q = query(collection(db, "users", email, "clients"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Busca um cliente específico pelo ID
 */
export const getClientById = async (clientId: string) => {
  const email = getUserEmail();
  if (!email) return null;

  const docRef = doc(db, "users", email, "clients", clientId);
  const snap = await getDoc(docRef);

  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};


// ==========================================
// 2. GESTÃO DE PROJETOS (Atualizado para B2B)
// ==========================================

/**
 * Cria um projeto DENTRO de um Cliente específico
 * Agora aceita 'clientId' como parâmetro obrigatório
 */
export const createProject = async (data: { 
  name: string, 
  canvaDesignId: string, 
  clientId: string,
  userId: string,
  createdAt: Date,
  status: string,
  postsCount: number
}): Promise<string> => {
  const user = auth.currentUser;
  const email = getUserEmail();
  if (!user || !email) throw new Error("Usuário não autenticado.");

  try {
    // Caminho: users -> {email} -> projects
    // Simplificação: Voltando para a estrutura plana para evitar erros de "documento fantasma" em subcoleções
    const projectsRef = collection(db, "users", email, "projects");
    
    const projectDocRef = await addDoc(projectsRef, {
      name: data.name,
      canvaDesignId: data.canvaDesignId,
      clientId: data.clientId, // Salvamos o clientId como campo
      userId: user.uid,
      createdAt: serverTimestamp(),
      status: 'active',
      postsCount: 0
    });

    return projectDocRef.id;
  } catch (error) {
    console.error("Erro ao criar projeto:", error);
    throw new Error("Falha ao salvar projeto.");
  }
};

/**
 * Busca projetos APENAS de um cliente específico
 */
export const getProjectsByClientId = async (clientId: string): Promise<Project[]> => {
  const email = getUserEmail();
  if (!email) return [];

  try {
    const q = query(
      collection(db, "users", email, "clients", clientId, "projects"), 
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
  } catch (error) {
    console.error("Erro ao buscar projetos do cliente:", error);
    return [];
  }
};

/**
 * Busca um projeto específico.
 */
export const getProjectById = async (projectId: string, clientId?: string): Promise<Project | null> => {
  const email = getUserEmail();
  if (!email) return null;

  if (!clientId) {
      console.warn("getProjectById agora requer clientId para ser performático");
      return null; 
  }

  try {
    const projectRef = doc(db, "users", email, "clients", clientId, "projects", projectId);
    const snap = await getDoc(projectRef);

    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Project;
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar projeto:", error);
    return null;
  }
};

// ==========================================
// 3. GESTÃO DE TAREFAS (Dashboard)
// ==========================================

export const getTasks = async (): Promise<TaskItem[]> => {
  const email = getUserEmail();
  if (!email) return [];

  try {
    const q = query(
      collection(db, "users", email, "tasks"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TaskItem));
  } catch (error) {
    console.error("Erro ao buscar tarefas:", error);
    return [];
  }
};

export const addTask = async (task: Omit<TaskItem, 'id' | 'userId' | 'createdAt'>): Promise<string> => {
  const user = auth.currentUser;
  const email = getUserEmail();
  if (!user || !email) throw new Error("Usuário não autenticado.");

  try {
    const tasksRef = collection(db, "users", email, "tasks");
    const docRef = await addDoc(tasksRef, {
      ...task,
      userId: user.uid,
      createdAt: serverTimestamp(),
      completed: false
    });
    return docRef.id;
  } catch (error) {
    console.error("Erro ao adicionar tarefa:", error);
    throw error;
  }
};

export const toggleTask = async (taskId: string, completed: boolean): Promise<void> => {
  const email = getUserEmail();
  if (!email) throw new Error("Usuário não autenticado.");

  try {
    const taskRef = doc(db, "users", email, "tasks", taskId);
    await updateDoc(taskRef, { completed });
  } catch (error) {
    console.error("Erro ao atualizar tarefa:", error);
    throw error;
  }
};

export const deleteTask = async (taskId: string): Promise<void> => {
  const email = getUserEmail();
  if (!email) throw new Error("Usuário não autenticado.");

  try {
    const taskRef = doc(db, "users", email, "tasks", taskId);
    await deleteDoc(taskRef);
  } catch (error) {
    console.error("Erro ao deletar tarefa:", error);
    throw error;
  }
};

// ==========================================
// 3.1 GESTÃO DE NOTAS (NotesAppWidget)
// ==========================================

export const getNotes = async (): Promise<any[]> => {
  const email = getUserEmail();
  if (!email) return [];

  try {
    const q = query(
      collection(db, "users", email, "notes"),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Erro ao buscar notas:", error);
    return [];
  }
};

export const addNote = async (note: { title: string, content: string }): Promise<string> => {
  const user = auth.currentUser;
  const email = getUserEmail();
  if (!user || !email) throw new Error("Usuário não autenticado.");

  try {
    const notesRef = collection(db, "users", email, "notes");
    const docRef = await addDoc(notesRef, {
      ...note,
      userId: user.uid,
      createdAt: serverTimestamp(),
      date: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Erro ao adicionar nota:", error);
    throw error;
  }
};

export const updateNote = async (noteId: string, data: { title?: string, content?: string }): Promise<void> => {
  const email = getUserEmail();
  if (!email) throw new Error("Usuário não autenticado.");

  try {
    const noteRef = doc(db, "users", email, "notes", noteId);
    await updateDoc(noteRef, data);
  } catch (error) {
    console.error("Erro ao atualizar nota:", error);
    throw error;
  }
};

export const deleteNote = async (noteId: string): Promise<void> => {
  const email = getUserEmail();
  if (!email) throw new Error("Usuário não autenticado.");

  try {
    const noteRef = doc(db, "users", email, "notes", noteId);
    await deleteDoc(noteRef);
  } catch (error) {
    console.error("Erro ao deletar nota:", error);
    throw error;
  }
};
// ==========================================
// 4. GESTÃO DE CALENDÁRIO (Dashboard)
// ==========================================

export const getCalendarEvents = async (): Promise<CalendarEvent[]> => {
  const email = getUserEmail();
  if (!email) return [];

  try {
    const q = query(
      collection(db, "users", email, "events"),
      orderBy("date", "asc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CalendarEvent));
  } catch (error) {
    console.error("Erro ao buscar eventos:", error);
    return [];
  }
};

export const addCalendarEvent = async (event: Omit<CalendarEvent, 'id' | 'userId'>): Promise<string> => {
  const user = auth.currentUser;
  const email = getUserEmail();
  if (!user || !email) throw new Error("Usuário não autenticado.");

  try {
    const eventsRef = collection(db, "users", email, "events");
    const docRef = await addDoc(eventsRef, {
      ...event,
      userId: user.uid,
      date: event.date // Ensure date is passed correctly (Date object or Timestamp)
    });
    return docRef.id;
  } catch (error) {
    console.error("Erro ao adicionar evento:", error);
    throw error;
  }
};

export const deleteCalendarEvent = async (eventId: string): Promise<void> => {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
  
    try {
      const eventRef = doc(db, "users", email, "events", eventId);
      await deleteDoc(eventRef);
    } catch (error) {
      console.error("Erro ao deletar evento:", error);
      throw error;
    }
  };

export const getDashboardMetrics = async (): Promise<{ brands: number, calendars: number, appointments: number }> => {
    const user = auth.currentUser;
    const email = getUserEmail();
    if (!user || !email) return { brands: 0, calendars: 0, appointments: 0 };

    try {
        // Count Brand Profiles
        const brandsColl = collection(db, "users", email, "brandProfiles");
        const brandsSnapshot = await getCountFromServer(brandsColl);
        const brandsCount = brandsSnapshot.data().count;

        // Count Projects (Calendars)
        // Projects are now in a flat collection: users/{email}/projects
        const projectsColl = collection(db, "users", email, "projects");
        const projectsSnapshot = await getCountFromServer(projectsColl);
        const projectsCount = projectsSnapshot.data().count;

        // Count Tasks (Appointments) - Pending only
        const tasksColl = collection(db, "users", email, "tasks");
        const tasksQuery = query(tasksColl, where("completed", "==", false));
        const tasksSnapshot = await getCountFromServer(tasksQuery);
        const tasksCount = tasksSnapshot.data().count;

        return {
            brands: brandsCount,
            calendars: projectsCount,
            appointments: tasksCount
        };

    } catch (error) {
        console.error("Erro ao buscar métricas:", error);
        return { brands: 0, calendars: 0, appointments: 0 };
    }
};

export const getRecentProjects = async (limitCount: number = 5): Promise<(Project & { clientName: string })[]> => {
    const user = auth.currentUser;
    const email = getUserEmail();
    if (!user || !email) return [];

    try {
        // Again, without Collection Group Query, we have to iterate.
        // For MVP, let's fetch clients, then fetch their recent projects, and sort in memory.
        const clientsColl = collection(db, "users", email, "clients");
        const clientsSnapshot = await getDocs(clientsColl);
        
        let allProjects: (Project & { clientName: string, createdAtDate: number })[] = [];

        const promises = clientsSnapshot.docs.map(async (clientDoc) => {
            const clientData = clientDoc.data();
            const projectsRef = collection(db, "users", email, "clients", clientDoc.id, "projects");
            const q = query(projectsRef, orderBy("createdAt", "desc"), limit(limitCount));
            const snap = await getDocs(q);
            
            snap.docs.forEach(doc => {
                const data = doc.data();
                allProjects.push({
                    id: doc.id,
                    ...data,
                    clientName: clientData.name,
                    createdAtDate: data.createdAt?.toMillis() || 0
                } as any);
            });
        });

        await Promise.all(promises);

        // Sort by date desc and take top N
        return allProjects
            .sort((a, b) => b.createdAtDate - a.createdAtDate)
            .slice(0, limitCount);

    } catch (error) {
        console.error("Erro ao buscar projetos recentes:", error);
        return [];
    }
  };