/**
 * Contas da calculadora. Este arquivo não lê a página nem guarda dados.
 * As porcentagens entram como a pessoa digita: 12 quer dizer 12%.
 */
const AML_CALCULO = {
  /** Lê número escrito em português: "1.234,56", "1234,56", "R$ 78,90" ou "78.90". */
  numero(texto) {
    if (typeof texto === "number") return Number.isFinite(texto) ? texto : null;
    let t = String(texto ?? "").replace(/[^\d.,-]/g, "");
    if (!/\d/.test(t)) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  },

  moeda(valor) {
    if (valor === null || valor === undefined || !Number.isFinite(valor)) return "—";
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  },

  porcento(valor) {
    if (valor === null || valor === undefined || !Number.isFinite(valor)) return "—";
    return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
  },

  /**
   * recebe      = preço - comissão - imposto - taxa fixa - frete - outros
   * lucro       = recebe - custo do produto
   * margem      = lucro ÷ preço de venda
   * retorno     = lucro ÷ custo do produto
   * preço mínimo = preço em que o lucro é zero
   * custo máximo = quanto dá para pagar no produto e ainda ter a margem desejada
   */
  resultado({ preco, custo, comissao, imposto, taxaFixa, frete, outros, margemDesejada }) {
    const v = (x) => Math.max(0, Number(x) || 0);
    const p = v(preco);
    const c = v(custo);
    const pctComissao = v(comissao) / 100;
    const pctImposto = v(imposto) / 100;
    const fixos = v(taxaFixa) + v(frete) + v(outros);

    const valorComissao = p * pctComissao;
    const valorImposto = p * pctImposto;
    const recebe = p - valorComissao - valorImposto - fixos;
    const lucro = recebe - c;
    const sobraPorReal = 1 - pctComissao - pctImposto;

    return {
      valorComissao,
      valorImposto,
      fixos,
      recebe,
      lucro,
      margem: p > 0 ? (lucro / p) * 100 : null,
      retorno: c > 0 ? (lucro / c) * 100 : null,
      precoMinimo: sobraPorReal > 0 ? (c + fixos) / sobraPorReal : null,
      custoMaximo: recebe - p * (v(margemDesejada) / 100),
    };
  },
};

if (typeof module !== "undefined" && module.exports) module.exports = AML_CALCULO;
