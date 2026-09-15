import type { DailyReport, DashboardStats, RiskAlert } from "@/types";

export const BAIRROS = [
  "13 de Julho",
  "Atalaia",
  "Augusto Franco",
  "Jabotiana",
  "Farolândia",
  "Siqueira Campos",
  "Coroa do Meio",
  "Inácio Barbosa",
];

export const TIPOS_ANOMALIA = [
  "Vazamento na via",
  "Cano estourado",
  "Falta d'água",
  "Pressão muito baixa",
  "Água com coloração alterada",
  "Esgoto a céu aberto",
];

export const MOCK_STATS: DashboardStats = {
  bairrosEmAlerta: 4,
  pressaoMedia: 72,
  vazamentosEvitados: 18,
  statusGeral: "Atenção moderada",
  statusDetalhe:
    "A rede da Iguá opera com sobrecarga na zona oeste. Quatro bairros apresentam variação de pressão acima do limite seguro nas últimas 12 horas.",
  ultimaSincronizacao: "15:32",
};

export const MOCK_RISKS: RiskAlert[] = [
  {
    id: "r1",
    bairro: "Jabotiana",
    pressao: 85,
    nivel: "critico",
    descricao:
      "Pressão sustentada em 85% acima do normal na adutora da Av. Tancredo Neves. Risco altíssimo de rompimento nas próximas 6 horas.",
    atualizadoEm: "Leitura das 15:10",
  },
  {
    id: "r2",
    bairro: "Augusto Franco",
    pressao: 78,
    nivel: "critico",
    descricao:
      "Oscilações bruscas detectadas em três setores. Histórico de dois rompimentos no mesmo trecho em 2026.",
    atualizadoEm: "Leitura das 14:48",
  },
  {
    id: "r3",
    bairro: "Atalaia",
    pressao: 66,
    nivel: "alto",
    descricao:
      "Queda de vazão na orla combinada com pico noturno. Possibilidade de vazamento subterrâneo na Rua Antônio Alves.",
    atualizadoEm: "Leitura das 14:20",
  },
  {
    id: "r4",
    bairro: "13 de Julho",
    pressao: 54,
    nivel: "moderado",
    descricao:
      "Rede estável, porém com perda de 9% de volume entre os medidores da Av. Beira Mar. Monitoramento reforçado.",
    atualizadoEm: "Leitura das 13:55",
  },
];

export const MOCK_REPORTS: DailyReport[] = [
  {
    id: "n1",
    hora: "15:30",
    titulo: "Jabotiana entra em risco crítico após pico de pressão",
    resumo:
      "A leitura automática do webhook diário apontou 85% de pressão na adutora principal. Equipes da Iguá foram acionadas para inspeção preventiva.",
    bairro: "Jabotiana",
  },
  {
    id: "n2",
    hora: "13:05",
    titulo: "Augusto Franco registra terceira oscilação da semana",
    resumo:
      "Moradores relataram queda de água pela manhã. A IA cruzou os relatos com os sensores e identificou padrão compatível com trinca em tubulação antiga.",
    bairro: "Augusto Franco",
  },
  {
    id: "n3",
    hora: "11:40",
    titulo: "Orla da Atalaia com vazão irregular no fim da manhã",
    resumo:
      "Hotéis e condomínios da orla podem sentir redução de pressão até o início da noite. Sem previsão de desabastecimento total.",
    bairro: "Atalaia",
  },
  {
    id: "n4",
    hora: "09:15",
    titulo: "13 de Julho tem perda de volume monitorada",
    resumo:
      "Diferença de 9% entre medidores sugere vazamento pequeno e ainda não visível. O bairro segue em observação nas próximas 48 horas.",
    bairro: "13 de Julho",
  },
  {
    id: "n5",
    hora: "07:00",
    titulo: "Balanço da madrugada: rede normalizada na zona sul",
    resumo:
      "Farolândia, Coroa do Meio e Inácio Barbosa operaram dentro dos parâmetros durante toda a madrugada, sem registros de anomalia.",
    bairro: "Zona Sul",
  },
];

export const RESPOSTAS_IA: { termos: string[]; resposta: string }[] = [
  {
    termos: ["jabotiana"],
    resposta:
      "Jabotiana está em risco crítico agora. A pressão da adutora chegou a 85% acima do normal na leitura das 15:10. Recomendo armazenar água e evitar uso intenso até o fim da tarde.",
  },
  {
    termos: ["augusto franco"],
    resposta:
      "Augusto Franco registrou a terceira oscilação da semana. O padrão indica trinca em tubulação antiga. A Iguá já foi notificada e há risco de interrupção curta hoje à noite.",
  },
  {
    termos: ["atalaia"],
    resposta:
      "Na Atalaia a vazão está irregular desde o fim da manhã, principalmente na orla. A pressão está em 66% do limite de alerta — sem previsão de desabastecimento total.",
  },
  {
    termos: ["13 de julho", "treze de julho"],
    resposta:
      "O 13 de Julho está com perda de 9% de volume entre os medidores da Av. Beira Mar. É um vazamento pequeno e ainda não visível; o bairro segue em observação por 48 horas.",
  },
  {
    termos: ["vazamento", "reportar", "reclamar"],
    resposta:
      "Você pode registrar uma ocorrência pelo botão 'Reportar Vazamento' no topo da página. Informe bairro, tipo de anomalia e uma breve descrição — isso ajuda a IA a cruzar os dados dos sensores.",
  },
  {
    termos: ["falta", "água", "agua", "abastecimento"],
    resposta:
      "Hoje não há desabastecimento programado em Aracaju. Quatro bairros estão em alerta por variação de pressão: Jabotiana, Augusto Franco, Atalaia e 13 de Julho.",
  },
];

export const RESPOSTA_PADRAO =
  "Ainda não tenho leitura específica sobre isso. Posso te contar a situação de hoje em bairros como Jabotiana, Augusto Franco, Atalaia ou 13 de Julho — é só perguntar.";
