// a/src/providers/auth-provider.tsx

'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase/firebaseConfig";

export interface UserUsage {
  projects_created_this_month: number;
  calendars_generated_this_month: number;
  images_generated_this_month: number;
  last_reset: any; // Timestamp or Date
}

// Define the UserProfile interface based on Firestore schema
export interface UserProfile {
  uid: string;
  email: string;
  name?: string; // Mantido para compatibilidade
  name_user?: string; // Mantido para compatibilidade
  firstName?: string;
  lastName?: string;
  nome?: string;
  cargo?: string;
  role?: 'designer' | 'social media' | 'estrategista' | 'account' | 'head' | 'master' | 'client_user' | string;
  access_level?: 'collaborator' | 'squad_adm' | 'adm_master' | 'client_user';
  squad_name?: string;
  status_user?: 'ativo' | 'inativo';
  periodo_ativo?: '90D' | '180D' | '365D';
  
  // Controle de Encerramento
  id_inativo?: 'solicitou demissão' | 'desligado';
  nps_colaborador?: 'violação da cultura' | 'bom' | 'ótimo' | 'ruim';

  // Monitoramento de Limites
  usage?: UserUsage;

  // Campos de Cliente
  nome_empresa?: string;
  responsavel?: string;
  status_cliente?: 'ativo' | 'inativo';
  plan_partner?: 'social media' | 'criativos ads' | 'estrategia';
  plan: 'adm' | 'user';
  content: number;
  images: number;
  images_adc: number;
  brandProfiles: number;
  subscriptionStatus?: 'active' | 'inactive' | 'canceled' | 'pending' | 'upgrade_approved';
  createdAt: any;
  updatedAt?: any;
  lastUpgradeTitle?: string;
  lastUpgradeQuantity?: number;
  meta_integration?: {
      access_token?: string;
      default_ad_account_id?: string;
      default_ad_account_name?: string;
      default_business_manager_id?: string;
      default_business_manager_name?: string;
      default_pixel_id?: string;
      conversion_token?: string;
      pixel_configs?: Array<{
          id: string;
          name: string;
          token: string;
      }>;
  };
  defaultModelAi?: 'gemini-3.5-flash' | 'openai-4.5';
  onboarding_completed?: boolean;
  "onb_manual-id"?: boolean;
}

type AuthContextType = {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  isLoading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser && firebaseUser.email) {
        // Subscribe to user profile changes in Firestore
        // This is efficient: it sets up one listener and updates automatically
        const unsubscribeFirestore = onSnapshot(
          doc(db, "users", firebaseUser.email.toLowerCase()),
          (doc) => {
            if (doc.exists()) {
              setUserProfile(doc.data() as UserProfile);
            } else {
              setUserProfile(null);
            }
            setIsLoading(false);
          },
          (error) => {
            console.error("Error fetching user profile:", error);
            setIsLoading(false);
          }
        );

        // Cleanup Firestore listener when auth state changes or component unmounts
        return () => unsubscribeFirestore();
      } else {
        setUserProfile(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const value = {
    user,
    userProfile,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
