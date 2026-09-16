import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/redegota/Header";
import { HeroPanel } from "@/components/redegota/HeroPanel";
import { RiskGrid } from "@/components/redegota/RiskGrid";
import { NewsFeed } from "@/components/redegota/NewsFeed";
import { AiChat } from "@/components/redegota/AiChat";
import { ReportLeakDialog } from "@/components/redegota/ReportLeakDialog";
import { Footer } from "@/components/redegota/Footer";
import { getDashboardStats, getReports, getRisks } from "@/services/api";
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
  const [reportOpen, setReportOpen] = useState(false);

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
      <Header onReport={() => setReportOpen(true)} />
      <main>
        <HeroPanel stats={stats} />
        <RiskGrid risks={risks} loading={loadingRisks} />
        <NewsFeed reports={reports} loading={loadingReports} />
        <AiChat />
      </main>
      <Footer />
      <ReportLeakDialog open={reportOpen} onOpenChange={setReportOpen} />
      <Toaster />
    </div>
  );
}
