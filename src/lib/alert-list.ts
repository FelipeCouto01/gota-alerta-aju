export const RISCOS_INICIAIS = 4;
export const NOTICIAS_INICIAIS = 3;

export function filtrarPorBairro<T extends { bairro: string }>(items: T[], busca: string): T[] {
  const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  const termo = normalizar(busca);
  return termo ? items.filter((item) => normalizar(item.bairro).includes(termo)) : items;
}

export function itensVisiveis<T>(items: T[], quantidade: number): T[] {
  return items.slice(0, quantidade);
}