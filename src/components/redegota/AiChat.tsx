import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkle, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { sendMessage } from "@/services/api";
import type { ChatMessage } from "@/types";

const SUGESTOES = [
  "Como está Jabotiana agora?",
  "Vai faltar água hoje?",
  "Situação da Atalaia",
  "Como reportar um vazamento?",
];

function horaAgora() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m0",
      autor: "ia",
      texto:
        "Olá! Sou a IA da RedeGota Aju. Posso te contar como está a rede de água no seu bairro hoje. O que você quer saber?",
      hora: "",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  async function enviar(texto: string) {
    const pergunta = texto.trim();
    if (!pergunta || isTyping) return;

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), autor: "usuario", texto: pergunta, hora: horaAgora() },
    ]);
    setInput("");
    setIsTyping(true);

    try {
      const resposta = await sendMessage(pergunta);
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), autor: "ia", texto: resposta, hora: horaAgora() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          autor: "ia",
          texto: "Não consegui consultar os dados agora. Tente novamente em instantes.",
          hora: horaAgora(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <section id="chat" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
      <div className="flex items-center gap-2">
        <Bot className="h-5 w-5 text-navy" />
        <h2 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">
          Pergunte à IA
        </h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Tire dúvidas sobre pressão, risco de vazamento e abastecimento no seu bairro.
      </p>

      <Card className="mt-6 gap-0 overflow-hidden rounded-2xl border-border/70 p-0 shadow-sm">
        <div ref={listRef} className="max-h-[420px] space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.autor === "usuario" ? "justify-end" : ""}`}
            >
              {msg.autor === "ia" && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-soft">
                  <Bot className="h-4 w-4 text-navy" />
                </span>
              )}
              <div className="max-w-[78%]">
                <div
                  className={
                    msg.autor === "usuario"
                      ? "rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-sm text-primary-foreground"
                      : "text-sm leading-relaxed text-foreground"
                  }
                >
                  {msg.texto}
                </div>
                {msg.hora && (
                  <p className="mt-1 text-[11px] text-muted-foreground">{msg.hora}</p>
                )}
              </div>
              {msg.autor === "usuario" && (
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-soft">
                  <User className="h-4 w-4 text-navy" />
                </span>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-navy-soft">
                <Bot className="h-4 w-4 text-navy" />
              </span>
              <span className="animate-pulse text-sm text-muted-foreground">
                IA digitando...
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-border/70 bg-navy-soft/60 p-4">
          <div className="flex flex-wrap gap-2">
            {SUGESTOES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void enviar(s)}
                disabled={isTyping}
                className="flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:bg-navy hover:text-primary-foreground disabled:opacity-50"
              >
                <Sparkle className="h-3 w-3" />
                {s}
              </button>
            ))}
          </div>

          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(input);
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua pergunta sobre a rede de água..."
              className="rounded-xl bg-background"
            />
            <Button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="rounded-xl bg-navy font-semibold text-primary-foreground hover:bg-navy/90"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Enviar</span>
            </Button>
          </form>
        </div>
      </Card>
    </section>
  );
}
