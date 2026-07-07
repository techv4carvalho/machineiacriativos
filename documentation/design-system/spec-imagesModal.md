# Spec: Modal de Configuração de Imagens (ConfigCriativo.tsx)

## 1. Visão Geral
O componente ConfigCriativo.tsx atua como um modal de pós-geração. Ele é acionado quando uma ou mais imagens são geradas pela IA e fornece uma interface isolada para gerenciar, refinar e exportar esses criativos.

## 2. Props e Interface Base
- isOpen (boolean): Controle de visibilidade do modal.
- onClose (function): Função para fechar o modal.
- image (GeneratedImage | null): Objeto contendo os dados da imagem gerada (URLs, prompt, legenda, ID do grupo).
- partnerId (string, opcional): Contexto do cliente atual.
- openExtractInitially (boolean, opcional): Abre automaticamente o fluxo de extração de estilo.

## 3. Estados Locais (Hooks)
O componente lida com uma grande quantidade de estados, divididos por fluxos de funcionalidade:

### Fluxo de Componentes Visuais
- isCreatePostOpen / selectedPostImages: Gerencia o fluxo de criação de Post (encaminha as imagens para o CreatePostCraft).
- 
otification: Controle do modal interno de notificações do sistema.

### Integração Canva
- isCanvaLoginOpen: Controle do modal de credenciais do Canva.
- canvaLoadingId: Controle de estado de loading ao enviar imagem para a API do Canva.
- pendingCanvaUrl: Armazena a URL pausada caso a autenticação do Canva falhe.

### Extração de Style-Spec (Agente IA)
- isStyleModalOpen: Controle do modal de extração de estilo.
- styleNameInput: Nome customizado fornecido pelo usuário.
- isExtractingStyle: Estado de processamento (loading).
- extractedStyleName: Exibição visual da tag de estilo salvo no cabeçalho.

### Regeneração e Refinamento (Agente IA)
- egenerateModalOpen: Controle do modal de ajuste via IA.
- egenerateSlideIndex: Índice específico da imagem selecionada num carrossel para atuar como base.
- egenerateInstructions: Instrução textual para ajuste (ex: "remova as bordas", "mude a cor").
- egenerateStyle: Dropdown carregando estilos previamente salvos.
- egenerateSlideCount: Quantidade de slides da nova geração.
- isRegenerating: Estado de processamento (loading).
- savedStyles: Array dos estilos mapeados para o partnerId ativo.
- generatedGroupId: ID referenciando o histórico após o sucesso na regeneração.

## 4. Métodos e Integrações (Cloud Functions)

1. **Download Local:**
   - downloadImage: Baixa individualmente o slide proxying CORS via API Route /api/proxy-image.
   - downloadAllAsZip: Une o array de URLs e gera um .zip nativo via pacote jszip.

2. **Criação de Posts:**
   - handleCreatePost: Preenche selectedPostImages e dispara o modal CreatePostCraft.

3. **Integração Externa (Canva):**
   - handleOpenInCanva: Verifica o user. Chama uploadAssetToCanva e, se sucesso, createCanvaDesignFromAsset. Redireciona via _blank para a URL da prancheta montada.

4. **Extração de Padrões Visual (Style-Spec):**
   - handleExtractStyle: Mapeia todos os prompts contidos no groupId original. Envia para a Function extractStyleSpec. Salva no DB através do studioService.saveStyleDesign().

5. **Ajuste via IA (Regeneração):**
   - handleRegenerate:
     1. Localiza o originalPrompt no histórico/banco.
     2. Chama a Function egeneratePrompt anexando o originalPrompt, instructions e style.
     3. Carrega o Identity (ClientStyle) do Partner.
     4. Envia o novo prompt lapidado para a Function generateImageSocialMedia.
     5. Exibe confirmação com ID gerado.

## 5. Estrutura Atual (Problemas Mapeados)
- **Tema:** Combinação g-white e g-gray-50 desalinhada do Glassmorphism.
- **Acúmulo Visual:** Cada imagem num array acarreta na renderização de múltiplos botões horizontais/verticais.
- **UX Modais Aninhados:** Sub-tarefas (Regenerar, Extrair Estilo) abrem popups por cima do popup atual, criando fadiga de tela e prejudicando o contexto.

*(Documento gerado como base estrutural para a refatoração v3).*
