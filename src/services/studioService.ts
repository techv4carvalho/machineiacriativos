import { db, auth } from '../lib/firebase/firebaseConfig';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  doc, 
  getDoc, 
  updateDoc, 
  setDoc,
  deleteDoc,
  Timestamp,
  orderBy,
  getCountFromServer,
  onSnapshot,
  increment
} from 'firebase/firestore';
import { BrandProfile, Project, GeneratedImage, CalendarEvent } from '../types';
import { ACCESS_LIMITS, AccessLevel } from '../lib/constants';

// Helper to get user email safely
const getUserEmail = () => {
  const user = auth.currentUser;
  if (!user || !user.email) return null;
  return user.email.toLowerCase();
};

const getUserData = async (email: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', email.toLowerCase()));
    if (userDoc.exists()) return userDoc.data();

    const authEmail = auth.currentUser?.email;
    if (authEmail && authEmail.toLowerCase() === email.toLowerCase()) {
      const caseDoc = await getDoc(doc(db, 'users', authEmail));
      if (caseDoc.exists()) return caseDoc.data();
    }

    const q = query(collection(db, 'users'), where('email', '==', email.toLowerCase()));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return snapshot.docs[0].data();
  } catch (err) {
    console.error("Error fetching user data safely:", err);
  }
  return null;
};

const getSquadMemberEmails = async (squadName: string, currentUserEmail: string): Promise<string[]> => {
  const emails = [currentUserEmail.toLowerCase()];
  if (!squadName) return emails;
  try {
    const q = collection(db, 'squads', squadName, 'members');
    const snapshot = await getDocs(q);
    snapshot.forEach(doc => {
      const memberEmail = doc.id.toLowerCase();
      if (!emails.includes(memberEmail)) {
        emails.push(memberEmail);
      }
    });
  } catch (err) {
    console.error("Error fetching squad members from subcollection:", err);
  }
  return emails;
};


const incrementUsage = async (email: string, field: 'projects_created_this_month' | 'calendars_generated_this_month' | 'images_generated_this_month') => {
  try {
    const userRef = doc(db, 'users', email);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const data = userDoc.data();
      const usage = data.usage || {
        projects_created_this_month: 0,
        calendars_generated_this_month: 0,
        images_generated_this_month: 0,
        last_reset: Timestamp.now()
      };

      // Check if we need to reset (new month)
      const lastReset = usage.last_reset?.toDate?.() || new Date(0);
      const now = new Date();
      if (lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
        usage.projects_created_this_month = 0;
        usage.calendars_generated_this_month = 0;
        usage.images_generated_this_month = 0;
        usage.last_reset = Timestamp.now();
      }

      usage[field] = (usage[field] || 0) + 1;
      
      await updateDoc(userRef, { usage });
    }
  } catch (error) {
    console.error(`Error incrementing usage for ${field}:`, error);
  }
};

export const studioService = {
  async updateUserProfile(email: string, data: any) {
    try {
      const userRef = doc(db, 'users', email.toLowerCase());
      await updateDoc(userRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  async analyzeProductWithAI(imageBase64: string, mimeType: string, productName: string): Promise<any> {
    try {
      const { httpsCallable } = await import('firebase/functions');
      const { functions } = await import('../lib/firebase/firebaseConfig');
      const analyzeProductImage = httpsCallable(functions, 'analyzeProductImage');
      const result = await analyzeProductImage({ imageBase64, mimeType, productName });
      return (result.data as any).spec;
    } catch (error) {
      console.error('Error analyzing product with AI:', error);
      throw error;
    }
  },

  async analyzeLogoWithAI(imageBase64: string, mimeType: string): Promise<any> {
    try {
      const { httpsCallable } = await import('firebase/functions');
      const { functions } = await import('../lib/firebase/firebaseConfig');
      const analyzeLogoImage = httpsCallable(functions, 'analyzeLogoImage');
      const result = await analyzeLogoImage({ imageBase64, mimeType });
      return (result.data as any).spec;
    } catch (error) {
      console.error('Error analyzing logo with AI:', error);
      throw error;
    }
  },


  async getGeneratedImageGroups(partnerId: string): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'generated_images'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const groupsMap = new Map<string, any>();
      
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.groupId) {
          const groupId = String(data.groupId);
          if (!groupsMap.has(groupId)) {
            groupsMap.set(groupId, {
              groupId: groupId,
              postName: data.postName || data['post-name'] || data.post_name || groupId,
              createdAt: data.createdAt,
              isCarousel: data.isCarousel || false,
              modelUsed: data.modelUsed,
              images: []
            });
          }
          if (data.postName || data['post-name'] || data.post_name) {
             groupsMap.get(groupId).postName = data.postName || data['post-name'] || data.post_name;
          }
          groupsMap.get(groupId).images.push({
            id: doc.id,
            url: data.url,
            storagePath: data.storagePath,
            sequenceIndex: data.sequenceIndex || 0,
            originalPrompt: data.originalPrompt,
            refinedPrompt: data.refinedPrompt
          });
        }
      });
      
      const groups = Array.from(groupsMap.values());
      groups.forEach(g => {
        g.images.sort((a: any, b: any) => a.sequenceIndex - b.sequenceIndex);
      });
      
      return groups;
    } catch (error) {
      console.error('Error getting generated image groups:', error);
      return [];
    }
  },

  async saveStyleDesign(partnerId: string, styleName: string, styleSpec: string): Promise<string> {
    try {
      const email = getUserEmail();
      if (!email) throw new Error('Usuário não autenticado');

      let colRef;
      if (partnerId && partnerId !== 'uso-pessoal') {
        colRef = collection(db, 'partners', partnerId, 'brandProfiles', 'main', 'config', 'visualIdentity', 'styleDesigns');
      } else {
        colRef = collection(db, 'users', email.toLowerCase(), 'styleDesigns');
      }

      const newStyleData = {
        name: styleName,
        styleSpec: styleSpec,
        createdAt: new Date().toISOString(),
        createdBy: email
      };

      const docRef = await addDoc(colRef, newStyleData);
      return docRef.id;
    } catch (error) {
      console.error('Erro ao salvar Style Design:', error);
      throw error;
    }
  },

  async getStyleDesigns(partnerId: string): Promise<any[]> {
    try {
      const email = getUserEmail();
      if (!email) return [];
      
      let colRef;
      if (partnerId && partnerId !== 'uso-pessoal') {
        colRef = collection(db, 'partners', partnerId, 'brandProfiles', 'main', 'config', 'visualIdentity', 'styleDesigns');
      } else {
        colRef = collection(db, 'users', email.toLowerCase(), 'styleDesigns');
      }

      const q = query(colRef, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      
      return snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar Style Designs:', error);
      return [];
    }
  },

  async getBrandProfile(profileId: string, partnerId?: string, creatorEmail?: string): Promise<BrandProfile | null> {
    const email = getUserEmail();
    if (!email) return null;

    try {
      let docRef;
      if (partnerId) {
        docRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId);
      } else {
        const targetEmail = creatorEmail || email;
        docRef = doc(db, 'users', targetEmail.toLowerCase(), 'brandProfiles', profileId);
      }
      
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          partnerId: partnerId,
          ...data,
          createdAt: (data.createdAt as Timestamp).toDate(),
          updatedAt: (data.updatedAt as Timestamp).toDate(),
        } as BrandProfile;
      }
      return null;
    } catch (error) {
      console.error('Error getting brand profile:', error);
      throw error;
    }
  },

  // Brand Profiles
  async createBrandProfile(userId: string, email: string, data: Omit<BrandProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, partnerId?: string) {
    try {
      const userEmail = email.toLowerCase();
      
      // 1. Check Access Limits
      try {
        const userDoc = await getDoc(doc(db, 'users', userEmail));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const accessLevel = (userData.access_level || 'collaborator') as AccessLevel;
          const limits = ACCESS_LIMITS[accessLevel] || ACCESS_LIMITS.collaborator;
          
          const usage = userData.usage || {};
          const currentCount = usage.projects_created_this_month || 0;

          if (currentCount >= limits.projects && accessLevel !== 'adm_master') {
             throw new Error(`Limite atingido: Seu plano permite apenas ${limits.projects} projetos.`);
          }
        }
      } catch (e: any) {
        if (e.message?.includes('Limite atingido')) throw e;
        console.warn("Could not check project limits, proceeding:", e);
      }

      // 2. Determine target collection (Partner or User)
      // If partnerId is provided, we use the new structure with 'main' as default ID
      if (partnerId) {
        const docRef = doc(db, 'partners', partnerId, 'brandProfiles', 'main');
        await setDoc(docRef, {
          ...data,
          userId: userEmail,
          partnerId: partnerId,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        // Increment Usage
        await incrementUsage(userEmail, 'projects_created_this_month');
        return 'main';
      }

      // Fallback/Legacy: Create Profile in User Subcollection
      const docRef = await addDoc(collection(db, 'users', userEmail, 'brandProfiles'), {
        ...data,
        userId: userEmail, 
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      // 3. Increment Usage
      await incrementUsage(userEmail, 'projects_created_this_month');

      return docRef.id;
    } catch (error) {
      console.error('Error creating brand profile:', error);
      throw error;
    }
  },

  async updateBrandProfile(userId: string, email: string, profileId: string, data: Partial<BrandProfile>, partnerId?: string) {
    try {
      const userEmail = email.toLowerCase();
      let docRef;

      if (partnerId) {
        docRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId);
      } else {
        docRef = doc(db, 'users', userEmail, 'brandProfiles', profileId);
      }
      
      // Use setDoc with merge:true to be more resilient (upsert logic)
      await setDoc(docRef, {
        ...data,
        userId: userEmail,
        partnerId: partnerId || null,
        updatedAt: Timestamp.now(),
      }, { merge: true });
      
      return profileId;
    } catch (error) {
      console.error('Error updating brand profile:', error);
      throw error;
    }
  },

  async getBrandProfiles(userId: string, userProfile?: any): Promise<BrandProfile[]> {
    const email = getUserEmail();
    if (!email) return [];

    try {
      let allProfiles: BrandProfile[] = [];

      // 1. Fetch from partners (New Flow)
      // Check user access level to determine visibility
      const userData = userProfile || await getUserData(email) || {};
      const accessLevel = userData.access_level || 'collaborator';
      const role = userData.role;
      const squadName = userData.squad_name;

      let partnersSnapshot;
      const partnersRef = collection(db, 'partners');

      if (accessLevel === 'adm_master') {
        partnersSnapshot = await getDocs(query(partnersRef));
      } else if (accessLevel === 'squad_adm' || role === 'head') {
        let emails = [email];
        if (squadName) {
          emails = await getSquadMemberEmails(squadName, email);
        }
        
        const q1 = query(partnersRef, where('squad_name', '==', squadName));
        const snap1 = await getDocs(q1);

        let snap2Docs: any[] = [];
        if (emails.length > 0) {
          const q2 = query(partnersRef, where('created_by', 'in', emails.slice(0, 30)));
          const snap2 = await getDocs(q2);
          snap2Docs = snap2.docs;
        }

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2Docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      } else {
        const q1 = query(partnersRef, where('assigned_to', 'array-contains', email));
        const snap1 = await getDocs(q1);

        const q2 = query(partnersRef, where('created_by', '==', email));
        const snap2 = await getDocs(q2);

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2.docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      }

      for (const partnerDoc of partnersSnapshot.docs) {
        try {
          const bpQuery = query(
            collection(db, 'partners', partnerDoc.id, 'brandProfiles'),
            orderBy('createdAt', 'desc')
          );
          const bpSnapshot = await getDocs(bpQuery);
          bpSnapshot.forEach(doc => {
            allProfiles.push({
              id: doc.id,
              partnerId: partnerDoc.id,
              ...doc.data(),
              createdAt: (doc.data().createdAt as Timestamp)?.toDate() || new Date(),
              updatedAt: (doc.data().updatedAt as Timestamp)?.toDate() || new Date(),
            } as BrandProfile);
          });
        } catch (bpErr) {
          console.warn(`Could not fetch brand profiles for partner ${partnerDoc.id}:`, bpErr);
        }
      }

      // 2. Fetch from user subcollection (Legacy Flow / Personal)
      let emailsToFetch = [email];
      if ((accessLevel === 'squad_adm' || role === 'head') && squadName) {
        emailsToFetch = await getSquadMemberEmails(squadName, email);
      }

      for (const uEmail of emailsToFetch) {
        try {
          const userBpQuery = query(
            collection(db, 'users', uEmail, 'brandProfiles'), 
            orderBy('createdAt', 'desc')
          );
          const userBpSnapshot = await getDocs(userBpQuery);
          userBpSnapshot.forEach(doc => {
            // Avoid duplicates if already found in partners
            if (!allProfiles.find(p => p.id === doc.id)) {
              allProfiles.push({
                id: doc.id,
                ...doc.data(),
                createdAt: (doc.data().createdAt as Timestamp)?.toDate() || new Date(),
                updatedAt: (doc.data().updatedAt as Timestamp)?.toDate() || new Date(),
              } as BrandProfile);
            }
          });
        } catch (ubpErr) {
          console.warn(`Could not fetch brand profiles for user ${uEmail}:`, ubpErr);
        }
      }

      return allProfiles.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting brand profiles:', error);
      throw error;
    }
  },

  async getBrandProfilesByPartner(partnerId: string): Promise<BrandProfile[]> {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'brandProfiles'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        partnerId: partnerId,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp).toDate(),
        updatedAt: (doc.data().updatedAt as Timestamp).toDate(),
      } as BrandProfile));
    } catch (error) {
      console.error('Error getting brand profiles by partner:', error);
      return [];
    }
  },

  async getPartnerById(partnerId: string): Promise<any> {
    try {
      const docRef = doc(db, 'partners', partnerId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...(docSnap.data() as any) };
      }
      return null;
    } catch (error) {
      console.error('Error getting partner:', error);
      return null;
    }
  },

  async getAssignedPartners(userProfile: any): Promise<{id: string, nome_empresa: string}[]> {
    const email = getUserEmail();
    if (!email || !userProfile) return [];

    try {
      let partnersSnapshot;
      const partnersRef = collection(db, 'partners');
      const accessLevel = userProfile.access_level || 'collaborator';
      const role = userProfile.role;
      const squadName = userProfile.squad_name;

      if (accessLevel === 'adm_master') {
        partnersSnapshot = await getDocs(query(partnersRef));
      } else if (accessLevel === 'squad_adm' || role === 'head') {
        let emails = [email];
        if (squadName) {
          emails = await getSquadMemberEmails(squadName, email);
        }
        
        const q1 = query(partnersRef, where('squad_name', '==', squadName));
        const snap1 = await getDocs(q1);

        let snap2Docs: any[] = [];
        if (emails.length > 0) {
          const q2 = query(partnersRef, where('created_by', 'in', emails.slice(0, 30)));
          const snap2 = await getDocs(q2);
          snap2Docs = snap2.docs;
        }

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2Docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      } else {
        const q1 = query(partnersRef, where('assigned_to', 'array-contains', email));
        const snap1 = await getDocs(q1);

        const q2 = query(partnersRef, where('created_by', '==', email));
        const snap2 = await getDocs(q2);

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2.docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      }

      const results = partnersSnapshot.docs.map(doc => ({
        id: doc.id,
        nome_empresa: doc.data().nome_empresa || "Sem Nome"
      }));

      return results.sort((a, b) => a.nome_empresa.localeCompare(b.nome_empresa));
    } catch (error) {
      console.error('Error getting assigned partners:', error);
      return [];
    }
  },

  async initializePartnerWithProfile(partnerData: any): Promise<string> {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");

    try {
      // 1. Generate slug/id for the partner
      const partnerId = partnerData.nome_empresa.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Date.now().toString().slice(-4);
      const partnerRef = doc(db, "partners", partnerId);
      
      // 2. Create Partner Document
      await setDoc(partnerRef, {
        ...partnerData,
        id: partnerId,
        responsavel: partnerData.responsavel || email, 
        created_by: email,
        assigned_to: [email],
        createdAt: Timestamp.now(),
      });

      // 3. Initialize members subcollection (Spec: Team Management)
      // Add the creator as the first member (Owner)
      const memberRef = doc(db, "partners", partnerId, "members", email.replace('.', '_'));
      await setDoc(memberRef, {
        email: email,
        role: 'owner',
        addedAt: Timestamp.now()
      });

      // 4. Initialize Brand Profile 'main' (Spec 5.C.3)
      const brandProfileRef = doc(db, "partners", partnerId, "brandProfiles", "main");
      await setDoc(brandProfileRef, {
        name: partnerData.nome_empresa,
        userId: email,
        partnerId: partnerId,
        status: 'pending_setup',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      return partnerId;
    } catch (error) {
      console.error("Error initializing partner with profile:", error);
      throw error;
    }
  },

  async addPartnerMember(partnerId: string, memberEmail: string, role: string = 'member') {
    try {
      const email = memberEmail.toLowerCase();
      // 1. Add to members subcollection
      const memberRef = doc(db, "partners", partnerId, "members", email.replace('.', '_'));
      await setDoc(memberRef, {
        email,
        role,
        addedAt: Timestamp.now()
      });

      // 2. Sync with assigned_to array in parent doc for security rules compatibility
      const partnerRef = doc(db, "partners", partnerId);
      const partnerDoc = await getDoc(partnerRef);
      if (partnerDoc.exists()) {
        const data = partnerDoc.data();
        const assignedTo = data.assigned_to || [];
        if (!assignedTo.includes(email)) {
          await setDoc(partnerRef, {
            assigned_to: [...assignedTo, email]
          }, { merge: true });
        }
      }
      return true;
    } catch (error) {
      console.error("Error adding partner member:", error);
      throw error;
    }
  },

  async removePartnerMember(partnerId: string, memberEmail: string) {
    try {
      const email = memberEmail.toLowerCase();
      // 1. Remove from members subcollection
      const memberRef = doc(db, "partners", partnerId, "members", email.replace('.', '_'));
      await deleteDoc(memberRef);

      // 2. Remove from assigned_to array in parent doc
      const partnerRef = doc(db, "partners", partnerId);
      const partnerDoc = await getDoc(partnerRef);
      if (partnerDoc.exists()) {
        const data = partnerDoc.data();
        const assignedTo = data.assigned_to || [];
        const newAssignedTo = assignedTo.filter((e: string) => e !== email);
        await setDoc(partnerRef, {
          assigned_to: newAssignedTo
        }, { merge: true });
      }
      return true;
    } catch (error) {
      console.error("Error removing partner member:", error);
      throw error;
    }
  },

  async getPartnerMembers(partnerId: string): Promise<any[]> {
    try {
      const q = query(collection(db, "partners", partnerId, "members"), orderBy("addedAt", "asc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error getting partner members:", error);
      return [];
    }
  },

  async getStyleGuides(partnerId: string): Promise<any[]> {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'styleGuides'), 
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error getting style guides:', error);
      return [];
    }
  },

  async createStyleGuide(partnerId: string, data: any) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
    try {
      const docRef = await addDoc(collection(db, 'partners', partnerId, 'styleGuides'), {
        ...data,
        userId: email,
        partnerId: partnerId,
        createdAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating style guide:', error);
      throw error;
    }
  },




  // Projects
  async createProject(userId: string, email: string, data: Omit<Project, 'id' | 'userId' | 'createdAt' | 'status'>, partnerId?: string) {
    try {
      const userEmail = email.toLowerCase();

      // 1. Check Access Limits
      try {
        const userDoc = await getDoc(doc(db, 'users', userEmail));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const accessLevel = (userData.access_level || 'collaborator') as AccessLevel;
          const limits = ACCESS_LIMITS[accessLevel] || ACCESS_LIMITS.collaborator;
          
          const usage = userData.usage || {};
          const currentCount = usage.calendars_generated_this_month || 0;

          if (currentCount >= limits.calendars && accessLevel !== 'adm_master') {
             throw new Error(`Limite atingido: Seu plano permite apenas ${limits.calendars} calendário(s) por mês.`);
          }
        }
      } catch (e: any) {
        if (e.message?.includes('Limite atingido')) throw e;
        console.warn("Could not check calendar limits, proceeding:", e);
      }

      // 2. Create Project in Target Collection
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );

      let userSquadName = '';
      try {
        const userDoc = await getDoc(doc(db, 'users', userEmail));
        if (userDoc.exists()) {
          userSquadName = userDoc.data().squad_name || '';
        }
      } catch (e) {}

      let docRef;
      if (partnerId) {
        docRef = await addDoc(collection(db, 'partners', partnerId, 'projects'), {
          ...cleanData,
          userId: userEmail, 
          created_by: userEmail,
          squad_name: userSquadName,
          partnerId: partnerId,
          status: 'active',
          internalApprovalStatus: 'draft',
          clientApprovalStatus: 'none',
          createdAt: Timestamp.now(),
        });

        // 2b. Increment monthly folder count for this partner
        const now = new Date();
        const monthKey = `${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;
        try {
          const partnerRef = doc(db, 'partners', partnerId);
          await updateDoc(partnerRef, {
            [`monthlyFolderCounts.${monthKey}`]: increment(1)
          });
        } catch (e) {
          console.error('Error incrementing monthly folder count:', e);
        }
        
      } else {
        docRef = await addDoc(collection(db, 'users', userEmail, 'projects'), {
          ...cleanData,
          userId: userEmail, 
          created_by: userEmail,
          squad_name: userSquadName,
          status: 'active',
          createdAt: Timestamp.now(),
        });
      }

      // 3. Increment Usage
      await incrementUsage(userEmail, 'calendars_generated_this_month');

      return docRef.id;
    } catch (error) {
      console.error('Error creating project:', error);
      throw error;
    }
  },

  async updateProject(projectId: string, data: Partial<Project>, partnerId?: string) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");

    try {
      let docRef;
      if (partnerId) {
        docRef = doc(db, 'partners', partnerId, 'projects', projectId);
      } else {
        docRef = doc(db, 'users', email, 'projects', projectId);
      }
      
      await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });
      return projectId;
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  },

  async updateProjectApprovalStatus(
    projectId: string, 
    partnerId: string | undefined, 
    type: 'internal' | 'client', 
    status: string, 
    feedback?: string
  ) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");

    try {
      let docRef;
      if (partnerId) {
        docRef = doc(db, 'partners', partnerId, 'projects', projectId);
      } else {
        docRef = doc(db, 'users', email, 'projects', projectId);
      }

      const updateData: any = {
        updatedAt: Timestamp.now(),
      };

      if (type === 'internal') {
        updateData.internalApprovalStatus = status;
      } else {
        updateData.clientApprovalStatus = status;
      }

      updateData.lastFeedback = feedback || '';
      updateData.lastReviewAt = Timestamp.now();
      updateData.lastReviewBy = email;

      await updateDoc(docRef, updateData);
      return true;
    } catch (error) {
      console.error('Error updating approval status:', error);
      throw error;
    }
  },

  async getProjects(userId: string, userProfile?: any): Promise<Project[]> {
    const email = getUserEmail();
    if (!email) return [];

    try {
      let allProjects: Project[] = [];

      // 1. Fetch from partners (New Flow)
      // Check user access level to determine visibility
      const userData = userProfile || await getUserData(email) || {};
      const accessLevel = userData.access_level || 'collaborator';
      const role = userData.role;
      const squadName = userData.squad_name;

      let partnersSnapshot;
      const partnersRef = collection(db, 'partners');

      if (accessLevel === 'adm_master') {
        partnersSnapshot = await getDocs(query(partnersRef));
      } else if (accessLevel === 'squad_adm' || role === 'head') {
        let emails = [email];
        if (squadName) {
          emails = await getSquadMemberEmails(squadName, email);
        }
        
        const q1 = query(partnersRef, where('squad_name', '==', squadName));
        const snap1 = await getDocs(q1);

        let snap2Docs: any[] = [];
        if (emails.length > 0) {
          const q2 = query(partnersRef, where('created_by', 'in', emails.slice(0, 30)));
          const snap2 = await getDocs(q2);
          snap2Docs = snap2.docs;
        }

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2Docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      } else {
        const q1 = query(partnersRef, where('assigned_to', 'array-contains', email));
        const snap1 = await getDocs(q1);

        const q2 = query(partnersRef, where('created_by', '==', email));
        const snap2 = await getDocs(q2);

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2.docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      }

      for (const partnerDoc of partnersSnapshot.docs) {
        try {
          const pQuery = query(
            collection(db, 'partners', partnerDoc.id, 'projects'),
            orderBy('createdAt', 'desc')
          );
          const pSnapshot = await getDocs(pQuery);
          pSnapshot.forEach(docSnapshot => {
            const data = docSnapshot.data();
            let calendar = data.calendar;
            if (typeof calendar === 'string') {
                try {
                    calendar = JSON.parse(calendar);
                } catch (e) {
                    calendar = [];
                }
            }
            allProjects.push({
              id: docSnapshot.id,
              partnerId: partnerDoc.id,
              ...data,
              calendar,
              createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
            } as Project);
          });
        } catch (pErr) {
          console.warn(`Could not fetch projects for partner ${partnerDoc.id}:`, pErr);
        }
      }

      // 2. Fetch from user subcollection (Legacy Flow / Personal)
      let emailsToFetch = [email];
      if ((accessLevel === 'squad_adm' || role === 'head') && squadName) {
        emailsToFetch = await getSquadMemberEmails(squadName, email);
      }

      for (const uEmail of emailsToFetch) {
        try {
          const userProjectsQuery = query(
            collection(db, 'users', uEmail, 'projects'), 
            orderBy('createdAt', 'desc')
          );
          const userProjectsSnapshot = await getDocs(userProjectsQuery);
          userProjectsSnapshot.forEach(docSnapshot => {
            // Avoid duplicates if already found in partners
            if (!allProjects.find(p => p.id === docSnapshot.id)) {
              const data = docSnapshot.data();
              let calendar = data.calendar;
              if (typeof calendar === 'string') {
                  try {
                      calendar = JSON.parse(calendar);
                  } catch (e) {
                      calendar = [];
                  }
              }
              allProjects.push({
                id: docSnapshot.id,
                ...data,
                calendar,
                createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
              } as Project);
            }
          });
        } catch (uProjErr) {
          console.warn(`Could not fetch projects for user ${uEmail}:`, uProjErr);
        }
      }

      return allProjects.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting projects:', error);
      throw error;
    }
  },

  async getProjectsByPartner(partnerId: string, userEmail?: string): Promise<Project[]> {
    try {
      let q;
      if (partnerId === 'uso-pessoal' && userEmail) {
        q = query(
          collection(db, 'users', userEmail.toLowerCase(), 'projects'),
          orderBy('createdAt', 'desc')
        );
      } else {
        q = query(
          collection(db, 'partners', partnerId, 'projects'),
          orderBy('createdAt', 'desc')
        );
      }
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(docSnapshot => {
        const data = docSnapshot.data();
        let calendar = data.calendar;
        if (typeof calendar === 'string') {
          try { calendar = JSON.parse(calendar); } catch (e) { calendar = []; }
        }
        return {
          id: docSnapshot.id,
          ...data,
          calendar: calendar,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        } as Project;
      });
    } catch (error) {
      console.error('Error fetching projects for partner:', error);
      return [];
    }
  },

  async getProjectsByStatus(status: 'draft' | 'preview-cliente', userProfile?: any): Promise<Project[]> {
    const all = await this.getProjects("", userProfile);
    return all.filter(p => p.status === status);
  },

  async updateProjectStatus(projectId: string, partnerId: string, status: Project['status']) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'projects', projectId);
      await updateDoc(docRef, { 
        status,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating project status:', error);
      throw error;
    }
  },


  async getVisualIdentity(partnerId: string, profileId: string) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity');
      const snap = await getDoc(docRef);
      if (!snap.exists()) return null;

      const data = snap.data();

      // Fetch products from subcollection
      const productsRef = collection(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'products_models');
      const productsSnap = await getDocs(productsRef);
      const products: any[] = [];
      productsSnap.forEach(pDoc => {
        products.push({ id: pDoc.id, ...pDoc.data() });
      });
      data.products = products;

      // Fetch logo from subcollection
      const logoRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'logo_models', 'main');
      const logoSnap = await getDoc(logoRef);
      if (logoSnap.exists()) {
        const logoData = logoSnap.data();
        data.logo = logoData.base64 || '';
        data.logoSpec = logoData.spec || null;
      } else {
        data.logo = '';
        data.logoSpec = null;
      }

      return data;
    } catch (error) {
      console.error('Error getting visual identity:', error);
      return null;
    }
  },

  async updateVisualIdentity(partnerId: string, profileId: string, data: any) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity');
      const { products, logo, ...restData } = data; // Remove products and logo from main doc
      await setDoc(docRef, {
        ...restData,
        updatedAt: Timestamp.now()
      }, { merge: true });
    } catch (error) {
      console.error('Error updating visual identity:', error);
      throw error;
    }
  },

  async saveBrandLogo(partnerId: string, profileId: string, base64String: string, spec?: any) {
    try {
      const logoRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'logo_models', 'main');
      const payload: any = { base64: base64String, updatedAt: Timestamp.now() };
      if (spec) payload.spec = spec;
      await setDoc(logoRef, payload, { merge: true });
    } catch (error) {
      console.error('Error saving brand logo:', error);
      throw error;
    }
  },

  async removeBrandLogo(partnerId: string, profileId: string) {
    try {
      const logoRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'logo_models', 'main');
      await deleteDoc(logoRef);
    } catch (error) {
      console.error('Error removing brand logo:', error);
      throw error;
    }
  },

  async addProductModel(partnerId: string, profileId: string, product: any) {
    try {
      const productsRef = collection(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'products_models');
      await setDoc(doc(productsRef, product.id), product);
    } catch (error) {
      console.error('Error adding product model:', error);
      throw error;
    }
  },

  async removeProductModel(partnerId: string, profileId: string, productId: string) {
    try {
      const productRef = doc(db, 'partners', partnerId, 'brandProfiles', profileId, 'config', 'visualIdentity', 'products_models', productId);
      await deleteDoc(productRef);
    } catch (error) {
      console.error('Error removing product model:', error);
      throw error;
    }
  },

  async getHistoryProjects(userId: string, userProfile?: any): Promise<Project[]> {
    const email = getUserEmail();
    if (!email) return [];

    try {
      const userData = userProfile || await getUserData(email) || {};
      const accessLevel = userData.access_level || 'collaborator';
      const role = userData.role;
      const squadName = userData.squad_name;

      let emailsToFetch = [email];
      if ((accessLevel === 'squad_adm' || role === 'head') && squadName) {
        emailsToFetch = await getSquadMemberEmails(squadName, email);
      }

      let allProjects: Project[] = [];

      for (const uEmail of emailsToFetch) {
        try {
          const qProjects = query(
            collection(db, 'users', uEmail, 'projects_history'), 
            orderBy('createdAt', 'desc')
          );
          const projectsSnapshot = await getDocs(qProjects);
          projectsSnapshot.forEach(doc => {
            const data = doc.data();
            let calendar = data.calendar;
            if (typeof calendar === 'string') {
                try {
                    calendar = JSON.parse(calendar);
                } catch (e) {
                    console.warn('Failed to parse calendar string in service:', e);
                    calendar = [];
                }
            }
            allProjects.push({
                id: doc.id,
                ...data,
                calendar,
                createdAt: (data.createdAt as Timestamp).toDate(),
            } as Project);
          });
        } catch (uProjErr) {
          console.warn(`Could not fetch history projects for user ${uEmail}:`, uProjErr);
        }
      }

      return allProjects.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting history projects:', error);
      throw error;
    }
  },

  async getProjectById(projectId: string, partnerId?: string, creatorEmail?: string): Promise<Project | null> {
    const email = getUserEmail();
    if (!email) return null;

    try {
      let docRef;
      if (partnerId) {
        docRef = doc(db, 'partners', partnerId, 'projects', projectId);
      } else {
        const targetEmail = creatorEmail || email;
        docRef = doc(db, 'users', targetEmail.toLowerCase(), 'projects', projectId);
      }

      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        let calendar = data.calendar;
        if (typeof calendar === 'string') {
            try {
                calendar = JSON.parse(calendar);
            } catch (e) {
                console.warn('Failed to parse calendar string in service:', e);
                calendar = [];
            }
        }
        return {
          id: docSnap.id,
          partnerId: partnerId,
          ...data,
          calendar,
          createdAt: (data.createdAt as Timestamp).toDate(),
        } as Project;
      }
      return null;
    } catch (error) {
      console.error('Error getting project:', error);
      throw error;
    }
  },

  subscribeToProject(
    projectId: string, 
    callback: (project: Project | null) => void, 
    partnerId?: string,
    creatorEmail?: string
  ): () => void {
    const email = getUserEmail();
    if (!email) {
        callback(null);
        return () => {};
    }

    let docRef;
    if (partnerId) {
      docRef = doc(db, 'partners', partnerId, 'projects', projectId);
    } else {
      const targetEmail = creatorEmail || email;
      docRef = doc(db, 'users', targetEmail.toLowerCase(), 'projects', projectId);
    }
    
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        let calendar = data.calendar;
        if (typeof calendar === 'string') {
            try {
                calendar = JSON.parse(calendar);
            } catch (e) {
                console.warn('Failed to parse calendar string in service:', e);
                calendar = [];
            }
        }
        callback({
          id: docSnap.id,
          partnerId: partnerId,
          ...data,
          calendar,
          createdAt: (data.createdAt as Timestamp).toDate(),
        } as Project);
      } else {
        callback(null);
      }
    }, (error) => {
      console.error("Error subscribing to project:", error);
      callback(null);
    });
  },

  async getUserImages(userId: string, partnerId?: string, userProfile?: any): Promise<GeneratedImage[]> {
    const email = getUserEmail();
    if (!email) return [];

    try {
      let allImages: GeneratedImage[] = [];

      if (partnerId) {
        const q = query(
          collection(db, 'partners', partnerId, 'generated_images'),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.docs.forEach(doc => {
          allImages.push({
            id: doc.id,
            ...doc.data(),
            createdAt: (doc.data().createdAt as Timestamp).toDate(),
            styleName: doc.data().styleName || undefined
          } as GeneratedImage);
        });
      } else {
        // 1. Fetch from partners
        const userData = userProfile || await getUserData(email) || {};
        const accessLevel = userData.access_level || 'collaborator';
        const role = userData.role;
      const squadName = userData.squad_name;

      let partnersSnapshot;
      const partnersRef = collection(db, 'partners');

      if (accessLevel === 'adm_master') {
        partnersSnapshot = await getDocs(query(partnersRef));
      } else if (accessLevel === 'squad_adm' || role === 'head') {
        let emails = [email];
        if (squadName) {
          emails = await getSquadMemberEmails(squadName, email);
        }
        
        const q1 = query(partnersRef, where('squad_name', '==', squadName));
        const snap1 = await getDocs(q1);

        let snap2Docs: any[] = [];
        if (emails.length > 0) {
          const q2 = query(partnersRef, where('created_by', 'in', emails.slice(0, 30)));
          const snap2 = await getDocs(q2);
          snap2Docs = snap2.docs;
        }

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2Docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      } else {
        const q1 = query(partnersRef, where('assigned_to', 'array-contains', email));
        const snap1 = await getDocs(q1);

        const q2 = query(partnersRef, where('created_by', '==', email));
        const snap2 = await getDocs(q2);

        const partnerMap = new Map();
        snap1.docs.forEach(doc => partnerMap.set(doc.id, doc));
        snap2.docs.forEach(doc => partnerMap.set(doc.id, doc));

        partnersSnapshot = { docs: Array.from(partnerMap.values()) };
      }

      for (const partnerDoc of partnersSnapshot.docs) {
        try {
          const pQuery = query(
            collection(db, 'partners', partnerDoc.id, 'generated_images'),
            orderBy('createdAt', 'desc')
          );
          const pSnapshot = await getDocs(pQuery);
          pSnapshot.forEach(docSnapshot => {
            allImages.push({
              id: docSnapshot.id,
              ...docSnapshot.data(),
              createdAt: (docSnapshot.data().createdAt as Timestamp).toDate(),
            } as GeneratedImage);
          });
        } catch (imgErr) {
          console.warn(`Could not fetch images for partner ${partnerDoc.id}:`, imgErr);
        }
      }

      // 2. Fetch personal legacy images
      let emailsToFetch = [email];
      if ((accessLevel === 'squad_adm' || role === 'head') && squadName) {
        emailsToFetch = await getSquadMemberEmails(squadName, email);
      }

      for (const uEmail of emailsToFetch) {
        try {
          const legacyQuery = query(
            collection(db, 'users', uEmail, 'generated_images'),
            orderBy('createdAt', 'desc')
          );
          const legacySnapshot = await getDocs(legacyQuery);
          legacySnapshot.forEach(docSnapshot => {
            allImages.push({
              id: docSnapshot.id,
              ...docSnapshot.data(),
              createdAt: (docSnapshot.data().createdAt as Timestamp).toDate(),
            } as GeneratedImage);
          });
        } catch (uImgErr) {
          console.warn(`Could not fetch images for user ${uEmail}:`, uImgErr);
        }
      }
      } // Close else

      const groupedImagesMap = new Map<string, GeneratedImage>();

      // First, sort allImages so that within the same group, they are ordered by sequenceIndex ascending
      allImages.sort((a, b) => {
        const seqA = (a as any).sequenceIndex || 0;
        const seqB = (b as any).sequenceIndex || 0;
        if (seqA !== seqB) {
          return seqA - seqB; // ascending
        }
        return b.createdAt.getTime() - a.createdAt.getTime(); // fallback to newest first
      });

      allImages.forEach(img => {
        const groupId = (img as any).groupId;
        const isActuallyCarousel = (img as any).isCarousel === true;
        
        if (groupId && isActuallyCarousel) {
          const key = `group_${groupId}`;
          if (groupedImagesMap.has(key)) {
            const existing = groupedImagesMap.get(key)!;
            const existingUrls = Array.isArray(existing.url) ? existing.url : [existing.url];
            existing.url = [...existingUrls, img.url as string];
          } else {
            groupedImagesMap.set(key, { 
              ...img, 
              url: [img.url as string],
              isCarousel: true
            });
          }
        } else {
          groupedImagesMap.set(`single_${img.id}`, {
            ...img,
            isCarousel: false
          });
        }
      });

      const groupedResult = Array.from(groupedImagesMap.values());
      // Re-sort the final result by createdAt descending to show newest items at the top of history
      return groupedResult.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting user images:', error);
      return [];
    }
  },

  async getUserImagesCount(userId: string): Promise<number> {
    const email = getUserEmail();
    if (!email) return 0;

    try {
      const coll = collection(db, 'users', email, 'generated_images');
      const snapshot = await getCountFromServer(coll);
      return snapshot.data().count;
    } catch (error) {
      console.error('Error counting user images:', error);
      return 0;
    }
  },

  async getUserMonthlyImagesCount(userId: string): Promise<number> {
    const email = getUserEmail();
    if (!email) return 0;

    try {
      const userDoc = await getDoc(doc(db, 'users', email));
      if (userDoc.exists()) {
        const data = userDoc.data();
        // Check if reset is needed
        const usage = data.usage || {};
        const lastReset = usage.last_reset?.toDate?.() || new Date(0);
        const now = new Date();
        
        if (lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
          return 0;
        }
        
        return usage.images_generated_this_month || 0;
      }
      return 0;
    } catch (error) {
      console.error('Error getting monthly image count:', error);
      return 0;
    }
  },

  async incrementImageUsage(userId: string, partnerId?: string) {
    const email = getUserEmail();
    if (!email) return;
    await incrementUsage(email, 'images_generated_this_month');
  },

  async getDashboardMetrics(): Promise<{ brands: number, calendars: number, appointments: number }> {
    const email = getUserEmail();
    if (!email) return { brands: 0, calendars: 0, appointments: 0 };

    try {
      // 1. Count Brand Profiles (Legacy + Partners)
      // We can use the existing getBrandProfiles and just get the length, 
      // but a count query is more efficient if we do it separately.
      // However, since we need to aggregate from multiple partners, 
      // the simplest way for now is to use getBrandProfiles.
      const profiles = await this.getBrandProfiles(email);
      const brandsCount = profiles.length;

      // 2. Count Projects (Legacy + Partners)
      const projects = await this.getProjects(email);
      const projectsCount = projects.length;

      // 3. Count Appointments (Tasks are still in user subcollection for now)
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
      console.error("Error getting dashboard metrics from studioService:", error);
      return { brands: 0, calendars: 0, appointments: 0 };
    }
  },

  async getCalendarEvents(): Promise<CalendarEvent[]> {
    const email = getUserEmail();
    if (!email) return [];

    try {
      // For now, events are still in the user subcollection as per firebaseService.ts
      // But we prepare for partner-scoped events if needed.
      const q = query(
        collection(db, "users", email, "events"),
        orderBy("date", "asc")
      );
      const snapshot = await getDocs(q);
      const userEvents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CalendarEvent));

      // We could also aggregate project deadlines here if they should appear in the calendar
      // For now, let's keep it simple and just fetch from the primary events collection
      return userEvents;
    } catch (error) {
      console.error("Error getting calendar events from studioService:", error);
      return [];
    }
  },

  async syncPurchase(email: string): Promise<{ success: boolean; message: string; projectId?: string; brandProfileId?: string }> {
    try {
      const { functions } = await import('../lib/firebase/firebaseConfig');
      const { httpsCallable } = await import('firebase/functions');
      
      const syncPurchaseFn = httpsCallable(functions, 'syncPurchaseSaaS');
      const result = await syncPurchaseFn({ email });
      
      return result.data as any;
    } catch (error: any) {
      console.error('Error syncing purchase:', error);
      throw new Error(error.message || 'Erro ao sincronizar compra.');
    }
  },

  // Previews (Client Approval)
  async createPreview(partnerId: string, data: any) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
    try {
      const docRef = await addDoc(collection(db, 'partners', partnerId, 'previews'), {
        ...data,
        partnerId,
        createdBy: email,
        status: data.status || 'pending',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating preview:', error);
      throw error;
    }
  },

  async getPreviewsByPartner(partnerId: string) {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'previews'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate() || new Date(),
        updatedAt: (doc.data().updatedAt as Timestamp)?.toDate() || new Date(),
      }));
    } catch (error) {
      console.error('Error getting previews:', error);
      return [];
    }
  },

  async updatePreviewStatus(partnerId: string, previewId: string, status: string, feedback?: string) {
    const email = getUserEmail();
    try {
      const docRef = doc(db, 'partners', partnerId, 'previews', previewId);
      const updateData: any = {
        status,
        updatedAt: Timestamp.now(),
        lastReviewBy: email || 'unknown',
      };
      if (feedback !== undefined) {
        updateData.feedback = feedback;
      }
      await updateDoc(docRef, updateData);
      return true;
    } catch (error) {
      console.error('Error updating preview status:', error);
      throw error;
    }
  },

  async deletePreview(partnerId: string, previewId: string) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'previews', previewId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting preview:', error);
      throw error;
    }
  },

  // Favorites
  async createFavorite(partnerId: string, data: any) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
    try {
      const docRef = await addDoc(collection(db, 'partners', partnerId, 'favorites'), {
        ...data,
        partnerId,
        createdBy: email,
        createdAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating favorite:', error);
      throw error;
    }
  },

  async getFavoritesByPartner(partnerId: string) {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'favorites'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate() || new Date(),
      }));
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  },

  async deleteFavorite(partnerId: string, favoriteId: string) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'favorites', favoriteId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting favorite:', error);
      throw error;
    }
  },

  // Crono Previews
  async createCronoPreview(partnerId: string, data: any) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
    try {
      const editorialId = data.id_preview_feed;
      let colRef;
      if (editorialId) {
        colRef = collection(db, 'partners', partnerId, 'editorials', editorialId, 'editorial.planner');
      } else {
        colRef = collection(db, 'partners', partnerId, 'crono.preview');
      }
      
      const docRef = await addDoc(colRef, {
        ...data,
        partnerId,
        createdBy: email,
        createdAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating crono.preview:', error);
      throw error;
    }
  },

  // Editorials (Feed Journey Folders)
  async createEditorial(partnerId: string, data: { name: string, objetivo_feed: string, qnt_post: number }) {
    const email = getUserEmail();
    if (!email) throw new Error("Usuário não autenticado.");
    try {
      const docRef = await addDoc(collection(db, 'partners', partnerId, 'editorials'), {
        ...data,
        partnerId,
        status: 'draft',
        createdBy: email,
        createdAt: Timestamp.now(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating editorial:', error);
      throw error;
    }
  },

  async getEditorialsByPartner(partnerId: string) {
    try {
      const q = query(
        collection(db, 'partners', partnerId, 'editorials'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate() || new Date(),
      }));
    } catch (error) {
      console.error('Error getting editorials:', error);
      return [];
    }
  },

  async getEditorialById(partnerId: string, editorialId: string) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'editorials', editorialId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: (docSnap.data().createdAt as Timestamp)?.toDate() || new Date(),
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting editorial:', error);
      throw error;
    }
  },

  async getPostsByEditorial(partnerId: string, editorialId: string) {
    try {
      // Now posts are in the subcollection 'editorial.planner' under the specific editorial
      const q = query(
        collection(db, 'partners', partnerId, 'editorials', editorialId, 'editorial.planner')
      );
      const snapshot = await getDocs(q);
      const posts = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          qnt_post: data.qnt_post || data.ordem_feed,
          tema_post: data.tema_post || data.name,
          createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
        };
      });
      // Sort by qnt_post
      posts.sort((a: any, b: any) => (a.qnt_post || 0) - (b.qnt_post || 0));
      return posts;
    } catch (error) {
      console.error('Error getting posts by editorial:', error);
      return [];
    }
  },

  async deleteEditorialPost(partnerId: string, editorialId: string, postId: string) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'editorials', editorialId, 'editorial.planner', postId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting editorial post:', error);
      throw error;
    }
  },

  async updateEditorialPost(partnerId: string, editorialId: string, postId: string, data: any) {
    try {
      const docRef = doc(db, 'partners', partnerId, 'editorials', editorialId, 'editorial.planner', postId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: Timestamp.now()
      });
      return true;
    } catch (error) {
      console.error('Error updating editorial post:', error);
      throw error;
    }
  }
};

