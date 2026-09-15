/**
 * Camada de acesso a dados.
 *
 * Hoje tudo é simulado com Promise + setTimeout. Para conectar a API Python
 * (FastAPI/Flask), basta trocar o corpo de cada função por um `fetch` para o
 * endpoint correspondente — as assinaturas e os tipos permanecem os mesmos.
 */
import {
  MOCK_REPORTS,
  MOCK_RISKS,
  MOCK_STATS,
  RESPOSTAS_IA,
  RESPOSTA_PADRAO,
} from "@/data/mock";
import type { DailyReport, DashboardStats, LeakReport, RiskAlert } from "@/types";

export const API_BASE_URL = "/api";

function delay<T>(data: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

/** GET /dashboard/stats */
export function getDashboardStats(): Promise<DashboardStats> {
  return delay(MOCK_STATS, 600);
}

/** GET /risks */
export function getRisks(): Promise<RiskAlert[]> {
  return delay(MOCK_RISKS, 800);
}

/** GET /reports */
export function getReports(): Promise<DailyReport[]> {
  return delay(MOCK_REPORTS, 900);
}

/** POST /chat */
export function sendMessage(pergunta: string): Promise<string> {
  const texto = pergunta.toLowerCase();
  const match = RESPOSTAS_IA.find((item) =>
    item.termos.some((termo) => texto.includes(termo)),
  );
  return delay(match ? match.resposta : RESPOSTA_PADRAO, 1400);
}

/** POST /reports/leak */
export function submitLeakReport(
  report: LeakReport,
): Promise<{ protocolo: string }> {
  const protocolo = `RG-${Math.floor(100000 + Math.random() * 899999)}`;
  console.info("Reporte enviado (mock):", report);
  return delay({ protocolo }, 1200);
}
