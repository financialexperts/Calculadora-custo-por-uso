(function (global) {
  "use strict";

  // Os 2 produtos da Calculadora custo por uso, os campos de cada um (o I, o
  // II e o III do protótipo da aula) e a conta do custo por hora de uso. A
  // tela (calc-view.js) e o que fica guardado (sheet.js) leem daqui, então os
  // textos, os campos e a conta mudam aqui. Não toca no DOM.
  //
  //   custo por hora de uso = preço ÷ horas de uso
  //   horas de uso          = horas (por dia, semana ou mês) × dias, semanas
  //                           ou meses de um ano × anos
  //
  // Com o padrão (horas por dia), é a conta do protótipo:
  // I ÷ (II × 365 × III).
  //
  // Cada produto: key (o nome no código e o começo dos ids), num, title (o
  // que a aula pede, como no slide), lead, icon (icons.js) e placeholder (os
  // exemplos do campo do nome).
  //
  // Cada campo: id (a chave no que fica guardado: não mude depois que os
  // alunos começarem, senão o que eles escreveram se perde), roman (o número
  // do protótipo: I, II ou III), label, hint (o pedaço do rótulo em letra
  // normal), sr (o resto do rótulo pra quem usa leitor de tela: os dois
  // cartões têm os mesmos rótulos), type ("text", "money", "decimal" ou
  // "choice"), unit e unitUm (a palavra depois do número, no plural e com
  // 1: "horas", "hora") e max (quantas letras cabem).

  /* ============ o II: as horas por dia, por semana ou por mês ============ */
  // fator: quantos dias, semanas ou meses tem um ano (a conta);
  // max: o máximo de horas que cabe nesse tempo.
  var PERIODOS = [
    { id: "dia", label: "por dia", fator: 365, um: "dia", varios: "dias", max: 24,
      maxText: "Um dia tem 24 horas. Escreva até 24." },
    { id: "semana", label: "por semana", fator: 52, um: "semana", varios: "semanas", max: 168,
      maxText: "Uma semana tem 168 horas. Escreva até 168." },
    { id: "mes", label: "por mês", fator: 12, um: "mês", varios: "meses", max: 744,
      maxText: "Um mês tem até 744 horas. Escreva até 744." }
  ];
  var PERIODO_PADRAO = "dia";

  // o máximo de anos de uso que a calculadora aceita
  var ANOS_MAX = 100;

  /* ============ os 2 produtos ============ */
  // os do slide da aula: um caro e muito usado × um barato e quase não usado
  var LIST = [
    { key: "p1", num: 1, title: "Caro, mas muito usado",
      lead: "Um item que você comprou por um valor alto e usa muito.",
      icon: "moedas", placeholder: "Ex.: tênis, fone de ouvido, mochila" },
    { key: "p2", num: 2, title: "Barato, mas quase não usado",
      lead: "Um item que você comprou por um valor baixo e quase não usa.",
      icon: "moeda", placeholder: "Ex.: garrafinha, boné, capinha de celular" }
  ];

  // quantas letras cabem em cada tipo de campo
  var MAX = { text: 40, money: 16, decimal: 7, choice: 6 };

  function camposDe(p) {
    var sr = ", produto " + p.num;
    return {
      nome: { id: p.key + "_nome", label: "Que produto é esse?", hint: "(opcional)", sr: sr,
        type: "text", placeholder: p.placeholder },
      preco: { id: p.key + "_preco", roman: "I", label: "Quanto você pagou", sr: sr,
        type: "money" },
      horas: { id: p.key + "_horas", roman: "II", label: "Quanto tempo você usa", sr: ", em horas" + sr,
        type: "decimal", unit: "horas", unitUm: "hora", placeholder: "Ex.: 2" },
      periodo: { id: p.key + "_periodo", label: "Horas", sr: sr,
        type: "choice", padrao: PERIODO_PADRAO },
      anos: { id: p.key + "_anos", roman: "III", label: "Por quantos anos vai usar", sr: sr,
        type: "decimal", unit: "anos", unitUm: "ano", placeholder: "Ex.: 3" }
    };
  }

  var byId = {};
  var STORED = [];
  LIST.forEach(function (p) {
    p.campos = camposDe(p);
    // os 3 da conta, na ordem do protótipo
    p.conta = [p.campos.preco, p.campos.horas, p.campos.anos];
    Object.keys(p.campos).forEach(function (k) {
      var f = p.campos[k];
      f.max = MAX[f.type];
      f.produto = p.key;
      byId[f.id] = f;
      STORED.push(f.id);
    });
  });

  function byKey(key) {
    return LIST.filter(function (p) { return p.key === key; })[0] || null;
  }

  function periodo(id) {
    return PERIODOS.filter(function (x) { return x.id === id; })[0] || null;
  }

  /* ============ a conta ============ */
  // O custo por hora de uso de um produto, com o que o aluno escreveu.
  // n(id) é o número de um campo (null enquanto ele está vazio) e per, o id
  // do período do II ("dia", "semana" ou "mes").
  //
  // Devolve { valor, preco, horas, anos, periodo, total, faltam, erros }:
  // valor é o custo por hora (null enquanto falta alguma coisa ou tem campo
  // errado), total as horas de uso; faltam, os números dos campos vazios
  // ("II", "III"); erros, { id do campo: { msg, roman, zero } } (zero: o
  // campo tem 0, que só vira erro quando o aluno sai dele, porque ele pode
  // estar escrevendo "0,5").
  function conta(p, n, per) {
    var c = p.campos;
    var pr = periodo(per) || periodo(PERIODO_PADRAO);
    var out = {
      preco: n(c.preco.id), horas: n(c.horas.id), anos: n(c.anos.id),
      periodo: pr, total: null, valor: null, faltam: [], erros: {}
    };
    function erro(f, msg, zero) { out.erros[f.id] = { msg: msg, roman: f.roman, zero: !!zero }; }

    if (out.preco === null) out.faltam.push("I");
    else if (out.preco <= 0) erro(c.preco, "O preço precisa ser maior que zero.", true);

    if (out.horas === null) out.faltam.push("II");
    else if (out.horas <= 0) erro(c.horas, "Com zero horas não dá para dividir. Escreva quanto você usa, mesmo que pouco (ex.: 0,5).", true);
    else if (out.horas > pr.max) erro(c.horas, pr.maxText);

    if (out.anos === null) out.faltam.push("III");
    else if (out.anos <= 0) erro(c.anos, "Os anos de uso precisam ser maiores que zero (meio ano é 0,5).", true);
    else if (out.anos > ANOS_MAX) erro(c.anos, "Escreva até " + ANOS_MAX + " anos.");

    if (out.faltam.length || Object.keys(out.erros).length) return out;
    out.total = out.horas * pr.fator * out.anos;
    out.valor = out.preco / out.total;
    return out;
  }

  global.Produtos = {
    list: LIST,
    periodos: PERIODOS,
    periodoPadrao: PERIODO_PADRAO,
    anosMax: ANOS_MAX,
    byKey: byKey,
    periodo: periodo,
    conta: conta,
    field: function (id) { return byId[id] || null; },
    storedIds: function () { return STORED; }
  };
})(window);
