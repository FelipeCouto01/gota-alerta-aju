import { Siren } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { RiskCard } from "./RiskCard";
import { ListExpansion } from "./ListExpansion";
import { RISCOS_INICIAIS, itensVisiveis } from "@/lib/alert-list";
import type { RiskAlert } from "@/types";

export function RiskGrid({ risks, loading }: { risks: RiskAlert[]; loading: boolean }) {
  const [count, setCount] = useState(RISCOS_INICIAIS);
  return (
    <section id="alertas" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-12">
      <div className="flex items-center gap-2">
        <Siren className="h-5 w-5 text-critical" />
        <h2 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">
          Riscos Iminentes
        </h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Leituras recentes por bairro: Normal ou VAZAMENTO CRÍTICO.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {loading
          ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-52 rounded-2xl" />)
          : itensVisiveis(risks, count).map((risk) => <RiskCard key={risk.id} risk={risk} />)}
      </div>
      {!loading && <ListExpansion count={count} total={risks.length} initial={RISCOS_INICIAIS} onMore={() => setCount((n) => n + RISCOS_INICIAIS)} onLess={() => setCount(RISCOS_INICIAIS)} />}
      {!loading && risks.length === 0 && <p className="mt-6 text-sm text-muted-foreground">Nenhuma leitura disponível nos estados atuais.</p>}
    </section>
  );
}
