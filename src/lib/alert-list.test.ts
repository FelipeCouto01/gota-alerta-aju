import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { filtrarPorBairro, itensVisiveis, NOTICIAS_INICIAIS, RISCOS_INICIAIS } from "./alert-list";

describe("consulta e expansão das listas", () => {
  const rows = Array.from({ length: 12 }, (_, i) => ({ id: i, bairro: i % 2 ? "13 de Julho" : "Siqueira Campos" }));
  test("a lista inicial é compacta e Ver mais amplia sem repetir itens", () => {
    assert.equal(itensVisiveis(rows, RISCOS_INICIAIS).length, 4);
    assert.equal(itensVisiveis(rows, NOTICIAS_INICIAIS).length, 3);
    assert.deepEqual(itensVisiveis(rows, RISCOS_INICIAIS * 2).map((r) => r.id), [0, 1, 2, 3, 4, 5, 6, 7]);
  });
  test("pesquisa bairro completo ou parcial sem diferenciar caixa e acentos", () => {
    const items = [{ bairro: "Inácio Barbosa" }, { bairro: "Atalaia" }];
    assert.deepEqual(filtrarPorBairro(items, " INACIO "), [items[0]]);
    assert.deepEqual(filtrarPorBairro(items, "atal"), [items[1]]);
  });
  test("limpar pesquisa restaura todos os registros; bairro ausente não é declarado normal", () => {
    assert.deepEqual(filtrarPorBairro(rows, ""), rows);
    assert.deepEqual(filtrarPorBairro(rows, "Bairro inexistente"), []);
  });
});