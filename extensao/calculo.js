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

  /** "+10 mil vendidos" vira 10000. É o mínimo que o site informa, não o total exato. */
  quantidade(texto) {
    const m = String(texto || "").match(/([\d.,]+)\s*(mil|mi|milh[õo]es)?/i);
    const n = m ? this.numero(m[1]) : null;
    if (n === null) return null;
    const vezes = !m[2] ? 1 : /^mil$/i.test(m[2]) ? 1000 : 1000000;
    return n * vezes;
  },

  /** Lista de conferência do anúncio. Critérios desta extensão, não do site. */
  analise(a) {
    const nota = this.numero(String(a.nota || "").split(" ")[0]);
    const tamanho = (a.titulo || "").length;
    const itens = [
      [a.fotos >= 6, `${a.fotos} fotos`, `${a.fotos === 1 ? "Só 1 foto" : `Só ${a.fotos} fotos`}: procure ter 6 ou mais`],
      [a.video, "Tem vídeo", "Sem vídeo"],
      [tamanho >= 40, `Título com ${tamanho} letras`, `Título curto (${tamanho} letras): use tipo, marca, modelo e medida`],
      [a.ficha >= 8, `Ficha técnica com ${a.ficha} itens`, a.ficha ? `Ficha técnica curta (${a.ficha} itens)` : "Ficha técnica não encontrada"],
      [a.descricao >= 200, "Tem descrição", a.descricao ? "Descrição curta" : "Descrição não encontrada"],
      [a.freteGratis, "Frete grátis", "Sem frete grátis"],
    ];
    if (nota !== null) itens.push([nota >= 4.5, `Nota ${a.nota}`, `Nota ${a.nota}: leia as reclamações`]);
    return {
      bons: itens.filter((i) => i[0]).map((i) => i[1]),
      ruins: itens.filter((i) => !i[0]).map((i) => i[2]),
      total: itens.length,
    };
  },

  /** Retrato dos produtos de uma página de busca. */
  busca(produtos) {
    const precos = produtos.map((p) => p.preco).filter((p) => p > 0).sort((a, b) => a - b);
    const n = precos.length;
    const conta = (campo) => produtos.filter((p) => p[campo] === "sim").length;
    return {
      quantos: produtos.length,
      menor: n ? precos[0] : null,
      meio: n ? (n % 2 ? precos[(n - 1) / 2] : (precos[n / 2 - 1] + precos[n / 2]) / 2) : null,
      maior: n ? precos[n - 1] : null,
      freteGratis: conta("frete_gratis"),
      full: conta("full"),
      patrocinados: conta("patrocinado"),
      maisVendidos: produtos
        .map((p) => ({ ...p, qtd: this.quantidade(p.vendidos) || 0 }))
        .filter((p) => p.qtd > 0)
        .sort((a, b) => b.qtd - a.qtd)
        .slice(0, 5),
    };
  },

  /**
   * recebe      = preço - comissão - imposto - taxa fixa - frete - outros
   * lucro       = recebe - custo do produto
   * margem      = lucro ÷ preço de venda
   * retorno     = lucro ÷ custo do produto
   * preço mínimo = preço em que o lucro é zero
   * custo máximo = quanto dá para pagar no produto e ainda ter a margem desejada
   * custo limite = o mesmo, para a menor margem que a pessoa aceita
   */
  resultado({ preco, custo, comissao, imposto, taxaFixa, frete, outros, margemDesejada, margemMinima }) {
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
      custoLimite: recebe - p * (v(margemMinima) / 100),
    };
  },
};

if (typeof module !== "undefined" && module.exports) module.exports = AML_CALCULO;
