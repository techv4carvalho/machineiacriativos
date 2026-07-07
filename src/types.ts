import { LucideIcon } from 'lucide-react';

export interface BaseProps {
  children?: React.ReactNode;
  className?: string;
}

export interface ButtonProps extends BaseProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  icon?: LucideIcon;
  fullWidth?: boolean;
  href?: string;
  target?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export interface Project {
  id: string;
  name: string;
  userId: string;
  partnerId?: string; // New: Link to the partner
  brandProfileId?: string;
  canvaDesignId?: string; 
  calendar?: CalendarPost[];
  status?: 'active' | 'archived' | 'error' | 'draft' | 'preview-cliente';
  
  // Approval Workflow
  internalApprovalStatus?: 'draft' | 'pending' | 'approved' | 'rejected';
  clientApprovalStatus?: 'none' | 'pending' | 'approved' | 'revision_requested';
  
  postsCount?: number;
  strategicObjective?: any;
  toneOfVoice?: string;
  stylePartnerId?: string;
  modelAi?: 'gemini-3.5-flash' | 'openai-4.5' | 'claude-3.5';
  createdAt?: any;
  updatedAt?: any;
  preferredFormat?: '1080x1080' | '1080x1350';
  error?: string;
}

export interface CardProjetoProps {
  id: string;
  name: string;
}

export interface StudioFormProps {
  project: Project;
}

export interface CarouselGenerationPayload {
  script: string;
  color: string;
  style: 'Minimalista' | 'Visual';
  size: '1080x1080' | '1080x1350';
  canvaDesignId: string;
}

export type StyleOption = 'Minimalista' | 'Visual';
export type SizeOption = '1080x1080' | '1080x1350';

export type Slide = {
  id: number;
  content: string;
};

export interface GenerateCarouselParams {
  canvaDesignId: string;
  script: string;
  styleOptions: {
    color: string;
    style: string;
    size: string;
  };
}

export interface CanvaApiResponse {
  success: boolean;
  designUrl?: string;
  designId?: string;
  error?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
}

export interface UserProfile {
  name: string;
  avatarUrl: string;
  role: string;
}

export interface MetricItem {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export interface TaskItem {
  id: string;
  text: string;
  time?: string;
  tag?: string;
  tagColor?: string;
  completed: boolean;
  userId: string;
  createdAt: any;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: 'post' | 'meeting' | 'urgent' | 'review';
  date: any;
  userId: string;
}

export interface CalendarDay {
  day: number;
  currentMonth: boolean;
  events: CalendarEvent[];
}

export interface Client {
  id: string;
  name: string;
  niche?: string;
  logo?: string;
  createdAt?: any;
}

// --- Restored Types from studio.ts and BriefingContext ---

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
  // Legacy / Compatibilidade (manter para não quebrar perfis antigos já salvos)
  especialidade?: string;
  nicho?: string;
  objetivoEstrategico?: ObjetivoEstrategicoType;
  dnaDiferencial?: string;
  dnaFocoMes?: string;
  dnaClienteIdeal?: string;
  tomDeVoz?: TomDeVozType;

  // Novos campos: Brand Context
  brandName?: string;
  brandWebsite?: string;
  brandSpecialty?: string;
  brandNiche?: string;
  brandDifferentiator?: string;
  idealCustomerProfile?: string;

  // Novos campos: Campaign Context (usualmente injetados no final, não obrigatoriamente persistidos no brandProfile)
  strategicObjective?: ObjetivoEstrategicoType | ObjetivoEstrategicoType[] | string | string[];
  campaignFocus?: string;
  toneOfVoice?: TomDeVozType;
  campaignName?: string;
  contentQuantity?: number;
  aiModel?: string;

  // Etapa 2: Escolhas da IA
  selectedPositioning?: PositioningOption;
  selectedThemes?: string[];
}

export interface BrandProfile extends BriefingData {
  id: string;
  userId: string;
  partnerId?: string;
  name: string;
  website?: string;
  isImported?: boolean;
  origin?: string;
  createdAt?: any;
  updatedAt?: any;
  logoUrl?: string;
  
  // Campos antigos para retrocompatibilidade
  internalDrive?: string;
  internalInstagram?: string;
  internalLinkedin?: string;
  internalGoogle?: string;
  internalWhatsapp?: string;
  
  config?: {
    internalDrive?: string;
    internalInstagram?: string;
    internalLinkedin?: string;
    internalGoogle?: string;
    internalWhatsapp?: string;
  };
}

export interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface Step {
  number: string;
  title: string;
  description: string;
}

export interface PlanFeature {
  text: string;
  included: boolean;
  buttonText?: string;
}

export interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: PlanFeature[];
  isPopular?: boolean;
  buttonText: string;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  content: string;
  avatar: string;
}



export interface FeatureItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  recommended?: boolean;
  buttonText: string;
}


export interface User {
  uid: string;
  email: string;
  name: string;
  plan: 'free' | 'basic' | 'pro' | 'agency' | 'adm' | 'influencer' | 'start';
  
  // Limits
  content: number;
  images: number;
  images_adc: number;
  brandProfiles: number;

  createdAt: any;
  updatedAt?: any;
  subscriptionId?: string; // Code of the active plan
  subscriptionStatus?: 'upgrade_approved'|'active' | 'cancelled' | 'past_due' | 'trialing';
}

export interface VisualIdentityProduct {
  id: string;
  name: string;
  base64: string;
  mimeType: string;
  spec: any;
}

export interface GenerationParams {
  prompt: string;
  style: string;
  size: '1:1' | '3:4' | '16:9' | '9:16';
  copyText?: string;
  refImages?: { name: string; base64: string; mimeType: string }[];
  productAsset?: VisualIdentityProduct;
  productFidelity?: 'strict' | 'flexible' | 'reference';
  language?: string;
  quantity?: number;
  noText?: boolean;
  noLogo?: boolean;
  themeStyle?: any;
  fontStyle?: string;
  additionalStyleSpec?: string;
  styleName?: string;
}

export interface GenerateImageResponse {
  success: boolean;
  imageId: string;
  imageUrl: string;
  refinedPrompt: string;
}

export interface GeneratedImage {
  id: string;
  url: string | string[];
  prompt: string;
  createdAt: Date; // No frontend trabalhamos com Date
  isCarousel?: boolean;
  groupId?: number;
  legenda?: string;
  styleName?: string;
  cta?: string;
}

export interface PaymentStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: 'active' | 'pending' | 'canceled' | 'inactive' | 'free' | 'upgrade_approved';
  plan: string;
  limits?: {
    content: number;
    images: number;
    brandProfiles: number;
  };
}