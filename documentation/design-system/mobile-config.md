Aqui estão os tamanhos e classes que estou utilizando como Padrão de Responsividade Mobile-First. Você pode aderir a esse padrão para novos componentes:

1. Contêineres e Cards Principais (.dashboard-panel-light)

Padding: p-4 md:p-8
Bordas: rounded-2xl md:rounded-3xl
Espaçamentos (Flex/Grid): gap-3 md:gap-6 ou space-y-4 md:space-y-6
2. Cards Secundários / Internos
Padding: p-3 md:p-4 ou p-4 md:p-6
Bordas: rounded-xl md:rounded-2xl
3. Textos e Tipografia

Títulos de Página: text-xl md:text-3xl
Títulos de Cards: text-base md:text-xl
Textos e Parágrafos Comuns: text-xs md:text-base ou text-[11px] md:text-sm
Labels e Badges Menores: text-[10px] md:text-xs
4. Ícones e Contêineres de Destaque

Caixa Grande: w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl
Ícone Grande Interno: w-5 h-5 md:w-6 md:h-6
Caixa Média: w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl
Ícone Médio Interno: w-4 h-4 md:w-5 md:h-5
5. Botões e Inputs

Botões Grandes: Padding reduzido para px-6 py-2.5 md:px-8 md:py-3 com texto text-sm md:text-base
Inputs / Textareas: Padding p-3 md:p-4, fonte text-sm md:text-base e borda rounded-xl md:rounded-2xl