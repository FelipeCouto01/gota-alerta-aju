# RedeGota Aju — Portal de Alertas Hídricos

Portal de página única para moradores de Aracaju acompanharem riscos de vazamento na rede de água, com feed diário e um chat de perguntas à IA (respostas simuladas por enquanto).

## Seções da página

1. **Cabeçalho fixo** — logo com ícone de gota, links para Alertas de Hoje, Feed e Fale com a IA, e botão laranja "Reportar Vazamento". Menu compacto no celular.
2. **Painel do Dia** — data de hoje por extenso, status geral de Aracaju em destaque e 3 mini-cards: bairros em alerta, pressão média da rede, vazamentos evitados.
3. **Riscos Iminentes** — grade de cards vermelhos/laranja por bairro, com nível de pressão, barra de intensidade, horário da leitura e selo de criticidade. Visualmente o bloco mais forte da página.
4. **Feed de Relatórios** — lista estilo notícias com hora, título, resumo e etiqueta de bairro.
5. **Pergunte à IA** — chat com balão de boas-vindas, histórico rolável, sugestões de perguntas rápidas e campo de envio. As respostas vêm de dados simulados até a sua API ser conectada.
6. **Rodapé** — aviso de projeto acadêmico (UFS) e contatos.

## Dados simulados

Bairros: 13 de Julho, Atalaia, Augusto Franco, Jabotiana, Farolândia, Siqueira Campos, Coroa do Meio, Inácio Barbosa. Textos em português, com pressões, horários e relatórios realistas.

## Estilo

Azul marinho como cor principal, fundo branco, cinzas para texto, laranja/vermelho para ações e alertas. Tipografia Inter. Cards com cantos levemente arredondados, tudo pensado primeiro para celular.

## Notas técnicas

- Página única em `src/routes/index.tsx` (substitui o placeholder), com metadados próprios de título/descrição.
- Componentes separados em `src/components/redegota/`: `Header`, `HeroPanel`, `StatCard`, `RiskGrid`/`RiskCard`, `NewsFeed`/`NewsItem`, `AiChat`, `Footer`.
- Dados simulados isolados em `src/data/mock.ts` e tipos em `src/types.ts`, para troca direta pela API FastAPI/Flask depois.
- Chat com uma única função `sendMessage` mockada, ponto único de substituição pela chamada HTTP real.
- Tokens de cor (azul marinho, laranja de alerta, vermelho crítico) definidos em `src/styles.css`; fonte Inter carregada via `<link>` no root.
- shadcn/ui (button, card, badge, input, scroll-area, separator) e ícones Lucide.
