/**
 * Camada de acesso a dados do portal.
 *
 * Os alertas já vêm do banco (gravados pelo endereço /api/public/alertas que a
 * automação chama). Quando ainda não há alerta algum — ou o backend falha — o
 * portal volta a mostrar os dados de exemplo, para a página nunca ficar vazia.
 *
 * O chat e o formulário de reporte seguem simulados: troque o corpo de
 * `sendMessage` e `submitLeakReport` por um `fetch` quando essas rotas existirem.
 */
import {
  MOCK_REPORTS,
  MOCK_RISKS,
  MOCK_STATS,
  RESPOSTAS_IA,
  RESPOSTA_PADRAO,
} from "@/data/mock";
import type { DailyReport, DashboardStats, LeakReport, RiskAlert, RiskLevel } from "@/types";

export const API_BASE_URL = "/api";
const ENDPOINT_ALERTAS = "/api/public/alertas";

/**
 * Referência usada só para desenhar a barra de pressão do card: 80 mca vale 100%.
 * Ajuste este número se a rede da sua região tiver outro limite de trabalho.
 */
export const PRESSAO_LIMITE_MCA = 80;

interface AlertaApi {
  id: string;
  tipo_alerta: string;
  bairro: string | null;
  pressao_mca: number | null;
  vazao_m3h: number | null;
  vibracao_rmss: number | null;
  hora_leitura: string | null;
  lido_em: string | null;
  criado_em: string;
}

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

function nivelDoAlerta(alerta: AlertaApi): RiskLevel {
  const tipo = alerta.tipo_alerta
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  if (tipo.includes("CRIT")) return "critico";
  if (tipo.includes("IMINENTE") || tipo.includes("ALTO") || tipo.includes("URGENTE")) return "alto";
  return "moderado";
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
  return horaDe(alerta.lido_em) ?? horaDe(alerta.criado_em);
}

function paraCardRisco(alerta: AlertaApi): RiskAlert {
  return {
    id: alerta.id,
    bairro: bairroDo(alerta),
    pressao:
      alerta.pressao_mca !== null ? pressaoEmPercentual(alerta.pressao_mca) : 0,
    nivel: nivelDoAlerta(alerta),
    descricao: medirAlerta(alerta),
    atualizadoEm: momentoDo(alerta)
      ? `Leitura das ${momentoDo(alerta)}`
      : "Recebido agora há pouco",
  };
}

function paraRelatorio(alerta: AlertaApi): DailyReport {
  const bairro = bairroDo(alerta);
  return {
    id: alerta.id,
    hora: momentoDo(alerta) ?? new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    titulo: `${alerta.tipo_alerta} em ${bairro}`,
    resumo: medirAlerta(alerta),
    bairro,
  };
}

function paraPainel(alertas: AlertaApi[]): DashboardStats {
  const ordenados = [...alertas].sort(
    (a, b) => new Date(b.lido_em ?? b.criado_em).getTime() - new Date(a.lido_em ?? a.criado_em).getTime(),
  );
  const ultimo = ordenados[0];
  const bairros = new Set(alertas.map(bairroDo));
  const comPressao = alertas.filter((a) => a.pressao_mca !== null);
  const pressaoMedia = comPressao.length
    ? Math.round(
        comPressao.reduce((soma, a) => soma + pressaoEmPercentual(a.pressao_mca as number), 0) /
          comPressao.length,
      )
    : MOCK_STATS.pressaoMedia;
  const criticos = alertas.filter((a) => nivelDoAlerta(a) === "critico").length;
  const alertasAltos = alertas.filter((a) => nivelDoAlerta(a) === "alto").length;

  const statusGeral = criticos
    ? "Atenção máxima"
    : alertasAltos
      ? "Atenção moderada"
      : "Rede estável";

  const detalhe = `A automação enviou ${alertas.length} ${alertas.length === 1 ? "leitura" : "leituras"} hoje, sendo ${criticos} em nível crítico e ${alertasAltos} em nível alto. ${
    bairros.size ? `Bairros acompanhados: ${[...bairros].join(", ")}.` : ""
  }`.trim();

  return {
    bairrosEmAlerta: bairros.size || alertas.length,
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

/** GET /dashboard/stats */
export async function getDashboardStats(): Promise<DashboardStats> {
  const alertas = await carregarAlertas();
  return alertas.length ? paraPainel(alertas) : MOCK_STATS;
}

/** GET /risks */
export async function getRisks(): Promise<RiskAlert[]> {
  const alertas = await carregarAlertas();
  return alertas.length ? alertas.map(paraCardRisco) : MOCK_RISKS;
}

/** GET /reports */
export async function getReports(): Promise<DailyReport[]> {
  const alertas = await carregarAlertas();
  return alertas.length ? alertas.map(paraRelatorio) : MOCK_REPORTS;
}

const WEBHOOK_CHAT_IA =
  "https://luizcouto02.app.n8n.cloud/webhook/2a9c8a00-254d-4068-8948-52c2c5b0d8f2";

/** POST no webhook do agente de IA (n8n) */
export async function sendMessage(pergunta: string): Promise<string> {
  try {
    const res = await fetch(WEBHOOK_CHAT_IA, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ pergunta }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const bruto = await res.text();
    let dados: unknown;
    try {
      dados = JSON.parse(bruto);
    } catch {
      return bruto.trim() || RESPOSTA_PADRAO;
    }
    const item = Array.isArray(dados) ? dados[0] : dados;
    const obj = (item ?? {}) as Record<string, unknown>;
    const resposta = obj["resposta"] ?? obj["output"] ?? obj["text"] ?? obj["message"];
    return typeof resposta === "string" && resposta.trim() ? resposta : RESPOSTA_PADRAO;
  } catch (erro) {
    console.warn("[RedeGota] falha ao consultar o agente de IA:", erro);
    throw erro;
  }
}


/** POST /reports/leak */
export function submitLeakReport(
  report: LeakReport,
): Promise<{ protocolo: string }> {
  const protocolo = `RG-${Math.floor(100000 + Math.random() * 899999)}`;
  console.info("Reporte enviado (mock):", report);
  return delay({ protocolo }, 1200);
}
