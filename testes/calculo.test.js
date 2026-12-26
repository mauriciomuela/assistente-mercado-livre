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

test("quantidade vendida em português", () => {
  for (const [t, n] of [["+10 mil vendidos", 10000], ["+1000 vendidos", 1000], ["+5mil vendidos", 5000], ["37 vendidos", 37], ["", null]])
    assert.equal(C.quantidade(t), n, t);
});

test("análise do anúncio separa o que está bom do que falta", () => {
  const bom = C.analise({ titulo: "x".repeat(45), fotos: 8, video: true, ficha: 12, descricao: 500, freteGratis: true, nota: "4,9 (120)" });
  assert.equal(bom.bons.length, 7); assert.equal(bom.ruins.length, 0);
  const fraco = C.analise({ titulo: "Garrafa", fotos: 1, video: false, ficha: 0, descricao: 0, freteGratis: false, nota: "" });
  assert.equal(fraco.total, 6); assert.equal(fraco.ruins.length, 6); assert.match(fraco.ruins[0], /^Só 1 foto:/);
});

test("retrato da busca", () => {
  const p = (preco, vendidos, x = {}) => ({ preco, vendidos, frete_gratis: "não", full: "não", patrocinado: "não", ...x });
  const b = C.busca([p(10, "+5mil vendidos", { full: "sim" }), p(30, "+100 vendidos", { frete_gratis: "sim" }), p(20, ""), p(null, "", { patrocinado: "sim" })]);
  assert.deepEqual([b.quantos, b.menor, b.meio, b.maior, b.full, b.freteGratis, b.patrocinados, b.maisVendidos.length], [4, 10, 20, 30, 1, 1, 1, 2]);
  assert.equal(C.busca([]).meio, null);
});

test("custo limite respeita a menor margem aceita", () => {
  const r = C.resultado({ preco: 100, comissao: 12, imposto: 8, margemDesejada: 30, margemMinima: 15 });
  perto(r.custoMaximo, 50); perto(r.custoLimite, 65);
});
