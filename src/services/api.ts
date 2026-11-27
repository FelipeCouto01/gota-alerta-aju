/**
 * Camada de acesso a dados do portal.
 *
 * Os alertas já vêm do banco (gravados pelo endereço /api/public/alertas que a
 * automação chama). Quando ainda não há alerta algum — ou o backend falha — o
 * portal volta a mostrar os dados de exemplo, para a página nunca ficar vazia.
 *
 * O chat consulta o agente n8n; o formulário de reporte segue simulado.
 */
import {
  MOCK_REPORTS,
  MOCK_RISKS,
  MOCK_STATS,
  RESPOSTA_PADRAO,
} from "@/data/mock";
import { perguntarIa } from "@/lib/chat.functions";
import { nivelDoAlerta, ordenarPorUrgencia, prepararAlertas, ultimaLeituraPorBairro, type AlertaApi } from "@/lib/alerts";
import type { DailyReport, DashboardStats, LeakReport, RiskAlert } from "@/types";

export const API_BASE_URL = "/api";
const ENDPOINT_ALERTAS = "/api/public/alertas";

/**
 * Referência usada só para desenhar a barra de pressão do card: 80 mca vale 100%.
 * Ajuste este número se a rede da sua região tiver outro limite de trabalho.
 */
export const PRESSAO_LIMITE_MCA = 80;

function delay<T>(data: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

function formatarNumero(valor: number): string {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

function horaDe(dataIso: string | null): string | null {
  if (!dataIso) return null;
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return null;
  return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/** Pressão em mca vira porcentagem da barra, respeitando o limite de referência. */
function pressaoEmPercentual(pressaoMca: number): number {
  return Math.max(0, Math.min(100, Math.round((pressaoMca / PRESSAO_LIMITE_MCA) * 100)));
}

function medirAlerta(alerta: AlertaApi): string {
  const partes: string[] = [];
  if (alerta.pressao_mca !== null) partes.push(`pressão de ${formatarNumero(alerta.pressao_mca)} mca`);
  if (alerta.vazao_m3h !== null) partes.push(`vazão de ${formatarNumero(alerta.vazao_m3h)} m³/h`);
  if (alerta.vibracao_rmss !== null) partes.push(`vibração RMS de ${formatarNumero(alerta.vibracao_rmss)}`);
  if (!partes.length) return "Leitura recebida da automação sem valores numéricos.";

  const primeira = partes[0] ?? "";
  const demais = partes.slice(1).join(", ");
  const iniciada = `${primeira.charAt(0).toUpperCase()}${primeira.slice(1)}`;
  return demais ? `${iniciada}, ${demais}.` : `${iniciada}.`;
}

function bairroDo(alerta: AlertaApi): string {
  return alerta.bairro?.trim() || "Rede central";
}

function momentoDo(alerta: AlertaApi): string | null {
  const leitura = alerta.hora_leitura?.trim();
  if (leitura && /^\d{2}:\d{2}(:\d{2})?$/.test(leitura)) return leitura.slice(0, 5);
  return horaDe(leitura ?? null) ?? horaDe(alerta.lido_em) ?? horaDe(alerta.criado_em);
}

function paraCardRisco(alerta: AlertaApi): RiskAlert[] {
  const nivel = nivelDoAlerta(alerta);
  if (nivel === null) return [];
  return [{
    id: alerta.id,
    bairro: bairroDo(alerta),
    pressao:
      alerta.pressao_mca !== null ? pressaoEmPercentual(alerta.pressao_mca) : 0,
    nivel,
    descricao: medirAlerta(alerta),
    atualizadoEm: momentoDo(alerta)
      ? `Leitura das ${momentoDo(alerta)}`
      : "Recebido agora há pouco",
  }];
}

function paraRelatorio(alerta: AlertaApi): DailyReport {
  const bairro = bairroDo(alerta);
  return {
    id: alerta.id,
    hora: momentoDo(alerta) ?? new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    titulo: `${nivelDoAlerta(alerta) === "critico" ? "VAZAMENTO CRÍTICO" : "Normal"} em ${bairro}`,
    resumo: medirAlerta(alerta),
    bairro,
  };
}

function paraPainel(alertas: AlertaApi[]): DashboardStats {
  const ultimo = alertas[0];
  const bairros = new Set(alertas.map(bairroDo));
  const bairrosCriticos = new Set(alertas.filter((a) => nivelDoAlerta(a) === "critico").map(bairroDo));
  const comPressao = alertas.filter((a) => a.pressao_mca !== null);
  const pressaoMedia = comPressao.length
    ? Math.round(
        comPressao.reduce((soma, a) => soma + pressaoEmPercentual(a.pressao_mca as number), 0) /
          comPressao.length,
      )
    : MOCK_STATS.pressaoMedia;
  const criticos = alertas.filter((a) => nivelDoAlerta(a) === "critico").length;
  const statusGeral = criticos ? "VAZAMENTO CRÍTICO" : "Normal";

  const detalhe = `Últimas leituras: ${alertas.length}, sendo ${criticos} com VAZAMENTO CRÍTICO e ${alertas.length - criticos} com estado Normal. ${
    bairros.size ? `Bairros acompanhados: ${[...bairros].join(", ")}.` : ""
  }`.trim();

  return {
    bairrosEmAlerta: bairrosCriticos.size,
    pressaoMedia,
    // A automação ainda não envia esse número: segue o valor do exemplo.
    vazamentosEvitados: MOCK_STATS.vazamentosEvitados,
    statusGeral,
    statusDetalhe: detalhe,
    ultimaSincronizacao:
      (ultimo && (momentoDo(ultimo) ?? horaDe(ultimo.criado_em))) ?? MOCK_STATS.ultimaSincronizacao,
  };
}

let promessaAlertas: Promise<AlertaApi[]> | null = null;

/** Uma chamada só por carregamento de página, reaproveitada pelas três seções. */
function carregarAlertas(forcarAtualizacao = false): Promise<AlertaApi[]> {
  if (!promessaAlertas || forcarAtualizacao) {
    promessaAlertas = fetch(`${ENDPOINT_ALERTAS}?limite=50`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json: { alertas?: AlertaApi[] }) => json.alertas ?? [])
      .catch((erro) => {
        console.warn("[RedeGota] sem leitura do backend, usando dados de exemplo:", erro);
        return [] as AlertaApi[];
      });
  }
  return promessaAlertas;
}

let promessaPorBairro: Promise<AlertaApi[]> | null = null;

/** Leitura mais recente de cada bairro (estado atual), reaproveitada pelo painel e pelos riscos. */
function carregarPorBairro(): Promise<AlertaApi[]> {
  if (!promessaPorBairro) {
    promessaPorBairro = fetch(`${ENDPOINT_ALERTAS}?por_bairro=1`, { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json: { alertas?: AlertaApi[] }) => json.alertas ?? [])
      .catch((erro) => {
        console.warn("[RedeGota] sem estado por bairro do backend:", erro);
        return [] as AlertaApi[];
      });
  }
  return promessaPorBairro;
}

/** GET /dashboard/stats */
export async function getDashboardStats(): Promise<DashboardStats> {
  const alertas = await carregarPorBairro();
  return alertas.length ? paraPainel(ultimaLeituraPorBairro(alertas)) : MOCK_STATS;
}

/** GET /risks */
export async function getRisks(): Promise<RiskAlert[]> {
  const alertas = await carregarPorBairro();
  return alertas.length ? ordenarPorUrgencia(ultimaLeituraPorBairro(alertas)).flatMap(paraCardRisco) : MOCK_RISKS;
}

/** GET /reports */
export async function getReports(): Promise<DailyReport[]> {
  const alertas = await carregarAlertas();
  return alertas.length ? prepararAlertas(alertas).map(paraRelatorio) : MOCK_REPORTS;
}

/** Envia a pergunta ao agente de IA no n8n (via servidor, para evitar CORS). */
export async function sendMessage(pergunta: string): Promise<string> {
  const { resposta } = await perguntarIa({ data: { pergunta } });
  return resposta || RESPOSTA_PADRAO;
}


/** POST /reports/leak */
export function submitLeakReport(
  report: LeakReport,
): Promise<{ protocolo: string }> {
  const protocolo = `RG-${Math.floor(100000 + Math.random() * 899999)}`;
  console.info("Reporte enviado (mock):", report);
  return delay({ protocolo }, 1200);
}
