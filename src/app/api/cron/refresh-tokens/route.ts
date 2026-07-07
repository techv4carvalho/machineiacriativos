import { NextResponse } from 'next/server';
import { refreshInstagramToken } from '@/lib/instagram-refresh';
import { db } from '@/lib/firebase/firebaseAdmin';

// Definição da interface para os usuários que precisam de refresh
interface BrandProfileWithToken {
  id: string; // ID do BrandProfile
  userId: string; // ID do User (email ou uid)
  ref: any; // Referência do documento
  integration: {
    accessToken: string;
    tokenExpiresAt: number;
    instagramId: string;
    instagramUsername: string;
  };
}

// Helper: Buscar usuários com tokens vencendo em < 7 dias
async function getUsersWithExpiringTokens(): Promise<BrandProfileWithToken[]> {
  try {
    const now = Date.now();
    const sevenDaysFromNow = now + (7 * 24 * 60 * 60 * 1000);
    
    // Usamos Collection Group Query para buscar em TODAS as subcoleções 'brandProfiles'
    // onde o token expira no futuro, mas antes de 7 dias.
    // Índice necessário: brandProfiles / instagramConnection.tokenExpiresAt ASC
    const snapshot = await db.collectionGroup('brandProfiles')
      .where('instagramConnection.tokenExpiresAt', '<', sevenDaysFromNow)
      .where('instagramConnection.tokenExpiresAt', '>', now) // Apenas os que ainda não venceram (vencidos tratamos diferente ou deixamos falhar)
      .get();

    const users: BrandProfileWithToken[] = [];

    snapshot.forEach((doc: FirebaseFirestore.QueryDocumentSnapshot) => {
      const data = doc.data();
      if (data.instagramConnection && data.instagramConnection.isActive) {
         // Reconstruindo o contexto
         // O parent do BrandProfile é a coleção 'brandProfiles'
         // O parent da coleção é o documento do User
         const userRef = doc.ref.parent.parent; 
         const userId = userRef ? userRef.id : 'unknown';

         users.push({
           id: doc.id,
           userId: userId,
           ref: doc.ref,
           integration: data.instagramConnection
         });
      }
    });

    return users;

  } catch (error) {
    console.error('Erro ao buscar tokens expirando:', error);
    return [];
  }
}

// Helper: Atualizar o token no Firestore
async function updateUserToken(brandProfileRef: any, newAccessToken: string, expiresIn: number) {
  try {
     const tokenExpiresAt = Date.now() + (expiresIn * 1000);
     await brandProfileRef.update({
       'instagramConnection.accessToken': newAccessToken,
       'instagramConnection.tokenExpiresAt': tokenExpiresAt,
       'instagramConnection.lastRefreshedAt': new Date().toISOString()
     });
     console.log(`Token atualizado para BrandProfile.`);
  } catch (error) {
    console.error('Erro ao atualizar token:', error);
  }
}

// Helper: Marcar como desconectado (em caso de falha no refresh)
async function markUserAsDisconnected(brandProfileRef: any) {
  try {
     await brandProfileRef.update({
       'instagramConnection.isActive': false,
       'instagramConnection.error': 'Falha ao renovar token automaticamente. Por favor, reconecte.',
       'instagramConnection.disconnectedAt': new Date().toISOString()
     });
     console.log(`BrandProfile marcado como desconectado.`);
  } catch (error) {
     console.error('Erro ao desconectar usuário:', error);
  }
}


export async function GET(req: Request) {
  // 1. Segurança: Verifique se a chamada vem de uma fonte confiável (ex: Header secreto)
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  // 2. Buscar no Firebase usuários com tokens vencendo em < 7 dias
  const usersToRefresh = await getUsersWithExpiringTokens(); 

  const results = { success: 0, failed: 0 };

  for (const user of usersToRefresh) {
    const currentToken = user.integration.accessToken;
    
    // 3. Tentar renovar
    const newData = await refreshInstagramToken(currentToken);

    if (newData) {
      // 4. Sucesso: Atualizar banco com novo token e nova data
      await updateUserToken(user.ref, newData.accessToken, newData.expiresIn);
      results.success++;
    } else {
      // 5. Falha: Marcar como desconectado para avisar o usuário no front
      await markUserAsDisconnected(user.ref);
      results.failed++;
    }
  }

  return NextResponse.json({ message: 'Refresh job completed', results });
}