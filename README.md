# Alerta Água Aracaju

Atue como um Engenheiro de Front-end Sênior e Especialista em UI/UX. Preciso que você desenvolva a estrutura completa de um web app moderno, responsivo e focado em utilidade pública. Utilize React, Tailwind CSS, shadcn/ui e ícones Lucide.

1. Visão Geral do Projeto e Contexto para a IA

Nome do Projeto: RedeGota Aju

Nicho de Atuação: Monitoramento hídrico e Alertas de Vazamento para a cidade de Aracaju.

Objetivo Principal: Funcionar como um portal dinâmico (estilo feed de notícias/dashboard) onde os moradores veem os riscos de vazamento da rede (Iguá) no dia de HOJE. O sistema também terá uma interface onde o morador pode fazer perguntas diretas para uma IA sobre a situação do seu bairro.

Público-alvo: Moradores de Aracaju.

2. Design System e Estilo visual

Vibe/Tom: Criativo, vibrante, mas que transmita urgência e segurança.

Cores Principais: Azul marinho como cor primária (remetendo à água), branco para fundo, tons de cinza para texto, e laranja/vermelho para os botões de ação e alertas de risco iminente.

Tipografia: Moderna e legível (Inter ou Roboto).

Layout: 100% responsivo (Mobile-first). Clean, com cards bem definidos e bordas levemente arredondadas.

3. Estrutura de Páginas e Componentes (Single Page Application) A interface deve ser dividida nas seguintes seções principais:

Header (Navegação): Logo à esquerda (com ícone de gota), links no centro (Alertas de Hoje, Feed de Notícias, Fale com a IA) e um botão de CTA "Reportar Vazamento". Header sticky.

Hero Section / Painel do Dia: Um cabeçalho chamativo com a data de hoje e um grande "Status Geral de Aracaju". Adicione 3 mini-cards estatísticos no topo (ex: "Bairros em Alerta", "Pressão Média da Rede", "Vazamentos Evitados").

Seção "Riscos Iminentes" (Destaque Urgente): Um grid com cards vermelhos ou laranjas mostrando os bairros que a IA detectou risco altíssimo de rompimento após ler o webhook diário. (Mock data ex: "Bairro Jabotiana: Pressão em 85% - Risco Crítico").

Feed de Notícias / Relatório Diário: Uma lista estilo blog/feed mostrando os últimos relatórios gerados pela IA sobre a situação hídrica da cidade. Cada item deve ter hora, título e um breve resumo.

Módulo "Pergunte à IA" (Interface de Chat): Uma seção em destaque (pode ocupar metade da tela ou ser um widget flutuante grande) contendo uma interface de chat clássica.

Deve ter um balão de boas-vindas: "Olá! Sou a IA do RedeGota. Quer saber a situação da água no seu bairro hoje?"

Espaço para as mensagens roláveis e um campo de input de texto com botão de enviar.

Footer: Simples, com aviso legal de que é um projeto acadêmico (UFS) e links de contato.

4. Instruções de Execução para o Lovable

Crie o layout focando na legibilidade dos alertas. Os bairros em risco devem chamar muita atenção visual.

Gere dados falsos (mock data) realistas em português focados em Aracaju (Bairros: 13 de Julho, Atalaia, Augusto Franco, Jabotiana) para preencher o feed de notícias e os riscos iminentes.

Mantenha o código modular (um componente para o Chat, um para os Cards de Risco, etc.) para que eu possa conectar minha API Python (FastAPI/Flask) posteriormente.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gota-alerta-aju.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3efd6164-1056-4380-8764-e5abff3d6035).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
