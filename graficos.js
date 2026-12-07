/* Gráficos simples feitos à mão (sem bibliotecas): linhas, barras, rosca e faixa, e os ícones.
   Todo texto entra por textContent (nunca como HTML), por segurança. */
"use strict";
const Graficos = (() => {
  const SVG = "http://www.w3.org/2000/svg";
  const PALETA = ["#2563eb", "#0891b2", "#d97706", "#7c3aed", "#059669", "#db2777", "#65a30d", "#ea580c", "#475569", "#0f766e", "#a16207", "#be123c"];

  // Cria um elemento HTML. attrs.texto vira textContent; attrs.style aceita variáveis CSS ("--cor").
  function el(tag, attrs = {}, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "style") {
        for (const [prop, val] of Object.entries(v)) {
          if (prop.startsWith("--")) e.style.setProperty(prop, val); else e.style[prop] = val;
        }
      } else if (k === "texto") e.textContent = v;
      else e.setAttribute(k, v);
    }
    for (const f of filhos) if (f != null) e.append(f);
    return e;
  }
  function svg(tag, attrs = {}) {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }

  // Ícones de linha (desenho 24×24). Cada "|" separa um traço.
  const ICONES = {
    entrada: "M12 3v11|M8 10l4 4 4-4|M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
    saida: "M12 14V3|M8 7l4-4 4 4|M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
    empenho: "M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z|M8 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2|M9 12h6|M9 16h4",
    conferido: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M8.5 12.5l2.5 2.5 4.5-5",
    balanca: "M12 4v16|M5 8h14|M5 8l-3 6a3 3 0 0 0 6 0z|M19 8l-3 6a3 3 0 0 0 6 0z|M8 20h8",
    documento: "M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z|M14 3v4h4|M9 13h6|M9 17h6",
    pessoas: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1|M16 3.5a4 4 0 0 1 0 7.5|M22 21v-1a6 6 0 0 0-4-5.6",
    pessoa: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M4 21v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1",
    predio: "M3 21h18|M5 21V8l7-5 7 5v13|M9 21v-6h6v6",
    trofeu: "M8 21h8|M12 17v4|M7 4h10v5a5 5 0 0 1-10 0z|M17 5h3v2a3 3 0 0 1-3 3|M7 5H4v2a3 3 0 0 0 3 3",
    contrato: "M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7z|M14 3v4h4|M9 12h6|M9 16l1.5 1.5L14 14",
    martelo: "M14 4l6 6|M11 7l6 6|M12.5 5.5l-6 6|M15.5 8.5l-6 6|M8 13l-5 5a1.4 1.4 0 0 0 2 2l5-5|M13 21h8",
  };
  function icone(nome, classe = "icone") {
    const s = svg("svg", { viewBox: "0 0 24 24", class: classe, "aria-hidden": "true", focusable: "false" });
    for (const d of (ICONES[nome] || "").split("|")) if (d) s.append(svg("path", { d }));
    return s;
  }

  function vazio(container, msg) {
    container.replaceChildren(el("p", { class: "vazio", texto: msg || "Sem dados para o filtro escolhido." }));
  }
  const pct = (v, total) => (total ? ((v / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "0") + "%";

  // Passo "redondo" para a escala (1, 2, 2,5 ou 5 × potência de 10)
  function passoRedondo(bruto) {
    const pot = 10 ** Math.floor(Math.log10(Math.max(bruto, 1)));
    return [1, 2, 2.5, 5, 10].map((f) => f * pot).find((x) => x >= bruto);
  }

  // Barras horizontais: itens = [{rotulo, valor, cor?}]
  // limite: quantas mostrar; expandir: botão "Mostrar todos" em vez de juntar o resto em "Outros".
  function barrasH(container, itens, { formatar, cor, limite = 12, expandir = false, manterOrdem = false, semPercentual = false } = {}) {
    let lista = itens.filter((i) => i.valor > 0);
    if (!manterOrdem) lista.sort((a, b) => b.valor - a.valor);
    if (!lista.length) return vazio(container);
    const total = lista.reduce((s, i) => s + i.valor, 0);
    const desenhar = (todos) => {
      let mostrar = todos ? lista : lista.slice(0, limite);
      if (!expandir && lista.length > limite) {
        const resto = lista.slice(limite).reduce((s, i) => s + i.valor, 0);
        mostrar = [...mostrar, { rotulo: `Outros (${lista.length - limite} itens)`, valor: resto, cor: "#94a3b8" }];
      }
      const max = Math.max(...mostrar.map((i) => i.valor));
      const caixa = el("div", { class: "barras", role: "list" });
      mostrar.forEach((i, n) => {
        caixa.append(el("div", { class: "barra-linha", role: "listitem", title: i.rotulo },
          el("div", { class: "barra-topo" },
            el("span", { class: "barra-rotulo", texto: i.rotulo }),
            el("span", { class: "barra-valor" }, formatar(i.valor), semPercentual ? null : el("small", { texto: ` · ${pct(i.valor, total)}` }))),
          el("div", { class: "barra-trilho" },
            el("div", { class: "barra-cheia", style: { width: `${(i.valor / max) * 100}%`, background: i.cor || cor || PALETA[n % PALETA.length] } }))));
      });
      const filhos = [caixa];
      if (expandir && lista.length > limite) {
        const b = el("button", { type: "button", class: "botao-texto", texto: todos ? "Mostrar menos" : `Mostrar todos (${lista.length})` });
        b.addEventListener("click", () => desenhar(!todos));
        filhos.push(b);
      }
      container.replaceChildren(...filhos);
    };
    desenhar(false);
  }

  // Rosca (pizza com furo) + legenda
  function rosca(container, itens, { formatar, cores = {} } = {}) {
    const lista = itens.filter((i) => i.valor > 0).sort((a, b) => b.valor - a.valor);
    if (!lista.length) return vazio(container);
    const total = lista.reduce((s, i) => s + i.valor, 0);
    const corDe = (i, n) => i.cor || cores[i.rotulo] || PALETA[n % PALETA.length];
    const s = svg("svg", { viewBox: "0 0 200 200", role: "img", "aria-label": "Gráfico de rosca" });
    const r = 78, cx = 100, cy = 100, larg = 30, circ = 2 * Math.PI * r;
    s.append(svg("circle", { cx, cy, r, fill: "none", stroke: "#eef2f7", "stroke-width": larg }));
    let acumulado = 0;
    lista.forEach((i, n) => {
      const frac = i.valor / total;
      const c = svg("circle", {
        cx, cy, r, fill: "none", stroke: corDe(i, n), "stroke-width": larg,
        "stroke-dasharray": `${Math.max(frac * circ - 1.5, 0.5)} ${circ}`, "stroke-dashoffset": `${-acumulado * circ}`,
        transform: `rotate(-90 ${cx} ${cy})`,
      });
      const t = svg("title"); t.textContent = `${i.rotulo}: ${formatar(i.valor)}`; c.append(t);
      s.append(c);
      acumulado += frac;
    });
    const tt = svg("text", { x: 100, y: 94, "text-anchor": "middle", class: "rosca-rotulo" }); tt.textContent = "Total";
    const tv = svg("text", { x: 100, y: 116, "text-anchor": "middle", class: "rosca-total" });
    tv.textContent = formatar(total, true);
    s.append(tt, tv);
    const leg = el("ul", { class: "legenda" });
    lista.forEach((i, n) => {
      leg.append(el("li", {},
        el("span", { class: "cor", style: { background: corDe(i, n) } }),
        el("span", { class: "legenda-nome", texto: i.rotulo }),
        el("span", { class: "num" }, el("strong", { texto: pct(i.valor, total) }), el("br"), formatar(i.valor))));
    });
    container.replaceChildren(el("div", { class: "rosca" }, s, leg));
  }

  // Faixa 100% (composição): itens = [{rotulo, valor, cor}]
  function faixa(container, itens, { formatar } = {}) {
    const lista = itens.filter((i) => i.valor > 0).sort((a, b) => b.valor - a.valor);
    const total = lista.reduce((s, i) => s + i.valor, 0);
    if (!total) return vazio(container);
    const barra = el("div", { class: "faixa", role: "img", "aria-label": "Composição da receita por origem" });
    const leg = el("div", { class: "legenda-linha" });
    lista.forEach((i) => {
      barra.append(el("div", { title: `${i.rotulo}: ${formatar(i.valor)}`, style: { width: `${(i.valor / total) * 100}%`, background: i.cor } }));
      leg.append(el("span", { style: { "--cor": i.cor } }, `${i.rotulo} `, el("strong", { texto: pct(i.valor, total) })));
    });
    container.replaceChildren(barra, leg);
  }

  // Linhas mês a mês: meses = [{rotulo, valores: {chave: número|null}}], series = [{chave, nome, cor}]
  // Toque (ou passe o mouse) num mês para ver os valores na faixa de leitura abaixo do gráfico.
  function linhas(container, meses, series, { formatar, formatarCurto } = {}) {
    if (!meses.length) return vazio(container);
    const largura = Math.max(300, Math.round(container.clientWidth || 640));
    const altura = largura < 520 ? 230 : 290;
    const m = { esq: 58, dir: 16, topo: 14, inf: 30 };
    const plotW = largura - m.esq - m.dir, plotH = altura - m.topo - m.inf;
    const maior = Math.max(1, ...meses.flatMap((p) => series.map((s) => p.valores[s.chave] || 0)));
    const passo = passoRedondo(maior / 4), max = passo * 4;
    const n = meses.length;
    const x = (i) => m.esq + (n === 1 ? plotW / 2 : (plotW * i) / (n - 1));
    const y = (v) => m.topo + plotH - (plotH * Math.max(v, 0)) / max;
    const s = svg("svg", { viewBox: `0 0 ${largura} ${altura}`, width: largura, height: altura, role: "img", tabindex: "0",
      "aria-label": "Gráfico de linhas mês a mês. Use as setas para trocar de mês." });
    for (let k = 0; k <= 4; k++) {
      const yy = y(passo * k);
      s.append(svg("line", { x1: m.esq, x2: largura - m.dir, y1: yy, y2: yy, class: k ? "grade" : "grade base" }));
      const t = svg("text", { x: m.esq - 8, y: yy + 4, "text-anchor": "end" }); t.textContent = formatarCurto(passo * k); s.append(t);
    }
    const cada = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 46))));
    meses.forEach((p, i) => {
      // Mostra um rótulo a cada "cada" meses e sempre o último (sem encostar no penúltimo mostrado)
      if (i !== n - 1 && (i % cada || (i !== 0 && n - 1 - i < cada))) return;
      // Primeiro e último rótulos alinhados pela borda, para não serem cortados
      const ancora = n > 1 && i === 0 ? "start" : n > 1 && i === n - 1 ? "end" : "middle";
      const t = svg("text", { x: x(i) + (ancora === "start" ? -6 : ancora === "end" ? 6 : 0), y: altura - 9, "text-anchor": ancora });
      t.textContent = p.rotulo; s.append(t);
    });
    const guia = svg("line", { y1: m.topo, y2: m.topo + plotH, class: "guia" });
    s.append(guia);
    const raio = n > 14 ? 2.6 : 3.6;
    const destaques = [];
    series.forEach((ser) => {
      let d = "", caneta = false;
      meses.forEach((p, i) => {
        const v = p.valores[ser.chave];
        if (v == null) { caneta = false; return; }
        d += `${caneta ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)} `;
        caneta = true;
      });
      // pathLength=1 + classe "serie": o CSS faz a linha "se desenhar" ao aparecer
      s.append(svg("path", { d, fill: "none", stroke: ser.cor, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1, class: "serie" }));
      meses.forEach((p, i) => {
        const v = p.valores[ser.chave];
        if (v != null) s.append(svg("circle", { cx: x(i), cy: y(v), r: raio, fill: "#fff", stroke: ser.cor, "stroke-width": 2 }));
      });
      const c = svg("circle", { r: 5.5, fill: ser.cor, stroke: "#fff", "stroke-width": 2, visibility: "hidden" });
      destaques.push(c);
    });
    destaques.forEach((c) => s.append(c));

    const leitura = el("div", { class: "leitura", "aria-live": "polite" });
    let atual = -1;
    function selecionar(i) {
      i = Math.max(0, Math.min(n - 1, i));
      if (i === atual) return;
      atual = i;
      guia.setAttribute("x1", x(i)); guia.setAttribute("x2", x(i));
      series.forEach((ser, j) => {
        const v = meses[i].valores[ser.chave];
        if (v == null) destaques[j].setAttribute("visibility", "hidden");
        else { destaques[j].setAttribute("cx", x(i)); destaques[j].setAttribute("cy", y(v)); destaques[j].setAttribute("visibility", "visible"); }
      });
      leitura.replaceChildren(el("strong", { class: "leitura-mes", texto: meses[i].rotulo }),
        ...series.map((ser) => {
          const v = meses[i].valores[ser.chave];
          return el("span", { class: "leitura-item", style: { "--cor": ser.cor } }, `${ser.nome}: `, el("b", { texto: v == null ? "não disponível" : formatar(v) }));
        }));
    }
    const indiceDoPonteiro = (ev) => {
      const r = s.getBoundingClientRect();
      const px = ((ev.clientX - r.left) * largura) / r.width;
      return n === 1 ? 0 : Math.round(((px - m.esq) / plotW) * (n - 1));
    };
    s.addEventListener("pointermove", (ev) => selecionar(indiceDoPonteiro(ev)));
    s.addEventListener("click", (ev) => selecionar(indiceDoPonteiro(ev)));
    s.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowLeft") { ev.preventDefault(); selecionar(atual - 1); }
      if (ev.key === "ArrowRight") { ev.preventDefault(); selecionar(atual + 1); }
    });
    const leg = el("div", { class: "legenda-linha" }, ...series.map((x2) => el("span", { style: { "--cor": x2.cor }, texto: x2.nome })));
    container.replaceChildren(leg, el("div", { class: "linhas" }, s), leitura);
    selecionar(n - 1);
  }

  return { barrasH, rosca, faixa, linhas, el, icone, PALETA };
})();
