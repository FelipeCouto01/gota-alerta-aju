import { Activity, Gauge, MapPin, RefreshCw, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "./StatCard";
import type { DashboardStats } from "@/types";

function dataDeHoje() {
  return new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function HeroPanel({ stats }: { stats: DashboardStats | null }) {
  return (
    <section id="topo" className="bg-navy text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
        <p className="text-sm font-medium capitalize text-primary-foreground/70">
          {dataDeHoje()}
        </p>
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
          Status geral de Aracaju:{" "}
          <span className="text-alert">{stats?.statusGeral ?? "Carregando..."}</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-primary-foreground/80 md:text-base">
          {stats?.statusDetalhe ??
            "Consultando os sensores da rede e o relatório diário da Iguá..."}
        </p>

        <p className="mt-4 flex items-center gap-2 text-xs text-primary-foreground/60">
          <RefreshCw className="h-3.5 w-3.5" />
          Última sincronização de dados: {stats?.ultimaSincronizacao ?? "--:--"}
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {stats ? (
            <>
              <StatCard
                icon={MapPin}
                label="Bairros em alerta"
                value={String(stats.bairrosEmAlerta)}
                hint="Monitorados nas últimas 12h"
              />
              <StatCard
                icon={Gauge}
                label="Pressão média da rede"
                value={`${stats.pressaoMedia}%`}
                hint="Referência segura: até 60%"
              />
              <StatCard
                icon={ShieldCheck}
                label="Vazamentos evitados"
                value={String(stats.vazamentosEvitados)}
                hint="Acumulado do mês"
              />
            </>
          ) : (
            [0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl bg-primary-foreground/15" />
            ))
          )}
        </div>

        <p className="mt-6 flex items-center gap-2 text-xs text-primary-foreground/60">
          <Activity className="h-3.5 w-3.5" />
          Dados cruzados automaticamente pela IA a partir do webhook diário da rede.
        </p>
      </div>
    </section>
  );
}
