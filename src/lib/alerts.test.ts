import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { nivelDoAlerta, ordenarPorUrgencia, prepararAlertas, ultimaLeituraPorBairro, type AlertaApi } from "./alerts";

function alerta(id: string, overrides: Partial<AlertaApi> = {}): AlertaApi {
  return { id, tipo_alerta: "VAZAMENTO CRÍTICO", bairro: "Jabotiana", pressao_mca: 80, vazao_m3h: null, vibracao_rmss: null, hora_leitura: "2026-11-03T12:00:00Z", lido_em: "2026-11-03T12:00:00Z", criado_em: "2026-11-03T12:00:00Z", ...overrides };
}

describe("listas públicas de alertas", () => {
  test("mostra no máximo 20 leituras, da mais recente para a mais antiga", () => {
    const rows = Array.from({ length: 30 }, (_, i) => alerta(String(i), { hora_leitura: `2026-11-03T12:${String(i).padStart(2, "0")}:00Z` }));
    const result = prepararAlertas(rows);
    assert.equal(result.length, 20);
    assert.deepEqual(result.map((r) => r.id), Array.from({ length: 20 }, (_, i) => String(29 - i)));
  });
  test("deduplica bairro e timestamp antes de aplicar o limite", () => {
    const rows = Array.from({ length: 21 }, (_, i) => alerta(String(i), { hora_leitura: `2026-11-03T12:${String(i).padStart(2, "0")}:00Z` }));
    const duplicate = alerta("duplicate", { bairro: " JABOTIANA ", hora_leitura: "2026-11-03T09:20:00-03:00", criado_em: "2026-11-03T13:00:00Z" });
    const result = prepararAlertas([...rows, duplicate]);
    assert.equal(result.length, 20);
    assert.equal(result[0]?.id, "duplicate");
    assert.equal(result.some((r) => r.id === "20"), false);
    assert.equal(result.at(-1)?.id, "1");
  });
  test("preserva leituras de horários diferentes e bairros diferentes", () => {
    assert.equal(prepararAlertas([alerta("1"), alerta("2", { bairro: "Atalaia" }), alerta("3", { hora_leitura: "2026-11-03T12:01:00Z" })]).length, 3);
  });
  test("horário sem data não colapsa leituras de dias distintos", () => {
    assert.equal(prepararAlertas([alerta("1", { hora_leitura: "12:00" }), alerta("2", { hora_leitura: "12:00", lido_em: "2026-11-02T12:00:00Z" })]).length, 2);
  });
  test("aceita exclusivamente Normal e VAZAMENTO CRÍTICO, ocultando estados intermediários", () => {
    assert.equal(nivelDoAlerta(alerta("1")), "critico");
    assert.equal(nivelDoAlerta(alerta("2", { tipo_alerta: "Normal" })), "normal");
    for (const tipo_alerta of ["RISCO IMINENTE", "Em risco", "ALTO", "MODERADO", "DESCONHECIDO"]) {
      assert.equal(nivelDoAlerta(alerta("3", { tipo_alerta })), null);
      assert.deepEqual(prepararAlertas([alerta("3", { tipo_alerta })]), []);
    }
  });
});

describe("estado atual por bairro", () => {
  test("mantém só a leitura mais recente de cada bairro, ignorando acento e maiúsculas", () => {
    const result = ultimaLeituraPorBairro([
      alerta("antiga", { bairro: "Inácio Barbosa", hora_leitura: "2026-11-03T10:00:00Z" }),
      alerta("nova", { bairro: " inacio barbosa ", hora_leitura: "2026-11-03T11:00:00Z" }),
      alerta("outro", { bairro: "Atalaia", hora_leitura: "2026-11-03T09:00:00Z" }),
    ]);
    assert.deepEqual(result.map((r) => r.id), ["nova", "outro"]);
  });
  test("crítico antes de normal e, em cada grupo, mais recente primeiro", () => {
    const result = ordenarPorUrgencia([
      alerta("n1", { tipo_alerta: "Normal", hora_leitura: "2026-11-03T12:00:00Z" }),
      alerta("c1", { hora_leitura: "2026-11-03T08:00:00Z" }),
      alerta("n2", { tipo_alerta: "Normal", hora_leitura: "2026-11-03T13:00:00Z" }),
      alerta("c2", { hora_leitura: "2026-11-03T09:00:00Z" }),
    ]);
    assert.deepEqual(result.map((r) => r.id), ["c2", "c1", "n2", "n1"]);
  });
  test("estados diferentes de Normal e VAZAMENTO CRÍTICO continuam ocultos", () => {
    const result = ultimaLeituraPorBairro([
      alerta("risco", { tipo_alerta: "RISCO IMINENTE", hora_leitura: "2026-11-03T13:00:00Z" }),
      alerta("normal", { tipo_alerta: "Normal", hora_leitura: "2026-11-03T12:00:00Z" }),
    ]);
    assert.deepEqual(result.map((r) => r.id), ["normal"]);
  });
});
