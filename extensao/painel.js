/** Painel da calculadora. Fica isolado do site por um Shadow DOM. */
(function () {
  if (typeof chrome === "undefined" || !chrome.storage) return;
  const C = AML_CALCULO;

  const GERAIS = { comissao: "12", imposto: "", margemDesejada: "20" };
  const DO_PRODUTO = { custo: "", frete: "", taxaFixa: "", outros: "" };
  const CAMPOS = [
    ["preco", "Preço de venda (R$)"],
    ["custo", "Custo do produto (R$)"],
    ["comissao", "Comissão (%)"],
    ["imposto", "Imposto (%)"],
    ["frete", "Frete que você paga (R$)"],
    ["taxaFixa", "Taxa fixa (R$)"],
    ["outros", "Outros custos (R$)"],
    ["margemDesejada", "Margem desejada (%)"],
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
    .painel { position: fixed; left: 16px; bottom: 16px; z-index: 2147483001; width: 330px; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); overflow: auto; background: #fff; color: #1b2624; border-radius: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.3); font-size: 14px; line-height: 1.4; }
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
    .nota { margin: 12px 0 0; font-size: 12px; color: #4b5a57; }
  `;

  const criar = (tag, props = {}, ...filhos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...filhos);
    return el;
  };

  let codigo = null;
  let precoDigitado = false;
  let raiz, painel, botoes, abrirBtn, exportarBtn, tituloEl, dadosEl, lucroEl, listaEl;
  const campo = {};

  function montar() {
    const casa = criar("div", { id: "aml-assistente" });
    raiz = casa.attachShadow({ mode: "closed" });

    abrirBtn = criar("button", { type: "button", textContent: "Calcular margem" });
    abrirBtn.addEventListener("click", () => mostrar(true));
    exportarBtn = criar("button", { type: "button", textContent: "Exportar para planilha" });
    exportarBtn.addEventListener("click", () => {
      const n = AML_EXPORTAR.baixar();
      exportarBtn.textContent = n ? `${n} produtos exportados` : "Nenhum produto encontrado";
      setTimeout(() => (exportarBtn.textContent = "Exportar para planilha"), 3000);
    });
    botoes = criar("div", { className: "botoes" }, abrirBtn, exportarBtn);

    const fechar = criar("button", { type: "button", textContent: "✕", title: "Fechar" });
    fechar.setAttribute("aria-label", "Fechar");
    fechar.addEventListener("click", () => mostrar(false));

    tituloEl = criar("p", { className: "titulo" });
    dadosEl = criar("p", { className: "dados" });
    lucroEl = criar("div", { className: "lucro" });
    lucroEl.setAttribute("aria-live", "polite");
    listaEl = criar("dl");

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

    painel = criar(
      "section",
      { className: "painel", hidden: true },
      criar("header", {}, criar("span", { textContent: "Assistente de Margem" }), fechar),
      criar(
        "div",
        { className: "corpo" },
        tituloEl,
        dadosEl,
        campos,
        lucroEl,
        listaEl,
        criar("p", {
          className: "nota",
          textContent:
            "Comissão, frete e taxas mudam conforme a categoria e o tipo de anúncio. Confira os valores na sua conta antes de decidir o preço.",
        })
      )
    );
    painel.setAttribute("role", "dialog");
    painel.setAttribute("aria-label", "Assistente de Margem");
    raiz.append(criar("style", { textContent: ESTILO }), botoes, painel);
    document.documentElement.append(casa);
  }

  function mostrar(aberto) {
    painel.hidden = !aberto;
    botoes.hidden = aberto;
    if (aberto) campo.custo.focus();
    else abrirBtn.focus();
  }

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
    linhas.push([
      `Pague no máximo, para ter ${C.porcento(v.margemDesejada || 0)}`,
      r.custoMaximo > 0 ? C.moeda(r.custoMaximo) : "não é possível",
    ]);
    listaEl.replaceChildren(
      ...linhas.map(([a, b]) => criar("div", {}, criar("dt", { textContent: a }), criar("dd", { textContent: b })))
    );
  }

  function lerPagina() {
    const a = codigo ? AML_PAGINA.anuncio() : {};
    tituloEl.textContent = a.titulo || "Calculadora";
    dadosEl.textContent = [
      a.precoAnterior && a.preco && a.precoAnterior > a.preco ? `Antes ${C.moeda(a.precoAnterior)}` : "",
      a.vendidos,
      a.nota ? `Nota ${a.nota}` : "",
      a.galeria ? `${a.galeria} fotos e vídeos` : "",
    ]
      .filter(Boolean)
      .join(" · ");
    dadosEl.hidden = !dadosEl.textContent;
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
    } else if (codigo) lerPagina();
    visibilidade();
  }, 1500);
})();
