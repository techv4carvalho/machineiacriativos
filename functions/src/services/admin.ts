import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { db, adminAuth } from "../init";
import * as nodemailer from 'nodemailer';
import { CollaboratorInviteEmail } from '../emails/CollaboratorInviteEmail';
import { PartnerInviteEmail } from '../emails/PartnerInviteEmail';
import * as crypto from 'crypto';

// =================================================================================
// --- HELPER: GENERATE RANDOM PASSWORD ---
// =================================================================================
function generatePassword(length = 12) {
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const numbers = "0123456789";
    const specials = "!@#$%&*_-+=?";
    
    let password = "";
    const bytes = crypto.randomBytes(length);
    
    password += lowercase[bytes[0] % lowercase.length];
    password += uppercase[bytes[1] % uppercase.length];
    password += numbers[bytes[2] % numbers.length];
    password += specials[bytes[3] % specials.length];
    
    const allChars = lowercase + uppercase + numbers + specials;
    for (let i = 4; i < length; i++) {
        password += allChars[bytes[i] % allChars.length];
    }
    
    return password.split('').sort(() => 0.5 - Math.random()).join('');
}


// =================================================================================
// --- HELPER: VALIDATE ADMIN (NEW PATTERN) ---
// =================================================================================
async function validateAdmin(request: any) {
  logger.info("Validating admin access...");
  if (!request.auth) {
    logger.warn("Unauthenticated request attempt.");
    throw new HttpsError('unauthenticated', 'User must be logged in.');
  }
  
  const userEmail = request.auth.token.email?.toLowerCase();
  if (!userEmail) {
    logger.warn("Request without email in token.");
    throw new HttpsError('permission-denied', 'Email not found in token.');
  }

  logger.info(`Checking permissions for: ${userEmail}`);

  // New Pattern: Check access-admin collection
  const adminDoc = await db.collection("access-admin").doc(userEmail).get();
  
  if (!adminDoc.exists) {
    logger.error(`Access denied: User ${userEmail} not found in access-admin collection.`);
    throw new HttpsError('permission-denied', 'Not authorized as admin.');
  }
  logger.info(`Access granted to: ${userEmail}`);
}

// =================================================================================
// --- HELPER: CORE EMAIL SENDING LOGIC ---
// =================================================================================
async function sendWelcomeEmail(email: string, name: string, type: 'colaborador' | 'agencia' | 'parceiro', actionUrl: string, password?: string) {
    let emailSent = false;
    let emailError = null;
    
    const emailUser = process.env.EMAIL_USER_TECH;
    const emailPass = process.env.EMAIL_PASS_TECH;

    if (emailUser && emailPass) {
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: emailUser,
                    pass: emailPass,
                },
            });

            let html = '';
            const subject = 'Acesso Liberado! V4 Studio | Creative';

            if (type === 'colaborador') {
                html = CollaboratorInviteEmail(name, 'Membro do Squad', email, password || '*******', actionUrl);
            } else if (type === 'parceiro') {
                html = PartnerInviteEmail(name, email, password || '*******', actionUrl);
            } else {
                html = `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 40px; color: #1F2937; border: 1px solid #F3F4F6; border-radius: 24px;">
                    <h1 style="color: #990b0b;">Acesso Liberado!</h1>
                    <p>Olá <strong>${name}</strong>,</p>
                    <p>Seu acesso ao sistema foi configurado com sucesso.</p>
                    <div style="text-align: center; margin: 30px 0;">
                      <a href="${actionUrl}" style="background: linear-gradient(135deg, #990b0b 0%, #1a0202 100%); color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 12px; font-weight: bold; display: inline-block;">
                        Acessar Agora
                      </a>
                    </div>
                  </div>
                `;
            }

            await transporter.sendMail({
                from: `"V4 Studio " <${emailUser}>`,
                to: email,
                subject: subject,
                html: html,
            });

            logger.info(`Invite sent successfully to ${email}`);
            emailSent = true;

        } catch (err: any) {
            logger.error(`Error sending email to ${email}:`, err);
            emailError = err.message || "Erro desconhecido";
        }
    } else {
        logger.warn("EMAIL_USER_TECH or EMAIL_PASS_TECH not configured.");
        emailError = "Credenciais não configuradas";
    }

    return { success: true, emailSent, emailError };
}

// =================================================================================
// --- CALLABLE: ENVIAR CONVITE COLABORADOR ---
// =================================================================================
export const inviteCollaborator = onCall({
    region: "southamerica-east1",
    secrets: ["EMAIL_USER_TECH", "EMAIL_PASS_TECH"],
    memory: "512MiB",
    invoker: "public",
    cors: true,
    maxInstances: 10,
}, async (request) => {
    await validateAdmin(request);
    const { email, firstName, lastName, squad, role, accessLevel, periodoAtivo } = request.data;
    
    if (!email || !firstName || !squad || !role || !accessLevel) {
        throw new HttpsError('invalid-argument', 'Email, Name, Squad, Role, and Access Level are required.');
    }

    const emailSanitized = email.toLowerCase().trim();
    const fullName = `${firstName} ${lastName || ''}`.trim();

    try {
        // 1. Criar ou atualizar o Colaborador
        const userRef = db.collection("users").doc(emailSanitized);
        
        await userRef.set({
            email: emailSanitized,
            name: fullName,
            firstName,
            lastName: lastName || null,
            squad_name: squad,
            role,
            access_level: accessLevel,
            periodo_ativo: periodoAtivo || '90D',
            plan: 'adm',
            status_user: 'ativo',
            usage: {
                projects_created_this_month: 0,
                calendars_generated_this_month: 0,
                images_generated_this_month: 0,
                last_reset: new Date()
            },
            updatedAt: new Date(),
        }, { merge: true });

        // 2. Se for ADM MASTER, adicionar na coleção de acessos administrativos
        if (accessLevel === 'adm_master') {
            await db.collection("access-admin").doc(emailSanitized).set({
                email: emailSanitized,
                role: role,
                addedAt: new Date()
            }, { merge: true });
        }

        // 3. Adicionar na subcoleção do Squad
        const squadRef = db.collection("squads").doc(squad).collection("members").doc(emailSanitized);
        await squadRef.set({
            email: emailSanitized,
            name: fullName,
            role,
            addedAt: new Date()
        }, { merge: true });

        // 4. Garantir que o usuário existe no Firebase Auth com uma senha temporária
        const tempPassword = generatePassword();
        try {
            await adminAuth.createUser({
                email: emailSanitized,
                password: tempPassword,
                displayName: fullName,
            });
            logger.info(`Auth user created for ${emailSanitized}`);
        } catch (authError: any) {
            if (authError.code === 'auth/email-already-exists') {
                logger.info(`Auth user already exists for ${emailSanitized}. Updating password.`);
                const existingUser = await adminAuth.getUserByEmail(emailSanitized);
                await adminAuth.updateUser(existingUser.uid, { password: tempPassword });
            } else {
                logger.error(`Error creating auth user for ${emailSanitized}:`, authError);
                // We continue even if auth creation fails (maybe user exists but with different provider)
            }
        }

        // 5. Enviar o E-mail (URL Atualizada)
        const actionUrl = 'https://studiov4carvalho.com.br/login';
        return await sendWelcomeEmail(emailSanitized, firstName, 'colaborador', actionUrl, tempPassword);

    } catch (error: any) {
        logger.error(`CRITICAL ERROR in inviteCollaborator for ${emailSanitized}:`, error);
        // Se for erro de permissão do Firestore, logar explicitamente
        if (error.code === 'permission-denied') {
            logger.error("Firestore permission denied. Check service account roles.");
        }
        throw new HttpsError('internal', `Failed to invite collaborator: ${error.message || 'Unknown error'}`);
    }
});

// =================================================================================
// --- CALLABLE: ENVIAR CONVITE AGÊNCIA ---
// =================================================================================
export const inviteAgency = onCall({
    region: "southamerica-east1",
    secrets: ["EMAIL_USER_TECH", "EMAIL_PASS_TECH"],
    memory: "512MiB",
    maxInstances: 10,
}, async (request) => {
    await validateAdmin(request);
    const { email, agencyName } = request.data;
    
    if (!email || !agencyName) {
        throw new HttpsError('invalid-argument', 'Email and Agency Name are required.');
    }

    const emailSanitized = email.toLowerCase().trim();

    try {
        // 1. Criar ou atualizar a Agência Parceira
        const userRef = db.collection("users").doc(emailSanitized);
        
        await userRef.set({
            email: emailSanitized,
            name: agencyName,
            plan: 'user',
            plan_partner: 'estrategia', 
            status_user: 'ativo',
            updatedAt: new Date(),
        }, { merge: true });

        // 2. Enviar o E-mail (URL Atualizada)
        const actionUrl = 'https://studiov4carvalho.com.br/login';
        return await sendWelcomeEmail(emailSanitized, agencyName, 'agencia', actionUrl);

    } catch (error: any) {
        logger.error(`CRITICAL ERROR in inviteAgency for ${emailSanitized}:`, error);
        throw new HttpsError('internal', `Failed to invite agency: ${error.message || 'Unknown error'}`);
    }
});

// =================================================================================
// --- CALLABLE: REGISTRAR MASTER ADMIN (FRONTEND) ---
// =================================================================================
export const registerMasterAdmin = onCall({
    region: "southamerica-east1",
    memory: "512MiB",
    maxInstances: 10,
}, async (request) => {
    const { email, firstName, lastName, cargo, masterToken } = request.data;
    
    // Validação da Chave Mestra (Mesma do Frontend para consistência)
    if (masterToken !== 'V4CARVALHO@ADM-MASTER-2026#') {
        throw new HttpsError('permission-denied', 'Chave Mestra inválida.');
    }

    if (!email || !firstName || !cargo) {
        throw new HttpsError('invalid-argument', 'Email, Nome e Cargo são obrigatórios.');
    }

    const emailSanitized = email.toLowerCase().trim();
    const fullName = `${firstName} ${lastName || ''}`.trim();

    try {
        // Mapeamento de Role e Squad baseado no Cargo conforme documentação
        let finalRole = 'master';
        let squadName = 'Diretoria';
        if (cargo === 'DEVELOPER / TI') {
            finalRole = 'Developer / TI';
            squadName = 'Tecnologia';
        }
        if (cargo === 'CEO / SOCIO') {
            finalRole = 'CEO / Socio';
            squadName = 'Diretoria';
        }

        const adminPayload = {
            email: emailSanitized,
            name: fullName,
            firstName,
            lastName: lastName || null,
            squad_name: squadName,
            role: finalRole,
            access_level: 'adm_master',
            cargo: cargo,
            plan: 'adm',
            status_user: 'ativo',
            usage: {
                projects_created_this_month: 0,
                calendars_generated_this_month: 0,
                images_generated_this_month: 0,
                last_reset: new Date()
            },
            updatedAt: new Date(),
        };

        // 1. Salvar Perfil Principal
        await db.collection("users").doc(emailSanitized).set(adminPayload, { merge: true });

        // 2. Salvar Coleção de Segurança Administrativa
        await db.collection("access-admin").doc(emailSanitized).set(adminPayload, { merge: true });

        return { success: true, message: 'Administrador Master registrado com sucesso.' };

    } catch (error: any) {
        logger.error(`CRITICAL ERROR in registerMasterAdmin for ${email}:`, error);
        throw new HttpsError('internal', `Failed to register master: ${error.message || 'Unknown error'}`);
    }
});

// =================================================================================
// --- CALLABLE: ENVIAR CONVITE PARCEIRO (CLIENTE) ---
// =================================================================================
export const invitePartnerCredential = onCall({
    region: "southamerica-east1",
    secrets: ["EMAIL_USER_TECH", "EMAIL_PASS_TECH"],
    memory: "512MiB",
    maxInstances: 10,
}, async (request) => {
    await validateAdmin(request);
    const { partnerId, email, name, periodoAtivo } = request.data;
    
    if (!partnerId || !email || !name) {
        throw new HttpsError('invalid-argument', 'Partner ID, Email, and Name are required.');
    }

    const emailSanitized = email.toLowerCase().trim();

    try {
        // 1. Check if user already exists in Auth, if not create, if yes update password
        const tempPassword = generatePassword();
        try {
            await adminAuth.createUser({
                email: emailSanitized,
                password: tempPassword,
                displayName: name,
            });
            logger.info(`Auth user created for partner ${emailSanitized}`);
        } catch (authError: any) {
            if (authError.code === 'auth/email-already-exists') {
                logger.info(`Auth user already exists for partner ${emailSanitized}. Updating password.`);
                const existingUser = await adminAuth.getUserByEmail(emailSanitized);
                await adminAuth.updateUser(existingUser.uid, { password: tempPassword });
            } else {
                logger.error(`Error creating auth user for partner ${emailSanitized}:`, authError);
                throw new HttpsError('internal', 'Erro ao criar usuário Auth para o parceiro.');
            }
        }

        // 2. Enviar o E-mail de Boas-Vindas
        const actionUrl = 'https://studiov4carvalho.com.br/partner/login';
        const emailResult = await sendWelcomeEmail(emailSanitized, name, 'parceiro', actionUrl, tempPassword);

        if (!emailResult.success) {
            throw new HttpsError('internal', 'Falha ao enviar e-mail de credenciais.');
        }

        // 3. Atualizar o Documento do Parceiro no Firestore
        const partnerRef = db.collection("partners").doc(partnerId);
        await partnerRef.set({
            credentials_sent: true,
            credentials_period: periodoAtivo || 'vitalicio',
            credentials_sent_at: new Date()
        }, { merge: true });

        return { success: true, message: 'Credenciais de parceiro enviadas com sucesso.' };

    } catch (error: any) {
        logger.error(`CRITICAL ERROR in invitePartnerCredential for ${emailSanitized}:`, error);
        throw new HttpsError('internal', `Failed to invite partner: ${error.message || 'Unknown error'}`);
    }
});

