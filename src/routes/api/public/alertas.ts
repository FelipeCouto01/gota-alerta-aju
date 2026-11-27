/**
 * Endereço de recebimento de alertas (chamado pela automação externa, ex.: n8n).
 *
 * POST   /api/public/alertas  -> grava um alerta recebido
 * GET    /api/public/alertas  -> devolve os alertas mais recentes (leitura pública)
 * DELETE /api/public/alertas  -> limpa alertas (exige x-alerta-token)
 *      - sem parâmetros: apaga TODOS os alertas
 *      - ?id=uuid        : apaga um alerta específico
 *      - ?bairro=Nome    : apaga todos os alertas daquele bairro
 *
 * A rota é pública (não pede login), então a validação e a checagem do token
 * acontecem aqui dentro, antes de qualquer escrita no banco.
 */
import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, x-alerta-token, x-api-key, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
} as const;

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: CORS_HEADERS });
}

/** Aceita os nomes de campo que a automação usa hoje e os nomes dos sensores. */
function valorDoCampo(candidatos: string[], corpo: Record<string, unknown>): unknown {
  for (const chave of candidatos) {
    const valor = corpo[chave];
    if (valor !== undefined && valor !== null && valor !== "") return valor;
  }
  return undefined;
}

/** n8n costuma mandar números como texto ("42.5", "42,5"). Converte com segurança. */
function paraNumero(valor: unknown): number | null {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : null;
  if (typeof valor !== "string") return null;
  const limpo = valor.trim().replace(/\s/g, "");
  if (!limpo || limpo === "null" || limpo === "undefined") return null;
  const normalizado = limpo.includes(",") && !limpo.includes(".") ? limpo.replace(",", ".") : limpo;
  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : null;
}

function paraTexto(valor: unknown): string | null {
  if (typeof valor === "string") {
    const limpo = valor.trim();
    return limpo ? limpo.slice(0, 120) : null;
  }
  if (typeof valor === "number") return String(valor);
  return null;
}

/** Tenta transformar o horário da leitura em data real; se não der, guardamos o texto. */
function paraData(valor: unknown): string | null {
  if (typeof valor !== "string" && typeof valor !== "number") return null;
  const texto = String(valor).trim();
  if (!texto) return null;
  // "15:10" ou "15:10:33" (só o horário do dia)
  const soHorario = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(texto);
  if (soHorario) {
    const agora = new Date();
    agora.setHours(Number(soHorario[1]), Number(soHorario[2]), Number(soHorario[3] ?? 0), 0);
    return agora.toISOString();
  }
  const milissegundos = /^\d{10,13}$/.test(texto) ? Number(texto) : Date.parse(texto);
  if (!Number.isFinite(milissegundos)) return null;
  const data = new Date(milissegundos < 1e12 ? milissegundos * 1000 : milissegundos);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}

const alertasBodySchema = z
  .object({
    tipo_alerta: z.string().trim().min(2).max(80).optional(),
    tipo: z.string().trim().min(2).max(80).optional(),
    alerta: z.string().trim().min(2).max(80).optional(),
    bairro: z.string().trim().max(80).optional(),
    local: z.string().trim().max(80).optional(),
    setor: z.string().trim().max(80).optional(),
    pressao_atual: z.union([z.string(), z.number()]).optional(),
    pressao_mca: z.union([z.string(), z.number()]).optional(),
    pressao: z.union([z.string(), z.number()]).optional(),
    vazao: z.union([z.string(), z.number()]).optional(),
    vazao_m3h: z.union([z.string(), z.number()]).optional(),
    vibracao: z.union([z.string(), z.number()]).optional(),
    vibracao_rmss: z.union([z.string(), z.number()]).optional(),
    hora_leitura: z.union([z.string(), z.number()]).optional(),
    timestamp: z.union([z.string(), z.number()]).optional(),
    hora: z.union([z.string(), z.number()]).optional(),
  })
  .passthrough();

/**
 * Proteção do endereço: se o segredo REDEGOTA_ALERT_TOKEN estiver salvo no
 * projeto, toda chamada precisa mandar o mesmo valor no cabeçalho
 * `x-alerta-token` (ou `Authorization: Bearer ...`). Sem segredo salvo, a
 * rota aceita a entrada e avisa no log — assim nada quebra antes da configuração.
 */
function tokenValido(request: Request): { ok: boolean; configurado: boolean } {
  const esperado = process.env["REDEGOTA_ALERT_TOKEN"];
  if (!esperado) return { ok: true, configurado: false };

  const bearer = request.headers.get("authorization");
  const recebido =
    request.headers.get("x-alerta-token") ??
    request.headers.get("x-api-key") ??
    (bearer ? bearer.replace(/^Bearer\s+/i, "") : "");

  const a = Buffer.from(recebido ?? "");
  const b = Buffer.from(esperado);
  if (a.length !== b.length) return { ok: false, configurado: true };
  return { ok: timingSafeEqual(a, b), configurado: true };
}

async function lerCorpo(request: Request): Promise<Record<string, unknown> | null> {
  const texto = await request.text();
  if (!texto.trim()) return null;
  try {
    const parseado = JSON.parse(texto) as unknown;
    return typeof parseado === "object" && parseado !== null
      ? (parseado as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function listarRecentes(limite: number, porBairro = false): Promise<Response> {
  const url = process.env["SUPABASE_URL"];
  const chave = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !chave) return jsonResponse({ ok: false, error: "Backend indisponível" }, 500);

  const supabasePublic = createClient<Database>(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    // Chaves sb_ são opacas: enviamos como apikey, nunca como bearer JWT.
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (chave.startsWith("sb_") && headers.get("Authorization") === `Bearer ${chave}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", chave);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data, error } = await supabasePublic
    .from("alertas")
    .select(
      "id, tipo_alerta, bairro, pressao_mca, vazao_m3h, vibracao_rmss, hora_leitura, lido_em, criado_em",
    )
    .order("lido_em", { ascending: false, nullsFirst: false })
    .order("criado_em", { ascending: false })
    .limit(porBairro ? 500 : Math.min(Math.max(limite, 1), 100));

  if (error) {
    console.error("[alertas] falha ao listar:", error.message);
    return jsonResponse({ ok: false, error: "Não foi possível listar os alertas" }, 500);
  }

  let alertas = data ?? [];
  if (porBairro) {
    // Mantém a primeira (mais recente) leitura de cada bairro, sem alterar o banco.
    const vistos = new Set<string>();
    alertas = alertas.filter((a) => {
      const chave = (a.bairro?.trim() || "Rede central").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      if (vistos.has(chave)) return false;
      vistos.add(chave);
      return true;
    });
  }
  return jsonResponse({ ok: true, total: alertas.length, alertas });
}

export const Route = createFileRoute("/api/public/alertas")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      // Leitura é pública: o portal usa esta lista para montar os cards.
      GET: async ({ request }) => {
        const params = new URL(request.url).searchParams;
        const limite = Number(params.get("limite") ?? 20);
        const porBairro = ["1", "true", "sim"].includes((params.get("por_bairro") ?? "").toLowerCase());
        return listarRecentes(Number.isFinite(limite) ? limite : 20, porBairro);
      },

      POST: async ({ request }) => {
        const { ok, configurado } = tokenValido(request);
        if (!ok) {
          return jsonResponse({ ok: false, error: "Token inválido ou ausente" }, 401);
        }
        if (!configurado) {
          console.warn("[alertas] alerta aceito sem verificação de token (segredo ainda não salvo).");
        }

        const corpo = await lerCorpo(request);
        if (!corpo) return jsonResponse({ ok: false, error: "Corpo JSON inválido" }, 400);

        const validacao = alertasBodySchema.safeParse(corpo);
        if (!validacao.success) {
          return jsonResponse({ ok: false, error: "Campos não reconhecidos" }, 422);
        }

        const dados = validacao.data;
        const tipoAlerta = paraTexto(
          valorDoCampo(["tipo_alerta", "tipo", "alerta"], dados as Record<string, unknown>),
        );
        if (!tipoAlerta) {
          return jsonResponse(
            { ok: false, error: "Campo obrigatório ausente: tipo_alerta" },
            422,
          );
        }

        const campoHora = valorDoCampo(
          ["hora_leitura", "timestamp", "hora"],
          dados as Record<string, unknown>,
        );

        const registro = {
          tipo_alerta: tipoAlerta,
          bairro: paraTexto(valorDoCampo(["bairro", "local", "setor"], dados as Record<string, unknown>)),
          pressao_mca: paraNumero(
            valorDoCampo(["pressao_atual", "pressao_mca", "pressao"], dados as Record<string, unknown>),
          ),
          vazao_m3h: paraNumero(
            valorDoCampo(["vazao", "vazao_m3h"], dados as Record<string, unknown>),
          ),
          vibracao_rmss: paraNumero(
            valorDoCampo(["vibracao", "vibracao_rmss"], dados as Record<string, unknown>),
          ),
          hora_leitura: paraTexto(campoHora),
          lido_em: paraData(campoHora),
          origem: "n8n",
          payload: corpo as Json,
        };

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin
          .from("alertas")
          .insert(registro)
          .select("id")
          .single();

        if (error) {
          console.error("[alertas] falha ao gravar:", error.message);
          return jsonResponse({ ok: false, error: "Não foi possível salvar o alerta" }, 500);
        }

        return jsonResponse({
          ok: true,
          id: data.id,
          recebido: {
            tipo_alerta: registro.tipo_alerta,
            bairro: registro.bairro,
            pressao_mca: registro.pressao_mca,
            vazao_m3h: registro.vazao_m3h,
            vibracao_rmss: registro.vibracao_rmss,
            hora_leitura: registro.hora_leitura,
          },
        });
      },

      // Limpeza de alertas: mesmo token do POST. Sem parâmetros apaga tudo;
      // com ?id= apaga um registro; com ?bairro= apaga os daquele bairro.
      DELETE: async ({ request }) => {
        const { ok, configurado } = tokenValido(request);
        if (!ok) {
          return jsonResponse({ ok: false, error: "Token inválido ou ausente" }, 401);
        }
        if (!configurado) {
          console.warn("[alertas] exclusão aceita sem verificação de token (segredo ainda não salvo).");
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const params = new URL(request.url).searchParams;
        const id = paraTexto(params.get("id"));
        const bairro = paraTexto(params.get("bairro"));

        let consulta = supabaseAdmin.from("alertas").delete();
        if (id) {
          consulta = consulta.eq("id", id);
        } else if (bairro) {
          consulta = consulta.eq("bairro", bairro);
        } else {
          // O banco recusa DELETE sem filtro; este filtro pega todas as linhas.
          consulta = consulta.not("id", "is", null);
        }

        const { data, error } = await consulta.select("id");

        if (error) {
          console.error("[alertas] falha ao excluir:", error.message);
          return jsonResponse({ ok: false, error: "Não foi possível excluir os alertas" }, 500);
        }

        const apagados = data?.length ?? 0;
        console.info(`[alertas] exclusão via token: ${apagados} registro(s) removido(s).`);
        return jsonResponse({ ok: true, apagados, filtro: id ? { id } : bairro ? { bairro } : "todos" });
      },
    },
  },
});
