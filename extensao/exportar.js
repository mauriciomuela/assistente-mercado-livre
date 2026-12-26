/** Botão que salva em planilha os produtos que aparecem na página de busca. */
const AML_EXPORTAR = {
  /** Ponto e vírgula e BOM: abre certo no Excel em português. */
  csv(produtos) {
    const colunas = Object.keys(produtos[0]);
    const celula = (valor) => {
      let t = typeof valor === "number" ? valor.toFixed(2).replace(".", ",") : String(valor ?? "");
      // Título que começa com = + - @ seria executado como fórmula pela planilha.
      if (typeof valor !== "number" && /^[=+\-@\t\r]/.test(t) && !/^\+[\d.,\s]+/.test(t)) t = `'${t}`;
      return `"${t.replace(/"/g, '""')}"`;
    };
    const linhas = [colunas, ...produtos.map((p) => colunas.map((c) => p[c]))];
    return "\uFEFF" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  },

  baixar() {
    const produtos = AML_PAGINA.produtosDaBusca();
    if (!produtos.length) return 0;
    const url = URL.createObjectURL(new Blob([this.csv(produtos)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `busca-${new Date().toLocaleDateString("sv-SE")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return produtos.length;
  },
};
if (typeof module !== "undefined" && module.exports) module.exports = AML_EXPORTAR;
