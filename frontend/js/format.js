(function (global) {
  "use strict";

  // Formatação dos números do jeito brasileiro (a mesma do Milionário em 3
  // passos, com o que esta calculadora usa: o custo por hora, as horas de
  // uso e quantas vezes um produto custa mais que o outro).

  var fmtCents = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // o número de um campo de dinheiro, sem o "R$" (que já está desenhado do
  // lado dele): "1.200,00"
  function plain(v) {
    return fmtCents.format(v || 0);
  }

  // um valor com o "R$": "R$ 1.200,00"
  function money(v) {
    return "R$ " + plain(v);
  }

  // O custo por hora de uso. Pode ser bem pequeno (um produto muito usado
  // sai a menos de um centavo por hora): aí aparecem as casas que precisa
  // pra ele não virar "R$ 0,00" ("R$ 0,0037").
  var fmtSmall = new Intl.NumberFormat("pt-BR", { maximumSignificantDigits: 2 });
  function custo(v) {
    if (v > 0 && v < 0.01) return "R$ " + fmtSmall.format(v);
    return money(v);
  }

  // um número com até 2 casas, com os pontos de milhar: 10950 vira "10.950"
  // e 6.5, "6,5"
  var fmtNum = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
  function num(v) {
    return fmtNum.format(v || 0);
  }

  // o que o aluno digita nas horas e nos anos, sem pontos de milhar: 0.5
  // vira "0,5"
  var fmtDec = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, useGrouping: false });
  function decimal(v) {
    return fmtDec.format(v || 0);
  }

  // quantas vezes um valor é maior que outro: "31 vezes", "2,5 vezes"
  // (até 10, com uma casa; o ",0" some)
  var fmtVezes = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
  function vezes(r) {
    return (r >= 10 ? num(Math.round(r)) : fmtVezes.format(r)) + " vezes";
  }

  // um número com a palavra no singular ou no plural: (1, "ano", "anos")
  // vira "1 ano" e (2,5, ...) "2,5 anos"
  function qtd(v, um, varios) {
    return num(v) + " " + (v === 1 ? um : varios);
  }

  // As horas com fração, em horas e minutos: 0.5 vira "30 min" e 1.25,
  // "1 h 15 min" (só quando tem fração; null quando é inteira).
  function horasMin(h) {
    if (!(h > 0) || h === Math.floor(h)) return null;
    var total = Math.round(h * 60);
    var hh = Math.floor(total / 60);
    var mm = total % 60;
    return (hh ? hh + " h" : "") + (hh && mm ? " " : "") + (mm ? mm + " min" : "");
  }

  // Os anos com fração, em anos e meses: 1.5 vira "1 ano e 6 meses" e 0.5,
  // "6 meses" (só quando tem fração; null quando é inteiro). Quando não dá
  // um número inteiro de meses, vem com "cerca de".
  function anosMeses(a) {
    if (!(a > 0) || a === Math.floor(a)) return null;
    var exato = a * 12;
    var total = Math.round(exato);
    var aa = Math.floor(total / 12);
    var mm = total % 12;
    var txt = (aa ? qtd(aa, "ano", "anos") : "") + (aa && mm ? " e " : "") + (mm ? qtd(mm, "mês", "meses") : "");
    if (!txt) return "menos de 1 mês";
    return (Math.abs(exato - total) > 0.01 ? "cerca de " : "") + txt;
  }

  // escapa o texto pro HTML e prende o "R$" ao número (espaço inquebrável),
  // pra "R$" nunca ficar no fim de uma linha e o valor na outra
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/R\$ /g, "R$ ");
  }

  global.Format = {
    plain: plain,
    money: money,
    custo: custo,
    num: num,
    decimal: decimal,
    vezes: vezes,
    qtd: qtd,
    horasMin: horasMin,
    anosMeses: anosMeses,
    esc: esc
  };
})(window);
