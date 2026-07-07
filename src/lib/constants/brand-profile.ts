import { ObjetivoEstrategicoType, TomDeVozType } from '@/types';

export const specialties = [
  { name: 'Profissional Liberal' },
  { name: 'Infoprodutor'},
  { name: 'E-commerce' },
  { name: 'Produtos Físicos' },
  { name: 'SaaS / Produto Digital' },
  { name: 'Serviços Profissionais' },
  { name: 'Negócio Local' },
  { name: 'Outro' },
];

export const placeholderMap: { [key: string]: string } = {
  'Profissional Liberal': 'Ex: Nutricionista, Psicóloga, Arquiteto...',
  'Infoprodutor': 'Ex: Ensino finanças, Cursos de produtividade...',
  'SaaS / Produto Digital': 'Ex: Ferramenta de gestão de projetos, Software de email marketing...', 
  'Produtos Físicos': 'Ex: Vendo cosméticos naturais, Roupas infantis...',
  'E-commerce': 'Ex: Moda feminina e acessórios, Joias artesanais...',
  'Negócio Local': 'Ex: Salão de beleza, Oficina mecânica, Cafeteria...',
  'Serviços Profissionais': 'Ex: Agência de marketing, Consultoria de TI...',
  'Outro': 'Digite sua área de atuação aqui...',
};

export const objectives: { title: ObjetivoEstrategicoType; description: string }[] = [
  {
    title: 'Gerar Alcance',
    description: 'Aumentar a visibilidade e reconhecimento da marca.',
  },
  {
    title: 'Gerar Conversão',
    description: 'Despertar interesse e transformar em oportunidades de negócios.',
  },
  {
    title: 'Gerar Autoridade',
    description: 'Construir confiança e se posicionar como referência no mercado.',
  },
  {
    title: 'Capturar Leads ',
    description: 'Atrair leads qualificados com real potencial de compra.',
  },
  {
    title: 'Educar Público',
    description: 'Criar consciência sobre os problemas e apresentar solução.',
  },
  {
    title: 'Diferencial Único',
    description: 'Destacar os diferenciais da marca frente à concorrência direta',
  },
];

export const dnaPlaceholderMap: { [key: string]: { [key: string]: string } } = {
  'Profissional Liberal': {
    diferencial: "Ex: Minha abordagem como nutricionista foca em alimentação intuitiva, sem dietas restritivas.",
    focoMes: "Ex: Uma série de workshops sobre como montar lanches saudáveis para crianças.",
    clienteIdeal: "Ex: Mães ocupadas que buscam uma relação mais saudável e pacífica com a comida."
  },
  'Infoprodutor': {
    diferencial: "Ex: Minha didática simplifica temas complexos de programação para iniciantes absolutos.",
    focoMes: "Ex: Abrir as inscrições para a nova turma do meu curso 'Destrave seu Primeiro App'.",
    clienteIdeal: "Ex: Estudantes e profissionais em transição de carreira que querem entrar na tecnologia."
  },
  'SaaS / Produto Digital': {
    diferencial: "Ex: Nossa plataforma se diferencia pela interface intuitiva (UX) e por uma integração nativa com o Slack.",
    focoMes: "Ex: O lançamento da nova feature de relatórios automáticos e um webinar de demonstração.",
    clienteIdeal: "Ex: Gerentes de marketing em empresas de médio porte que precisam otimizar suas campanhas."
  },
  'E-commerce': {
    diferencial: "Ex: Uso apenas materiais sustentáveis e cada peça que vendo conta uma história.",
    focoMes: "Ex: O lançamento da nova coleção de outono e uma promoção de frete grátis.",
    clienteIdeal: "Ex: Mulheres de 25-40 anos que valorizam produtos éticos e design minimalista."
  },
  'Negócio Local': {
    diferencial: "Ex: Somos a única cafeteria da região com grãos especiais torrados na casa.",
    focoMes: "Ex: O evento de aniversário de 5 anos da loja com música ao vivo e descontos.",
    clienteIdeal: "Ex: Moradores do bairro e estudantes que procuram um lugar aconchegante para trabalhar."
  },
  'default': {
    diferencial: "Ex: Minha abordagem é mais humanizada, uso uma técnica específica, tenho mais de 10 anos de experiência...",
    focoMes: "Ex: O lançamento de um novo produto, uma promoção especial, um evento importante...",
    clienteIdeal: "Ex: Pequenas empresas do setor de varejo, jovens adultos buscando o primeiro imóvel..."
  }
};

export const tones: { title: TomDeVozType; description: string }[] = [
  {
    title: 'Formal e Sóbrio',
    description: 'Comunicação precisa e técnica. Ideal para temas complexos, público B2B e demonstrar senioridade.',
  },
  {
    title: 'Informativo e Acessível',
    description: 'Comunicação clara e direta. Ideal para educar o público e criar uma conexão de confiança.',
  },
  {
    title: 'Analítico e Questionador',
    description: 'Comunicação profunda e reflexiva. Ideal para levantar debates e analisar tendências no setor.',
  },
];
