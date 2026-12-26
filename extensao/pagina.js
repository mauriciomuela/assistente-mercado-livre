/**
 * Leitura da página. Só usa o que já está visível para qualquer visitante.
 * Não faz nenhuma requisição e não acessa a conta de ninguém.
 */
const AML_PAGINA = {
  /** Código do anúncio no endereço: /p/MLB123, /up/MLBU123 ou /MLB-123-titulo. */
  codigo(endereco) {
    let caminho;
    try {
      caminho = new URL(endereco).pathname;
    } catch {
      return null;
    }
    const m = caminho.match(/\/(?:p|up)\/(MLBU?\d{5,})/i) || caminho.match(/\/(MLB)-?(\d{6,})/i);
    return m ? (m[2] ? m[1] + m[2] : m[1]).toUpperCase() : null;
  },

  texto(raiz, seletor) {
    const el = raiz.querySelector(seletor);
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  },

  /** O site separa reais e centavos em dois elementos; aqui eles são somados. */
  preco(el) {
    if (!el) return null;
    const reais = AML_CALCULO.numero(this.texto(el, ".andes-money-amount__fraction"));
    if (reais === null) return null;
    const centavos = AML_CALCULO.numero(this.texto(el, ".andes-money-amount__cents")) || 0;
    return reais + centavos / 100;
  },

  anuncio() {
    const d = document;
    // Só o cabeçalho do produto. "Vendas" no bloco do vendedor é outra informação.
    const vendidos = this.texto(d, ".ui-pdp-subtitle").match(/\+?\s*[\d.,]+\s*(?:mil|mi)?\s*vendid[oa]s?/i);
    const nota = this.texto(d, ".ui-pdp-review__rating");
    const avaliacoes = this.texto(d, ".ui-pdp-review__amount").replace(/[()]/g, "");
    return {
      titulo: this.texto(d, ".ui-pdp-title"),
      preco: this.preco(d.querySelector(".ui-pdp-price__second-line .andes-money-amount")),
      precoAnterior: this.preco(d.querySelector(".ui-pdp-price__original-value")),
      vendidos: vendidos ? vendidos[0].trim() : "",
      nota: nota && avaliacoes ? `${nota.replace(".", ",")} (${avaliacoes})` : nota.replace(".", ","),
      galeria: d.querySelectorAll(".ui-pdp-gallery__wrapper").length || null,
    };
  },

  cartoes() {
    return Array.from(document.querySelectorAll(".ui-search-layout__item .poly-card"));
  },

  produtosDaBusca() {
    return this.cartoes()
      .map((c) => {
        const a = c.querySelector("a.poly-component__title, .poly-component__title a");
        let link = "";
        let codigo = "";
        let patrocinado = false;
        try {
          const u = new URL(a.href);
          patrocinado = u.hostname.startsWith("click");
          // Sem parâmetros de rastreamento na planilha.
          if (!patrocinado) {
            link = u.origin + u.pathname;
            codigo = this.codigo(link) || "";
          }
        } catch {
          /* cartão sem link: segue só com os outros dados */
        }
        const resumo = this.texto(c, ".poly-component__review-compacted");
        const vendidos = resumo.match(/\+?\s*[\d.,]+\s*(?:mil|mi)?\s*vendid[oa]s?/i);
        const nota = resumo.match(/^\s*([0-5][.,]\d)/);
        return {
          codigo,
          titulo: this.texto(c, ".poly-component__title"),
          preco: this.preco(c.querySelector(".poly-price__current .andes-money-amount")),
          preco_anterior: this.preco(c.querySelector("s.andes-money-amount")),
          marca_ou_loja: this.texto(c, ".poly-component__seller").replace(/^por\s+/i, ""),
          nota: nota ? nota[1].replace(".", ",") : "",
          vendidos: vendidos ? vendidos[0].trim() : "",
          frete_gratis: /gr[áa]tis/i.test(this.texto(c, "[class*='poly-component__shipping']")) ? "sim" : "não",
          patrocinado: patrocinado ? "sim" : "não",
          link,
        };
      })
      .filter((p) => p.titulo);
  },
};
