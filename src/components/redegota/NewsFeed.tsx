import { Newspaper } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsItem } from "./NewsItem";
import { ListExpansion } from "./ListExpansion";
import { NOTICIAS_INICIAIS, itensVisiveis } from "@/lib/alert-list";
import type { DailyReport } from "@/types";

export function NewsFeed({
  reports,
  loading,
}: {
  reports: DailyReport[];
  loading: boolean;
}) {
  const [count, setCount] = useState(NOTICIAS_INICIAIS);
  return (
    <section id="feed" className="scroll-mt-28 bg-navy-soft py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-navy" />
          <h2 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">
            Feed de Notícias
          </h2>
        </div>
        {!loading && reports.length === 0 && <p className="mt-6 text-sm text-muted-foreground">Nenhuma notícia disponível nos estados atuais.</p>}
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Relatórios gerados pela IA ao longo do dia sobre a situação hídrica da cidade.
        </p>

        <div className="mt-6 space-y-3">
          {loading
            ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
            : itensVisiveis(reports, count).map((report) => <NewsItem key={report.id} report={report} />)}
        </div>
        {!loading && <ListExpansion count={count} total={reports.length} initial={NOTICIAS_INICIAIS} onMore={() => setCount((n) => n + NOTICIAS_INICIAIS)} onLess={() => setCount(NOTICIAS_INICIAIS)} />}
      </div>
    </section>
  );
}
