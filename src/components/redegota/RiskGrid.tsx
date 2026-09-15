import { Siren } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { RiskCard } from "./RiskCard";
import type { RiskAlert } from "@/types";

export function RiskGrid({ risks, loading }: { risks: RiskAlert[]; loading: boolean }) {
  return (
    <section id="alertas" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
      <div className="flex items-center gap-2">
        <Siren className="h-5 w-5 text-critical" />
        <h2 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">
          Riscos Iminentes
        </h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Bairros onde a IA detectou risco elevado de rompimento na rede após a leitura do
        relatório diário.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {loading
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-52 rounded-2xl" />)
          : risks.map((risk) => <RiskCard key={risk.id} risk={risk} />)}
      </div>
    </section>
  );
}
