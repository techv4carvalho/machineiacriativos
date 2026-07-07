Estrutura e Hierarquia de Partners (Parceiros/Clientes)
Este documento descreve a estrutura atual, organização do banco de dados (Firestore), componentes de interface e tipagens relacionadas ao contexto de Partners na plataforma Studio V4.

NOTE

"Partners" neste sistema se referem essencialmente aos Clientes ou marcas/empresas que possuem perfis, projetos (calendários), identidades visuais e acessos (membros) gerenciados pelos administradores/colaboradores ou por si mesmos.

1. Rotas e Acesso (Pages)
A plataforma divide o acesso aos parceiros em três contextos principais:

Dashboard Principal (Colaboradores e Squads):

src/app/(main-app)/dashboard/partners/page.tsx: A página central onde os colaboradores e líderes de squad gerenciam os perfis dos clientes (Partners). Apresenta a visualização da FichaCliente interligada à lista de clientes (Sidebar lateral).
Outras rotas do dashboard (projetos, folderplanner, studio) carregam ou se vinculam ao partnerId na URL.
Admin Master:

src/app/(main-admin)/admin/partner/page.tsx: Tela de gestão global de parceiros para admins.
src/app/(main-admin)/admin/partner-track/[partnerId]/page.tsx: Acompanhamento/métricas de uso específicas de um parceiro.
Acesso do Parceiro (Área do Cliente):

src/app/(main-partner)/partner/(auth)/login/page.tsx: Área de login exclusiva para o cliente final.
2. Estrutura do Banco de Dados (Firestore)
A coleção raiz dos parceiros é a partners. Um parceiro centraliza várias subcoleções.

Hierarquia Principal
partners/{partnerId} - O documento principal do parceiro.
↳ members/{userEmail} - Usuários convidados ou atrelados a este cliente (com controle de role).
↳ brandProfiles/{profileId} - Perfis da marca (geralmente o principal é main).
↳ config/visualIdentity/styleDesigns/{styleId} - Designs e assets de estilo atrelados à marca.
↳ projects/{projectId} - Projetos e calendários gerados para este cliente.
↳ generated_images/{imageId} - Imagens geradas com IA salvas especificamente para o cliente.
↳ styleGuides/{guideId} - Guias de estilo e manual da marca do cliente.
TIP

A separação em subcoleções (como brandProfiles e projects) evita a sobrecarga de documentos e simplifica as regras de segurança baseadas no documento pai.

3. Interfaces e Tipagens (Data Models)
Partner (Interface Base)
O tipo essencial manipulado no frontend (como no provider e na página do dashboard):

typescript

interface Partner {
  id: string;                      // Identificador único (ex: "nome-empresa-1234")
  nome_empresa: string;            // Nome fantasia ou razão social
  nome_cliente?: string;           // Nome da pessoa de contato
  responsavel: string;             // Email do colaborador responsável pela criação/gestão
  email_contato: string;           // Email principal do cliente
  plano: string;                   // Plano contratado (ex: "social media")
  status_partner: string;          // ex: "ativo", "inativo"
  squad_name: string;              // Squad responsável (ex: "Atenas")
  assigned_to: string[];           // Array de emails de usuários com acesso a este partner
  credentials_sent?: boolean;      // Controle se as credenciais já foram enviadas
  createdAt?: any;                 // Timestamp (Firebase)
}
4. Components e UI
O ecossistema visual dos Parceiros fica localizado primordialmente em src/components/StyleTheme-UI/Partner-UI/.

FichaCliente (FichaCliente/index.tsx)
O componente orquestrador para visualização detalhada de um Parceiro selecionado. Ele divide as informações em abas:

AboutSection (GuiaSobre): Dados cadastrais, métricas gerais, informações da empresa.
ResumeSection (GeneratePositionCard): Visão da marca, diretrizes de posicionamento (Briefing).
StyleSection (GuiaStyle): Identidade visual, referências gráficas.
TimeSection (GuiaTime): Gerenciamento de equipe, listagem e adição de membros associados à conta.
PortfolioSection (GuiaConteudo): Histórico de conteúdo ou portfólio.
File Tree / List Partner
ListPartner.tsx (ex: PremiumFileTree): Um componente de sidebar responsivo que apresenta a estrutura hierárquica (Clientes -> Brand Profiles -> Funcionalidades).
5. Serviços e Providers
PartnerProvider (src/providers/partner-provider.tsx)
Responsável por interceptar o acesso de usuários clientes e determinar quais parceiros (projetos) eles podem visualizar.

Utiliza a coleção auxiliar access-partner e o campo projects para liberar o acesso, e mantém em memória (activePartner) o estado de navegação do cliente logado.
studioService.ts
initializePartnerWithProfile: Cria a conta do parceiro, inicializa a subcoleção members (dando acesso owner ao criador), e gera automaticamente um brandProfiles/main.
addPartnerMember / removePartnerMember: Gerencia o acesso inserindo membros na subcoleção members e populando o array assigned_to do documento pai (para regras de leitura).
getAssignedPartners: Lida com a lógica complexa de busca (quem vê qual cliente baseando-se no squad, assigned_to, e níveis de acesso adm_master, squad_adm).
adminService.ts
Contém Cloud Functions ligadas à área comercial e administrativa.
addPartnerSaaS: Cadastro backend.
sendPartnerCredential: Dispara convites e gera acessos baseados em tokens para a área (main-partner).
Considerações Arquiteturais (Segurança)
WARNING

A segurança para acesso a parceiros ocorre cruzando dois dados no Firestore:

A subcoleção de members dentro do Parceiro.
O array assigned_to contido no documento raiz do partners/{partnerId}. O studioService os mantém sincronizados, garantindo que queries de listagem só retornem parceiros pertinentes ao usuário logado ou ao seu squad.