import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ListExpansion({ count, total, initial, onMore, onLess, unidade = "leituras" }: {
  unidade?: string; count: number; total: number; initial: number; onMore: () => void; onLess: () => void;
}) {
  if (total <= initial) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted-foreground">{Math.min(count, total)} de {total} {unidade}</p>
      <div className="flex items-center gap-2">
        {count > initial && <Button variant="ghost" size="sm" onClick={onLess}><ChevronUp className="h-4 w-4" />Ver menos</Button>}
        {count < total && <Button variant="outline" size="sm" onClick={onMore}><ChevronDown className="h-4 w-4" />Ver mais</Button>}
      </div>
    </div>
  );
}