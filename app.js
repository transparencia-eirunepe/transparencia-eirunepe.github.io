/* Painel independente de Eirunepé (folha de pagamento, gastos, licitações e empresas) — lógica da página.
   Regras: nunca inventar números; o que não existe na fonte aparece como "não disponível";
   cada gráfico mostra a fonte e a data da coleta. Valores chegam em centavos (inteiros). */
"use strict";
(() => {
  const { el, icone } = Graficos;
  const $ = (id) => document.getElementById(id);
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const ND = "não disponível";
  const CORES = { recebido: "#2563eb", contratado: "#0891b2", empenhado: "#d97706", liquidado: "#7c3aed", pago: "#059669", saldo: "#475569" };
  const CORES_ORIGEM = { "Receitas próprias": "#0891b2", "União": "#2563eb", "Estado": "#059669", "FUNDEB": "#d97706", "Outras": "#94a3b8" };
  const CORES_TIPO = {
    "Salários e encargos": "#2563eb", "Contas e serviços do dia a dia": "#0891b2",
    "Obras e equipamentos": "#d97706", "Pagamento de dívidas": "#7c3aed",
    "Compra de bens e ações": "#db2777", "Reserva para imprevistos": "#94a3b8",
  };
  const NOME_MEDIDA = { empenhado: "Reservado", liquidado: "Conferido", pago: "Pago" };
  // Nomes técnicos dos relatórios -> nomes simples na tela. O que não está aqui aparece como no documento.
  const SIMPLES = {
    // com o que o dinheiro foi gasto
    "Pessoal e encargos (folha de pagamento)": "Salários e encargos", "Custeio e serviços": "Contas e serviços do dia a dia",
    "Investimentos (obras e equipamentos)": "Obras e equipamentos", "Dívida (juros e amortização)": "Pagamento de dívidas",
    "Inversões financeiras": "Compra de bens e ações", "Reserva de contingência": "Reserva para imprevistos",
    "Serviços de pessoa física": "Serviços feitos por pessoas", "Serviços de pessoa jurídica": "Serviços feitos por empresas",
    "Tributos e contribuições": "Impostos e contribuições", "Material de consumo": "Materiais do dia a dia",
    "Auxílio financeiro a pessoas": "Ajuda em dinheiro a pessoas", "Material para distribuição gratuita": "Materiais para doar à população",
    "Diárias": "Diárias (ajuda para viagens)", "Outras despesas de custeio": "Outras contas do dia a dia",
    "Indenizações e restituições": "Indenizações e devoluções", "Passagens e locomoção": "Passagens e transporte",
    "Despesas de anos anteriores": "Contas de anos anteriores", "Terceirizados (locação de mão de obra)": "Trabalhadores terceirizados",
    "Serviços de tecnologia da informação": "Serviços de informática",
    // áreas
    "Legislativa": "Câmara de Vereadores", "Judiciária": "Justiça", "Essencial à Justiça": "Apoio à Justiça",
    "Administração": "Administração da Prefeitura", "Assistência Social": "Ajuda social", "Previdência Social": "Aposentadorias e pensões",
    "Direitos da Cidadania": "Direitos do cidadão", "Urbanismo": "Ruas, praças e serviços da cidade", "Habitação": "Moradia",
    "Saneamento": "Água, esgoto e limpeza", "Gestão Ambiental": "Meio ambiente", "Organização Agrária": "Terras e assentamentos",
    "Desporto e Lazer": "Esporte e lazer", "Encargos Especiais": "Dívidas e outras obrigações", "Reserva de Contingência": "Reserva para imprevistos",
    // de onde veio o dinheiro
    "Receitas próprias": "Da própria cidade", "União": "Governo federal", "Estado": "Governo do Estado", "FUNDEB": "Educação (FUNDEB)", "Outras": "Outros",
    "IPTU": "Imposto de casas e terrenos (IPTU)", "ITBI": "Imposto na compra de imóveis (ITBI)",
    "Imposto de Renda retido na fonte": "Imposto de renda tirado dos pagamentos", "ISS": "Imposto sobre serviços (ISS)",
    "Taxas": "Taxas cobradas pela Prefeitura", "Contribuição de iluminação pública": "Taxa de iluminação das ruas",
    "Rendimentos de aplicações e aluguéis": "Rendimento do dinheiro no banco e aluguéis", "Outras receitas próprias": "Outros valores da própria cidade",
    "FPM (Fundo de Participação dos Municípios)": "Repasse federal para as cidades (FPM)", "ITR": "Imposto de terras rurais (ITR)",
    "Royalties e compensações (União)": "Royalties, repasse federal", "SUS (saúde) — União": "Saúde (SUS), repasse federal",
    "FNDE (educação: salário-educação, merenda, transporte)": "Merenda, transporte escolar e outros da educação (FNDE)",
    "FUNDEB — complementação da União": "Reforço federal para a educação (FUNDEB)", "Assistência social (FNAS) — União": "Ajuda social, repasse federal",
    "Outras transferências da União": "Outros repasses federais", "ICMS": "Imposto sobre vendas, repasse do Estado (ICMS)",
    "IPVA": "Imposto de carros e motos (IPVA)", "IPI-exportação e CIDE": "Impostos sobre produtos e combustíveis (IPI e CIDE)",
    "Royalties (Estado)": "Royalties, repasse do Estado", "Saúde — Estado": "Saúde, repasse do Estado",
    "Outras transferências do Estado": "Outros repasses do Estado", "Outras transferências": "Outros repasses",
    "Convênios e emendas da União (obras e equipamentos)": "Dinheiro federal para obras e equipamentos",
    "Convênios do Estado (obras e equipamentos)": "Dinheiro do Estado para obras e equipamentos",
    "Deduções para formação do FUNDEB": "Parte separada para a educação (FUNDEB)",
    "Extraorçamentária (retenções e consignações)": "Valores que só passam pela Prefeitura",
  };
  const simples = (s) => SIMPLES[s] || s;
  // Secretarias: nome curto, do jeito que as pessoas falam
  const NOME_SECRETARIA = {
    "020101": "Gabinete da Prefeita e do Vice", "020201": "Secretaria de Governo", "020301": "Secretaria de Administração",
    "020401": "Secretaria de Finanças", "020501": "Secretaria de Educação", "020601": "Secretaria de Saúde", "020701": "Secretaria de Obras",
    "020801": "Secretaria de Assistência Social e Habitação", "020901": "Secretaria de Segurança", "021001": "Secretaria de Agricultura e Pesca",
    "021101": "Secretaria das Mulheres", "021201": "Secretaria de Esporte e Juventude", "021301": "Secretaria dos Povos Indígenas",
    "021401": "Secretaria de Cultura", "021501": "Secretaria de Limpeza Pública", "021601": "Secretaria de Assuntos Extraordinários",
    "021701": "Secretaria de Articulação e Representação", "021801": "Secretaria de Meio Ambiente e Turismo", "021901": "Secretaria de Comunicação e Tecnologia",
    "030101": "Fundo de Assistência Social", "030201": "Fundo de Saúde", "030301": "Fundo da Defesa Civil", "099999": "Reserva para imprevistos",
  };
  // Troca os nomes técnicos pelos simples assim que os dados chegam (os números não mudam)
  function simplificarNomes() {
    for (const k of ["grupos_receita", "tipos_gasto", "detalhes_gasto"]) R[k] = R[k].map(simples);
    for (const c of Object.keys(R.funcoes)) R.funcoes[c] = simples(R.funcoes[c]);
    for (const c of Object.keys(R.unidades)) R.unidades[c] = NOME_SECRETARIA[c] || R.unidades[c];
  }
  const POR_PAGINA = 25;
  const TELA_PEQUENA = window.matchMedia("(max-width: 700px)");   // registros em cartões

  // Gastos: os gráficos usam sempre o valor PAGO (menos opções na tela); a tabela mostra as três etapas.
  const estado = { anos: [2025, 2026], periodo: "ano", orgao: "", medida: "pago", aba: "empenhos", busca: "", ordem: null, pagina: 0 };
  let R = null, LANC = null, EMP = null, F = null, LIC = null;
  let ultimoMensal = null;

  // ---------------- Formatação ----------------
  const fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const fmt = (c) => (c == null ? ND : fmtBRL.format(c / 100));
  function fmtCurto(c, comRS = true) {
    const v = c / 100, a = Math.abs(v);
    const p = comRS ? "R$ " : "";
    if (a >= 1e9) return `${p}${(v / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} bi`;
    if (a >= 1e6) return `${p}${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
    if (a >= 1e3) return `${p}${(v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
    return `${p}${v.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`;
  }
  // Valor "por extenso curto": R$ 385,7 milhões (o valor exato aparece logo abaixo nos cartões)
  function fmtGrande(c) {
    if (c == null) return ND;
    const v = c / 100, a = Math.abs(v);
    const n = (x) => x.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (a >= 1e9) return `R$ ${n(v / 1e9)} ${a >= 2e9 ? "bilhões" : "bilhão"}`;
    if (a >= 1e6) return `R$ ${n(v / 1e6)} ${a >= 2e6 ? "milhões" : "milhão"}`;
    return fmt(c);
  }
  const pct = (v, total) => (total ? ((v / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "0") + "%";
  const fmtNumCSV = (c) => (c == null ? ND : (c / 100).toFixed(2).replace(".", ","));
  const fmtQtd = (n) => (n == null ? ND : n.toLocaleString("pt-BR"));
  // Coluna numérica: dinheiro (centavos) ou quantidade (c.qtd)
  const fmtCol = (c, v) => (c.qtd ? fmtQtd(v) : fmt(v));
  const rotuloMes = (a, m) => `${MESES[m - 1]}/${String(a).slice(2)}`;
  function dataHora(iso, curto = false) {
    if (!iso) return ND;
    const d = new Date(iso);
    try {
      const t = d.toLocaleString("pt-BR", { timeZone: "America/Eirunepe", dateStyle: "short", timeStyle: "short" });
      return curto ? t : `${t} (horário de Eirunepé)`;
    } catch (e) { return d.toLocaleString("pt-BR"); }
  }
  // Só o dia (no horário de Eirunepé): "06/12/2026"
  function soDia(iso) {
    if (!iso) return ND;
    try { return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Eirunepe" }); } catch (e) { return new Date(iso).toLocaleDateString("pt-BR"); }
  }
  const dataBR = (s) => (s ? s.slice(0, 10).split("-").reverse().join("/") : ND);
  const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // ---------------- Filtros ----------------
  function mesesDoPeriodo() {
    const p = estado.periodo;
    if (p === "ano") return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    if (p[0] === "T") { const t = +p.slice(1); return [3 * t - 2, 3 * t - 1, 3 * t]; }
    return [+p.slice(1)];
  }
  const chave = (a, m) => `${a}-${String(m).padStart(2, "0")}`;
  function mesesSelecionados() {
    const ms = mesesDoPeriodo();
    return estado.anos.flatMap((a) => ms.map((m) => chave(a, m)));
  }
  function nomePeriodo() {
    const p = estado.periodo;
    if (p === "ano") return "Ano inteiro";
    if (p[0] === "T") return `${p.slice(1)}º trimestre`;
    const m = MESES_LONGOS[+p.slice(1) - 1];
    return m[0].toUpperCase() + m.slice(1);
  }
  // ["2025-01", ..., "2026-01"] -> "jan/2025 a jan/2026 (13 meses)"
  function faixasDeMeses(ks, comTotal = true) {
    const nums = ks.map((k) => +k.slice(0, 4) * 12 + (+k.slice(5) - 1)).sort((a, b) => a - b);
    const nome = (n) => `${MESES[n % 12]}/${Math.floor(n / 12)}`;
    const partes = [];
    for (let i = 0; i < nums.length; ) {
      let j = i;
      while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
      partes.push(i === j ? nome(nums[i]) : `${nome(nums[i])} a ${nome(nums[j])}`);
      i = j + 1;
    }
    return partes.join(", ") + (comTotal && nums.length > 1 ? ` (${nums.length} meses)` : "");
  }
  // Um seletor só para o ano: "2025 e 2026", "2025" ou "2026"
  function lerFiltrosDaTela() {
    const ano = $("filtro-ano").value;
    estado.anos = ano === "ambos" ? [2025, 2026] : [+ano];
    estado.periodo = $("filtro-periodo").value;
    estado.orgao = $("filtro-orgao").value;
    estado.medida = $("filtro-medida").value;
  }
  function atualizarResumoFiltros(comDados, faltando) {
    const partes = [estado.anos.join(" e "), nomePeriodo()];
    if (estado.orgao) partes.push(R.unidades[estado.orgao] || estado.orgao);
    if (estado.medida !== "pago") partes.push(`gráficos: dinheiro ${NOME_MEDIDA[estado.medida].toLowerCase()}`);
    $("meses-filtro").replaceChildren(
      el("strong", { texto: partes.join(" · ") }),
      ` · ${comDados.length ? faixasDeMeses(comDados) : "nenhum mês publicado"}`,
      faltando.length ? el("span", { class: "falta", texto: ` · ${faixasDeMeses(faltando, false)} ainda não publicado` }) : null);
    // Número no botão "Filtros" (celular): quantos filtros além do ano estão escolhidos
    const extras = (estado.periodo !== "ano") + !!estado.orgao + (estado.medida !== "pago");
    $("contador-filtros").hidden = !extras;
    $("contador-filtros").textContent = extras ? String(extras) : "";
  }

  // ---------------- Cálculos ----------------
  function filtrarDespesas(selecao) {
    const s = new Set(selecao);
    return R.despesas.filter((d) => s.has(chave(d[0], d[1])) && (!estado.orgao || R.fichas[d[2]][2] === estado.orgao));
  }
  function filtrarReceitas(selecao) {
    const s = new Set(selecao);
    return R.receitas.filter((r) => s.has(chave(r[0], r[1])));
  }
  const COL = { empenhado: 3, liquidado: 4, pago: 5 };
  const soma = (linhas, i) => linhas.reduce((t, l) => t + l[i], 0);
  function agrupar(linhas, chaveFn, idx) {
    const m = new Map();
    for (const l of linhas) { const k = chaveFn(l); m.set(k, (m.get(k) || 0) + l[idx]); }
    return m;
  }
  const ordenados = (mapa) => [...mapa].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const origemDoCodigo = (ci) => R.origens_receita[R.codigos_receita[ci][3]];
  const grupoDoCodigo = (ci) => R.grupos_receita[R.codigos_receita[ci][2]];
  const areaDaFicha = (fi) => R.funcoes[R.fichas[fi][3].slice(0, 2)] || `Área ${R.fichas[fi][3].slice(0, 2)}`;

  function docsDe(linhas, idxDoc) {
    const ids = new Set(linhas.map((l) => l[idxDoc]));
    return [...ids].map((id) => R.documentos[id]).filter(Boolean);
  }
  function textoFonte(nome, docs) {
    if (!docs.length) return `De onde veio: ${nome}. Não há documento para o que você escolheu.`;
    const meses = docs.map((d) => d.ano * 100 + d.mes).sort((a, b) => a - b);
    const ini = meses[0], fim = meses[meses.length - 1];
    const coleta = docs.map((d) => d.coletado).sort().pop();
    const periodo = ini === fim ? `${MESES[(ini % 100) - 1]}/${Math.floor(ini / 100)}` :
      `${MESES[(ini % 100) - 1]}/${Math.floor(ini / 100)} a ${MESES[(fim % 100) - 1]}/${Math.floor(fim / 100)}`;
    return `De onde veio: ${nome} (${periodo}). Copiado em ${soDia(coleta)}.`;
  }
  function preencherFonte(id, nome, docs) {
    $(id).replaceChildren(textoFonte(nome, docs), " ", el("a", { href: "#sec-fontes", texto: "Ver os documentos" }));
  }

  // ---------------- Desenho do painel ----------------
  function desenhar() {
    const selecao = mesesSelecionados();
    const comReceita = selecao.filter((k) => R.meses.receita.includes(k));
    const comDespesa = selecao.filter((k) => R.meses.despesa.includes(k));
    const faltando = selecao.filter((k) => !R.meses.despesa.includes(k) && !R.meses.receita.includes(k));
    atualizarResumoFiltros(comDespesa.length ? comDespesa : comReceita, faltando);

    const desp = filtrarDespesas(selecao);
    const rec = filtrarReceitas(selecao);
    const recebido = rec.length ? soma(rec, 3) : null;
    const deducoes = rec.filter((r) => origemDoCodigo(r[2]) === "Deduções").reduce((t, r) => t + r[3], 0);
    const temDespesa = desp.length || comDespesa.length;
    const emp = temDespesa ? soma(desp, 3) : null;
    const liq = temDespesa ? soma(desp, 4) : null;
    const pago = temDespesa ? soma(desp, 5) : null;
    const temOrgao = !!estado.orgao;
    const idx = COL[estado.medida];
    const nomeMed = NOME_MEDIDA[estado.medida];

    desenharCartoes({ recebido, deducoes, emp, liq, pago });

    // Mês a mês
    const series = [
      ...(temOrgao ? [] : [{ chave: "recebido", nome: "Entrou", cor: CORES.recebido }]),
      { chave: "empenhado", nome: "Reservado", cor: CORES.empenhado },
      { chave: "pago", nome: "Saiu (pago)", cor: CORES.pago },
    ];
    const recMes = agrupar(rec, (r) => chave(r[0], r[1]), 3);
    const empMes = agrupar(desp, (d) => chave(d[0], d[1]), 3);
    const pagMes = agrupar(desp, (d) => chave(d[0], d[1]), 5);
    const pontos = selecao.filter((k) => R.meses.despesa.includes(k) || R.meses.receita.includes(k)).map((k) => ({
      rotulo: rotuloMes(+k.slice(0, 4), +k.slice(5)),
      valores: {
        recebido: R.meses.receita.includes(k) ? recMes.get(k) || 0 : null,
        empenhado: R.meses.despesa.includes(k) ? empMes.get(k) || 0 : null,
        pago: R.meses.despesa.includes(k) ? pagMes.get(k) || 0 : null,
      },
    }));
    ultimoMensal = { pontos, series };
    desenharMensal();
    preencherFonte("f-mensal", "relatórios mensais da Prefeitura", [...docsDe(rec, 4), ...docsDe(desp, 6)]);

    // Distribuições da despesa
    const fonteDesp = `relatório mensal de gastos da Prefeitura, dinheiro ${nomeMed.toLowerCase()}`;
    const porTipo = agrupar(desp, (d) => R.tipos_gasto[R.fichas[d[2]][6]], idx);
    Graficos.rosca($("g-tipo"), [...porTipo].map(([rotulo, valor]) => ({ rotulo, valor })),
      { formatar: (v, curto) => (curto ? fmtCurto(v) : fmt(v)), cores: CORES_TIPO });
    preencherFonte("f-tipo", fonteDesp, docsDe(desp, 6));
    const porArea = agrupar(desp, (d) => areaDaFicha(d[2]), idx);
    Graficos.barrasH($("g-area"), [...porArea].map(([rotulo, valor]) => ({ rotulo, valor })), { formatar: fmt, cor: "#059669", limite: 8, expandir: true });
    preencherFonte("f-area", fonteDesp, docsDe(desp, 6));
    const porOrgao = agrupar(desp, (d) => R.unidades[R.fichas[d[2]][2]] || R.fichas[d[2]][2], idx);
    Graficos.barrasH($("g-orgao"), [...porOrgao].map(([rotulo, valor]) => ({ rotulo, valor })), { formatar: fmt, cor: "#7c3aed", limite: 8, expandir: true });
    preencherFonte("f-orgao", fonteDesp, docsDe(desp, 6));

    // Receitas
    const gOrigem = $("g-origem"), gRec = $("g-receita");
    const brutas = rec.filter((r) => origemDoCodigo(r[2]) !== "Deduções");
    if (temOrgao) {
      gOrigem.replaceChildren(el("p", { class: "vazio", texto: "A Prefeitura não publica o dinheiro que entrou separado por secretaria. Escolha \"Todas as secretarias\" para ver." }));
      gRec.replaceChildren();
    } else {
      const porOrigem = agrupar(brutas, (r) => origemDoCodigo(r[2]), 3);
      Graficos.faixa(gOrigem, [...porOrigem].map(([rotulo, valor]) => ({ rotulo: simples(rotulo), valor, cor: CORES_ORIGEM[rotulo] || "#94a3b8" })), { formatar: fmt });
      const porGrupo = agrupar(brutas, (r) => grupoDoCodigo(r[2]), 3);
      Graficos.barrasH(gRec, [...porGrupo].map(([rotulo, valor]) => ({ rotulo, valor })), { formatar: fmt, cor: "#2563eb", limite: 8, expandir: true });
      if (deducoes) gRec.append(el("p", { class: "pequeno", texto: `A lei manda separar uma parte destes valores para a educação (FUNDEB): ${fmt(-deducoes)}. Essa parte já foi tirada do total que entrou.` }));
    }
    preencherFonte("f-receita", "relatório mensal do dinheiro que entrou, da Prefeitura", docsDe(rec, 4));

    desenharFrases({ periodo: comDespesa.length ? comDespesa : comReceita, recebido, emp, pago, porArea, porGrupo: temOrgao ? null : agrupar(brutas, (r) => grupoDoCodigo(r[2]), 3), nomeMed });
    desenharTabela();
  }

  // Cartão colorido: ícone + título, valor curto ("R$ 38,1 milhões"), valor exato e uma linha de explicação.
  // valor: centavos (número) ou texto (ex.: "não disponível"). destaque: o cartão azul grande.
  // O valor exato (com centavos) aparece embaixo sempre que o valor curto foi arredondado (a partir de R$ 1 milhão).
  function cartao({ titulo, valor, qtd, texto, cor, ic, destaque, extra }) {
    const nd = typeof valor !== "number";
    return el("article", { class: "cartao" + (destaque ? " destaque" : ""), style: { "--cor": cor } },
      el("div", { class: "cartao-topo" }, el("span", { class: "cartao-icone" }, icone(ic || "documento")), el("h3", { texto: titulo })),
      el("p", { class: "valor" + (nd ? " nd" : ""), texto: nd ? valor : qtd ? fmtQtd(valor) : fmtGrande(valor) }),
      !nd && !qtd && fmtGrande(valor) !== fmt(valor) ? el("p", { class: "exato", texto: fmt(valor) }) : null,
      texto ? el("p", { class: "cartao-texto", texto }) : null,
      extra || null);
  }
  // Barra do cartão principal: "Saiu (pago) … · 99,6% do que entrou"
  function barraComparacao(rotulo, valor, base, textoBase) {
    return el("div", { class: "comparacao" },
      el("div", { class: "comparacao-texto" }, el("span", { texto: rotulo }), el("strong", { texto: `${fmtGrande(valor)} · ${pct(valor, base)} ${textoBase}` })),
      el("div", { class: "comparacao-trilho" }, el("div", { class: "comparacao-cheia", style: { width: `${Math.min(100, (valor / base) * 100)}%` } })));
  }

  function desenharCartoes({ recebido, deducoes, emp, liq, pago }) {
    const temOrgao = !!estado.orgao;
    const comparacao = !temOrgao && recebido > 0 && pago != null ? barraComparacao("Saiu (pago)", pago, recebido, "do que entrou") : null;
    $("cartoes").replaceChildren(
      temOrgao
        ? cartao({ titulo: "Entrou (dinheiro recebido)", valor: "não se aplica", texto: "A Prefeitura não publica o que entrou separado por secretaria.", cor: CORES.recebido, ic: "entrada", destaque: true })
        : cartao({ titulo: "Entrou (dinheiro recebido)", valor: recebido ?? ND, cor: CORES.recebido, ic: "entrada", destaque: true, extra: comparacao,
          texto: recebido == null ? "A Prefeitura ainda não publicou estes meses." : `Todo o dinheiro que a Prefeitura recebeu. Já tiramos ${fmtGrande(-deducoes)} que a lei separa para a educação (FUNDEB).` }),
      cartao({ titulo: "Reservado (empenhado)", valor: emp ?? ND, texto: "Dinheiro separado para pagar compras e serviços.", cor: CORES.empenhado, ic: "empenho" }),
      cartao({ titulo: "Conferido (liquidado)", valor: liq ?? ND, texto: "O produto chegou ou o serviço foi feito.", cor: CORES.liquidado, ic: "conferido" }),
      cartao({ titulo: "Pago", valor: pago ?? ND, texto: "Dinheiro que já saiu da conta da Prefeitura.", cor: CORES.pago, ic: "saida" }),
      temOrgao || recebido == null || pago == null
        ? cartao({ titulo: "Entrou menos saiu", valor: ND, texto: temOrgao ? "Só dá para calcular com todas as secretarias." : "Faltam números para fazer a conta.", cor: CORES.saldo, ic: "balanca" })
        : cartao({ titulo: "Entrou menos saiu", valor: recebido - pago, texto: "A diferença entre o que entrou e o que foi pago. Não é o dinheiro que está no banco.", cor: CORES.saldo, ic: "balanca" }),
    );
  }

  // Frases curtas, calculadas a partir dos mesmos números dos cartões e gráficos
  function desenharFrases({ periodo, recebido, emp, pago, porArea, porGrupo, nomeMed }) {
    const frases = [];
    const quando = periodo.length ? `De ${faixasDeMeses(periodo, false)}` : "No tempo escolhido";
    if (estado.orgao) {
      const orgao = R.unidades[estado.orgao] || estado.orgao;
      if (pago != null) frases.push(`${quando}, ${orgao}: foram pagos ${fmtGrande(pago)}.`);
    } else if (recebido != null && pago != null) {
      frases.push(`${quando}, entraram ${fmtGrande(recebido)} na Prefeitura e saíram ${fmtGrande(pago)}.`);
    }
    if (emp > 0 && pago != null) frases.push(`De cada R$ 100 reservados para gastar, cerca de R$ ${Math.round((pago / emp) * 100).toLocaleString("pt-BR")} já foram pagos.`);
    const areas = ordenados(porArea), totalAreas = areas.reduce((t, [, v]) => t + v, 0);
    if (areas.length) {
      frases.push(`Onde mais se gastou${estado.medida === "pago" ? "" : ` (dinheiro ${nomeMed.toLowerCase()})`}: ${areas[0][0]} (${pct(areas[0][1], totalAreas)})` +
        (areas[1] ? ` e ${areas[1][0]} (${pct(areas[1][1], totalAreas)}).` : "."));
    }
    if (porGrupo) {
      const grupos = ordenados(porGrupo), totalG = grupos.reduce((t, [, v]) => t + v, 0);
      if (grupos.length) {
        frases.push(`De onde mais veio dinheiro: ${grupos[0][0]} (${pct(grupos[0][1], totalG)})` +
          (grupos[1] ? ` e ${grupos[1][0]} (${pct(grupos[1][1], totalG)}).` : "."));
      }
    }
    if (!frases.length) frases.push("A Prefeitura não publicou números para o que você escolheu.");
    $("em-resumo").replaceChildren(...frases.map((t) => el("li", { texto: t })));
  }

  function desenharMensal() {
    if (!ultimoMensal) return;
    const { pontos, series } = ultimoMensal, alvo = $("g-mensal");
    if (pontos.length <= 2) {
      // Um ou dois meses: barras lado a lado ficam mais claras que linhas
      const itens = pontos.flatMap((p) => series.filter((s) => p.valores[s.chave] != null)
        .map((s) => ({ rotulo: pontos.length > 1 ? `${s.nome} — ${p.rotulo}` : s.nome, valor: p.valores[s.chave], cor: s.cor })));
      Graficos.barrasH(alvo, itens, { formatar: fmt, limite: 10, manterOrdem: true, semPercentual: true });
    } else {
      Graficos.linhas(alvo, pontos, series, { formatar: fmt, formatarCurto: (v) => fmtCurto(v) });
    }
  }

  // ---------------- Registros detalhados ----------------
  function linhasDaAba() {
    const selecao = new Set(mesesSelecionados());
    if (estado.aba === "acoes") {
      const agreg = new Map();
      for (const d of filtrarDespesas([...selecao])) {
        const a = agreg.get(d[2]) || { e: 0, l: 0, p: 0, docs: new Set() };
        a.e += d[3]; a.l += d[4]; a.p += d[5]; a.docs.add(d[6]);
        agreg.set(d[2], a);
      }
      const cols = [
        { t: "Ano", k: "ano" }, { t: "Secretaria", k: "orgao" }, { t: "Área", k: "area" }, { t: "Programa", k: "acao" },
        { t: "Com o que gastou", k: "tipo" }, { t: "Nome no documento", k: "natureza" },
        { t: "Reservado", k: "e", num: true }, { t: "Conferido", k: "l", num: true }, { t: "Pago", k: "p", num: true },
        { t: "Quem recebeu", k: "credor" }, { t: "De onde veio", k: "fonte", doc: true },
      ];
      const linhas = [...agreg].map(([fi, a]) => {
        const f = R.fichas[fi];
        const docs = [...a.docs].map((id) => R.documentos[id]);
        return {
          ano: f[0], orgao: R.unidades[f[2]] || f[2], area: areaDaFicha(fi),
          acao: `${f[3]} — ${R.acoes[f[3]] || ND}`, acaoNome: R.acoes[f[3]] || `Programa ${f[3]}`, tipo: R.detalhes_gasto[f[7]],
          natureza: `${f[4]} ${f[5]}`, e: a.e, l: a.l, p: a.p, credor: ND,
          fonte: { texto: `Relatório de gastos, linha ${f[1]} (${docs.length} ${docs.length === 1 ? "mês" : "meses"})`, url: docs[0] && docs[0].pagina, coleta: docs.map((d) => d.coletado).sort().pop() },
        };
      });
      return {
        cols, linhas, nota: "Credor (quem recebeu) não aparece no Balancete da Despesa nem na lista de empenhos: não disponível.",
        cartao: { titulo: "acaoNome", sub: ["orgao", "ano"], valores: ["e", "l", "p"], detalhes: ["area", "tipo", "natureza", "acao", "credor"] },
      };
    }
    if (estado.aba === "empenhos") {
      if (!EMP) return { carregando: true };
      // Organizado para consulta: número, data, órgão, para quê, valores e a licitação/empresa citada
      const cols = [
        { t: "Empenho", k: "numero" }, { t: "Data", k: "data" }, { t: "Secretaria", k: "orgao" }, { t: "Para quê", k: "hist" },
        { t: "Reservado", k: "e", num: true }, { t: "Conferido", k: "l", num: true }, { t: "Pago", k: "p", num: true },
        { t: "Compra / empresa", k: "vinc" }, { t: "De onde veio", k: "fonte", doc: true },
      ];
      const linhas = EMP.linhas.filter((x) => selecao.has(chave(x[0], x[1])) && (!estado.orgao || x[5] === estado.orgao))
        .sort((a, b) => a[0] - b[0] || (+a[2] || 0) - (+b[2] || 0)).map((x) => {
          const doc = R.documentos[x[19]];
          return {
            numero: `${x[2]}/${x[0]}`, data: x[4] ? dataBR(x[4]) : ND, orgao: R.unidades[x[5]] || x[5],
            hist: x[9] + (x[10] ? " [o texto pode estar cortado no documento]" : ""),
            natureza: `${x[7]} — ${detalheNatureza(x[7])}`,
            e: x[11] + x[12] - x[13], l: x[14], p: x[15], vinc: textoVinculo(VINC_POR_EMP.get(chaveEmp(x[0], x[2]))),
            situacao: dataBR(x[17]),
            fonte: { texto: `Lista de empenhos de ${MESES[x[1] - 1]}/${x[0]}, linha ${x[20]}`, url: doc && doc.pagina, coleta: doc && doc.coletado },
          };
        });
      const tem2025 = estado.anos.includes(2025);
      return {
        cols, linhas,
        nota: (tem2025 ? "A Prefeitura não publicou a lista de empenhos de 2025 (conferido em 27/12/2026). Para ver 2025, toque em \"Por programa\". " : "") +
          "Cada linha é um empenho, ou seja, uma reserva de dinheiro para um gasto. " +
          "A lista da Prefeitura não diz quem recebeu. Só mostramos a empresa quando o texto cita um contrato ou uma licitação que achamos no site de compras do governo (PNCP).",
        cartao: { titulo: "hist", sub: ["numero", "data", "orgao"], valores: ["e", "l", "p"], detalhes: ["vinc", "natureza", "situacao"] },
      };
    }
    if (!LANC) return { carregando: true };
    const nomesTipo = ["Dinheiro que entrou", "Parte separada para a educação (FUNDEB)", "Só passa pela Prefeitura"];
    const cols = [
      { t: "Data", k: "data" }, { t: "Código", k: "codigo" }, { t: "Nome no documento", k: "desc" }, { t: "De onde veio o dinheiro", k: "grupo" },
      { t: "Tipo", k: "tipo" }, { t: "Valor", k: "v", num: true }, { t: "Documento", k: "fonte", doc: true },
    ];
    const linhas = LANC.linhas.filter((x) => selecao.has(`${String(x[0]).slice(0, 4)}-${String(x[0]).slice(4, 6)}`)).map((x) => {
      const doc = R.documentos[x[5]];
      const d = String(x[0]);
      const cod = R.codigos_receita[x[1]];
      return {
        data: `${d.slice(6, 8)}/${d.slice(4, 6)}/${d.slice(0, 4)}`, codigo: cod[0], desc: LANC.descricoes[x[4]] || cod[1],
        grupo: R.grupos_receita[cod[2]], tipo: nomesTipo[x[3]], v: x[2],
        fonte: { texto: `Lista do dinheiro que entrou, ${MESES[+d.slice(4, 6) - 1]}/${d.slice(0, 4)}, linha ${x[6]}`, url: doc && doc.pagina, coleta: doc && doc.coletado },
      };
    });
    return {
      cols, linhas,
      nota: (estado.orgao ? "A Prefeitura não separa por secretaria o dinheiro que entrou. " : "") +
        "As linhas \"Só passa pela Prefeitura\" são dinheiro de outros, como descontos do salário que ela repassa. Esse dinheiro não conta no total que entrou.",
      cartao: { titulo: "desc", sub: ["data", "grupo"], valores: ["v"], detalhes: ["codigo", "tipo"] },
    };
  }
  function detalheNatureza(nat) {
    const tipos = R.regras.tipos_gasto, elems = R.regras.elementos_custeio;
    if (nat.startsWith("3.3")) return simples(elems[nat.slice(7, 9)] || "Outras despesas de custeio");
    return simples(tipos[nat.slice(0, 3)] || "Outros");
  }

  // Onde cada tabela é desenhada. "st" guarda busca, ordem e página; "redesenhar" refaz a tabela.
  const ALVO_CONTAS = {
    secao: "detalhes", tabela: "tabela", lista: "lista-cartoes", paginacao: "paginacao", totais: "tabela-totais",
    info: "tabela-info", nota: "tabela-nota", ordenar: "ordenar", st: estado, redesenhar: () => desenharTabela(),
  };
  let ultimaTabela = null;

  // Busca (todas as palavras) e ordenação, iguais para todas as tabelas
  function filtrarOrdenar(dados, st) {
    let linhas = dados.linhas;
    if (st.busca) {
      const termos = semAcento(st.busca).split(/\s+/).filter(Boolean);
      linhas = linhas.filter((l) => {
        const txt = semAcento(dados.cols.map((c) => (c.doc ? l[c.k].texto : c.num ? "" : l[c.k])).join(" "));
        return termos.every((t) => txt.includes(t));
      });
    }
    if (st.ordem) {
      const k = st.ordem.k === "titulo" ? dados.cartao.titulo : st.ordem.k, dir = st.ordem.dir;
      const col = dados.cols.find((c) => c.k === k);
      linhas = [...linhas].sort((a, b) => {
        const va = col && col.doc ? a[k].texto : a[k], vb = col && col.doc ? b[k].texto : b[k];
        const r = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), "pt-BR", { numeric: true });
        return dir * r;
      });
    }
    return linhas;
  }

  // Desenha informação, totais, nota e a tabela (computador) ou os cartões (celular)
  function desenharRegistros(dados, linhas, alvo) {
    $(alvo.info).textContent = `${linhas.length.toLocaleString("pt-BR")} ${(dados.unidade || ["item", "itens"])[linhas.length === 1 ? 0 : 1]} na lista` + (alvo.st.busca ? ` com "${alvo.st.busca}"` : "") + ".";
    $(alvo.nota).textContent = dados.nota || "";
    $(alvo.totais).replaceChildren(...dados.cols.filter((c) => c.num && !c.semTotal).map((c) => el("div", { class: "total" },
      el("span", { texto: c.rotuloTotal || `Total ${c.t.toLowerCase()}` }), el("strong", { texto: fmtCol(c, linhas.reduce((t, l) => t + (l[c.k] || 0), 0)) }))));
    const pequeno = TELA_PEQUENA.matches;
    $(alvo.secao).classList.toggle("modo-cartoes", pequeno);
    if (pequeno) desenharListaCartoes(dados, linhas, alvo); else desenharTabelaGrande(dados, linhas, alvo);
  }

  function desenharTabela() {
    const dados = linhasDaAba();
    if (dados.carregando) {
      ["tabela", "lista-cartoes", "tabela-totais", "paginacao"].forEach((id) => $(id).replaceChildren());
      $("tabela-info").textContent = "Carregando…"; $("tabela-nota").textContent = "";
      return;
    }
    let linhas = filtrarOrdenar(dados, estado);
    if (!estado.ordem && estado.aba === "acoes") linhas = [...linhas].sort((a, b) => b[estado.medida[0]] - a[estado.medida[0]]);
    $("tabela").dataset.aba = estado.aba;   // o CSS usa para ajustar as larguras das colunas de cada aba
    ultimaTabela = { cols: dados.cols, linhas, arquivo: `eirunepe-${estado.aba}-${estado.anos.join("-")}-${estado.periodo}.csv` };
    desenharRegistros(dados, linhas, ALVO_CONTAS);
  }

  function celulaFonte(f) {
    return f.url ? el("a", { href: f.url, target: "_blank", rel: "noopener", texto: f.texto }) : f.texto;
  }

  // Computador: tabela com colunas, ordenação pelo título e páginas
  function desenharTabelaGrande(dados, linhas, alvo) {
    const st = alvo.st;
    const paginas = Math.max(1, Math.ceil(linhas.length / POR_PAGINA));
    st.pagina = Math.min(st.pagina, paginas - 1);
    const fatia = linhas.slice(st.pagina * POR_PAGINA, (st.pagina + 1) * POR_PAGINA);
    const cab = el("tr", {}, ...dados.cols.map((c) => {
      const th = el("th", { scope: "col", class: c.num ? "num" : "", tabindex: "0", texto: c.t });
      if (st.ordem && st.ordem.k === c.k) th.setAttribute("aria-sort", st.ordem.dir > 0 ? "ascending" : "descending");
      const ordenar = () => {
        const dir = st.ordem && st.ordem.k === c.k ? -st.ordem.dir : (c.num ? -1 : 1);
        st.ordem = { k: c.k, dir }; st.pagina = 0;
        $(alvo.ordenar).value = "coluna";
        alvo.redesenhar();
      };
      th.addEventListener("click", ordenar);
      th.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ordenar(); } });
      return th;
    }));
    const corpo = fatia.map((l) => el("tr", {}, ...dados.cols.map((c) => {
      if (c.doc) return el("td", {}, el("span", { class: "doc" }, celulaFonte(l[c.k])));
      if (c.num) return el("td", { class: "num", texto: fmtCol(c, l[c.k]) });
      const v = l[c.k];
      return el("td", { class: v === ND ? "nd" : "", texto: v });
    })));
    $(alvo.tabela).replaceChildren(el("thead", {}, cab), el("tbody", {}, ...corpo));
    $(alvo.lista).replaceChildren();
    const ant = el("button", { type: "button", texto: "‹ Anterior" }), prox = el("button", { type: "button", texto: "Próxima ›" });
    ant.disabled = st.pagina === 0;
    prox.disabled = st.pagina >= paginas - 1;
    ant.addEventListener("click", () => { st.pagina--; alvo.redesenhar(); });
    prox.addEventListener("click", () => { st.pagina++; alvo.redesenhar(); });
    $(alvo.paginacao).replaceChildren(ant, el("span", { class: "pequeno", texto: `Página ${st.pagina + 1} de ${paginas}` }), prox);
  }

  // Celular: cada registro vira um cartão; "Mostrar mais" carrega os próximos
  function desenharListaCartoes(dados, linhas, alvo) {
    const st = alvo.st;
    const c = dados.cartao;
    const rotulo = { natureza: "Com o que gastou", situacao: "Valores até o dia", ...Object.fromEntries(dados.cols.map((x) => [x.k, x.t])) };
    const colDe = Object.fromEntries(dados.cols.map((x) => [x.k, x]));
    const mostrar = linhas.slice(0, (st.pagina + 1) * POR_PAGINA);
    const itens = mostrar.map((l) => {
      const item = el("article", { class: "item" });
      const sub = c.sub.map((k) => l[k]).filter((v) => v && v !== ND).join(" · ");
      const botao = el("button", { type: "button", class: "item-mais", "aria-expanded": "false", texto: "Ver mais" });
      botao.addEventListener("click", () => {
        const aberto = item.classList.toggle("aberto");
        botao.setAttribute("aria-expanded", String(aberto));
        botao.textContent = aberto ? "Fechar" : "Ver mais";
      });
      item.append(
        el("p", { class: "item-sub", texto: sub }),
        el("h3", { class: "item-titulo", texto: l[c.titulo] }),
        el("div", { class: "item-valores" }, ...c.valores.map((k) => el("div", {}, el("span", { texto: rotulo[k] }), el("strong", { texto: fmtCol(colDe[k] || {}, l[k]) })))),
        el("dl", { class: "item-detalhes" }, ...c.detalhes.flatMap((k) => [el("dt", { texto: rotulo[k] || k }),
          el("dd", { class: l[k] === ND ? "nd" : "", texto: colDe[k] && colDe[k].num ? fmtCol(colDe[k], l[k]) : l[k] })])),
        el("p", { class: "item-fonte" }, "De onde veio: ", celulaFonte(l.fonte), l.fonte.coleta ? ` · copiado em ${soDia(l.fonte.coleta)}` : ""),
        botao);
      return item;
    });
    $(alvo.lista).replaceChildren(...(itens.length ? itens : [el("p", { class: "vazio", texto: "Não achamos nada. Tente outra palavra ou mude os filtros." })]));
    $(alvo.tabela).replaceChildren();
    const restam = linhas.length - mostrar.length;
    if (restam > 0) {
      const mais = el("button", { type: "button", class: "botao-mais", texto: `Mostrar mais (faltam ${restam.toLocaleString("pt-BR")})` });
      mais.addEventListener("click", () => { st.pagina++; alvo.redesenhar(); });
      $(alvo.paginacao).replaceChildren(mais);
    } else {
      $(alvo.paginacao).replaceChildren();
    }
  }

  // Planilha (CSV) com o que está na tabela, para abrir no Excel ou no LibreOffice
  function baixarCSV(tabela = ultimaTabela) {
    if (!tabela) return;
    const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const cab = tabela.cols.flatMap((c) => (c.doc ? ["Documento de origem", "Endereço da fonte", "Copiado em (UTC)"] : [c.t]));
    const linhas = tabela.linhas.map((l) => tabela.cols.flatMap((c) =>
      c.doc ? [l[c.k].texto, l[c.k].url || "", l[c.k].coleta || ""] : [c.qtd ? l[c.k] : c.num ? fmtNumCSV(l[c.k]) : l[c.k]]));
    const csv = "﻿" + [cab, ...linhas].map((r) => r.map(q).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = el("a", { href: url, download: tabela.arquivo });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =============================================================================================
  // Folha de pagamento ("Relação Nominal" mensal da Prefeitura)
  // F.publicacoes[i] = [ano, mes, tipo ('mensal' | '13'), documento, vínculos declarados, bruto declarado,
  //                     total do mês declarado, líquido declarado, início, linhas na lista, conferido]
  // F.colunas: n (nome), c (cargo), s (situação), h (carga horária), b (bruto), l (líquido); F.total_mes: [[linha, valor]]
  // =============================================================================================
  const estadoFolha = { pub: -1, aba: "pessoas", busca: "", ordem: null, pagina: 0 };
  const ALVO_FOLHA = {
    secao: "folha-registros", tabela: "folha-tabela", lista: "folha-cartoes-lista", paginacao: "folha-paginacao",
    totais: "folha-totais", info: "folha-info", nota: "folha-nota", ordenar: "folha-ordenar", st: estadoFolha,
    redesenhar: () => desenharListaFolha(),
  };
  const CORES_VINCULO = {
    "Contrato/Temporário": "#d97706", "Efetivo": "#2563eb", "Função de Confiança": "#7c3aed",
    "Efetivo em Comissão": "#0891b2", "Não informada": "#94a3b8",
  };
  const NOME_VINCULO = {
    "Contrato/Temporário": "Contrato temporário", "Efetivo": "Concursado (efetivo)",
    "Função de Confiança": "Cargo de confiança", "Efetivo em Comissão": "Concursado em cargo de confiança",
    "Não informada": "O documento não informa",
  };
  // Faixas de salário bruto (em centavos): [limite superior, rótulo]
  const FAIXAS = [
    [200000, "Menos de R$ 2 mil"], [300000, "De R$ 2 mil a R$ 3 mil"], [500000, "De R$ 3 mil a R$ 5 mil"],
    [1000000, "De R$ 5 mil a R$ 10 mil"], [2000000, "De R$ 10 mil a R$ 20 mil"], [Infinity, "R$ 20 mil ou mais"],
  ];
  let totalMesFolha = null, ultimaFolhaMensal = null, ultimaTabelaFolha = null, folhaDesenhada = false;
  const nomeVinculo = (s) => NOME_VINCULO[s] || s;
  const nomePub = (p, longo = true) => `${(longo ? MESES_LONGOS : MESES)[p[1] - 1]}/${p[0]}` + (p[2] === "13" ? " (13º salário)" : "");

  function prepararFolha() {
    totalMesFolha = new Map(F.total_mes);
    const sel = $("folha-mes");
    // Mais recente primeiro; meses sem folha publicada aparecem desativados
    const itens = F.publicacoes.map((p, i) => ({ chave: p[0] * 100 + p[1] + (p[2] === "13" ? 0.5 : 0), i }));
    for (const [a, m] of F.nao_publicados) itens.push({ chave: a * 100 + m, falta: `${MESES_LONGOS[m - 1]}/${a} (a Prefeitura não publicou)` });
    itens.sort((x, y) => y.chave - x.chave);
    sel.replaceChildren(...itens.map((x) => (x.falta ? el("option", { disabled: "", texto: x.falta }) :
      el("option", { value: String(x.i), texto: nomePub(F.publicacoes[x.i]) }))));
    // Abre no mês mensal mais recente
    const ultimaMensal = F.publicacoes.reduce((m, p, i) => (p[2] === "mensal" ? i : m), F.publicacoes.length - 1);
    estadoFolha.pub = ultimaMensal;
    sel.value = String(ultimaMensal);
    if (!F.mostrar_nomes) {
      estadoFolha.aba = "cargos";
      document.querySelector('[data-folha-aba="pessoas"]').hidden = true;
      document.querySelectorAll("[data-folha-aba]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.folhaAba === "cargos")));
    }
  }

  // Linhas (vínculos) de uma publicação
  function linhasFolha(p) {
    const C = F.colunas, ini = p[8], n = p[9], doc = R.documentos[p[3]];
    const nomeDoc = `Folha ${nomePub(p, false)}`;
    const linhas = new Array(n);
    for (let j = 0; j < n; j++) {
      const i = ini + j, b = C.b[i];
      linhas[j] = {
        nome: C.n ? F.nomes[C.n[i]] : ND, cargo: F.cargos[C.c[i]], vinculo: nomeVinculo(F.situacoes[C.s[i]]),
        situacao: F.situacoes[C.s[i]], carga: F.cargas[C.h[i]] ? `${F.cargas[C.h[i]]} h` : ND,
        b, t: totalMesFolha.has(i) ? totalMesFolha.get(i) : b, l: C.l[i],
        fonte: { texto: `${nomeDoc}, linha ${j + 1} da lista`, url: doc && doc.pagina, coleta: doc && doc.coletado },
      };
    }
    return linhas;
  }
  const somaCampo = (linhas, k) => linhas.reduce((t, l) => t + l[k], 0);
  function agruparPor(linhas, chaveFn) {
    const m = new Map();
    for (const l of linhas) {
      const k = chaveFn(l);
      const g = m.get(k) || { n: 0, b: 0, l: 0 };
      g.n++; g.b += l.b; g.l += l.l;
      m.set(k, g);
    }
    return m;
  }
  function mediana(valores) {
    if (!valores.length) return null;
    const v = [...valores].sort((a, b) => a - b), meio = Math.floor(v.length / 2);
    return v.length % 2 ? v[meio] : Math.round((v[meio - 1] + v[meio]) / 2);
  }
  // Folha mensal do mês anterior (para comparar), se publicada
  function pubAnterior(p) {
    if (p[2] !== "mensal") return null;
    const alvo = p[1] === 1 ? [p[0] - 1, 12] : [p[0], p[1] - 1];
    return F.publicacoes.find((q) => q[2] === "mensal" && q[0] === alvo[0] && q[1] === alvo[1]) || null;
  }
  function textoFonteFolha(p) {
    const doc = R.documentos[p[3]];
    if (!doc) return "De onde veio: folha de pagamento da Prefeitura.";
    return `De onde veio: folha de pagamento de ${nomePub(p)}, da Prefeitura` +
      (doc.publicado ? `, publicada em ${dataBR(doc.publicado)}` : "") + `. Copiado em ${soDia(doc.coletado)}.`;
  }
  function preencherFonteFolha(id, texto) {
    $(id).replaceChildren(texto, " ", el("a", { href: "#sec-fontes", texto: "Ver os documentos" }));
  }

  function desenharFolha() {
    if (!F || $("folha").hidden) return;
    const p = F.publicacoes[estadoFolha.pub];
    const linhas = linhasFolha(p);
    const [ano, mes, tipo, , qtdDecl, brutoDecl, , liqDecl] = p;
    const brutoLista = somaCampo(linhas, "b"), liqLista = somaCampo(linhas, "l");
    const doc = R.documentos[p[3]];
    const mensais = F.publicacoes.filter((q) => q[2] === "mensal");
    const ultimaMensal = mensais[mensais.length - 1];
    $("folha-status").textContent = (doc && doc.publicado ? `A Prefeitura publicou esta lista em ${dataBR(doc.publicado)}. ` : "") +
      (doc ? `Copiamos em ${soDia(doc.coletado)}.` : "");

    // Aviso quando o próprio documento não fecha (lista × total impresso)
    const aviso = $("folha-aviso");
    const faltam = qtdDecl - linhas.length, difB = brutoDecl - brutoLista, difL = liqDecl - liqLista;
    if (faltam || difB || difL) {
      const dif = [faltam ? `${fmtQtd(Math.abs(faltam))} ${Math.abs(faltam) === 1 ? "nome" : "nomes"}` : null, difB ? fmt(Math.abs(difB)) : null].filter(Boolean).join(" e ");
      aviso.replaceChildren(icone("conferido"), el("p", {},
        el("strong", { texto: "A conta da Prefeitura não fecha certinho: " }),
        `no fim do documento está escrito que são ${fmtQtd(qtdDecl)} nomes e ${fmt(brutoDecl)}. Mas a lista de nomes tem ${fmtQtd(linhas.length)} nomes, que somam ${fmt(brutoLista)}. ` +
        (dif ? `A diferença é de ${dif}. ` : "") +
        "Mostramos os dois números como estão, sem mudar nada. Isso não quer dizer que há algo errado, é um ponto para a Prefeitura explicar."));
      aviso.hidden = false;
    } else {
      aviso.hidden = true;
    }

    // Cartões
    const ant = pubAnterior(p);
    const variacao = (atual, anterior, ehDinheiro) => {
      if (anterior == null || atual == null) return null;
      const d = atual - anterior;
      const sinal = d > 0 ? "▲ " : "▼ ";
      const valor = (ehDinheiro ? fmtGrande(Math.abs(d)) : fmtQtd(Math.abs(d))) + (d > 0 ? " a mais" : " a menos");
      return el("p", { class: "comparado", texto: d ? `${sinal}${valor} do que em ${nomePub(ant)}` : `Igual a ${nomePub(ant)}` });
    };
    // Cartão azul grande (custo bruto) com a barra "líquido pago = x% do bruto" e quatro cartões coloridos
    const media = linhas.length ? Math.round(brutoLista / linhas.length) : null;
    const barraLiquido = brutoDecl > 0 && liqDecl != null ? barraComparacao("Foi para as pessoas", liqDecl, brutoDecl, "do total") : null;
    $("folha-cartoes").replaceChildren(
      cartao({ titulo: tipo === "13" ? "13º salário, total" : "Total dos salários", valor: brutoDecl ?? ND, cor: CORES.recebido, ic: "pessoas", destaque: true,
        texto: `Em ${nomePub(p)}, antes dos descontos (valor bruto).`,
        extra: el("div", { class: "destaque-pe" }, variacao(brutoDecl, ant && ant[5], true), barraLiquido) }),
      cartao({ titulo: "Nomes na folha", valor: qtdDecl ?? ND, qtd: true, cor: CORES.empenhado, ic: "documento",
        texto: "Quem tem dois cargos aparece duas vezes.", extra: variacao(qtdDecl, ant && ant[4], false) }),
      cartao({ titulo: "Depois dos descontos", valor: liqDecl ?? ND, cor: CORES.pago, ic: "saida", texto: "O que as pessoas receberam de verdade (valor líquido)." }),
      cartao({ titulo: "Descontos", valor: brutoDecl != null && liqDecl != null ? brutoDecl - liqDecl : ND, cor: CORES.liquidado, ic: "balanca",
        texto: "Foi tirado dos salários: aposentadoria, imposto de renda, empréstimos e outros." }),
      cartao({ titulo: "Valor médio", valor: media ?? ND, cor: CORES.saldo, ic: "conferido",
        texto: "Se o total fosse dividido por igual entre todos os nomes da lista, antes dos descontos." }),
    );

    // Agrupamentos (só quem aparece na lista)
    const porVinculo = agruparPor(linhas, (l) => l.situacao);
    const porCargo = agruparPor(linhas, (l) => l.cargo);
    const porFaixa = new Map(FAIXAS.map(([, r]) => [r, 0]));
    for (const l of linhas) {
      const rotulo = FAIXAS.find(([lim]) => l.b < lim)[1];
      porFaixa.set(rotulo, porFaixa.get(rotulo) + 1);
    }
    const fonte = textoFonteFolha(p);
    const listados = ` Conta feita com os ${fmtQtd(linhas.length)} nomes da lista.`;
    Graficos.rosca($("g-folha-vinculo"), [...porVinculo].map(([s, g]) => ({ rotulo: `${nomeVinculo(s)} (${fmtQtd(g.n)})`, valor: g.b, cor: CORES_VINCULO[s] })),
      { formatar: (v, curto) => (curto ? fmtCurto(v) : fmt(v)) });
    preencherFonteFolha("f-folha-vinculo", fonte + listados);
    Graficos.barrasH($("g-folha-faixa"), [...porFaixa].map(([rotulo, valor]) => ({ rotulo, valor })),
      { formatar: (v) => `${fmtQtd(v)} ${v === 1 ? "nome" : "nomes"}`, cor: "#0891b2", manterOrdem: true, limite: 10 });
    preencherFonteFolha("f-folha-faixa", fonte + listados);
    Graficos.barrasH($("g-folha-cargo"), [...porCargo].map(([c, g]) => ({ rotulo: `${c} (${fmtQtd(g.n)})`, valor: g.b })),
      { formatar: fmt, cor: "#2563eb", limite: 10, expandir: true });
    preencherFonteFolha("f-folha-cargo", fonte + listados);

    // Mês a mês (folhas mensais; mês sem folha publicada fica vazio no gráfico)
    const pontos = [];
    const pubsPorMes = new Map(mensais.map((q) => [q[0] * 100 + q[1], q]));
    for (let a = mensais[0][0], m = mensais[0][1]; a * 100 + m <= ultimaMensal[0] * 100 + ultimaMensal[1]; m === 12 ? (a++, m = 1) : m++) {
      const q = pubsPorMes.get(a * 100 + m);
      pontos.push({ rotulo: rotuloMes(a, m), valores: { bruto: q ? q[5] : null, liquido: q ? q[7] : null } });
    }
    ultimaFolhaMensal = pontos;
    desenharFolhaMensal();
    const coletas = mensais.map((q) => R.documentos[q[3]]).filter(Boolean).map((d) => d.coletado).sort();
    preencherFonteFolha("f-folha-mensal", `De onde veio: ${mensais.length} folhas de pagamento da Prefeitura. ` +
      (F.nao_publicados.length ? `A Prefeitura não publicou: ${F.nao_publicados.map(([a, m]) => `${MESES[m - 1]}/${a}`).join(", ")}. ` : "") +
      `Copiado em ${soDia(coletas[coletas.length - 1])}.`);

    // Em poucas palavras
    const frases = [];
    frases.push(tipo === "13"
      ? `O 13º salário de ${ano} somou ${fmtGrande(brutoDecl)} antes dos descontos. As pessoas receberam ${fmtGrande(liqDecl)}. A lista tem ${fmtQtd(qtdDecl)} nomes.`
      : `Em ${MESES_LONGOS[mes - 1]} de ${ano}, os salários somaram ${fmtGrande(brutoDecl)} antes dos descontos. As pessoas receberam ${fmtGrande(liqDecl)}.`);
    const vinc = [...porVinculo].sort((a, b) => b[1].n - a[1].n);
    if (vinc.length) {
      const [s, g] = vinc[0];
      frases.push(`O tipo de contratação mais comum é "${nomeVinculo(s)}": ${fmtQtd(g.n)} dos ${fmtQtd(linhas.length)} nomes da lista.`);
    }
    const med = mediana(linhas.map((l) => l.b));
    if (med != null) frases.push(`Metade dos nomes da lista ganha até ${fmt(med)} no mês, antes dos descontos.`);
    const cargos = [...porCargo].sort((a, b) => b[1].b - a[1].b);
    if (cargos.length) frases.push(`O cargo que soma mais dinheiro é ${cargos[0][0]}: ${fmtQtd(cargos[0][1].n)} nomes e ${fmtGrande(cargos[0][1].b)}.`);
    if (ant) {
      const dq = qtdDecl - ant[4], db = brutoDecl - ant[5];
      const mais = (d) => (d > 0 ? "a mais" : "a menos");
      frases.push(`Comparando com ${nomePub(ant)}: ${dq === 0 ? "o mesmo número de nomes" : `${fmtQtd(Math.abs(dq))} nomes ${mais(dq)}`} e ` +
        `${db === 0 ? "o mesmo valor" : `${fmtGrande(Math.abs(db))} ${mais(db)}`}.`);
    }
    $("folha-frases").replaceChildren(...frases.map((t) => el("li", { texto: t })));

    estadoFolha.linhas = linhas;
    estadoFolha.porCargo = porCargo;
    desenharListaFolha();
    folhaDesenhada = true;
    document.body.dataset.folha = "1";
  }

  function desenharFolhaMensal() {
    if (!ultimaFolhaMensal || $("folha").hidden) return;
    Graficos.linhas($("g-folha-mensal"), ultimaFolhaMensal,
      [{ chave: "bruto", nome: "Antes dos descontos", cor: CORES.recebido }, { chave: "liquido", nome: "Depois dos descontos", cor: CORES.pago }],
      { formatar: fmt, formatarCurto: (v) => fmtCurto(v) });
  }

  function dadosListaFolha() {
    const p = F.publicacoes[estadoFolha.pub];
    if (estadoFolha.aba === "cargos") {
      const doc = R.documentos[p[3]];
      const cols = [
        { t: "Cargo", k: "cargo" }, { t: "Nomes", k: "q", num: true, qtd: true, rotuloTotal: "Nomes na lista" },
        { t: "Antes dos descontos", k: "b", num: true, rotuloTotal: "Soma antes dos descontos" }, { t: "Depois dos descontos", k: "l", num: true, rotuloTotal: "Soma depois dos descontos" },
        { t: "Valor médio", k: "m", num: true, semTotal: true }, { t: "De onde veio", k: "fonte", doc: true },
      ];
      const linhas = [...estadoFolha.porCargo].map(([cargo, g]) => ({
        cargo, q: g.n, b: g.b, l: g.l, m: Math.round(g.b / g.n),
        fonte: { texto: `Folha ${nomePub(p, false)} (soma de quem tem este cargo)`, url: doc && doc.pagina, coleta: doc && doc.coletado },
      }));
      return {
        cols, linhas, unidade: ["cargo", "cargos"], nota: "Juntamos todos que têm o mesmo nome de cargo no documento. O valor médio é antes dos descontos.",
        cartao: { titulo: "cargo", sub: [], valores: ["q", "b", "m"], detalhes: ["l"] },
      };
    }
    const cols = [
      { t: "Nome", k: "nome" }, { t: "Cargo", k: "cargo" }, { t: "Tipo de contratação", k: "vinculo" }, { t: "Horas de trabalho", k: "carga" },
      { t: "Antes dos descontos", k: "b", num: true, rotuloTotal: "Soma antes dos descontos" }, { t: "Total do mês", k: "t", num: true, rotuloTotal: "Soma do total do mês" },
      { t: "Depois dos descontos", k: "l", num: true, rotuloTotal: "Soma depois dos descontos" }, { t: "De onde veio", k: "fonte", doc: true },
    ];
    return {
      cols, linhas: estadoFolha.linhas, unidade: ["nome", "nomes"],
      nota: "A lista é igual à que a Prefeitura publicou. Ela não diz em qual secretaria cada pessoa trabalha. Nomes iguais podem ser de pessoas diferentes. " +
        "\"Total do mês\" é uma coluna do documento da Prefeitura, que não explica a diferença para o valor antes dos descontos.",
      cartao: { titulo: "nome", sub: ["cargo", "vinculo"], valores: ["b", "l"], detalhes: ["t", "carga"] },
    };
  }

  function desenharListaFolha() {
    if (!F || !estadoFolha.linhas) return;
    const dados = dadosListaFolha();
    let linhas = filtrarOrdenar(dados, estadoFolha);
    if (!estadoFolha.ordem && estadoFolha.aba === "cargos") linhas = [...linhas].sort((a, b) => b.b - a.b);
    const p = F.publicacoes[estadoFolha.pub];
    ultimaTabelaFolha = { cols: dados.cols, linhas, arquivo: `eirunepe-folha-${p[0]}-${String(p[1]).padStart(2, "0")}${p[2] === "13" ? "-13o" : ""}-${estadoFolha.aba}.csv` };
    desenharRegistros(dados, linhas, ALVO_FOLHA);
  }

  function aplicarOrdenacaoFolha(valor) {
    estadoFolha.ordem = valor === "maior" ? { k: "b", dir: -1 } : valor === "menor" ? { k: "b", dir: 1 } :
      valor === "az" ? { k: "titulo", dir: 1 } : null;
  }

  function ligarEventosFolha() {
    $("folha-mes").addEventListener("change", (ev) => {
      estadoFolha.pub = +ev.target.value; estadoFolha.pagina = 0;
      desenharFolha();
    });
    document.querySelectorAll("[data-folha-aba]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("[data-folha-aba]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      estadoFolha.aba = b.dataset.folhaAba; estadoFolha.pagina = 0;
      if ($("folha-ordenar").value === "coluna") $("folha-ordenar").value = "padrao";
      aplicarOrdenacaoFolha($("folha-ordenar").value);
      desenharListaFolha();
    }));
    $("folha-ordenar").addEventListener("change", (ev) => { aplicarOrdenacaoFolha(ev.target.value); estadoFolha.pagina = 0; desenharListaFolha(); });
    let espera;
    $("folha-busca").addEventListener("input", (ev) => {
      clearTimeout(espera);
      espera = setTimeout(() => { estadoFolha.busca = ev.target.value.trim(); estadoFolha.pagina = 0; desenharListaFolha(); }, 200);
    });
    $("folha-baixar").addEventListener("click", () => baixarCSV(ultimaTabelaFolha));
  }

  // =============================================================================================
  // Licitações e empresas. Fonte: PNCP (licitações, vencedores e contratos) + Listagem de Empenhos.
  // LIC.fornecedores[i] = [CNPJ completo ou CPF mascarado, nome, 'PJ' | 'PF' | 'outro']
  // LIC.licitacoes[i]   = [controle, ano, número, modalidade, objeto, situação, publicada, estimado, homologado, url, doc, srp]
  // LIC.itens[i]        = [licitação, fornecedor, item, descrição, quantidade, valor unitário, valor total]
  // LIC.contratos[i]    = [controle, número, ano, licitação|-1, fornecedor|-1, objeto, assinatura, vigência início, fim, valor global, tipo, url, doc]
  // LIC.vinculos[i]     = [ano do empenho, nº do empenho, licitação|-1, contrato|-1, fornecedor|-1, certeza, citado, motivo]
  // =============================================================================================
  const NOME_CERTEZA = { alta: "Certeza: alta", media: "Certeza: média", so_licitacao: "Não dá para saber a empresa", nao_encontrada: "Não achamos essa compra" };
  const NOME_PESSOA = { PJ: "Empresa", PF: "Pessoa", outro: "Outro" };
  const estadoLic = { aba: "empresas", busca: "", tipo: "", modalidade: "", ano: "", orgao: "", ordem: "ganho", pagina: 0, abertos: new Set() };
  const POR_PAGINA_LIC = 20;
  let VINC_POR_EMP = new Map(), EMP_POR_CHAVE = new Map(), ultimaTabelaLic = null, licPreparada = false;
  const chaveEmp = (ano, numero) => `${ano}-${numero}`;
  // "Pregão - Eletrônico" -> "Pregão pela internet"; "Inexigibilidade" -> "Compra sem disputa (inexigibilidade)"
  const nomeModalidade = (m) => m.replace(/ - Eletr[ôo]nic[oa]$/, " pela internet").replace(/ - Presencial$/, " presencial")
    .replace(/^Dispensa( de Licitação)?$/, "Compra sem disputa (dispensa)").replace(/^Inexigibilidade$/, "Compra sem disputa (inexigibilidade)");
  const nomeLicitacao = (l) => `${LIC.modalidades[l[3]].replace(/ - .*$/, "")} nº ${l[2]}/${l[1]}`;
  const nomeContrato = (c) => `Contrato nº ${c[1]}${String(c[1]).includes("/") ? "" : `/${c[2]}`}`;
  const docPessoa = (f) => (f[2] === "PF" ? `CPF ${f[0]}` : f[2] === "PJ" ? `CNPJ ${f[0]}` : f[0]);

  // Texto curto da ligação de um empenho (usado também na tabela de empenhos da página Gastos)
  function textoVinculo(v) {
    if (!v || !LIC) return "—";
    const f = v[4] >= 0 ? LIC.fornecedores[v[4]] : null;
    const lic = v[2] >= 0 ? nomeLicitacao(LIC.licitacoes[v[2]]) : null;
    if (f) return `${f[1]}${lic ? `, ${lic}` : ""}${v[5] === "media" ? " (é provável, mas não é certo)" : ""}`;
    if (lic) return `${lic}. Não dá para saber a empresa`;
    return `O texto cita ${v[6]}, mas não achamos essa compra`;
  }

  function prepararLicitacoes() {
    if (!LIC || !EMP || licPreparada) return;
    licPreparada = true;
    VINC_POR_EMP = new Map(LIC.vinculos.map((v) => [chaveEmp(v[0], v[1]), v]));
    EMP_POR_CHAVE = new Map(EMP.linhas.map((x) => [chaveEmp(x[0], x[2]), x]));
    LIC.modalidades.forEach((m, i) => $("lic-modalidade").append(el("option", { value: String(i), texto: nomeModalidade(m) })));
    const anos = [...new Set([...LIC.licitacoes.map((l) => l[1]), ...LIC.contratos.map((c) => c[2]), ...LIC.vinculos.map((v) => v[0])])]
      .filter(Boolean).sort((a, b) => b - a);
    anos.forEach((a) => $("lic-ano").append(el("option", { value: String(a), texto: String(a) })));
    const orgaos = new Set(LIC.vinculos.map((v) => EMP_POR_CHAVE.get(chaveEmp(v[0], v[1]))).filter(Boolean).map((x) => x[5]));
    [...orgaos].map((c) => [c, R.unidades[c] || c]).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
      .forEach(([c, n]) => $("lic-orgao").append(el("option", { value: c, texto: n })));
  }

  // Valores de um empenho (como na tabela de empenhos): empenhado = empenhado + reforço − anulado
  function valoresEmpenho(x) { return { e: x[11] + x[12] - x[13], l: x[14], p: x[15] }; }

  // Junta tudo por empresa/pessoa e por licitação, já com os filtros escolhidos
  function montarLic() {
    const st = estadoLic;
    const anoOk = (a) => !st.ano || String(a) === st.ano;
    const modOk = (licIdx) => !st.modalidade || (licIdx >= 0 && String(LIC.licitacoes[licIdx][3]) === st.modalidade);
    const tipoOk = (fi) => !st.tipo || (fi >= 0 && LIC.fornecedores[fi][2] === st.tipo);
    const emp = new Map(), lic = new Map();
    const novaEmp = (fi) => { if (!emp.has(fi)) emp.set(fi, { fi, lics: new Map(), contratos: [], empenhos: [], ganho: 0, contratado: 0, e: 0, l: 0, p: 0, datas: [] }); return emp.get(fi); };
    const novaLic = (li) => { if (!lic.has(li)) lic.set(li, { li, venc: new Map(), contratos: [], empenhos: [], ganho: 0, contratado: 0, e: 0, l: 0, p: 0 }); return lic.get(li); };
    for (const it of LIC.itens) {
      const [li, fi, , , , , total] = it;
      const l = LIC.licitacoes[li];
      if (!anoOk(l[1]) || !modOk(li) || !tipoOk(fi)) continue;
      const E = novaEmp(fi), L = novaLic(li);
      const g = E.lics.get(li) || { n: 0, v: 0 };
      g.n++; g.v += total || 0; E.lics.set(li, g);
      E.ganho += total || 0; E.datas.push(l[6] || "");
      const w = L.venc.get(fi) || { n: 0, v: 0 };
      w.n++; w.v += total || 0; L.venc.set(fi, w);
      L.ganho += total || 0;
    }
    LIC.contratos.forEach((c, ci) => {
      const [, , ano, li, fi] = c;
      if (!anoOk(ano) || !modOk(li) || !tipoOk(fi) || fi < 0) return;
      const E = novaEmp(fi);
      E.contratos.push(ci); E.contratado += c[9] || 0; E.datas.push(c[6] || "");
      if (li >= 0) { const L = novaLic(li); L.contratos.push(ci); L.contratado += c[9] || 0; }
    });
    for (const v of LIC.vinculos) {
      const x = EMP_POR_CHAVE.get(chaveEmp(v[0], v[1]));
      if (!x) continue;
      const li = v[2] >= 0 ? v[2] : v[3] >= 0 ? LIC.contratos[v[3]][3] : -1;
      if (!anoOk(v[0]) || !modOk(li) || (st.orgao && x[5] !== st.orgao)) continue;
      const val = valoresEmpenho(x);
      if (v[4] >= 0 && tipoOk(v[4])) {
        const E = novaEmp(v[4]);
        E.empenhos.push(v); E.e += val.e; E.l += val.l; E.p += val.p; E.datas.push(x[4] || "");
      }
      if (li >= 0 && (!st.tipo || v[4] < 0 || tipoOk(v[4]))) {
        const L = novaLic(li);
        L.empenhos.push(v); L.e += val.e; L.l += val.l; L.p += val.p;
      }
    }
    let empresas = [...emp.values()], licitacoes = [...lic.values()];
    // Órgão: só quem tem empenho daquele órgão (licitações e contratos não dizem o órgão)
    if (st.orgao) { empresas = empresas.filter((E) => E.empenhos.length); licitacoes = licitacoes.filter((L) => L.empenhos.length); }
    // Busca: nome, CNPJ/CPF, objeto, número da licitação/contrato ou número do empenho
    const q = st.busca.trim();
    if (q) {
      const termos = semAcento(q).split(/\s+/).filter(Boolean);
      const digitos = q.replace(/\D/g, "");
      const soNumero = /^\d{1,6}(\/\d{4})?$/.test(q.replace(/\s/g, ""));
      const [numQ, anoQ] = q.replace(/\s/g, "").split("/");
      const numIgual = (n, a) => soNumero && String(+String(n).replace(/\D.*$/, "")) === String(+numQ) && (!anoQ || String(a) === anoQ);
      const empIgual = (v) => soNumero && +v[1] === +numQ && (!anoQ || String(v[0]) === anoQ);
      empresas = empresas.filter((E) => {
        const f = LIC.fornecedores[E.fi];
        if (soNumero) return E.empenhos.some(empIgual) || [...E.lics.keys()].some((li) => numIgual(LIC.licitacoes[li][2], LIC.licitacoes[li][1])) ||
          E.contratos.some((ci) => numIgual(LIC.contratos[ci][1], LIC.contratos[ci][2])) || (digitos.length >= 5 && f[0].replace(/\D/g, "").includes(digitos));
        if (digitos.length >= 5 && f[0].replace(/\D/g, "").includes(digitos)) return true;
        const txt = semAcento([f[1], f[0], ...[...E.lics.keys()].map((li) => LIC.licitacoes[li][4]), ...E.contratos.map((ci) => LIC.contratos[ci][5])].join(" "));
        return termos.every((t) => txt.includes(t));
      });
      licitacoes = licitacoes.filter((L) => {
        const l = LIC.licitacoes[L.li];
        if (soNumero) return numIgual(l[2], l[1]) || L.empenhos.some(empIgual) || L.contratos.some((ci) => numIgual(LIC.contratos[ci][1], LIC.contratos[ci][2]));
        const txt = semAcento([nomeLicitacao(l), l[4], ...[...L.venc.keys()].map((fi) => `${LIC.fornecedores[fi][1]} ${LIC.fornecedores[fi][0]}`)].join(" "));
        return termos.every((t) => txt.includes(t)) || (digitos.length >= 5 && [...L.venc.keys()].some((fi) => LIC.fornecedores[fi][0].replace(/\D/g, "").includes(digitos)));
      });
    }
    // Ordem
    const porNome = (a, b) => a.localeCompare(b, "pt-BR");
    const recente = (E) => E.datas.filter(Boolean).sort().pop() || "";
    const ordens = {
      ganho: (a, b) => b.ganho + b.contratado - (a.ganho + a.contratado),
      pago: (a, b) => b.p - a.p || b.ganho - a.ganho,
      az: null, recente: null,
    };
    if (st.ordem === "az") {
      empresas.sort((a, b) => porNome(LIC.fornecedores[a.fi][1], LIC.fornecedores[b.fi][1]));
      licitacoes.sort((a, b) => porNome(LIC.licitacoes[a.li][4], LIC.licitacoes[b.li][4]));
    } else if (st.ordem === "recente") {
      empresas.sort((a, b) => recente(b).localeCompare(recente(a)));
      licitacoes.sort((a, b) => String(LIC.licitacoes[b.li][6]).localeCompare(String(LIC.licitacoes[a.li][6])));
    } else {
      empresas.sort(ordens[st.ordem]);
      licitacoes.sort(st.ordem === "pago" ? ordens.pago : (a, b) => (LIC.licitacoes[b.li][8] ?? b.ganho) - (LIC.licitacoes[a.li][8] ?? a.ganho));
    }
    return { empresas, licitacoes, soNumero: q && /^\d{1,6}(\/\d{4})?$/.test(q.replace(/\s/g, "")) };
  }

  // O PNCP publicou alguns resultados com quantidade e valor zerados: mostramos o zero e avisamos
  const fmtGanho = (v) => (v === 0 ? "R$ 0,00 (a fonte publicou zero)" : fmt(v));
  // Valor em reais ou "não disponível" (quando não há nenhum empenho ligado)
  const valorOuND = (v, tem) => (tem ? fmt(v) : ND);
  // Quadradinhos coloridos: ganho (azul), contratado (verde-azulado), empenhado (laranja), pago (verde)
  const CORES_FICHA = [CORES.recebido, CORES.contratado, CORES.empenhado, CORES.pago];
  function blocoValores(itens) {
    return el("div", { class: "ficha-valores" }, ...itens.map(([rotulo, texto], i) =>
      el("div", { style: { "--cor": CORES_FICHA[i % 4] } }, el("span", { texto: rotulo }), el("strong", { class: texto === ND ? "nd" : "", texto }))));
  }
  function linkPNCP(url, texto = "Ver o documento") {
    return url ? el("a", { href: url, target: "_blank", rel: "noopener", texto }) : ND;
  }
  // Tabela (computador) + lista empilhada (celular) com a mesma informação e uma linha de total
  function tabelaFicha(titulo, cab, linhas, total, mini) {
    if (!linhas.length) return [];
    const corpo = linhas.map((l) => el("tr", {}, ...l.celulas.map((c, i) => el("td", { class: cab[i].num ? "num" : cab[i].texto ? "texto" : "" }, c))));
    const rodape = total ? el("tfoot", {}, el("tr", {}, ...total.map((c, i) => el("td", { class: cab[i] && cab[i].num ? "num" : "" }, c)))) : null;
    return [
      el("h4", {}, titulo),
      el("div", { class: "rolagem" }, el("table", {},
        el("thead", {}, el("tr", {}, ...cab.map((c) => el("th", { class: c.num ? "num" : "", texto: c.t })))),
        el("tbody", {}, ...corpo), rodape)),
      el("ul", { class: "mini-lista" }, ...linhas.map((l) => el("li", {},
        el("div", { class: "ml-titulo" }, l.mini.titulo),
        l.mini.sub ? el("div", { class: "ml-sub" }, l.mini.sub) : null,
        el("div", { class: "ml-valores" }, ...l.mini.valores.map(([r, v]) => el("div", {}, el("span", { texto: `${r}: ` }), v))))),
        mini ? el("li", { class: "ml-total" }, el("div", { class: "ml-valores" }, ...mini.map(([r, v]) => el("div", {}, el("span", { texto: `${r}: ` }), v)))) : null),
    ];
  }
  // A explicação de como chegamos à empresa, trocando os termos difíceis
  const explicar = (m) => simples(String(m))
    .replace(/O histórico( do empenho)?( também)? cita/g, "O texto do gasto$2 cita").replace(/o histórico também cita/g, "o texto do gasto também cita")
    .replace(/, publicado no PNCP com esse número/, "").replace(/; no PNCP essa licitação \([^)]*\) tem um único vencedor:/, ". Só houve um ganhador:")
    .replace(/ \([^()]* no PNCP\)/, "").replace(/que teve (\d+) vencedores; o empenho não diz qual deles vai receber/, "que teve $1 ganhadores. O texto não diz qual deles vai receber")
    .replace(/mas o PNCP não traz o vencedor dela em formato de dados \(o resultado pode estar só nos documentos PDF da licitação\)/, "mas não achamos quem ganhou. O resultado pode estar só em um documento escaneado")
    .replace(/ no PNCP/g, "").replace(/o objeto dele/g, "a descrição dele").replace(/O texto do objeto da licitação/, "A descrição da compra")
    .replace(/o texto do objeto do contrato/, "a descrição do contrato").replace(/do empenho/g, "do gasto").replace(/no empenho/g, "no gasto").replace(/licitação/g, "compra");
  function tabelaEmpenhos(lista) {
    if (!lista.length) return [];
    let te = 0, tl = 0, tp = 0;
    const linhas = lista.map((v) => {
      const x = EMP_POR_CHAVE.get(chaveEmp(v[0], v[1]));
      const val = valoresEmpenho(x);
      te += val.e; tl += val.l; tp += val.p;
      const orgao = R.unidades[x[5]] || x[5];
      // Um selo para a tabela e outro para a lista do celular (um mesmo elemento não fica em dois lugares)
      const selo = () => el("span", { class: `certeza ${v[5]}`, texto: NOME_CERTEZA[v[5]] });
      const quem = v[4] >= 0 ? LIC.fornecedores[v[4]][1] : "Não dá para saber a empresa";
      return {
        celulas: [el("span", {}, `${x[2]}/${x[0]}`, el("br"), el("small", { texto: x[4] ? dataBR(x[4]) : `data ${ND}` })), orgao, x[9],
          fmt(val.e), fmt(val.l), fmt(val.p),
          el("span", { title: explicar(v[7]) }, selo(), el("br"), el("small", { texto: `o texto cita ${v[6]}` }))],
        mini: { titulo: `Empenho ${x[2]}/${x[0]} · ${x[4] ? dataBR(x[4]) : "data " + ND}`, sub: `${orgao}. ${x[9]}`,
          valores: [["Reservado", fmt(val.e)], ["Conferido", fmt(val.l)], ["Pago", fmt(val.p)], ["Para quem", el("span", {}, selo(), ` ${quem}. ${explicar(v[7])}`)]] },
      };
    });
    const cab = [{ t: "Empenho e data" }, { t: "Secretaria" }, { t: "Para quê", texto: true },
      { t: "Reservado", num: true }, { t: "Conferido", num: true }, { t: "Pago", num: true }, { t: "Certeza" }];
    return tabelaFicha(el("span", {}, `Dinheiro reservado e pago (${lista.length} ${lista.length === 1 ? "reserva" : "reservas"})`), cab, linhas,
      ["Total", "", "", fmt(te), fmt(tl), fmt(tp), ""], [["Total reservado", fmt(te)], ["Conferido", fmt(tl)], ["Pago", fmt(tp)]]);
  }

  function fichaEmpresa(E) {
    const f = LIC.fornecedores[E.fi];
    const aberto = estadoLic.abertos.has(`e${E.fi}`);
    const temEmp = E.empenhos.length > 0;
    const ficha = el("article", { class: `ficha ${f[2] === "PF" ? "pf" : "pj"}` });
    const botao = el("button", { type: "button", class: "ficha-abrir", "aria-expanded": String(aberto), texto: aberto ? "Fechar detalhes" : "Ver compras, contratos e pagamentos" });
    const detalhes = el("div", { class: "ficha-detalhes" });
    detalhes.hidden = !aberto;
    const desenharDetalhes = () => {
      const lics = [...E.lics].sort((a, b) => b[1].v - a[1].v);
      const totLic = lics.reduce((t, [, g]) => t + g.v, 0);
      const totCtr = E.contratos.reduce((t, ci) => t + (LIC.contratos[ci][9] || 0), 0);
      detalhes.replaceChildren(
        ...tabelaFicha(`Compras que ganhou (${lics.length})`,
          [{ t: "Compra" }, { t: "O que é", texto: true }, { t: "Itens ganhos", num: true }, { t: "Valor ganho", num: true }, { t: "De onde veio" }],
          lics.map(([li, g]) => { const l = LIC.licitacoes[li]; const v = fmtGanho(g.v); return {
            celulas: [nomeLicitacao(l), l[4], fmtQtd(g.n), v, linkPNCP(l[9])],
            mini: { titulo: nomeLicitacao(l), sub: l[4], valores: [["Itens ganhos", fmtQtd(g.n)], ["Valor ganho", v], ["De onde veio", linkPNCP(l[9])]] } }; }),
          ["Total", "", "", fmt(totLic), ""], [["Total ganho", fmt(totLic)]]),
        ...tabelaFicha(`Contratos (${E.contratos.length})`,
          [{ t: "Contrato" }, { t: "O que é", texto: true }, { t: "Assinado em" }, { t: "Vale de" }, { t: "Valor", num: true }, { t: "De onde veio" }],
          E.contratos.map((ci) => { const c = LIC.contratos[ci]; const vig = `${dataBR(c[7])} a ${dataBR(c[8])}`; return {
            celulas: [nomeContrato(c) + (c[3] >= 0 ? ` (${nomeLicitacao(LIC.licitacoes[c[3]])})` : ""), c[5], dataBR(c[6]), vig, fmt(c[9]), linkPNCP(c[11])],
            mini: { titulo: nomeContrato(c), sub: c[5], valores: [["Assinado em", dataBR(c[6])], ["Vale de", vig], ["Valor", fmt(c[9])], ["De onde veio", linkPNCP(c[11])]] } }; }),
          ["Total", "", "", "", fmt(totCtr), ""], [["Total contratado", fmt(totCtr)]]),
        ...tabelaEmpenhos(E.empenhos),
        ...(temEmp ? [] : [el("p", { class: "nota", texto: "Quanto foi reservado e pago: não disponível. Isso não quer dizer que nada foi pago. A Prefeitura não informa quem recebeu cada pagamento, e não publicou a lista de 2025." })]));
    };
    if (aberto) desenharDetalhes();
    botao.addEventListener("click", () => {
      const abrir = detalhes.hidden;
      if (abrir) { estadoLic.abertos.add(`e${E.fi}`); desenharDetalhes(); } else estadoLic.abertos.delete(`e${E.fi}`);
      detalhes.hidden = !abrir;
      botao.setAttribute("aria-expanded", String(abrir));
      botao.textContent = abrir ? "Fechar detalhes" : "Ver compras, contratos e pagamentos";
    });
    const partes = [`${E.lics.size} compra${E.lics.size === 1 ? "" : "s"}`, `${E.contratos.length} contrato${E.contratos.length === 1 ? "" : "s"}`,
      `${E.empenhos.length} reserva${E.empenhos.length === 1 ? "" : "s"}`];
    ficha.append(
      el("div", { class: "ficha-topo" },
        el("span", { class: "ficha-avatar" }, icone(f[2] === "PF" ? "pessoa" : "predio")),
        el("div", { class: "ficha-cab" }, el("h3", { class: "ficha-nome", texto: f[1] }), el("p", { class: "ficha-doc", texto: docPessoa(f) })),
        el("span", { class: `selo-pessoa ${f[2].toLowerCase()}`, texto: NOME_PESSOA[f[2]] || f[2] })),
      blocoValores([
        ["Ganhou nas compras", E.lics.size ? fmt(E.ganho) : "Nada na lista"],
        ["Em contratos", E.contratos.length ? fmt(E.contratado) : "Nada na lista"],
        ["Reservado", valorOuND(E.e, temEmp)],
        ["Pago", valorOuND(E.p, temEmp)],
      ]),
      el("p", { class: "ficha-resumo", texto: partes.join(" · ") }),
      botao, detalhes);
    return ficha;
  }

  function fichaLicitacao(L) {
    const l = LIC.licitacoes[L.li];
    const aberto = estadoLic.abertos.has(`l${L.li}`);
    const ficha = el("article", { class: "ficha licitacao" });
    const botao = el("button", { type: "button", class: "ficha-abrir", "aria-expanded": String(aberto), texto: aberto ? "Fechar detalhes" : "Ver quem ganhou, contratos e pagamentos" });
    const detalhes = el("div", { class: "ficha-detalhes" });
    detalhes.hidden = !aberto;
    const desenharDetalhes = () => {
      const venc = [...L.venc].sort((a, b) => b[1].v - a[1].v);
      const nomeBotao = (fi) => {
        const b = el("button", { type: "button", class: "link-empresa", texto: LIC.fornecedores[fi][1] });
        b.addEventListener("click", () => buscarEmpresa(LIC.fornecedores[fi][1]));
        return b;
      };
      const totCtr = L.contratos.reduce((t, ci) => t + (LIC.contratos[ci][9] || 0), 0);
      detalhes.replaceChildren(
        ...tabelaFicha(`Quem ganhou (${venc.length})`,
          [{ t: "Empresa ou pessoa" }, { t: "CNPJ / CPF" }, { t: "Itens ganhos", num: true }, { t: "Valor ganho", num: true }],
          venc.map(([fi, g]) => ({ celulas: [nomeBotao(fi), docPessoa(LIC.fornecedores[fi]), fmtQtd(g.n), fmtGanho(g.v)],
            mini: { titulo: nomeBotao(fi), sub: docPessoa(LIC.fornecedores[fi]), valores: [["Itens", fmtQtd(g.n)], ["Valor ganho", fmtGanho(g.v)]] } })),
          ["Total", "", "", fmt(L.ganho)], [["Total ganho", fmt(L.ganho)]]),
        ...tabelaFicha(`Contratos (${L.contratos.length})`,
          [{ t: "Contrato" }, { t: "Com quem" }, { t: "Assinado em" }, { t: "Valor", num: true }, { t: "De onde veio" }],
          L.contratos.map((ci) => { const c = LIC.contratos[ci]; const f = c[4] >= 0 ? LIC.fornecedores[c[4]] : null; return {
            celulas: [nomeContrato(c), f ? f[1] : ND, dataBR(c[6]), fmt(c[9]), linkPNCP(c[11])],
            mini: { titulo: nomeContrato(c), sub: f ? f[1] : ND, valores: [["Assinado em", dataBR(c[6])], ["Valor", fmt(c[9])], ["De onde veio", linkPNCP(c[11])]] } }; }),
          ["Total", "", "", fmt(totCtr), ""], [["Total contratado", fmt(totCtr)]]),
        ...tabelaEmpenhos(L.empenhos),
        ...(L.empenhos.length ? [] : [el("p", { class: "nota", texto: "Quanto foi reservado e pago: não disponível. A Prefeitura não publicou nenhum gasto que cite esta compra. Isso não quer dizer que nada foi pago." })]),
        el("p", { class: "nota" }, linkPNCP(l[9], "Abrir esta compra no site do governo federal (PNCP)")));
    };
    if (aberto) desenharDetalhes();
    botao.addEventListener("click", () => {
      const abrir = detalhes.hidden;
      if (abrir) { estadoLic.abertos.add(`l${L.li}`); desenharDetalhes(); } else estadoLic.abertos.delete(`l${L.li}`);
      detalhes.hidden = !abrir;
      botao.setAttribute("aria-expanded", String(abrir));
      botao.textContent = abrir ? "Fechar detalhes" : "Ver quem ganhou, contratos e pagamentos";
    });
    const temEmp = L.empenhos.length > 0;
    ficha.append(
      el("div", { class: "ficha-topo" },
        el("span", { class: "ficha-avatar" }, icone("martelo")),
        el("div", { class: "ficha-cab" }, el("h3", { class: "ficha-nome", texto: nomeLicitacao(l) }),
          el("p", { class: "ficha-doc", texto: `${nomeModalidade(LIC.modalidades[l[3]])} · Publicada em ${dataBR(l[6])} · ${l[5]}${l[11] ? " · Só combina o preço para comprar depois" : ""}` })),
        el("span", { class: "selo-pessoa", texto: L.venc.size === 1 ? "1 ganhador" : L.venc.size ? `${L.venc.size} ganhadores` : "Ganhador não informado" })),
      el("p", { class: "ficha-resumo", texto: l[4] }),
      blocoValores([
        ["Valor ganho", L.venc.size ? fmt(L.ganho) : ND],
        ["Em contratos", L.contratos.length ? fmt(L.contratado) : "Nada na lista"],
        ["Reservado", valorOuND(L.e, temEmp)],
        ["Pago", valorOuND(L.p, temEmp)],
      ]),
      botao, detalhes);
    return ficha;
  }

  function fonteLic() {
    const pncp = R.verificacoes && R.verificacoes.pncp;
    return `De onde veio: site de compras do governo federal (PNCP) e lista de empenhos da Prefeitura. Copiado em ${soDia(LIC.coletado)}.` +
      (pncp && pncp.situacao === "erro" ? " Na última tentativa o site do governo não respondeu. Os dados são da vez anterior." : "");
  }

  function buscarEmpresa(nome) {
    estadoLic.aba = "empresas"; estadoLic.busca = nome; estadoLic.pagina = 0;
    $("lic-busca").value = nome;
    document.querySelectorAll("[data-lic-aba]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.licAba === "empresas")));
    desenharLic();
    $("lic-busca").scrollIntoView({ block: "start" });
  }

  function desenharLic() {
    if (!LIC || !EMP || $("licitacoes").hidden) return;
    prepararLicitacoes();
    const st = estadoLic;
    const { empresas, licitacoes, soNumero } = montarLic();
    const porEmpresa = st.aba === "empresas";
    const lista = porEmpresa ? empresas : licitacoes;
    const soma = (k) => lista.reduce((t, x) => t + x[k], 0);
    const temEmp = lista.some((x) => x.empenhos.length);
    $("lic-info").textContent = porEmpresa
      ? `${fmtQtd(lista.length)} ${lista.length === 1 ? "empresa ou pessoa" : "empresas e pessoas"}` + (st.busca ? ` com "${st.busca}"` : "") + "."
      : `${fmtQtd(lista.length)} ${lista.length === 1 ? "compra" : "compras"}` + (st.busca ? ` com "${st.busca}"` : "") + ".";
    // Cartões coloridos com os totais do que está na lista (com um resultado só, repetiriam a ficha: somem)
    $("lic-totais").hidden = lista.length < 2;
    const nEmpresas = porEmpresa ? lista.length : new Set(lista.flatMap((L) => [...L.venc.keys()])).size;
    const nLicitacoes = porEmpresa ? new Set(lista.flatMap((E) => [...E.lics.keys()])).size : lista.length;
    const nContratos = new Set(lista.flatMap((x) => x.contratos)).size;
    const nEmpenhos = new Set(lista.flatMap((x) => x.empenhos.map((v) => chaveEmp(v[0], v[1])))).size;
    const miniNumeros = el("div", { class: "mini-numeros" }, ...[
      [nEmpresas, nEmpresas === 1 ? "empresa ou pessoa" : "empresas e pessoas"], [nLicitacoes, nLicitacoes === 1 ? "compra" : "compras"],
      [nContratos, nContratos === 1 ? "contrato" : "contratos"], [nEmpenhos, nEmpenhos === 1 ? "reserva" : "reservas"],
    ].map(([n, r]) => el("div", {}, el("strong", { texto: fmtQtd(n) }), r)));
    $("lic-totais").replaceChildren(
      cartao({ titulo: "Valor ganho nas compras", valor: soma("ganho"), cor: CORES.recebido, ic: "trofeu", destaque: true, extra: miniNumeros,
        texto: "Soma do que empresas e pessoas ganharam o direito de vender. Não quer dizer que já foi pago." }),
      cartao({ titulo: "Em contratos", valor: soma("contratado"), cor: CORES.contratado, ic: "contrato", texto: "Soma dos contratos assinados." }),
      cartao({ titulo: "Reservado (empenhado)", valor: temEmp ? soma("e") : ND, cor: CORES.empenhado, ic: "empenho", texto: "Só os gastos em que deu para achar a compra." }),
      cartao({ titulo: "Conferido (liquidado)", valor: temEmp ? soma("l") : ND, cor: CORES.liquidado, ic: "conferido", texto: "A Prefeitura conferiu que recebeu." }),
      cartao({ titulo: "Pago", valor: temEmp ? soma("p") : ND, cor: CORES.pago, ic: "saida", texto: "Dinheiro que já saiu da conta da Prefeitura." }),
    );
    const mostrar = lista.slice(0, (st.pagina + 1) * POR_PAGINA_LIC);
    const vazio = [];
    if (!lista.length) {
      let msg = "Não achamos nada com essa busca. Tente outra palavra ou limpe os filtros.";
      if (soNumero) {
        const [n, a] = st.busca.replace(/\s/g, "").split("/");
        const achados = EMP.linhas.filter((x) => +x[2] === +n && (!a || String(x[0]) === a));
        if (achados.length) {
          msg = `O empenho nº ${achados.map((x) => `${x[2]}/${x[0]}`).join(", ")} existe, mas o texto dele não cita uma compra ou contrato que a gente achou. Por isso, não dá para saber quem recebeu. ` +
            `O texto diz: "${achados[0][9]}".`;
        }
      }
      vazio.push(el("p", { class: "vazio", texto: msg }));
    }
    $("lic-lista").replaceChildren(...vazio, ...mostrar.map((x) => (porEmpresa ? fichaEmpresa(x) : fichaLicitacao(x))));
    const restam = lista.length - mostrar.length;
    if (restam > 0) {
      const mais = el("button", { type: "button", class: "botao-mais", texto: `Mostrar mais (faltam ${fmtQtd(restam)})` });
      mais.addEventListener("click", () => { st.pagina++; desenharLic(); });
      $("lic-paginacao").replaceChildren(mais);
    } else $("lic-paginacao").replaceChildren();
    $("lic-nota").textContent = "A Prefeitura não informa quem recebeu cada pagamento. Só dá para saber quando o texto do gasto cita o número do contrato ou da compra. " +
      "Certeza alta: o texto cita o contrato da empresa. Certeza média: o texto cita uma compra que só teve um ganhador. " +
      "Quando não dá para saber, escrevemos \"não disponível\". Os pagamentos ligados a empresas são só de 2026, porque a lista de 2025 não foi publicada." +
      (st.orgao ? " O filtro de secretaria só vale para os pagamentos. As compras e os contratos não dizem a secretaria." : "");
    $("lic-fonte").textContent = fonteLic();
    const nFiltros = ["tipo", "modalidade", "ano", "orgao"].filter((k) => st[k]).length;
    $("lic-n-filtros").hidden = !nFiltros;
    $("lic-n-filtros").textContent = nFiltros ? String(nFiltros) : "";
    // Planilha
    const fonteCSV = { texto: "Site de compras do governo federal (PNCP) e lista de empenhos da Prefeitura", url: "https://pncp.gov.br", coleta: LIC.coletado };
    ultimaTabelaLic = porEmpresa
      ? { cols: [{ t: "Nome", k: "nome" }, { t: "Tipo", k: "tipo" }, { t: "CNPJ / CPF", k: "doc" }, { t: "Compras que ganhou", k: "nl", num: true, qtd: true },
          { t: "Valor ganho", k: "ganho", num: true }, { t: "Contratos", k: "nc", num: true, qtd: true }, { t: "Valor em contratos", k: "contratado", num: true },
          { t: "Quantas reservas (empenhos)", k: "ne", num: true, qtd: true }, { t: "Reservado (empenhado)", k: "e", num: true }, { t: "Conferido (liquidado)", k: "l", num: true }, { t: "Pago", k: "p", num: true }, { t: "De onde veio", k: "fonte", doc: true }],
        linhas: lista.map((E) => { const f = LIC.fornecedores[E.fi]; const t = E.empenhos.length > 0; return {
          nome: f[1], tipo: NOME_PESSOA[f[2]] || f[2], doc: f[0], nl: E.lics.size, ganho: E.ganho, nc: E.contratos.length, contratado: E.contratado,
          ne: E.empenhos.length, e: t ? E.e : null, l: t ? E.l : null, p: t ? E.p : null, fonte: fonteCSV }; }),
        arquivo: "eirunepe-licitacoes-por-empresa.csv" }
      : { cols: [{ t: "Compra", k: "nome" }, { t: "O que é", k: "obj" }, { t: "Publicada em", k: "pub" }, { t: "Situação", k: "sit" },
          { t: "Ganhadores", k: "nv", num: true, qtd: true }, { t: "Valor ganho", k: "ganho", num: true }, { t: "Valor em contratos", k: "contratado", num: true },
          { t: "Reservado (empenhado)", k: "e", num: true }, { t: "Conferido (liquidado)", k: "l", num: true }, { t: "Pago", k: "p", num: true }, { t: "De onde veio", k: "fonte", doc: true }],
        linhas: lista.map((L) => { const l = LIC.licitacoes[L.li]; const t = L.empenhos.length > 0; return {
          nome: nomeLicitacao(l), obj: l[4], pub: dataBR(l[6]), sit: l[5], nv: L.venc.size, ganho: L.ganho, contratado: L.contratado,
          e: t ? L.e : null, l: t ? L.l : null, p: t ? L.p : null, fonte: { texto: "PNCP", url: l[9], coleta: LIC.coletado } }; }),
        arquivo: "eirunepe-licitacoes.csv" };
    document.body.dataset.lic = "1";
  }

  function ligarEventosLic() {
    let espera;
    $("lic-busca").addEventListener("input", (ev) => {
      clearTimeout(espera);
      espera = setTimeout(() => { estadoLic.busca = ev.target.value.trim(); estadoLic.pagina = 0; desenharLic(); }, 250);
    });
    [["lic-tipo", "tipo"], ["lic-modalidade", "modalidade"], ["lic-ano", "ano"], ["lic-orgao", "orgao"], ["lic-ordenar", "ordem"]].forEach(([id, k]) =>
      $(id).addEventListener("change", (ev) => { estadoLic[k] = ev.target.value; estadoLic.pagina = 0; desenharLic(); }));
    document.querySelectorAll("[data-lic-aba]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("[data-lic-aba]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      estadoLic.aba = b.dataset.licAba; estadoLic.pagina = 0;
      desenharLic();
    }));
    $("lic-baixar").addEventListener("click", () => baixarCSV(ultimaTabelaLic));
    $("lic-limpar").addEventListener("click", () => {
      [["lic-tipo", "tipo"], ["lic-modalidade", "modalidade"], ["lic-ano", "ano"], ["lic-orgao", "orgao"]].forEach(([id, k]) => { $(id).value = ""; estadoLic[k] = ""; });
      estadoLic.pagina = 0; desenharLic();
    });
  }

  // ---------------- As 4 partes do painel: Salários (folha) | Gastos | Compras (licitacoes) | Sobre ----------------
  const PAGINAS = ["folha", "gastos", "licitacoes", "sobre"];
  const SECOES_GASTOS = ["gastos", "resumo", "graficos", "detalhes"];
  let paginaAtual = null;
  function paginaDoEndereco(hash) {
    const id = (hash || "").replace(/^#/, "");
    if (!id || id === "folha" || id.startsWith("folha-")) return "folha";
    if (SECOES_GASTOS.includes(id)) return "gastos";
    if (id === "licitacoes" || id.startsWith("lic-")) return "licitacoes";
    if (id === "sobre" || id.startsWith("sec-")) return "sobre";
    return null;
  }
  function mostrarPagina(pagina) {
    if (pagina === paginaAtual) return;
    paginaAtual = pagina;
    for (const p of PAGINAS) $(p).hidden = p !== pagina;
    document.querySelectorAll(".paginas a, .nav-inferior a").forEach((a) => {
      if (a.dataset.pagina === pagina) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.body.dataset.pagina = pagina;
    if (pagina === "folha") { if (folhaDesenhada) { desenharFolhaMensal(); desenharListaFolha(); } else desenharFolha(); }
    if (pagina === "gastos") { desenharMensal(); desenharTabela(); }
    if (pagina === "licitacoes") desenharLic();
    window.scrollTo(0, 0);
  }

  // ---------------- Seções fixas: lacunas, conferências, fontes, método ----------------
  // Frase sobre as folhas cuja lista não fecha com o total impresso (calculada dos dados)
  function textoDiferencaFolha() {
    const CF = (R.conferencias && R.conferencias.folha_lista_x_total) || [];
    const menor = CF.filter((c) => c.bruto_lista < c.bruto_declarado);
    if (!menor.length) return null;
    const faltam = CF.filter((c) => c.quantidade_lista < c.quantidade_declarada);
    return `Salários: em ${menor.length} das ${CF.length} folhas publicadas, a soma da lista de nomes é menor que o total escrito no mesmo documento` +
      (faltam.length ? `. Em ${faltam.length} delas, faltam nomes na lista` : "") +
      ". Mostramos os dois números em \"Como conferimos as contas\".";
  }
  const verifPref = () => (R.verificacoes && R.verificacoes.prefeitura && R.verificacoes.prefeitura.fim) || R.gerado_em;
  function desenharFixos() {
    const ultimo = R.meses.despesa[R.meses.despesa.length - 1];
    const docs = Object.values(R.documentos);
    const pubUltimo = docs.filter((d) => d.tipo_doc !== "rreo" && chave(d.ano, d.mes) === ultimo).map((d) => d.publicado).filter(Boolean).sort().pop();
    const anoU = +ultimo.slice(0, 4), mesU = +ultimo.slice(5);
    const faltam = [];
    for (let m = mesU + 1; m <= 12; m++) faltam.push(MESES_LONGOS[m - 1]);
    const emp2025 = R.meses.empenhos.some((k) => k.startsWith("2025"));
    const lacunas = [
      "Quem recebeu cada pagamento: a Prefeitura não informa. As páginas \"Despesas Pagas\" e \"Pagamentos\" do site oficial estavam vazias em 06/12/2026.",
      "Pagamentos de 2025 por empresa: não disponível, porque a lista de gastos de 2025 não foi publicada.",
      "Diário Oficial e contratos em PDF: ainda não lemos. Os nomes dos ganhadores vêm do site de compras do governo federal (PNCP).",
      ...(emp2025 ? [] : ["Lista de cada gasto de 2025: a Prefeitura não publicou (conferido em 27/12/2026). Para 2025, mostramos só o total por secretaria e por programa."]),
      faltam.length ? `Gastos e dinheiro que entrou em ${faltam.join(", ").replace(/, ([^,]*)$/, " e $1")} de ${anoU}: a Prefeitura ainda não publicou. O último mês publicado é ${MESES_LONGOS[mesU - 1]} de ${anoU}${pubUltimo ? `, que saiu em ${dataBR(pubUltimo)}` : ""}.` : null,
      "Dia de cada gasto de janeiro de 2026: não dá para ler no documento da Prefeitura. Escrevemos \"não disponível\".",
      "Agosto de 2026: a Prefeitura publicou só em PDF. Parte dos textos pode estar cortada. Conferimos os valores de outra forma e eles batem.",
      "Contas de anos anteriores pagas agora (chamadas de \"restos a pagar\"): não aparecem nestes documentos.",
      "Câmara de Vereadores: os gastos dela não estão nos documentos da Prefeitura.",
      ...(R.folha_meses && R.folha_meses.nao_publicados.length ? [`Salários de ${R.folha_meses.nao_publicados.map(([a, m]) => `${MESES_LONGOS[m - 1]} de ${a}`).join(", ")}: a Prefeitura não publicou (conferido em ${soDia(verifPref())}).`] : []),
      "Salários por secretaria: não disponível. O documento não diz onde cada pessoa trabalha. Também não dá para ter certeza se dois nomes iguais são a mesma pessoa.",
      textoDiferencaFolha(),
    ].filter(Boolean);
    $("lacunas").replaceChildren(...lacunas.map((t) => el("li", { texto: t })));
    $("n-lacunas").textContent = `${lacunas.length} coisas que ainda faltam. Nunca inventamos número.`;

    // Conferências
    const C = R.conferencias;
    const iguais = C.receita_lista_x_balancete.filter((c) => c.diferenca === 0).length;
    const tab1 = tabelaSimples(["Mês", "Soma da lista do dia a dia", "Total do mês", "Diferença"],
      C.receita_lista_x_balancete.map((c) => [rotuloMes(c.ano, c.mes), fmt(c.lista), fmt(c.balancete), selo(c.diferenca)]));
    const medidas = { receita: "Entrou", empenhado: "Reservado", liquidado: "Conferido", pago: "Pago" };
    const tab2 = tabelaSimples(["Do começo do ano até", "O que é", "Prefeitura", "Governo federal", "Diferença"],
      C.siconfi_x_balancetes.map((c) => [`${MESES_LONGOS[c.bimestre * 2 - 1]}/${c.ano}`, medidas[c.medida], fmt(c.prefeitura), fmt(c.tesouro), selo(c.diferenca)]));
    const inconsist = C.mes_x_acumulado.filter((c) => c.diferenca !== 0);
    const nomesMed = { receita: "dinheiro que entrou", empenhado: "valor reservado", liquidado: "valor conferido", pago: "valor pago" };
    const nRelatorios = docs.filter((d) => d.tipo_doc !== "rreo").length;
    const naoFecham = docs.filter((d) => d.tipo_doc !== "rreo" && d.conferido === 0);
    const CF = C.folha_lista_x_total || [];
    const folhaDif = CF.filter((c) => c.quantidade_declarada !== c.quantidade_lista || c.bruto_declarado !== c.bruto_lista || c.liquido_declarado !== c.liquido_lista);
    const tabFolha = tabelaSimples(["Mês", "Nomes, segundo o total", "Nomes na lista", "Valor, segundo o total", "Soma da lista", "Diferença"],
      CF.map((c) => [nomePub([c.ano, c.mes, c.tipo], false), fmtQtd(c.quantidade_declarada), fmtQtd(c.quantidade_lista),
        fmt(c.bruto_declarado), fmt(c.bruto_lista), selo(c.bruto_declarado - c.bruto_lista)]));
    $("conferencias").replaceChildren(
      naoFecham.length
        ? el("p", {}, el("span", { class: "selo ok", texto: "Conferido" }), ` ${nRelatorios - naoFecham.length} de ${nRelatorios} documentos da Prefeitura batem com o total escrito neles. ` +
          `Em ${naoFecham.length} folhas de salários, a lista de nomes não bate com o total do mesmo documento. Lemos cada uma duas vezes e deu o mesmo resultado. A diferença já está no documento da Prefeitura. Não mudamos nenhum número.`)
        : el("p", {}, el("span", { class: "selo ok", texto: "Conferido" }), ` Todos os ${nRelatorios} documentos da Prefeitura batem com o total escrito neles.`),
      el("details", { class: "caixa" }, el("summary", { texto: `Dinheiro que entrou: ${iguais} de ${C.receita_lista_x_balancete.length} meses batem` }),
        el("p", { class: "pequeno", texto: "Somamos a lista do dia a dia e comparamos com o total do mês, que está em outro documento." }), el("div", { class: "rolagem" }, tab1)),
      el("details", { class: "caixa" }, el("summary", { texto: "Prefeitura comparada com o governo federal" }),
        el("p", { class: "pequeno", texto: "A cada dois meses, a cidade manda um relatório para o Tesouro Nacional. Comparamos os dois. Pode haver diferença por vários motivos. Por exemplo: o relatório federal é da cidade toda e pode incluir a Câmara de Vereadores. Não mudamos nenhum número." }),
        el("div", { class: "rolagem" }, tab2)),
      el("details", { class: "caixa", open: "" }, el("summary", { texto: `Contas que não batem nos documentos de gastos: ${inconsist.length}` }),
        inconsist.length ? el("ul", { class: "lista" }, ...inconsist.map((c) => el("li", {
          texto: `${c.ano}, ${nomesMed[c.medida]}: somando mês a mês, dá ${fmt(c.soma_meses)}. Mas o total do ano que a Prefeitura escreveu em ${MESES_LONGOS[c.ate_mes - 1]} é ${fmt(c.acumulado_publicado)}. A diferença é de ${fmt(c.diferenca)} e começa em ${MESES_LONGOS[c.primeiro_mes_com_diferenca - 1]}. O site usa os valores de cada mês.`,
        }))) : el("p", { texto: "Nenhuma." })),
      CF.length ? el("details", { class: "caixa" }, el("summary", { texto: `Salários: ${folhaDif.length} de ${CF.length} folhas com diferença` }),
        el("p", { class: "pequeno", texto: "Cada folha traz o total no fim. Somamos a lista de nomes e comparamos. Quando a lista tem menos nomes que o total, falta gente na lista publicada. Nos cartões, usamos o total escrito pela Prefeitura." }),
        el("div", { class: "rolagem" }, tabFolha)) : null,
    );
    $("n-conferencia").textContent = `${nRelatorios} documentos conferidos. Achamos ${inconsist.length + folhaDif.length} diferenças que já estavam neles.`;

    // Fontes
    const porTipo = {};
    for (const [id, d] of Object.entries(R.documentos)) (porTipo[d.tipo] = porTipo[d.tipo] || []).push({ id, ...d });
    const blocos = Object.entries(porTipo).map(([tipo, lista]) => {
      lista.sort((a, b) => a.ano * 100 + a.mes - (b.ano * 100 + b.mes));
      const itens = lista.map((d) => {
        const lido = d.tipo_doc === "rreo" ? "dados do governo federal" : d.formato === "pdf" ? "lido do PDF" :
          d.formato === "xlsx" ? "lido da planilha" : d.origem === "original" ? "lido do arquivo de texto" : "lido do PDF, já em texto no site da Prefeitura";
        const sha = (d.pdf_original && d.pdf_original.sha256) || d.sha256;
        return el("li", {},
          `${d.descricao || tipo} (${lido}). `,
          d.publicado ? `Publicado em ${dataBR(d.publicado)}. ` : "",
          `Copiado em ${dataHora(d.coletado)}. Código da cópia: ${sha.slice(0, 16)}. `,
          el("a", { href: d.pagina, target: "_blank", rel: "noopener", texto: "Ver o documento" }));
      });
      return el("details", { class: "caixa" }, el("summary", { texto: `${tipo} (${lista.length})` }), el("ul", { class: "lista pequeno" }, ...itens));
    });
    const verif = R.verificacoes || {};
    $("fontes").replaceChildren(
      el("p", { class: "pequeno", texto: `Última vez que olhamos: Prefeitura em ${soDia(verif.prefeitura && verif.prefeitura.fim)}; Tesouro Nacional em ${soDia(verif.siconfi && verif.siconfi.fim)}; site de compras do governo federal (PNCP) em ${soDia(verif.pncp && verif.pncp.fim)}.` }),
      ...blocos,
      el("p", { class: "pequeno", texto: "O link abre a página do site da Prefeitura onde está o documento. O \"código da cópia\" serve para provar que o arquivo guardado não foi mudado." }));
    $("n-fontes").textContent = `${docs.length} documentos oficiais. Última busca em ${soDia(verif.prefeitura && verif.prefeitura.fim)}.`;

    // Método
    const metodo = [
      "Entrou: é o dinheiro que a Prefeitura recebeu no mês. Já tiramos a parte que vai para o fundo da educação (FUNDEB), como a própria Prefeitura faz.",
      "Reservado, conferido e pago: são os valores de cada mês no documento de gastos (balancete). Somamos os meses que você escolheu.",
      "Com o que foi gasto, em qual área e de onde veio o dinheiro: usamos os códigos oficiais que estão nos documentos. Só trocamos os nomes difíceis por nomes simples.",
      "Dinheiro de outras pessoas que só passa pela Prefeitura aparece na lista, mas não entra na soma. Um exemplo é o desconto do empréstimo de um servidor.",
      "Valores grandes aparecem arredondados, como \"R$ 9,8 milhões\". O valor exato está logo abaixo ou na lista.",
      "Salários: vêm da folha que a Prefeitura publica todo mês, com nome e cargo. Quem tem dois cargos aparece duas vezes.",
      "Descontos: é o valor antes dos descontos menos o valor que a pessoa recebeu.",
      "Nos cartões de salários, usamos o total escrito no documento. Nos gráficos e na lista, usamos os nomes publicados.",
      "Não mostramos CPF nem a data em que a pessoa entrou no trabalho.",
      "Compras, ganhadores e contratos: vêm do site de compras do governo federal (PNCP). O CNPJ da empresa aparece completo. O CPF da pessoa aparece com partes escondidas.",
      "Para saber quanto uma empresa recebeu, procuramos no texto de cada gasto o número do contrato ou da compra. Se a compra teve vários ganhadores, não dá para saber quem recebeu.",
      "Valor ganho: soma do que a empresa venceu na disputa. Em contratos: soma dos contratos assinados. Um não é a continuação exata do outro, por isso não somamos os dois.",
      "Nenhum valor é chute. Se a Prefeitura não informou, escrevemos \"não disponível\".",
    ];
    $("metodo").replaceChildren(...metodo.map((t) => el("li", { texto: t })));

    // Cabeçalho e rodapé
    const folhasPub = (R.folha_meses && R.folha_meses.publicados) || [];
    const ultFolha = folhasPub.filter((x) => x[2] === "mensal").pop();
    $("info-coleta").textContent = (ultFolha ? `Salários até ${MESES_LONGOS[ultFolha[1] - 1]} de ${ultFolha[0]} · ` : "") +
      `gastos até ${MESES_LONGOS[mesU - 1]} de ${anoU} · copiado em ${soDia(verif.prefeitura && verif.prefeitura.fim)}`;
    $("rodape-gerado").textContent = `Site atualizado em ${soDia(R.gerado_em)}.`;
    $("link-oficial").href = R.portal_oficial;
  }
  // ---------------- O que há de novo ----------------
  // Nomes simples para os assuntos publicados (os que não estão aqui aparecem como a Prefeitura escreveu)
  const ASSUNTOS = {
    "Construção de Estrutura para Caixa D'Água do Hospital": "Obra da caixa d'água do hospital",
    "Construção da Feira Municipal": "Obra da feira municipal",
    "Obras e Serviços de Engenharia para Ampliação de Centro CRAS": "Obra para aumentar o CRAS (centro de assistência social)",
    "Obras e Serviços de Engenharia para Adequação de Vias Urbanas": "Obra nas ruas da cidade",
    "Obras e Serviços de Engenharia em Estrada Vicinal": "Obra em estrada rural",
    "Gêneros Alimentícios": "Compra de alimentos", "Fretamento de Aeronave": "Aluguel de avião (táxi aéreo)",
    "Aerolevantamento Fotogramétrico": "Fotos aéreas para fazer mapas", "Troca de Cobertura de Ubs": "Troca do telhado de posto de saúde (UBS)",
    "Combustíveis e Derivados": "Combustível", "Locação de Embarcação": "Aluguel de barco", "Locação de Embarcação para Alunos": "Aluguel de barco para alunos",
    "Locação de Imóvel Urbano": "Aluguel de imóvel na cidade", "Licença de Uso de Sistema": "Uso de programa de computador",
    "Serviços de Digitação e Apoio": "Serviços de digitação e apoio", "Serviços de Apoio e Consultoria": "Serviços de apoio e consultoria",
    "Serviços de Apoio Administrativo": "Serviços de apoio de escritório", "Material Esportivo": "Material esportivo",
  };
  const assunto = (a) => ASSUNTOS[a] || a;
  function desenharNovidades() {
    const N = R.novidades;
    if (!N) return;   // sem lista de novidades, o quadro continua escondido
    const novos = N.editais.filter((e) => e.primeira > N.desde), denovo = N.editais.filter((e) => e.primeira <= N.desde);
    const saiu = Object.values(R.documentos).filter((d) => d.tipo_doc !== "rreo" && d.publicado && d.publicado.slice(0, 10) > N.desde);
    const folhas = saiu.filter((d) => d.tipo_doc.startsWith("folha"));
    const ultimo = R.meses.despesa[R.meses.despesa.length - 1];
    const abre = (url, texto) => el("a", { href: url, target: "_blank", rel: "noopener", texto });
    const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
    $("novidades-data").textContent = `Olhamos o site da Prefeitura em ${soDia(N.verificado_em)}. Isto é o que saiu depois de ${dataBR(N.desde)}.`;
    const frases = [
      ...folhas.map((d) => `Saiu a lista de salários de ${MESES_LONGOS[d.mes - 1]} de ${d.ano}. Ela já está neste site.`),
      N.editais.length ? `A Prefeitura abriu ${plural(novos.length, "compra nova", "compras novas")}${denovo.length ? ` e publicou de novo ${plural(denovo.length, "compra", "compras")} de novembro` : ""}.` : null,
      N.contratos.length ? `Saíram ${plural(N.contratos.length, "documento de contrato", "documentos de contratos")}. Ainda não lemos os valores deles.` : null,
      saiu.length === folhas.length ? `Gastos e dinheiro que entrou: nada de novo. A Prefeitura só publicou até ${MESES_LONGOS[+ultimo.slice(5) - 1]} de ${ultimo.slice(0, 4)}.` : null,
    ].filter(Boolean);
    $("novidades-lista").replaceChildren(...frases.map((f) => el("li", { texto: f })));
    const item = (e) => el("li", {}, `${assunto(e.assunto)}. ${e.nome}, saiu em ${dataBR(e.ultima)}.`);
    const lista = (titulo, itens) => (itens.length ? [el("h4", { texto: titulo }), el("ul", { class: "lista pequeno" }, ...itens)] : []);
    $("novidades-detalhes").replaceChildren(
      ...lista("Compras novas", novos.map(item)), ...lista("Compras publicadas de novo", denovo.map(item)),
      ...lista("Contratos (publicados, ainda não lidos)", N.contratos.map((c) =>
        el("li", {}, `${assunto(c.assunto)}. ${c.aditivo ? "Mudança no contrato" : "Contrato"} nº ${c.numero}, saiu em ${dataBR(c.publicado)}.`))),
      el("p", { class: "pequeno" }, "De onde veio: site da Prefeitura. ",
        ...(N.editais.length ? [abre(N.editais[0].pagina, "Ver as compras"), " · "] : []), abre(N.pagina_contratos, "Ver os contratos")));
    $("novidades").hidden = false;
    // Na parte "Compras": um cartão para cada compra nova, com o valor previsto quando ele foi publicado
    $("editais-lista").replaceChildren(...N.editais.map((e) => el("li", {},
      el("strong", { texto: assunto(e.assunto) }),
      el("span", { class: "edital-nome", texto: `${e.nome} · saiu em ${dataBR(e.ultima)}` }),
      el("span", {}, "Valor previsto: ", el("b", { class: e.previsto == null ? "nd" : "", texto: e.previsto == null ? ND : fmt(e.previsto) })),
      el("span", {}, "Quem ganhou: ", el("b", { class: e.vencedores ? "" : "nd", texto: e.vencedores ? `${plural(e.vencedores, "ganhador", "ganhadores")} (veja na lista abaixo)` : ND })),
      abre(e.url || e.pagina, "Ver o documento"))));
    $("editais-novos").hidden = !N.editais.length;
    $("editais-fonte").textContent = `De onde veio: site da Prefeitura e site de compras do governo federal (PNCP). Copiado em ${soDia(N.verificado_em)}.`;
  }

  // Fontes do PNCP: um quadro com cada consulta guardada (data da coleta e código SHA-256)
  function desenharFontesPNCP() {
    const docs = LIC.docs || [];
    const nomes = { pncp_editais: "busca de compras", pncp_contratos: "contratos do mês", pncp_resultados: "itens e ganhadores", pncp_compra: "dados da compra" };
    const itens = docs.map((d) => el("li", {}, `${d[1]} (${nomes[d[0]] || d[0]}). Copiado em ${dataHora(d[4])}. Código da cópia: ${String(d[5]).slice(0, 16)}. `,
      el("a", { href: d[2], target: "_blank", rel: "noopener", texto: "Ver o documento" })));
    $("fontes").append(el("details", { class: "caixa" }, el("summary", { texto: `Site de compras do governo federal, PNCP (${docs.length})` }),
      el("ul", { class: "lista pequeno" }, ...itens)));
    $("n-fontes").textContent += ` Compras: ${soDia(LIC.coletado)}.`;
    // Lacuna calculada dos dados: licitações sem vencedor publicado em dados no PNCP
    const zerados = LIC.itens.filter((it) => it[6] === 0).length;
    if (zerados) {
      $("lacunas").append(el("li", { texto: `Compras com valor zero: ${fmtQtd(zerados)} itens foram publicados com valor zero no site do governo federal. Mostramos o zero e avisamos. O valor certo pode estar só no documento da compra.` }));
    }
    const comVencedor = new Set(LIC.itens.map((it) => it[0]));
    const sem = LIC.licitacoes.length - comVencedor.size;
    if (sem > 0) {
      $("lacunas").append(el("li", { texto: `Quem ganhou: em ${fmtQtd(sem)} das ${fmtQtd(LIC.licitacoes.length)} compras, não achamos o ganhador. Algumas ainda não terminaram. Em outras, o resultado pode estar só em um documento escaneado.` }));
      $("n-lacunas").textContent = `${$("lacunas").children.length} coisas que ainda faltam. Nunca inventamos número.`;
    }
  }
  function selo(dif) {
    if (dif == null) return el("span", { class: "selo dif", texto: ND });
    return dif === 0 ? el("span", { class: "selo ok", texto: "igual" }) : el("span", { class: "selo dif", texto: fmt(dif) });
  }
  function tabelaSimples(cab, linhas) {
    return el("table", {}, el("thead", {}, el("tr", {}, ...cab.map((t) => el("th", { texto: t })))),
      el("tbody", {}, ...linhas.map((l) => el("tr", {}, ...l.map((v, i) => el("td", { class: i > 0 && typeof v === "string" && v.startsWith("R$") ? "num" : "" }, v))))));
  }

  // ---------------- Interação ----------------
  function aplicarOrdenacao(valor) {
    const kValor = estado.aba === "lancamentos" ? "v" : estado.medida[0];
    estado.ordem = valor === "maior" ? { k: kValor, dir: -1 } : valor === "menor" ? { k: kValor, dir: 1 } :
      valor === "az" ? { k: "titulo", dir: 1 } : null;
  }

  // ---------------- Janela de filtros (celular) ----------------
  // O botão "Filtros" abre o painel da mesma barra; fundo escuro, "×", "Ver resultado" ou Esc fecham.
  function abrirGaveta(painel, abrir) {
    const barra = painel.closest(".barra-filtros");
    const botao = barra.querySelector(".botao-filtros");
    painel.classList.toggle("aberto", abrir);
    barra.classList.toggle("com-gaveta", abrir);
    barra.querySelector(".fundo-escuro").hidden = !abrir;
    botao.setAttribute("aria-expanded", String(abrir));
    document.body.classList.toggle("trava", abrir);
    if (abrir) painel.focus({ preventScroll: true });
    else if (painel.contains(document.activeElement)) botao.focus({ preventScroll: true });
  }
  function ligarGavetas() {
    document.querySelectorAll(".barra-filtros").forEach((barra) => {
      const painel = barra.querySelector(".painel-filtros");
      barra.querySelector(".botao-filtros").addEventListener("click", () => abrirGaveta(painel, true));
      barra.querySelector(".fundo-escuro").addEventListener("click", () => abrirGaveta(painel, false));
      painel.querySelectorAll("[data-fechar]").forEach((b) => b.addEventListener("click", () => abrirGaveta(painel, false)));
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") document.querySelectorAll(".painel-filtros.aberto").forEach((p) => abrirGaveta(p, false));
    });
  }

  function ligarEventos() {
    ["filtro-ano", "filtro-periodo", "filtro-orgao", "filtro-medida"].forEach((id) => $(id).addEventListener("change", () => {
      lerFiltrosDaTela(); estado.pagina = 0; desenhar();
    }));
    $("limpar-filtros").addEventListener("click", () => {
      $("filtro-periodo").value = "ano"; $("filtro-orgao").value = ""; $("filtro-medida").value = "pago";
      lerFiltrosDaTela(); estado.pagina = 0; desenhar();
    });
    ligarGavetas();

    // Abas dos registros de gastos (só as de [data-aba]; a folha e as licitações têm abas próprias)
    document.querySelectorAll("button[data-aba]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll("button[data-aba]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      estado.aba = b.dataset.aba; estado.pagina = 0;
      aplicarOrdenacao($("ordenar").value === "coluna" ? "padrao" : $("ordenar").value);
      if ($("ordenar").value === "coluna") $("ordenar").value = "padrao";
      desenharTabela();
    }));
    $("ordenar").addEventListener("change", (ev) => { aplicarOrdenacao(ev.target.value); estado.pagina = 0; desenharTabela(); });
    let espera;
    $("busca").addEventListener("input", (ev) => {
      clearTimeout(espera);
      espera = setTimeout(() => { estado.busca = ev.target.value.trim(); estado.pagina = 0; desenharTabela(); }, 200);
    });
    $("baixar-csv").addEventListener("click", () => baixarCSV(ultimaTabela));

    // Links internos (menu do topo, menu de baixo, "Ver documentos"): troca de página e, se for
    // um quadro de "Sobre os dados", abre o quadro e rola até ele.
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      const pagina = paginaDoEndereco("#" + id);
      if (!pagina) return;
      ev.preventDefault();
      mostrarPagina(pagina);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
      const alvo = document.getElementById(id);
      if (alvo && alvo.tagName === "DETAILS") alvo.open = true;
      if (alvo && !PAGINAS.includes(id)) alvo.scrollIntoView();
    });
    window.addEventListener("hashchange", () => {
      const pagina = paginaDoEndereco(location.hash);
      if (pagina) mostrarPagina(pagina);
    });
    ligarEventosFolha();
    ligarEventosLic();

    // Girar o celular / mudar o tamanho da janela: redesenha o que depende da largura
    let larguraAnterior = window.innerWidth, esperaTamanho;
    window.addEventListener("resize", () => {
      clearTimeout(esperaTamanho);
      esperaTamanho = setTimeout(() => {
        if (window.innerWidth !== larguraAnterior) { larguraAnterior = window.innerWidth; desenharMensal(); desenharFolhaMensal(); }
      }, 150);
    });
    const aoMudar = (mq, fn) => (mq.addEventListener ? mq.addEventListener("change", fn) : mq.addListener(fn));
    aoMudar(TELA_PEQUENA, () => { estado.pagina = 0; estadoFolha.pagina = 0; desenharTabela(); desenharListaFolha(); });
  }

  // Carrega um arquivo de dados. Na versão "arquivo único" (abre sem internet) os dados já vêm
  // dentro da página, num <script type="application/json" id="dados-...">.
  // Arquivos grandes (folha) vêm compactados em gzip: {"formato": "gzip-base64", "dados": "..."}.
  async function carregar(nome) {
    const embutido = document.getElementById(nome);
    let dados;
    if (embutido) dados = JSON.parse(embutido.textContent);
    else {
      const resp = await fetch(`${nome}.json`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      dados = await resp.json();
    }
    return dados && dados.formato === "gzip-base64" ? descompactar(dados.dados) : dados;
  }
  async function descompactar(base64) {
    if (!("DecompressionStream" in window)) throw new Error("este navegador é antigo para abrir esta parte; atualize o navegador");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(fluxo).text());
  }

  // Contador de acessos (GoatCounter). Só funciona no site publicado: o arquivo único (aberto sem internet)
  // não tem o script de contagem, então não busca nada. O número só aparece se vier certo do GoatCounter;
  // sem internet, com erro ou com resposta estranha, o contador continua escondido (nunca um número inventado).
  // body.dataset.acessos fica "ok", "falhou" ou "desligado" (usado nos testes).
  //
  // Cache: o GoatCounter guarda a resposta do total por horas, e só o parâmetro "start" (data AAAA-MM-DD)
  // muda o endereço guardado. Por isso pedimos o total "desde" uma data que muda a cada hora e é sempre
  // ANTERIOR à publicação do site (07/12/2026): todas as visitas entram e o número atrasa no máximo ~1 hora.
  // A data começa em 31/12/1989 e recua 1 dia por hora (não repete datas já usadas em testes, todas de 1990
  // em diante). Ao chegar em 02/01/1000 (daqui a ~41 anos), volta ao começo. Nunca usamos "end".
  const CONTADOR_PUBLICADO = Date.UTC(2026, 11, 7);    // 07/12/2026 00:00 (UTC): publicação do site
  const CONTADOR_PRIMEIRA = Date.UTC(1989, 11, 31);    // data usada na primeira hora
  const CONTADOR_DIAS = Math.round((CONTADOR_PRIMEIRA - Date.UTC(1000, 0, 2)) / 864e5) + 1;   // datas no ciclo
  function inicioContador(agora = Date.now()) {
    // relógio do celular atrasado (antes da publicação) conta como hora 0
    const horas = Math.max(0, Math.floor((agora - CONTADOR_PUBLICADO) / 36e5)) % CONTADOR_DIAS;
    return new Date(CONTADOR_PRIMEIRA - horas * 864e5).toISOString().slice(0, 10);
  }

  async function mostrarAcessos() {
    // O script de contagem fica depois deste código na página: espera a página terminar de montar
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mostrarAcessos, { once: true });
      return;
    }
    const fim = (situacao) => { document.body.dataset.acessos = situacao; };
    const script = document.querySelector("script[data-goatcounter]");
    if (!script || !/^https?:$/.test(location.protocol)) return fim("desligado");
    try {
      // Endereço do total: o mesmo site do GoatCounter que está no script ("…goatcounter.com/count")
      const base = new URL(script.dataset.goatcounter);
      if (base.protocol !== "https:" || !base.hostname.endsWith(".goatcounter.com")) return fim("desligado");
      const controle = new AbortController();
      const espera = setTimeout(() => controle.abort(), 10000);   // não espera mais de 10 segundos
      const resp = await fetch(`${base.origin}/counter/TOTAL.json?start=${inicioContador()}`,
        { signal: controle.signal, credentials: "omit" });
      clearTimeout(espera);
      if (!resp.ok) return fim("falhou");
      const dados = await resp.json();
      // "count" vem como texto com separador de milhar (ex.: "1,234"); aceita só dígitos e separadores
      const bruto = String(dados && dados.count != null ? dados.count : "").trim();
      if (!/^\d[\d.,\s  ]*$/.test(bruto)) return fim("falhou");
      const digitos = bruto.replace(/\D/g, "");
      if (digitos.length > 12) return fim("falhou");
      const n = Number(digitos);
      $("n-acessos").replaceChildren(el("strong", { texto: n.toLocaleString("pt-BR") }), ` ${n === 1 ? "acesso" : "acessos"} ao site`);
      $("contador-acessos").hidden = false;
      fim("ok");
    } catch (e) {
      fim("falhou");   // sem internet ou GoatCounter fora do ar: fica escondido
    }
  }

  async function iniciar() {
    mostrarAcessos();   // em paralelo; não atrasa nem atrapalha o resto do painel
    try {
      R = await carregar("dados-resumo");
    } catch (e) {
      $("info-coleta").textContent = `Não deu para abrir os dados. Tente de novo daqui a pouco. (${e.message})`;
      return;
    }
    simplificarNomes();   // antes de qualquer desenho: nomes simples para secretarias, áreas e tipos
    const sel = $("filtro-orgao");
    const usadas = new Set(R.fichas.map((f) => f[2]));
    Object.entries(R.unidades).filter(([c]) => usadas.has(c)).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
      .forEach(([c, n]) => sel.append(el("option", { value: c, texto: n })));
    if (!TELA_PEQUENA.matches) $("sec-lacunas").open = true;
    ligarEventos();
    lerFiltrosDaTela();
    desenharFixos();
    desenharNovidades();
    desenhar();
    // Abre na folha de pagamento (primeira parte), ou na parte do endereço (…#gastos, …#licitacoes)
    mostrarPagina(paginaDoEndereco(location.hash) || "folha");
    // Folha de pagamento: carrega em paralelo; se falhar, o resto do painel continua funcionando
    const folhaPronta = carregar("dados-folha").then((f) => {
      F = f; prepararFolha(); desenharFolha();
    }).catch((e) => {
      $("folha-status").textContent = `Não deu para abrir os salários. Tente de novo daqui a pouco. (${e.message})`;
    });
    // Licitações (PNCP): também em paralelo
    const licPronta = carregar("dados-licitacoes").then((d) => { LIC = d; }).catch((e) => {
      $("lic-info").textContent = `Não deu para abrir as compras. Tente de novo daqui a pouco. (${e.message})`;
    });
    // Dados dos registros detalhados (maiores) carregam depois
    try {
      [LANC, EMP] = await Promise.all([carregar("dados-lancamentos"), carregar("dados-empenhos")]);
      await licPronta;
      desenharTabela();
      desenharLic();
      if (LIC) desenharFontesPNCP();
      await folhaPronta;
      document.body.dataset.pronto = "1";
    } catch (e) {
      $("tabela-info").textContent = `Não deu para abrir a lista completa. Tente de novo daqui a pouco. (${e.message})`;
    }
  }
  iniciar();
})();
