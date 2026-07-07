import { functions, db } from "@/lib/firebase/firebaseConfig";
import { httpsCallable } from "firebase/functions";
import { collection, collectionGroup, getCountFromServer, query, where } from "firebase/firestore";

export interface DashboardStats {
  clientesAtivos: number;
  colaboradoresAtivos: number;
  imagensGeradas: number;
  calendariosGerados: number;
}

export const adminService = {
  addPartner: async (email: string, plan: string, durationDays: number, phone?: string) => {
    const addPartnerFn = httpsCallable(functions, 'addPartnerSaaS');
    const result = await addPartnerFn({ email, plan, durationDays, phone });
    return result.data;
  },

  getUsers: async () => {
    const getUsersFn = httpsCallable(functions, 'getAdminUsersSaaS');
    const result = await getUsersFn();
    return result.data as { users: any[] };
  },

  getStats: async () => {
    try {
      // 1. Clientes Ativos (coleção partners ou users com role client_user)
      let clientesAtivos = 0;
      try {
        const qClientes = query(collection(db, "partners"), where("status_partner", "==", "ativo"));
        const snapClientes = await getCountFromServer(qClientes);
        clientesAtivos = snapClientes.data().count;
      } catch (e) {
        // Fallback sem filtro
        const snapClientes = await getCountFromServer(collection(db, "partners"));
        clientesAtivos = snapClientes.data().count;
      }

      // 2. Colaboradores Ativos
      let colaboradoresAtivos = 0;
      try {
        const qColab = query(collection(db, "users"), where("status_user", "==", "ativo"));
        const snapColab = await getCountFromServer(qColab);
        colaboradoresAtivos = snapColab.data().count;
      } catch (e) {
        // Fallback sem filtro
        const snapColab = await getCountFromServer(collection(db, "users"));
        colaboradoresAtivos = snapColab.data().count;
      }

      // 3. Imagens Geradas (collectionGroup)
      let imagensGeradas = 0;
      try {
        const snapImagens = await getCountFromServer(collectionGroup(db, "generated_images"));
        imagensGeradas = snapImagens.data().count;
      } catch (e) {
        console.warn("Sem permissão ou índice para collectionGroup generated_images");
      }

      // 4. Calendários Gerados (Projetos de cronograma)
      let calendariosGerados = 0;
      try {
        const snapCalendarios = await getCountFromServer(collectionGroup(db, "projects"));
        calendariosGerados = snapCalendarios.data().count;
      } catch (e) {
        // Fallback para projetos root se não houver collectionGroup
        try {
          const snapCalendarios = await getCountFromServer(collection(db, "projects"));
          calendariosGerados = snapCalendarios.data().count;
        } catch (err) {}
      }

      return {
        clientesAtivos,
        colaboradoresAtivos,
        imagensGeradas,
        calendariosGerados
      };
    } catch (err) {
      console.error("Failed to fetch native stats:", err);
      return { clientesAtivos: 0, colaboradoresAtivos: 0, imagensGeradas: 0, calendariosGerados: 0 };
    }
  },

  getPreviews: async () => {
    const getPreviewsFn = httpsCallable(functions, 'getAdminPreviewsSaaS');
    const result = await getPreviewsFn();
    const data = result.data as { previews: any[] };
    return data.previews || [];
  },

  exportToSheets: async (spreadsheetId: string, startDate?: string, endDate?: string) => {
    const exportFn = httpsCallable(functions, 'exportToSheetsSaaS');
    const result = await exportFn({ spreadsheetId, startDate, endDate });
    return result.data;
  },

  getPurchases: async () => {
    const getPurchasesFn = httpsCallable(functions, 'getAdminPurchasesSaaS');
    const result = await getPurchasesFn();
    return result.data as { purchases: any[] };
  },

  getSubscriptions: async () => {
    const getSubscriptionsFn = httpsCallable(functions, 'getAdminSubscriptionsSaaS');
    const result = await getSubscriptionsFn();
    return result.data as { subscriptions: any[] };
  },

  async updatePurchaseStatus(purchaseId: string, status: string, templateId?: string) {
    const updatePurchaseStatusSaaS = httpsCallable(functions, 'updatePurchaseStatusSaaS');
    const response = await updatePurchaseStatusSaaS({ purchaseId, status, templateId });
    return response.data;
  },

  async sendAgencyInvite(email: string, agencyName: string) {
    const fn = httpsCallable(functions, 'inviteAgency');
    const response = await fn({ email, agencyName });
    return response.data;
  },

  getAgencyLeads: async () => {
    const getLeadsFn = httpsCallable(functions, 'getAdminAgencyLeadsSaaS');
    const result = await getLeadsFn();
    return result.data as { leads: any[] };
  },

  async updateAgencyLeadStatus(email: string, manualStatus: string) {
      const updateStatusFn = httpsCallable(functions, 'updateAgencyLeadStatusSaaS');
      const response = await updateStatusFn({ email, manualStatus });
      return response.data;
  },

  exportUTMs: async (startDate?: string, endDate?: string) => {
    const exportFn = httpsCallable(functions, 'exportUTMsToSheetsSaaS');
    const result = await exportFn({ startDate, endDate });
    return result.data;
  },

  exportPurchases: async (startDate?: string, endDate?: string) => {
    const exportFn = httpsCallable(functions, 'exportPurchasesToSheetsSaaS');
    const result = await exportFn({ startDate, endDate });
    return result.data;
  },

  exportSubscriptions: async (startDate?: string, endDate?: string) => {
    const exportFn = httpsCallable(functions, 'exportSubscriptionsToSheetsSaaS');
    const result = await exportFn({ startDate, endDate });
    return result.data;
  },

  getUtmStats: async (startDate?: string, endDate?: string) => {
    const fn = httpsCallable(functions, 'getUtmStatsDataSaaS');
    const result = await fn({ startDate, endDate });
    return result.data as { success: boolean; count: number; data: any[] };
  },

  sendLeadInvite: async (data: { name: string; email: string; phone?: string; purchaseDate?: string; specialty?: string; templateId?: string }) => {
      const fn = httpsCallable(functions, 'sendInviteLeadsSaaS');
      const result = await fn(data);
      return result.data;
  },

  getLeads: async () => {
      const fn = httpsCallable(functions, 'getAdminLeadsSaaS');
      const result = await fn();
      return result.data as { users: any[] }; // returns { users: [...] }
  },

  updateLeadStatus: async (email: string, manualStatus: string) => {
      const fn = httpsCallable(functions, 'updateLeadsStatusSaaS');
      const result = await fn({ email, manualStatus });
      return result.data;
  },

  importAgencyLeads: async (leads: any[]) => {
      const fn = httpsCallable(functions, 'importAgencyLeadsSaaS');
      const result = await fn({ leads });
      return result.data as { success: boolean; count: number; errors: number; message: string };
  },

  sendCollaboratorInvite: async (data: { email: string; firstName: string; lastName?: string; squad: string; role: string; accessLevel: string; periodoAtivo?: string }) => {
    const fn = httpsCallable(functions, 'inviteCollaborator');
    const result = await fn(data);
    return result.data;
  },
  
  registerMasterAdmin: async (data: { email: string; firstName: string; lastName?: string; cargo: string; masterToken: string }) => {
    const fn = httpsCallable(functions, 'registerMasterAdmin');
    const result = await fn(data);
    return result.data;
  },

  sendPartnerCredential: async (data: { partnerId: string; email: string; name: string; periodoAtivo?: string }) => {
    const fn = httpsCallable(functions, 'invitePartnerCredential');
    const result = await fn(data);
    return result.data;
  }
};
