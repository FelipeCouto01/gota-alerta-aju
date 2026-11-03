import { Droplet } from "lucide-react";

const LINKS = [
  { href: "#alertas", label: "Alertas de Hoje" },
  { href: "#feed", label: "Feed de Notícias" },
  { href: "#chat", label: "Fale com a IA" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <a href="#topo" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy">
            <Droplet className="h-5 w-5 text-primary-foreground" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-navy">
              RedeGota <span className="text-alert">Aju</span>
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">
              Monitoramento hídrico de Aracaju
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-navy"
            >
              {link.label}
            </a>
          ))}
        </nav>

      </div>

      <nav className="flex items-center justify-center gap-5 border-t border-border/60 px-4 py-2 md:hidden">
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-xs font-medium text-muted-foreground hover:text-navy"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
