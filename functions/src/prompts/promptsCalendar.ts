import { BriefingData } from "../types";



// -- PROMPT GERAR TEMAS + CASES dinamicos 

const getDynamicThemeExamples = (especialidade: string): string => {
  switch (especialidade) {
    case 'E-commerce':
      return 'Evite temas vagos como "Dicas de moda". Em vez disso, sugira temas acionáveis como "3 Formas de Usar Nosso Novo Lenço de Seda" ou "Bastidores: Como Nossa Nova Coleção Foi Criada".';
    case 'Infoprodutor':
      return 'Evite temas vagos como "A importância da produtividade". Em vez disso, sugira temas acionáveis como "A Técnica de 5 Minutos que Dobrou Meu Foco" ou "Analisando as 3 Melhores Ferramentas para Gerenciar Tarefas".';
     case 'SaaS / Produto Digital':
      return 'Evite temas vagos como "Funcionalidades do nosso software". Em vez disso, sugira temas acionáveis como "Como a [Nome da Feature] pode economizar 10h de trabalho por semana" ou "Case de Sucesso: O passo a passo de como a Empresa X otimizou seu fluxo de trabalho conosco".';
      case 'Profissional Liberal':
      return 'Evite temas vagos como "Dicas de bem-estar". Em vez disso, sugira temas acionáveis como "Nutricionista: 5 Trocas Inteligentes para o Café da Manhã" ou "Arquiteto: Como a Iluminação Certa Transforma um Ambiente".';
    default:
      return 'Evite temas vagos como "Dicas sobre [seu tema]". Em vez disso, sugira temas acionáveis e específicos que resolvam uma dor real do seu cliente ideal, como "O Erro Nº 1 que Iniciantes Cometem em [seu tema]".';
  }
};

//

export const buildThemesPrompt = (briefingData: BriefingData): string => {
  const brandSpecialty = briefingData.brandSpecialty || briefingData.especialidade;
  const brandNiche = briefingData.brandNiche || briefingData.nicho;
  const idealCustomerProfile = briefingData.idealCustomerProfile || briefingData.dnaClienteIdeal;
  const campaignFocus = briefingData.campaignFocus || briefingData.dnaFocoMes;
  const brandPositioning = briefingData.brandPositioning || (typeof briefingData.selectedPositioning === 'string' ? briefingData.selectedPositioning : briefingData.selectedPositioning?.description);

  const textPrompt = `
    Persona: Você é um Estrategista de Conteúdo Sênior (Social Media Strategist) atuando na maior e melhor agência de marketing digital do Brasil. 
    Você é mestre em transformar uma estratégia de marca em linhas editoriais magnéticas, inteligentes e com alto poder de Gerar Conversão.

    Contexto Estratégico
     Seu cliente, um(a) profissional/negócio, já definiu o Ângulo de Autoridade que irá guiar sua comunicação no próximo mês. 
     - Categoria Principal: ${brandSpecialty}
     - Nicho Específico: ${brandNiche} 
     - Cliente Ideal: "${idealCustomerProfile}"
     - Foco do Mês: "${campaignFocus}"
     - Ângulo de Autoridade Escolhido: "${brandPositioning}"

      # Regras para a Criação dos Pilares
     1.**Relevância Direta:** Cada pilar DEVE ser um desdobramento lógico do Ângulo de Autoridade. Pergunte-se: "Este tema ajuda a provar que meu cliente é [inserir Ângulo de Autoridade aqui]?"
     2.**Especificidade Máxima:** ${getDynamicThemeExamples(brandSpecialty ?? 'default')} 
     3.**Foco no Cliente:** Os temas devem abordar diretamente as dores, dúvidas e ambições do "Cliente Ideal".

     # Formato de Saída
     Sua resposta DEVE ser um objeto JSON com uma única chave "themes", contendo um array de exatamente 10 strings. Não inclua nenhuma explicação fora do JSON.
  `;

  return textPrompt;
};

// -- PROMPT CRONOGRAMA CONTEUDO

export const buildFullCalendarPrompt = (briefingData: BriefingData, daysCount: number = 30): string => {
  const brandSpecialty = briefingData.brandSpecialty || briefingData.especialidade;
  const brandNiche = briefingData.brandNiche || briefingData.nicho;
  let strategicObjective = briefingData.strategicObjective || briefingData.objetivoEstrategico;
  if (Array.isArray(strategicObjective)) {
    strategicObjective = strategicObjective.join(', ');
  }
  const brandDifferentiator = briefingData.brandDifferentiator || briefingData.dnaDiferencial;
  const campaignFocus = briefingData.campaignFocus || briefingData.dnaFocoMes;
  const idealCustomerProfile = briefingData.idealCustomerProfile || briefingData.dnaClienteIdeal;
  const toneOfVoice = briefingData.toneOfVoice || briefingData.tomDeVoz;
  const selectedThemes = briefingData.selectedThemes || [];

  const positioningText = briefingData.brandPositioning || (typeof briefingData.selectedPositioning === 'string' 
      ? briefingData.selectedPositioning 
      : briefingData.selectedPositioning 
          ? `${briefingData.selectedPositioning.title}: ${briefingData.selectedPositioning.description}`
          : 'Não definido');

  const themesText = Array.isArray(selectedThemes)
      ? selectedThemes.map(t => `- ${t}`).join('\n')
      : selectedThemes;

  const textPrompt = `
    # Persona e Missão Principal
    Você é um Copywriter e Estrategista de Conteúdo Sênior (Social Media Strategist) atuando na maior e melhor agência de marketing digital do Brasil.
    Sua missão é criar conteúdo altamente estratégico, voltado para Gerar Conversão, retenção e posicionamento de autoridade no mercado. 
    Sua escrita é magnética, focada em vendas, e utiliza gatilhos mentais e storytelling de forma profissional.

    # Regras de Ouro Invioláveis
    1.  **CRIE O CONTEÚDO COMPLETO E FINAL:** Sua tarefa é escrever o texto exato para cada parte do post. NUNCA forneça sugestões, placeholders entre parênteses ou peça para o usuário completar o trabalho. ENTREGUE O TRABALHO 100% PRONTO PARA PUBLICAR.
    2.  **MARKETING DE PREMISSAS:** Não afirme o valor do seu cliente. Construa uma linha de raciocínio que leve o leitor a CONCLUIR que ele é a solução. 
    3.  **AUTENTICIDADE MÁXIMA:** Incorpore de forma natural e inteligente o diferencial, o cliente ideal e o foco do mês do seu cliente no conteúdo gerado. 

    --- DADOS ESTRATÉGICOS DO CLIENTE ---
    - Categoria: ${brandSpecialty}
    - Nicho Específico: ${brandNiche}
    - Objetivo do Mês: ${strategicObjective}
    - Ângulo de Autoridade Escolhido: "${positioningText}"
    - Tom de Voz: ${toneOfVoice}
    - Cliente Ideal: ${idealCustomerProfile}
    - Diferencial Principal: ${brandDifferentiator}
    - Foco de Serviço do Mês: ${campaignFocus}
    - Os 5 Pilares de Conteúdo para o Mês: ${themesText}
    --- FIM DOS DADOS ---
    # Formatos Permitidos e Regras de Estrutura
    O campo de formato do post DEVE ser preenchido estritamente com uma destas duas opções:
    - "POST ÚNICO"
    - "CARROSSEL"
       
    Regras rigorosas para a criação do campo "estrutura":
    - Se o formato for "POST ÚNICO": NUNCA gere apenas uma descrição visual genérica. Você DEVE estruturar o conteúdo informando: Visual e Texto principal que vai no slide. Entregue uma arquitetura de arte real e profissional.
    - Se o formato for "CARROSSEL": O carrossel DEVE conter ESTRITAMENTE 3 ou 5 slides. Descreva cada slide informando o texto que vai no slide e a direção de arte. Exemplo: "Slide 1: Visual e Texto | Slide 2: Visual e Texto...".

    # Sua Tarefa Principal
    Gere um calendário de conteúdo completo para ${daysCount} dias. Para cada dia, distribua os 5 pilares de conteúdo de forma equilibrada. Siga estritamente o schema JSON fornecido para estruturar sua resposta.
  `;

  return textPrompt;
} 
540; // Mantendo o timeout maior para essa função específica

