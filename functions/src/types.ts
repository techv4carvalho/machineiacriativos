// Em: src/types.ts

export interface PostContentStructure {
  formato: string;
  estrutura: string;
  legenda: string;
}

export interface CalendarPost {
  day: string;
  theme: string;
  postTitle: string;
  postContent: PostContentStructure;
  cta: string;
  hashtags?: string[];
  status?: 'generated' | 'frozen' | 'edited';
  isFrozen?: boolean;
}

export interface PositioningOption {
  title: string;
  description: string;
}

export type ObjetivoEstrategicoType = 
  | 'Gerar Alcance'
  | 'Capturar Leads '
  | 'Gerar Conversão'
  | 'Gerar Fluxo Presencial'
  | 'Gerar Autoridade'
  | 'Reter e Fidelizar Clientes'
  | 'Educar Público'
  | 'Reativar Base Inativa'
  | 'Diferencial Único';
export type TomDeVozType = 
  | 'Formal e Sóbrio' 
  | 'Informativo e Acessível' 
  | 'Analítico e Questionador'
  | 'Descontraído e Humorado'
  | 'Inspirador e Motivacional'
  | 'Persuasivo e Vendedor'
  | 'Educativo e Didático';

export interface BriefingData {
  // Common identifying fields
  name?: string;
  website?: string;
  
  // Legacy / Fallback Context Fields
  especialidade?: string;
  nicho?: string;
  objetivoEstrategico?: ObjetivoEstrategicoType;
  dnaDiferencial?: string;
  dnaFocoMes?: string;
  dnaClienteIdeal?: string;
  tomDeVoz?: TomDeVozType;
  tom_voz?: string;
  publico_alvo?: string;

  // New Standardized Brand Context Fields
  brandName?: string;
  brandWebsite?: string;
  brandSpecialty?: string;
  brandNiche?: string;
  brandDifferentiator?: string;
  idealCustomerProfile?: string;

  // New Standardized Campaign Context Fields
  campaignName?: string;
  campaignFocus?: string;
  strategicObjective?: string | string[];
  toneOfVoice?: string;

  // AI Choices
  selectedPositioning?: PositioningOption | string;
  selectedThemes?: string[];
  brandPositioning?: string;

  // Etapa 3: Dados do Cliente
  customerName?: string;
  customerEmail?: string;
  partnerId?: string;
}

export interface GenerationParams {
  prompt: string;
  style: string;
  color: string;
  size: '1:1' | '3:4' | '16:9' | '9:16';
}

export interface GenerateImageResponse {
  success: boolean;
  imageId: string;
  imageUrl: string;
  refinedPrompt: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  createdAt: Date; // No frontend trabalhamos com Date
}