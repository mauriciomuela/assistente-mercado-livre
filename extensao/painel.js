/** Painel do anúncio e da busca. Fica isolado do site por um Shadow DOM. */
(function () {
  if (typeof chrome === "undefined" || !chrome.storage) return;
  const C = AML_CALCULO;

  const GERAIS = { comissao: "12", imposto: "", margemDesejada: "30", margemMinima: "15" };
  const DO_PRODUTO = { custo: "", frete: "", taxaFixa: "", outros: "" };
  const CAMPOS = [
    ["preco", "Preço de venda (R$)"],
    ["custo", "Custo do produto (R$)"],
    ["comissao", "Comissão (%)"],
    ["imposto", "Imposto (%)"],
    ["frete", "Frete que você paga (R$)"],
    ["taxaFixa", "Taxa fixa (R$)"],
    ["outros", "Outros custos (R$)"],
    ["margemDesejada", "Margem que você quer (%)"],
    ["margemMinima", "Menor margem aceita (%)"],
  ];

  const ESTILO = `
    :host { all: initial; }
    * { box-sizing: border-box; font-family: system-ui, "Segoe UI", sans-serif; }
    button { cursor: pointer; font-size: 14px; }
    button:focus-visible, input:focus-visible { outline: 3px solid #f59e0b; outline-offset: 1px; }
    [hidden] { display: none !important; }
    .botoes { position: fixed; left: 16px; bottom: 16px; z-index: 2147483000; display: flex; gap: 8px; flex-wrap: wrap; }
    .botoes button { border: 0; border-radius: 999px; padding: 11px 18px; font-weight: 600; color: #fff; background: #0f5e57; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
    .botoes button:hover { background: #0a4742; }
    .painel { position: fixed; left: 16px; bottom: 16px; z-index: 2147483001; width: 350px; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); overflow: auto; background: #fff; color: #1b2624; border-radius: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.3); font-size: 14px; line-height: 1.4; }
    header { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; padding: 10px 10px 10px 16px; background: #0f5e57; color: #fff; font-weight: 600; }
    header button { width: 34px; height: 34px; border: 0; border-radius: 8px; background: transparent; color: #fff; font-size: 18px; }
    header button:hover { background: rgba(255,255,255,.18); }
    .corpo { padding: 14px 16px 16px; }
    .titulo { font-weight: 600; margin: 0 0 6px; overflow-wrap: anywhere; }
    .dados { margin: 0 0 12px; color: #4b5a57; font-size: 13px; }
    .campos { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; align-items: end; }
    label { display: block; font-size: 12px; color: #4b5a57; }
    input { display: block; width: 100%; margin-top: 3px; padding: 8px; border: 1px solid #9aaba7; border-radius: 8px; font-size: 15px; color: #1b2624; background: #fff; }
    .lucro { margin: 14px 0 10px; padding: 12px; border-radius: 10px; background: #eef3f2; }
    .lucro b { display: block; font-size: 25px; }
    .lucro.bom { background: #e3f4ea; color: #0b5a34; }
    .lucro.ruim { background: #fdebe9; color: #96261b; }
    dl { margin: 0; }
    dl div { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-bottom: 1px solid #e3eae8; }
    dt { color: #4b5a57; } dd { margin: 0; font-weight: 600; text-align: right; }
    h2 { margin: 18px 0 8px; padding-top: 14px; border-top: 1px solid #d3dedb; font-size: 15px; color: #0f5e57; display: flex; justify-content: space-between; gap: 8px; }
    h2 small { font-weight: 600; font-size: 13px; color: #4b5a57; }
    h2.primeiro { margin-top: 0; padding-top: 0; border-top: 0; }
    .par { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .par div { padding: 10px; border-radius: 10px; font-size: 12px; background: #e3f4ea; color: #0b5a34; }
    .par div + div { background: #fdf1da; color: #7a4a00; }
    .par b { display: block; font-size: 18px; margin: 2px 0; }
    ul, ol { margin: 0 0 8px; padding: 0; list-style: none; }
    li { padding: 4px 0 4px 22px; position: relative; overflow-wrap: anywhere; }
    li::before { position: absolute; left: 0; font-weight: 700; }
    .bons li::before { content: "✓"; color: #0b7a45; }
    .ruins li::before { content: "!"; left: 5px; color: #b3261e; }
    .vendidos li { padding-left: 0; border-bottom: 1px solid #e3eae8; }
    .vendidos b { display: block; font-weight: 600; }
    .aviso { margin: 10px 0 0; padding: 10px; border-radius: 10px; background: #fdf1da; color: #7a4a00; font-size: 13px; }
    .selos { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; }
    .selos span { padding: 3px 9px; border-radius: 999px; background: #e3f4ea; color: #0b5a34; font-size: 12px; font-weight: 600; }
    .cheio { width: 100%; margin-top: 12px; padding: 11px; border: 0; border-radius: 10px; background: #0f5e57; color: #fff; font-weight: 600; }
    .nota { margin: 12px 0 0; font-size: 12px; color: #4b5a57; }
  `;

  const criar = (tag, props = {}, ...filhos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...filhos);
    return el;
  };

  let codigo = null;
  let precoDigitado = false;
  let ultimaLeitura = "";
  let raiz, painel, botoes, abrirBtn, exportarBtn, tituloEl, dadosEl, lucroEl, listaEl;
  let pagarEl, freteEl, analiseEl, vendedorEl, buscaEl, contaEl;
  const campo = {};

  function montar() {
    const casa = criar("div", { id: "aml-assistente" });
    raiz = casa.attachShadow({ mode: "closed" });

    abrirBtn = criar("button", { type: "button", textContent: "Analisar anúncio" });
    abrirBtn.addEventListener("click", () => mostrar(true));
    exportarBtn = criar("button", { type: "button", textContent: "Exportar para planilha" });
    exportarBtn.addEventListener("click", () => exportar(exportarBtn));
    botoes = criar("div", { className: "botoes" }, abrirBtn, exportarBtn);

    const fechar = criar("button", { type: "button", textContent: "✕", title: "Fechar" });
    fechar.setAttribute("aria-label", "Fechar");
    fechar.addEventListener("click", () => mostrar(false));

    tituloEl = criar("p", { className: "titulo" });
    dadosEl = criar("p", { className: "dados" });
    lucroEl = criar("div", { className: "lucro" });
    lucroEl.setAttribute("aria-live", "polite");
    listaEl = criar("dl");
    pagarEl = criar("div");
    freteEl = criar("p", { className: "aviso", hidden: true });
    analiseEl = criar("div");
    vendedorEl = criar("div");
    buscaEl = criar("div");

    const campos = criar("div", { className: "campos" });
    for (const [nome, rotulo] of CAMPOS) {
      campo[nome] = criar("input", { type: "text", inputMode: "decimal", autocomplete: "off", placeholder: "0" });
      campo[nome].dataset.campo = nome;
      campo[nome].addEventListener("input", () => {
        if (nome === "preco") precoDigitado = true;
        else guardar();
        calcular();
      });
      // O site tem atalhos de teclado; digitar aqui não deve acioná-los.
      for (const ev of ["keydown", "keyup", "keypress"]) campo[nome].addEventListener(ev, (e) => e.stopPropagation());
      campos.append(criar("label", {}, rotulo, campo[nome]));
    }

    contaEl = criar(
      "div",
      {},
      criar("h2", { textContent: "Quanto sobra para você" }),
      campos,
      freteEl,
      lucroEl,
      listaEl,
      pagarEl,
      criar("p", {
        className: "nota",
        textContent:
          "Comissão, frete e taxas mudam conforme a categoria e o tipo de anúncio. Confira os valores na sua conta antes de decidir o preço.",
      })
    );

    painel = criar(
      "section",
      { className: "painel", hidden: true },
      criar("header", {}, criar("span", { textContent: "Assistente do Vendedor" }), fechar),
      criar("div", { className: "corpo" }, buscaEl, tituloEl, dadosEl, contaEl, analiseEl, vendedorEl)
    );
    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-label", "Assistente do Vendedor");
    raiz.append(criar("style", { textContent: ESTILO }), botoes, painel);
    document.documentElement.append(casa);
  }

  function mostrar(aberto) {
    painel.hidden = !aberto;
    botoes.hidden = aberto;
    if (aberto) {
      lerPagina(true);
      if (codigo) campo.custo.focus();
      else painel.querySelector("header button").focus();
    }
    else abrirBtn.focus();
  }

  function exportar(botao) {
    const n = AML_EXPORTAR.baixar();
    botao.textContent = n ? `${n} produtos exportados` : "Nenhum produto encontrado";
    setTimeout(() => (botao.textContent = "Exportar para planilha"), 3000);
  }

  const lista = (classe, itens) => criar("ul", { className: classe }, ...itens.map((i) => criar("li", { textContent: i })));
  const tabela = (linhas) =>
    criar("dl", {}, ...linhas.map(([a, b]) => criar("div", {}, criar("dt", { textContent: a }), criar("dd", { textContent: b }))));

  const pegar = (nomes) => Object.fromEntries(Object.keys(nomes).map((n) => [n, campo[n].value]));

  function guardar() {
    const dados = { gerais: pegar(GERAIS) };
    if (codigo) dados[`produto:${codigo}`] = pegar(DO_PRODUTO);
    chrome.storage.local.set(dados);
  }

  function calcular() {
    const v = Object.fromEntries(CAMPOS.map(([n]) => [n, C.numero(campo[n].value)]));
    const r = C.resultado(v);
    const temCusto = v.custo > 0;

    lucroEl.className = "lucro";
    if (!(v.preco > 0)) {
      lucroEl.replaceChildren("Digite o preço de venda.");
      listaEl.replaceChildren();
      pagarEl.replaceChildren();
      freteEl.hidden = true;
      return;
    }
    const valor = temCusto ? r.lucro : r.recebe;
    if (temCusto) lucroEl.classList.add(r.lucro > 0 ? "bom" : "ruim");
    lucroEl.replaceChildren(
      temCusto ? (r.lucro > 0 ? "Lucro por venda" : "Prejuízo por venda") : "Você recebe, antes de pagar o produto",
      criar("b", { textContent: C.moeda(valor) })
    );

    const linhas = [
      ["Comissão", C.moeda(r.valorComissao)],
      ["Imposto", C.moeda(r.valorImposto)],
      ["Frete, taxa fixa e outros", C.moeda(r.fixos)],
    ];
    if (temCusto) {
      linhas.push(["Você recebe", C.moeda(r.recebe)]);
      linhas.push(["Margem sobre a venda", C.porcento(r.margem)]);
      linhas.push(["Retorno sobre o custo", C.porcento(r.retorno)]);
      linhas.push(["Preço mínimo, sem lucro", C.moeda(r.precoMinimo)]);
    }
    listaEl.replaceChildren(...tabela(linhas).children);

    const teto = (valor) => (valor > 0 ? C.moeda(valor) : "não dá");
    pagarEl.replaceChildren(
      criar("h2", { textContent: "Quanto pagar no produto" }),
      criar(
        "div",
        { className: "par" },
        criar("div", {}, "Ótimo", criar("b", { textContent: teto(r.custoMaximo) }), `sobra ${C.porcento(v.margemDesejada || 0)} de margem`),
        criar("div", {}, "Limite", criar("b", { textContent: teto(r.custoLimite) }), `a margem cai para ${C.porcento(v.margemMinima || 0)}`)
      )
    );

    // Pela tabela de custos de envio do site, o valor pago pelo vendedor sobe a partir de R$ 79.
    freteEl.hidden = !(v.preco >= 79 && v.preco < 90);
    freteEl.textContent = v.frete > 0
      ? "Preço logo acima de R$ 79: o seu custo de envio é maior nessa faixa. Compare com R$ 78,99 antes de decidir."
      : "Preço logo acima de R$ 79: o seu custo de envio é maior nessa faixa. Preencha o frete e compare com R$ 78,99.";
  }

  function mostrarAnalise(a) {
    if (!a.titulo) return analiseEl.replaceChildren();
    const r = C.analise(a);
    const vendidos = C.quantidade(a.vendidos);
    analiseEl.replaceChildren(
      criar("h2", {}, "Análise do anúncio", criar("small", { textContent: `${r.bons.length} de ${r.total}` })),
      lista("ruins", r.ruins),
      lista("bons", r.bons),
      ...(vendidos && a.preco
        ? [
            tabela([["Vendas, no mínimo", `${vendidos.toLocaleString("pt-BR")} un.`], ["Ao preço de hoje", C.moeda(vendidos * a.preco)]]),
            criar("p", {
              className: "nota",
              textContent: a.catalogo
                ? "Estimativa. Em página de catálogo, o número soma as vendas de todos os vendedores do produto."
                : "Estimativa desde a criação do anúncio. O preço pode ter mudado no período.",
            }),
          ]
        : []),
      criar("p", { className: "nota", textContent: "Critérios desta extensão. Não é a nota oficial do Mercado Livre." })
    );
  }

  function mostrarVendedor(v) {
    if (!v) return vendedorEl.replaceChildren();
    const selos = [v.oficial && "Loja oficial", v.nivel, v.atende && "Bom atendimento", v.pontual && "Entrega no prazo"].filter(Boolean);
    vendedorEl.replaceChildren(
      criar("h2", { textContent: "Vendedor e reputação" }),
      criar("p", { className: "titulo", textContent: [v.nome, v.vendas].filter(Boolean).join(" · ") }),
      criar("div", { className: "selos" }, ...selos.map((x) => criar("span", { textContent: x })))
    );
  }

  function mostrarBusca() {
    const produtos = AML_PAGINA.produtosDaBusca();
    const b = C.busca(produtos);
    const r = AML_PAGINA.resumoDaBusca();
    const parte = (n) => `${n} de ${b.quantos}`;
    const botao = criar("button", { type: "button", className: "cheio", textContent: "Exportar para planilha" });
    botao.addEventListener("click", () => exportar(botao));
    buscaEl.replaceChildren(
      criar("h2", { className: "primeiro" }, "Raio-x da busca", criar("small", { textContent: r.termo })),
      tabela([
        ...(r.total ? [["Resultados no site", r.total.toLocaleString("pt-BR")]] : []),
        ["Produtos nesta página", String(b.quantos)],
        ["Menor preço", C.moeda(b.menor)],
        ["Preço do meio", C.moeda(b.meio)],
        ["Maior preço", C.moeda(b.maior)],
        ["Com frete grátis", parte(b.freteGratis)],
        ["Enviados pelo Full", parte(b.full)],
        ["Patrocinados", parte(b.patrocinados)],
      ]),
      criar("p", { className: "nota", textContent: "Preço do meio: metade dos produtos custa menos e metade custa mais." }),
      ...(b.maisVendidos.length
        ? [
            criar("h2", { textContent: "Mais vendidos nesta página" }),
            criar(
              "ol",
              { className: "vendidos" },
              ...b.maisVendidos.map((p) =>
                criar("li", {}, criar("b", { textContent: p.titulo }), [C.moeda(p.preco), p.vendidos, p.marca_ou_loja].filter(Boolean).join(" · "))
              )
            ),
          ]
        : []),
      botao
    );
  }

  /** Lê de novo só quando algo mudou, para não atrapalhar quem está usando o painel. */
  function lerPagina(forcar) {
    const naBusca = !codigo && AML_PAGINA.cartoes().length > 0;
    for (const el of [contaEl, analiseEl, vendedorEl]) el.hidden = naBusca;
    buscaEl.hidden = !naBusca;
    if (naBusca) {
      tituloEl.hidden = dadosEl.hidden = true;
      const leitura = `${location.href}|${AML_PAGINA.cartoes().length}`;
      if (!painel.hidden && (forcar || leitura !== ultimaLeitura)) {
        ultimaLeitura = leitura;
        mostrarBusca();
      }
      return;
    }
    const a = codigo ? AML_PAGINA.anuncio() : {};
    tituloEl.hidden = false;
    tituloEl.textContent = a.titulo || "Calculadora";
    dadosEl.textContent = [
      a.precoAnterior && a.preco && a.precoAnterior > a.preco ? `Antes ${C.moeda(a.precoAnterior)}` : "",
      a.vendidos,
      a.full ? "Enviado pelo Full" : "",
      a.catalogo ? "Página de catálogo" : "",
    ]
      .filter(Boolean)
      .join(" · ");
    dadosEl.hidden = !dadosEl.textContent;
    const leitura = JSON.stringify(a);
    if (leitura !== ultimaLeitura) {
      ultimaLeitura = leitura;
      mostrarAnalise(a);
      mostrarVendedor(a.vendedor);
    }
    if (!precoDigitado) {
      const novo = a.preco ? a.preco.toFixed(2).replace(".", ",") : "";
      if (campo.preco.value !== novo) {
        campo.preco.value = novo;
        calcular();
      }
    }
  }

  async function atualizar() {
    codigo = AML_PAGINA.codigo(location.href);
    precoDigitado = false;
    const chave = `produto:${codigo}`;
    const salvo = await chrome.storage.local.get(["gerais", chave]);
    const valores = { ...GERAIS, ...salvo.gerais, ...DO_PRODUTO, ...(codigo ? salvo[chave] : {}) };
    for (const [n, x] of Object.entries(valores)) if (campo[n]) campo[n].value = x;
    lerPagina();
    calcular();
  }

  function visibilidade() {
    const busca = AML_PAGINA.cartoes().length > 0;
    exportarBtn.hidden = !busca;
    abrirBtn.textContent = !codigo && busca ? "Raio-x da busca" : "Analisar anúncio";
    // Fora de anúncio e de busca, nada aparece na tela.
    if (painel.hidden) botoes.hidden = !busca && !codigo;
  }

  montar();
  let endereco = location.href;
  atualizar().then(visibilidade);
  // O site troca de variação e de página sem recarregar.
  setInterval(() => {
    if (document.hidden) return;
    if (location.href !== endereco) {
      const antes = codigo;
      endereco = location.href;
      if (AML_PAGINA.codigo(endereco) !== antes) atualizar().then(visibilidade);
    } else if (codigo || !painel.hidden) lerPagina();
    visibilidade();
  }, 1500);
})();
