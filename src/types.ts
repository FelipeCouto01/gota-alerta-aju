export type RiskLevel = "critico" | "alto" | "moderado";

export interface RiskAlert {
  id: string;
  bairro: string;
  pressao: number;
  nivel: RiskLevel;
  descricao: string;
  atualizadoEm: string;
}

export interface DailyReport {
  id: string;
  hora: string;
  titulo: string;
  resumo: string;
  bairro: string;
}

export interface DashboardStats {
  bairrosEmAlerta: number;
  pressaoMedia: number;
  vazamentosEvitados: number;
  statusGeral: string;
  statusDetalhe: string;
  ultimaSincronizacao: string;
}

export interface ChatMessage {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  hora: string;
}

export interface LeakReport {
  bairro: string;
  tipo: string;
  descricao: string;
}
