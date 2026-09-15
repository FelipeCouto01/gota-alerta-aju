# RedeGota Aju — Portal de Alertas Hídricos

Portal de página única para moradores de Aracaju acompanharem riscos de vazamento na rede de água, com feed diário e um chat de perguntas à IA (respostas simuladas por enquanto).

## Seções da página

1. **Cabeçalho fixo** — logo com ícone de gota, links para Alertas de Hoje, Feed e Fale com a IA, e botão laranja "Reportar Vazamento". Menu compacto no celular.
2. **Painel do Dia** — data de hoje por extenso, status geral de Aracaju em destaque e 3 mini-cards: bairros em alerta, pressão média da rede, vazamentos evitados. Abaixo, uma linha discreta: "Última sincronização de dados: 15:32".
3. **Riscos Iminentes** — grade de cards vermelhos/laranja por bairro, com nível de pressão, barra de intensidade, horário da leitura e selo de criticidade. Visualmente o bloco mais forte da página.
4. **Feed de Relatórios** — lista estilo notícias com hora, título, resumo e etiqueta de bairro.
5. **Pergunte à IA** — chat com balão de boas-vindas, histórico rolável, sugestões de perguntas rápidas e campo de envio. Enquanto a resposta não chega, aparece o indicador "IA digitando...". As respostas vêm de dados simulados até a sua API ser conectada.
6. **Modal Reportar Vazamento** — janela sobreposta com formulário: bairro (lista), tipo de anomalia (lista), descrição e botão Enviar, com confirmação de envio e estado de carregamento.
7. **Rodapé** — aviso de projeto acadêmico (UFS) e contatos.

## Dados simulados

Bairros: 13 de Julho, Atalaia, Augusto Franco, Jabotiana, Farolândia, Siqueira Campos, Coroa do Meio, Inácio Barbosa. Textos em português, com pressões, horários e relatórios realistas.

## Estilo

Azul marinho como cor principal, fundo branco, cinzas para texto, laranja/vermelho para ações e alertas. Tipografia Inter. Cards com cantos levemente arredondados, tudo pensado primeiro para celular.

## Notas técnicas

- Página única em `src/routes/index.tsx` (substitui o placeholder), com metadados próprios de título/descrição.
- Componentes em `src/components/redegota/`: `Header`, `HeroPanel`, `StatCard`, `RiskGrid`/`RiskCard`, `NewsFeed`/`NewsItem`, `AiChat`, `ReportLeakDialog`, `Footer`.
- `src/services/api.ts` concentra toda a camada de dados como funções assíncronas que simulam HTTP com `Promise` + `setTimeout`: `getDashboardStats`, `getRisks`, `getReports`, `sendMessage`, `submitLeakReport`. Trocar o corpo por `fetch` para o FastAPI/Flask é o único passo futuro.
- Dados simulados em `src/data/mock.ts` e tipos compartilhados em `src/types.ts`.
- Carregamento e erros tratados por seção; chat com estado `isTyping`.
- Tokens de cor (azul marinho, laranja de alerta, vermelho crítico) definidos em `src/styles.css`; fonte Inter carregada via `<link>` no root.
- shadcn/ui (button, card, badge, input, textarea, select, dialog, scroll-area, skeleton, separator, sonner) e ícones Lucide.
