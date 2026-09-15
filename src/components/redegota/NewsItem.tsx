import { Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DailyReport } from "@/types";

export function NewsItem({ report }: { report: DailyReport }) {
  return (
    <Card className="gap-2 rounded-2xl border-border/70 p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-alert">
          <Clock className="h-3.5 w-3.5" />
          {report.hora}
        </span>
        <Badge variant="secondary" className="rounded-lg text-xs font-medium">
          {report.bairro}
        </Badge>
      </div>
      <h3 className="text-base font-bold leading-snug text-navy md:text-lg">
        {report.titulo}
      </h3>
      <p className="text-sm text-muted-foreground">{report.resumo}</p>
    </Card>
  );
}
