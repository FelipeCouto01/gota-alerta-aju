import { Droplet, Mail, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-navy text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-2">
              <Droplet className="h-5 w-5 text-alert" />
              <span className="text-lg font-extrabold">
                RedeGota <span className="text-alert">Aju</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-primary-foreground/70">
              Projeto acadêmico desenvolvido na Universidade Federal de Sergipe (UFS). Os
              dados exibidos são demonstrativos e não substituem os canais oficiais da Iguá
              Saneamento ou da Defesa Civil de Aracaju.
            </p>
          </div>

          <div className="space-y-2 text-sm text-primary-foreground/80">
            <p className="font-semibold text-primary-foreground">Contato</p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> contato@redegota.ufs.br
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4" /> (79) 3194-0000
            </p>
          </div>
        </div>

        <p className="mt-8 border-t border-primary-foreground/15 pt-4 text-xs text-primary-foreground/50">
          © {new Date().getFullYear()} RedeGota Aju — uso educacional.
        </p>
      </div>
    </footer>
  );
}
