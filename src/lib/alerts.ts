import type { RiskLevel } from "../types";

export const LIMITE_ALERTAS_EXIBIDOS = 20;

export interface AlertaApi {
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

export function nivelDoAlerta(alerta: AlertaApi): RiskLevel | null {
  const tipo = alerta.tipo_alerta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase();
  if (tipo === "VAZAMENTO CRITICO") return "critico";
  if (tipo === "NORMAL") return "normal";
  return null;
}

export function timestampDoAlerta(alerta: AlertaApi): string {
  return alerta.hora_leitura?.trim() || alerta.lido_em || alerta.criado_em;
}

function ordemDoAlerta(alerta: AlertaApi): number {
  const leitura = Date.parse(timestampDoAlerta(alerta));
  if (Number.isFinite(leitura)) return leitura;
  // A time-only reading uses the date assigned by the receiving endpoint.
  return Date.parse(alerta.lido_em || alerta.criado_em) || 0;
}

export function prepararAlertas(alertas: AlertaApi[]): AlertaApi[] {
  const vistos = new Set<string>();
  return [...alertas]
    .sort((a, b) => ordemDoAlerta(b) - ordemDoAlerta(a) || Date.parse(b.criado_em) - Date.parse(a.criado_em))
    .filter((alerta) => {
      if (nivelDoAlerta(alerta) === null) return false;
      const bairro = (alerta.bairro?.trim() || "Rede central").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const timestamp = timestampDoAlerta(alerta);
      const data = Date.parse(timestamp);
      const momento = Number.isFinite(data) ? new Date(data).toISOString() : `${(alerta.lido_em || alerta.criado_em).slice(0, 10)}T${timestamp}`;
      const chave = JSON.stringify([bairro, momento]);
      if (vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    })
    .slice(0, LIMITE_ALERTAS_EXIBIDOS);
}
export function chaveDoBairro(alerta: Pick<AlertaApi, "bairro">): string {
  return (alerta.bairro?.trim() || "Rede central").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Mais recente de cada bairro, só estados aceitos, ordenada do mais recente ao mais antigo. Sem limite. */
export function ultimaLeituraPorBairro(alertas: AlertaApi[]): AlertaApi[] {
  const vistos = new Set<string>();
  return [...alertas]
    .sort((a, b) => ordemDoAlerta(b) - ordemDoAlerta(a) || Date.parse(b.criado_em) - Date.parse(a.criado_em))
    .filter((alerta) => {
      if (nivelDoAlerta(alerta) === null) return false;
      const chave = chaveDoBairro(alerta);
      if (vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    });
}

/** VAZAMENTO CRÍTICO primeiro, depois Normal; dentro de cada grupo, mais recente primeiro. */
export function ordenarPorUrgencia(alertas: AlertaApi[]): AlertaApi[] {
  const peso = (a: AlertaApi) => (nivelDoAlerta(a) === "critico" ? 0 : 1);
  return [...alertas].sort((a, b) => peso(a) - peso(b) || ordemDoAlerta(b) - ordemDoAlerta(a) || Date.parse(b.criado_em) - Date.parse(a.criado_em));
}
