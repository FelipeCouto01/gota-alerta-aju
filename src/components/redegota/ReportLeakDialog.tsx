import { useState } from "react";
import { Loader2, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BAIRROS, TIPOS_ANOMALIA } from "@/data/mock";
import { submitLeakReport } from "@/services/api";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportLeakDialog({ open, onOpenChange }: Props) {
  const [bairro, setBairro] = useState("");
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bairro || !tipo) {
      toast.error("Selecione o bairro e o tipo de anomalia.");
      return;
    }
    setEnviando(true);
    try {
      const { protocolo } = await submitLeakReport({ bairro, tipo, descricao });
      toast.success("Reporte enviado!", {
        description: `Protocolo ${protocolo}. Obrigado por ajudar a rede.`,
      });
      setBairro("");
      setTipo("");
      setDescricao("");
      onOpenChange(false);
    } catch {
      toast.error("Não foi possível enviar agora. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-navy">
            <Megaphone className="h-5 w-5 text-alert" />
            Reportar Vazamento
          </DialogTitle>
          <DialogDescription>
            Conte o que está acontecendo. Seu relato é cruzado com os sensores da rede.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="bairro">Bairro</Label>
            <Select value={bairro} onValueChange={setBairro}>
              <SelectTrigger id="bairro" className="w-full rounded-xl">
                <SelectValue placeholder="Selecione o bairro" />
              </SelectTrigger>
              <SelectContent>
                {BAIRROS.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo de anomalia</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger id="tipo" className="w-full rounded-xl">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {TIPOS_ANOMALIA.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea
              id="descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: água jorrando na calçada em frente ao número 120 desde a manhã."
              className="min-h-24 rounded-xl"
            />
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-alert font-semibold text-alert-foreground hover:bg-alert/90"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
              {enviando ? "Enviando..." : "Enviar reporte"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
