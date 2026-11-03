import { AlertTriangle, Clock, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RiskAlert } from "@/types";

const ESTILOS = {
  critico: {
    card: "border-critical/40 bg-critical text-critical-foreground",
    badge: "bg-critical-foreground/15 text-critical-foreground",
    bar: "bg-critical-foreground",
    track: "bg-critical-foreground/25",
    rotulo: "VAZAMENTO CRÍTICO",
  },
  normal: {
    card: "border-safe/40 bg-safe/10 text-navy",
    badge: "bg-safe/20 text-foreground",
    bar: "bg-safe",
    track: "bg-safe/20",
    rotulo: "Normal",
  },
} as const;

export function RiskCard({ risk }: { risk: RiskAlert }) {
  const estilo = ESTILOS[risk.nivel];

  return (
    <Card className={cn("gap-3 rounded-2xl border p-5 shadow-sm", estilo.card)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-lg font-extrabold leading-tight">Bairro {risk.bairro}</h3>
        <Badge className={cn("shrink-0 rounded-lg border-0 font-semibold", estilo.badge)}>
          {risk.nivel === "critico" ? <AlertTriangle className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          {estilo.rotulo}
        </Badge>
      </div>

      <div>
        <div className="flex items-baseline justify-between text-sm font-semibold">
          <span>Pressão da rede</span>
          <span className="text-2xl font-extrabold">{risk.pressao}%</span>
        </div>
        <div className={cn("mt-2 h-2 w-full overflow-hidden rounded-full", estilo.track)}>
          <div
            className={cn("h-full rounded-full", estilo.bar)}
            style={{ width: `${Math.min(risk.pressao, 100)}%` }}
          />
        </div>
      </div>

      <p className="text-sm opacity-90">{risk.descricao}</p>

      <p className="flex items-center gap-1.5 text-xs opacity-75">
        <Clock className="h-3.5 w-3.5" />
        {risk.atualizadoEm}
      </p>
    </Card>
  );
}
