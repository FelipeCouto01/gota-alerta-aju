import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/redegota/Header";
import { HeroPanel } from "@/components/redegota/HeroPanel";
import { RiskGrid } from "@/components/redegota/RiskGrid";
import { NewsFeed } from "@/components/redegota/NewsFeed";
import { AiChat } from "@/components/redegota/AiChat";
import { Footer } from "@/components/redegota/Footer";
import { getDashboardStats, getReports, getRisks } from "@/services/api";
import { filtrarPorBairro } from "@/lib/alert-list";
import type { DailyReport, DashboardStats, RiskAlert } from "@/types";

const TITLE = "RedeGota Aju — Alertas de vazamento e monitoramento hídrico";
const DESCRIPTION =
  "Acompanhe em tempo real os bairros de Aracaju com risco de vazamento, leia o feed diário da rede de água e converse com a IA da RedeGota Aju.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [risks, setRisks] = useState<RiskAlert[]>([]);
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loadingRisks, setLoadingRisks] = useState(true);
  const [loadingReports, setLoadingReports] = useState(true);
  const [buscaBairro, setBuscaBairro] = useState("");
  const riscosFiltrados = filtrarPorBairro(risks, buscaBairro);
  const noticiasFiltradas = filtrarPorBairro(reports, buscaBairro);

  useEffect(() => {
    void getDashboardStats().then(setStats);
    void getRisks()
      .then(setRisks)
      .finally(() => setLoadingRisks(false));
    void getReports()
      .then(setReports)
      .finally(() => setLoadingReports(false));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroPanel stats={stats} />
        <section aria-label="Consulta por bairro" className="mx-auto max-w-6xl px-4 pt-8">
          <label htmlFor="busca-bairro" className="text-base font-bold text-navy">Situação do seu bairro</label>
          <div className="relative mt-3 max-w-xl">
            <Search aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input id="busca-bairro" type="search" value={buscaBairro} onChange={(e) => setBuscaBairro(e.target.value)} placeholder="Pesquisar bairro" className="pl-9 pr-12" />
            {buscaBairro && <Button aria-label="Limpar busca" title="Limpar busca" variant="ghost" size="icon" className="absolute right-0 top-0" onClick={() => setBuscaBairro("")}><X className="h-4 w-4" /></Button>}
          </div>
          {buscaBairro.trim() && !loadingRisks && <p role="status" className="mt-3 text-sm text-muted-foreground">{riscosFiltrados.length ? `${riscosFiltrados.length} ${riscosFiltrados.length === 1 ? "leitura encontrada" : "leituras encontradas"} nas últimas leituras.` : "Nenhuma leitura encontrada para este bairro. A ausência de dados não indica estado Normal."}</p>}
        </section>
        <RiskGrid key={`riscos-${buscaBairro}`} risks={riscosFiltrados} loading={loadingRisks} />
        <NewsFeed key={`noticias-${buscaBairro}`} reports={noticiasFiltradas} loading={loadingReports} />
        <AiChat />
      </main>
      <Footer />
    </div>
  );
}
