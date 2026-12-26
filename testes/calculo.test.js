// Como rodar: node --test testes/calculo.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../extensao/calculo.js");
const E = require("../extensao/exportar.js");
const perto = (a, b) => assert.ok(Math.abs(a - b) < 0.005, `${a} deveria ser ${b}`);

test("lê números em português", () => {
  for (const [t, n] of [["1.234,56", 1234.56], ["78,90", 78.9], ["78.90", 78.9], ["R$ 1.299", 1299], ["12", 12], ["", null], ["abc", null], ["0,5", 0.5]])
    assert.equal(C.numero(t), n, t);
});

test("conta completa", () => {
  // 100 - 12 comissão - 6 imposto - 10 frete - 2 taxa - 0 = 70; 70 - 40 = 30
  const r = C.resultado({ preco: 100, custo: 40, comissao: 12, imposto: 6, frete: 10, taxaFixa: 2, outros: 0, margemDesejada: 20 });
  perto(r.recebe, 70); perto(r.lucro, 30); perto(r.margem, 30); perto(r.retorno, 75);
  perto(r.custoMaximo, 50); perto(r.precoMinimo, 52 / 0.82);
});

test("no preço mínimo o lucro é zero; no custo máximo a margem é a desejada", () => {
  for (const preco of [19.9, 79, 153.56, 1299]) for (const comissao of [10, 14, 19]) for (const imposto of [0, 4, 11.2]) {
    const base = { preco, custo: 8, comissao, imposto, frete: 6.85, taxaFixa: 0, outros: 1.5, margemDesejada: 15 };
    const r = C.resultado(base);
    perto(C.resultado({ ...base, preco: r.precoMinimo }).lucro, 0);
    if (r.custoMaximo > 0) perto(C.resultado({ ...base, custo: r.custoMaximo }).margem, 15);
  }
});

test("percentuais que somam 100% ou mais não geram preço mínimo", () => {
  assert.equal(C.resultado({ preco: 10, comissao: 60, imposto: 40 }).precoMinimo, null);
});

test("planilha: centavos com vírgula, aspas e fórmula neutralizada", () => {
  const s = E.csv([{ titulo: '=SOMA(A1) "x"', preco: 39.5, vendidos: "+5mil vendidos", vazio: null }]);
  assert.ok(s.startsWith("\uFEFF"));
  assert.ok(s.includes(`"'=SOMA(A1) ""x""";"39,50";"+5mil vendidos";""`), s);
});
