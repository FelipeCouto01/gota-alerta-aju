import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const WEBHOOK_CHAT_IA =
  "https://luizcouto02.app.n8n.cloud/webhook/2a9c8a00-254d-4068-8948-52c2c5b0d8f2";

/**
 * Encaminha a pergunta do chat para o agente de IA no n8n.
 * Feito no servidor para evitar bloqueio de CORS no navegador.
 */
export const perguntarIa = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ pergunta: z.string().min(1).max(2000) }).parse(data))
  .handler(async ({ data }): Promise<{ resposta: string }> => {
    const res = await fetch(WEBHOOK_CHAT_IA, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ pergunta: data.pergunta }),
    });

    const bruto = await res.text();
    if (!res.ok) {
      console.error("[RedeGota] webhook n8n respondeu", res.status, bruto.slice(0, 300));
      throw new Error(`Agente indisponível (HTTP ${res.status})`);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(bruto);
    } catch {
      return { resposta: bruto.trim() };
    }

    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    const obj = (item ?? {}) as Record<string, unknown>;
    const resposta = obj["resposta"] ?? obj["output"] ?? obj["text"] ?? obj["message"];
    return {
      resposta: typeof resposta === "string" ? resposta.trim() : "",
    };
  });
