"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase/firebaseConfig";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";

export interface PartnerData {
  id: string;
  nome_empresa: string;
  nome_cliente?: string;
  responsavel: string;
  email_contato: string;
  plano: string;
  status_partner: string;
  squad_name: string;
}

interface PartnerContextType {
  availableProjects: PartnerData[];
  activePartner: PartnerData | null;
  activePartnerId: string | null;
  setActivePartnerId: (id: string) => void;
  loading: boolean;
}

const PartnerContext = createContext<PartnerContextType>({
  availableProjects: [],
  activePartner: null,
  activePartnerId: null,
  setActivePartnerId: () => {},
  loading: true,
});

export const usePartnerContext = () => useContext(PartnerContext);

export function PartnerProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [availableProjects, setAvailableProjects] = useState<PartnerData[]>([]);
  const [activePartnerId, setActivePartnerIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize and validate access
  useEffect(() => {
    const fetchAccess = async () => {
      const user = auth.currentUser;
      if (!user || !user.email) {
        setLoading(false);
        // Descomentar quando integrar totalmente
        // router.push("/partner/login");
        return;
      }

      try {
        const email = user.email.toLowerCase();
        const accessRef = doc(db, "access-partner", email);
        const accessSnap = await getDoc(accessRef);

        let projectsIds: string[] = [];
        
        if (accessSnap.exists()) {
          const data = accessSnap.data();
          projectsIds = data.projects || [];
        }

        // Se por algum motivo o cliente for um contato direto legado (email_contato)
        // que não está na coleção access-partner, podemos buscar fallback.
        if (projectsIds.length === 0) {
           const fallbackQ = query(collection(db, "partners"), where("email_contato", "==", email));
           const fallbackSnap = await getDocs(fallbackQ);
           fallbackSnap.forEach(doc => projectsIds.push(doc.id));
        }

        if (projectsIds.length === 0) {
          console.warn("Usuário não possui projetos atrelados.");
          setAvailableProjects([]);
          setLoading(false);
          return;
        }

        // Busca dados de cada parceiro
        const loadedProjects: PartnerData[] = [];
        for (const pid of projectsIds) {
          try {
            const pSnap = await getDoc(doc(db, "partners", pid));
            if (pSnap.exists()) {
               loadedProjects.push({ id: pSnap.id, ...pSnap.data() } as PartnerData);
            }
          } catch (err) {
             console.warn("Erro ao buscar parceiro " + pid, err);
          }
        }

        if (loadedProjects.length > 0) {
           setAvailableProjects(loadedProjects);
           
           // Restaurar último parceiro acessado ou pegar o primeiro
           const savedId = localStorage.getItem("activePartnerId");
           if (savedId && loadedProjects.find(p => p.id === savedId)) {
             setActivePartnerIdState(savedId);
           } else {
             setActivePartnerIdState(loadedProjects[0].id);
             localStorage.setItem("activePartnerId", loadedProjects[0].id);
           }
        } else {
           setAvailableProjects([]);
        }
      } catch (err) {
        console.error("Erro na validação do portal do parceiro:", err);
      } finally {
        setLoading(false);
      }
    };

    // Só dispara se autenticação já estiver resolvida pelo onAuthStateChanged
    // Como simplificação, estamos chamando direto, mas idealmente seria observando o auth state.
    // Vamos usar um timeout pequeno para esperar o SDK inicializar o current user caso seja page reload
    const timer = setTimeout(() => {
        fetchAccess();
    }, 1000); // 1s wait para o firebase auth

    return () => clearTimeout(timer);
  }, []);

  const setActivePartnerId = (id: string) => {
    setActivePartnerIdState(id);
    localStorage.setItem("activePartnerId", id);
  };

  const activePartner = availableProjects.find(p => p.id === activePartnerId) || null;

  return (
    <PartnerContext.Provider value={{
      availableProjects,
      activePartner,
      activePartnerId,
      setActivePartnerId,
      loading
    }}>
      {children}
    </PartnerContext.Provider>
  );
}
