(function (global) {
  "use strict";

  var Produtos = global.Produtos;
  var Sheet = global.Sheet;
  var Format = global.Format;
  var Parse = global.Parse;
  var Mask = global.Mask;
  var Icons = global.Icons;

  // A calculadora na tela: os 2 cartões (o produto caro e muito usado e o
  // barato e quase não usado), cada um com o I, o II e o III do protótipo e
  // o custo por hora de uso calculado embaixo, e a comparação dos dois no
  // fim (qual sai mais barato por hora, e as barras do preço, das horas de
  // uso e do custo por hora).
  //
  // Os cartões e a comparação são montados uma vez (e de novo só quando
  // tudo muda: apagar, ou a versão do banco entrando); depois, só os textos
  // e as barras são atualizados, pra não tirar o foco de quem está
  // digitando.

  var root = null;       // os 2 cartões
  var compareBox = null; // a comparação
  var focado = null;     // o id do campo em que o aluno está escrevendo

  function el(id) { return document.getElementById(id); }
  function esc(s) { return Format.esc(s); }

  // troca o texto (ou o HTML) só quando muda: sem animação repetida a cada
  // tecla e sem o leitor de tela anunciar a mesma coisa de novo
  function setText(node, text) {
    if (node && node.textContent !== text) node.textContent = text;
  }
  function setHTML(node, html) {
    if (!node || node.getAttribute("data-html") === html) return;
    node.setAttribute("data-html", html);
    node.innerHTML = html;
  }

  /* ============ montagem ============ */
  function roman(r) {
    return '<span class="roman" aria-hidden="true">' + r + "</span>";
  }

  // Um campo: o rótulo em cima (com o I, o II ou o III do protótipo) e a
  // caixa embaixo, com o "R$" antes (dinheiro), a unidade depois ("horas",
  // "anos") e a marca de preenchido no fim. Embaixo, a mensagem do campo:
  // a ajuda ("= 30 min por dia") ou o erro. extra vai do lado da caixa (o
  // "por dia / por semana / por mês" das horas).
  //
  // O nome do produto é um textarea: no celular, um nome comprido ("Tênis
  // de corrida com amortecimento") não cabe numa linha, e ele cresce pra
  // baixo em vez de esconder o começo (crescer()). Os números são uma linha
  // só.
  function fieldHTML(f, extra, last) {
    var id = "f-" + f.id;
    var numero = f.type !== "text";
    var common = 'class="fbox__input" id="' + id + '" data-f="' + f.id + '" maxlength="' + f.max + '" ' +
      'autocomplete="off" enterkeyhint="' + (last ? "done" : "next") + '" aria-describedby="m-' + f.id + '" ' +
      'placeholder="' + esc(f.placeholder || (f.type === "money" ? "0,00" : "0")) + '" ';
    var input = numero
      ? "<input " + common + 'type="text" inputmode="decimal" autocorrect="off" spellcheck="false" value="' + esc(Sheet.get(f.id)) + '">'
      : "<textarea " + common + 'rows="1">' + esc(Sheet.get(f.id)) + "</textarea>";
    return '<div class="ffield ffield--' + f.type + '" data-field="' + f.id + '">' +
      // o I, o II e o III também vão no nome do campo pra quem usa leitor
      // de tela: as mensagens dizem "Falta preencher II"
      '<label class="ffield__label" for="' + id + '">' +
        (f.roman ? roman(f.roman) : "") +
        "<span>" + (f.roman ? '<span class="sr-only">Campo ' + f.roman + ": </span>" : "") + esc(f.label) +
          (f.hint ? ' <span class="ffield__hint">' + esc(f.hint) + "</span>" : "") +
          (f.sr ? '<span class="sr-only">' + esc(f.sr) + "</span>" : "") +
        "</span></label>" +
      '<div class="ffield__row">' +
        '<div class="fbox">' +
          (f.type === "money" ? '<span class="fbox__pre" aria-hidden="true">R$</span>' : "") +
          input +
          (f.unit ? '<span class="fbox__suf" aria-hidden="true">' + esc(f.unit) + "</span>" : "") +
          '<span class="fbox__mark" aria-hidden="true"></span>' +
        "</div>" +
        (extra || "") +
      "</div>" +
      '<p class="ffield__msg" id="m-' + f.id + '" hidden></p>' +
      "</div>";
  }

  // o II: as horas são por dia (o padrão, como no protótipo), por semana ou
  // por mês. Pra um produto quase sem uso, "1 hora por mês" é mais fácil de
  // pensar que "0,03 hora por dia".
  function periodoHTML(p) {
    var f = p.campos.periodo;
    var atual = Sheet.periodo(p.key);
    return '<fieldset class="seg">' +
      '<legend class="sr-only">As horas são por dia, por semana ou por mês? Produto ' + p.num + "</legend>" +
      Produtos.periodos.map(function (x) {
        return '<label class="seg__opt"><input type="radio" name="' + f.id + '" value="' + x.id + '" data-periodo="' + p.key + '"' +
          (x.id === atual ? " checked" : "") + "><span>" + esc(x.label) + "</span></label>";
      }).join("") +
      "</fieldset>";
  }

  function cardHTML(p, i) {
    var c = p.campos;
    var t = "prod-" + p.key;
    var ultimo = i === Produtos.list.length - 1;
    return '<section class="card prod prod--' + p.num + '" id="' + t + '" data-prod="' + p.key + '" aria-labelledby="' + t + '-kicker ' + t + '-title">' +
      '<div class="prod__head fx">' +
        '<span class="prod__art" aria-hidden="true">' + Icons.svg(p.icon) + "</span>" +
        '<div class="prod__titles">' +
          '<p class="prod__kicker" id="' + t + '-kicker">Produto ' + p.num + "</p>" +
          '<h3 class="prod__title" id="' + t + '-title">' + esc(p.title) + "</h3>" +
        "</div>" +
        '<p class="prod__count" data-count></p>' +
      "</div>" +
      '<p class="prod__lead">' + esc(p.lead) + "</p>" +
      '<div class="prod__fields">' +
        fieldHTML(c.nome) +
        fieldHTML(c.preco) +
        fieldHTML(c.horas, periodoHTML(p)) +
        fieldHTML(c.anos, "", ultimo) +
      "</div>" +
      // o resultado: verde, como o que a folha calcula nos outros sistemas
      '<div class="presult" data-result>' +
        '<p class="presult__label">' + Icons.svg("calculadora") + "<span>Custo por hora de uso</span></p>" +
        '<p class="presult__value" data-value aria-live="polite"></p>' +
        '<p class="presult__conta" data-conta hidden></p>' +
      "</div>" +
      "</section>";
  }

  // Uma das 3 barras da comparação (o preço, as horas de uso, o custo por
  // hora): uma linha por produto, com o nome, a barra e o valor na ponta.
  function chartHTML(kind, title, result) {
    return '<figure class="chart' + (result ? " chart--result" : "") + '" data-chart="' + kind + '">' +
      '<figcaption class="chart__title">' + title + "</figcaption>" +
      Produtos.list.map(function (p) {
        return '<div class="cbar cbar--' + p.num + '" data-bar="' + p.key + '">' +
          '<span class="cbar__name">Produto ' + p.num + "</span>" +
          '<span class="cbar__track" aria-hidden="true"><span class="cbar__fill"></span></span>' +
          '<span class="cbar__val" data-val></span>' +
          "</div>";
      }).join("") +
      "</figure>";
  }

  function compareHTML() {
    return '<div class="compare__head head fx">' +
        Icons.tile("balanca", "green", "itile--lg") +
        "<div>" +
          '<h2 class="invcard__title" id="compare-title">Qual sai mais barato?</h2>' +
          '<p class="invcard__sub">O custo por hora de uso dos dois produtos, lado a lado.</p>' +
        "</div>" +
      "</div>" +

      // enquanto falta alguma coisa: o que falta em cada produto
      '<div class="cempty" data-empty>' +
        '<p class="cempty__title">A comparação aparece aqui</p>' +
        '<p class="cempty__text">Preencha o I, o II e o III dos dois produtos para ver qual sai mais barato por hora de uso.</p>' +
        '<ul class="cstatus">' +
          Produtos.list.map(function (p) {
            return '<li class="cstatus__item cstatus__item--' + p.num + '" data-status="' + p.key + '">' +
              '<span class="cstatus__dot" aria-hidden="true"></span>' +
              '<span class="cstatus__name">Produto ' + p.num + "</span>" +
              '<span class="cstatus__text" data-status-text></span>' +
              "</li>";
          }).join("") +
        "</ul>" +
      "</div>" +

      // com os dois calculados: o veredito, a legenda, as barras e a lição
      '<div class="cfull" data-full hidden>' +
        '<div class="verdict" aria-live="polite">' +
          '<p class="verdict__title" data-v-title></p>' +
          '<p class="verdict__text" data-v-text></p>' +
        "</div>" +
        '<ul class="clegend" aria-label="Os produtos">' +
          Produtos.list.map(function (p) {
            return '<li class="clegend__item clegend__item--' + p.num + '" data-legend="' + p.key + '">' +
              // o quadradinho de cor vai dentro do nome, pra ficar junto do
              // começo dele quando o nome quebra a linha
              '<span class="clegend__name"><span class="clegend__sw" aria-hidden="true"></span><span data-legend-name></span></span>' +
              '<span class="clegend__badge" data-badge hidden>' + Icons.svg("conferir") + "Mais barato por hora</span>" +
              "</li>";
          }).join("") +
        "</ul>" +
        // a conta em barras: I ÷ horas de uso = custo por hora
        '<div class="charts">' +
          chartHTML("preco", roman("I") + "<span>Quanto custou</span>") +
          '<span class="charts__op" aria-hidden="true">÷</span>' +
          chartHTML("horas", roman("II") + '<span class="chart__x" aria-hidden="true">×</span>' + roman("III") + "<span>Horas de uso</span>") +
          '<span class="charts__op" aria-hidden="true">=</span>' +
          chartHTML("custo", Icons.svg("calculadora") + "<span>Custo por hora de uso</span>", true) +
        "</div>" +
        '<p class="takeaway">' + Icons.svg("lampada") + "<span data-takeaway></span></p>" +
      "</div>";
  }

  /* ============ as contas ============ */
  // o número escrito num campo, ou null quando não tem
  function num(id) {
    var v = Sheet.get(id).trim();
    if (!/\d/.test(v)) return null;
    return Parse.money(v);
  }

  function contaDe(p) {
    return Produtos.conta(p, num, Sheet.periodo(p.key));
  }

  // Os erros que aparecem. O de zero só aparece quando o aluno sai do
  // campo: enquanto ele escreve "0,5", o "0" ainda não é erro.
  function visiveis(c) {
    var out = {};
    Object.keys(c.erros).forEach(function (id) {
      var e = c.erros[id];
      if (!(e.zero && id === focado)) out[id] = e;
    });
    return out;
  }

  var ORDEM = ["I", "II", "III"];

  // ["II", "III"] vira "II e III"; ["I", "II", "III"], "I, II e III"
  function romanos(rs) {
    rs = ORDEM.filter(function (r) { return rs.indexOf(r) >= 0; });
    if (rs.length <= 1) return rs.join("");
    return rs.slice(0, -1).join(", ") + " e " + rs[rs.length - 1];
  }

  // o que falta pra conta de um produto, numa frase curta (null quando não
  // falta nada)
  function pendencia(c) {
    var errs = visiveis(c);
    var errados = Object.keys(errs).map(function (id) { return errs[id].roman; });
    if (errados.length) return (errados.length === 1 ? "Confira o campo " : "Confira os campos ") + romanos(errados);
    // um zero que ainda não aparece (o aluno está escrevendo nele) conta
    // como campo que falta
    var faltam = c.faltam.concat(Object.keys(c.erros).map(function (id) { return c.erros[id].roman; }));
    if (faltam.length) return "Falta preencher " + romanos(faltam);
    return null;
  }

  // a ajuda embaixo das horas e dos anos com vírgula: "= 30 min por dia",
  // "= 1 ano e 6 meses"
  function ajuda(f, c) {
    var p = Produtos.byKey(f.produto);
    if (f === p.campos.horas) {
      var hm = Format.horasMin(c.horas);
      return hm ? "= " + hm + " " + c.periodo.label : "";
    }
    if (f === p.campos.anos) {
      var am = Format.anosMeses(c.anos);
      return am ? "= " + am : "";
    }
    return "";
  }

  // a conta por extenso, embaixo do resultado: de onde o número saiu
  function contaHTML(c) {
    var pr = c.periodo;
    return '<span class="nw">' + esc(Format.money(c.preco)) + "</span> ÷ " +
      '<span class="nw">' + esc(Format.qtd(c.total, "hora", "horas")) + " de uso</span>" +
      '<span class="presult__sub">' +
        '<span class="nw">' + esc(Format.qtd(c.horas, "hora", "horas") + " " + pr.label) + "</span> × " +
        '<span class="nw">' + pr.fator + " " + esc(pr.varios) + "</span> × " +
        '<span class="nw">' + esc(Format.qtd(c.anos, "ano", "anos")) + "</span>" +
      "</span>";
  }

  /* ============ a tela acompanha o estado ============ */
  function syncCard(p) {
    var card = root.querySelector('[data-prod="' + p.key + '"]');
    var c = contaDe(p);
    var errs = visiveis(c);

    // as marcas de preenchido, os erros e as ajudas
    Object.keys(p.campos).forEach(function (k) {
      var f = p.campos[k];
      if (f.type === "choice") return;
      var box = card.querySelector('[data-field="' + f.id + '"]');
      var erro = errs[f.id];
      box.classList.toggle("is-filled", Sheet.filled(f.id) && !erro);
      box.classList.toggle("is-error", !!erro);
      var input = box.querySelector(".fbox__input");
      if (erro) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      // "1 hora", "2 horas"
      if (f.unit) setText(box.querySelector(".fbox__suf"), num(f.id) === 1 ? f.unitUm : f.unit);
      var msg = box.querySelector(".ffield__msg");
      var text = erro ? erro.msg : ajuda(f, c);
      msg.hidden = !text;
      msg.classList.toggle("is-error", !!erro);
      setText(msg, text || "");
    });

    // quantos dos 3 já foram preenchidos, ou "Calculado"
    var pr = Sheet.progressOf(p.key);
    card.classList.toggle("is-done", c.valor !== null);
    setHTML(card.querySelector("[data-count]"), c.valor !== null
      ? Icons.svg("conferir") + "<span>Calculado</span>"
      : '<span class="nw">' + pr.filled + " de " + pr.total + "</span>");

    // o custo por hora (ou o que falta pra ele aparecer) e a conta
    var res = card.querySelector("[data-result]");
    res.classList.toggle("is-empty", c.valor === null);
    setText(res.querySelector("[data-value]"), c.valor === null ? pendencia(c) : Format.custo(c.valor));
    var conta = res.querySelector("[data-conta]");
    conta.hidden = c.valor === null;
    if (c.valor !== null) setHTML(conta, contaHTML(c));
    return c;
  }

  // "o Produto 1 (fone de ouvido)", com o nome que o aluno escreveu (o artigo é
  // o do "Produto": o nome do produto pode ser de qualquer gênero)
  function nomeDe(p) { return Sheet.get(p.campos.nome.id).trim(); }
  function rotulo(p, cap) {
    var nome = nomeDe(p);
    return (cap ? "O " : "o ") + "<strong>Produto " + p.num + (nome ? " (" + esc(nome) + ")" : "") + "</strong>";
  }

  // quanto um custo por hora é maior que o outro: "31 vezes mais", "45% a
  // mais", "um pouco mais"
  function quantoMais(r) {
    if (r >= 2) return Format.vezes(r) + " mais";
    var pct = Math.round((r - 1) * 100);
    return pct >= 1 ? pct + "% a mais" : "um pouco mais";
  }

  // O veredito da comparação: o título, a frase e a lição. O "caro" e o
  // "barato" são pelo preço que o aluno escreveu (e não pelo número do
  // cartão), pra a frase continuar certa se ele trocar os dois de lugar.
  function veredito(a, b) {
    var pa = Produtos.list[0], pb = Produtos.list[1];
    if (Format.custo(a.valor) === Format.custo(b.valor)) {
      return {
        title: "Empate no custo por hora",
        text: "Os dois produtos saem por <strong>" + esc(Format.custo(a.valor)) + "</strong> por hora de uso.",
        licao: "O preço da etiqueta não conta tudo: quanto mais horas você usa um produto, menos custa cada uma."
      };
    }
    var lo = a.valor < b.valor ? { p: pa, c: a } : { p: pb, c: b };
    var hi = lo.p === pa ? { p: pb, c: b } : { p: pa, c: a };
    var mais = quantoMais(hi.c.valor / lo.c.valor);
    if (lo.c.preco > hi.c.preco) {
      return {
        title: "O mais caro saiu mais barato",
        text: "Por hora de uso, " + rotulo(hi.p) + " custa " + mais + " que " + rotulo(lo.p) +
          ", que custou <strong>" + esc(Format.money(lo.c.preco - hi.c.preco)) + "</strong> a mais na compra.",
        licao: "O preço da etiqueta não conta tudo: quanto mais você usa um produto, menos custa cada hora de uso."
      };
    }
    if (lo.c.preco < hi.c.preco) {
      return {
        title: "O mais barato também saiu mais barato",
        text: rotulo(lo.p, true) + " custou menos na compra e também sai mais barato por hora: " +
          rotulo(hi.p) + " custa " + mais + " por hora de uso.",
        licao: "Aqui o uso não compensou o preço maior. Quanto mais você usar o Produto " + hi.p.num + ", menos vai custar cada hora dele."
      };
    }
    return {
      title: "Mesmo preço, uso diferente",
      text: "Os dois custaram <strong>" + esc(Format.money(lo.c.preco)) + "</strong>, mas, por hora de uso, " +
        rotulo(hi.p) + " custa " + mais + " que " + rotulo(lo.p) + ".",
      licao: "Com o mesmo preço, quem decide é o uso: quanto mais horas, menos custa cada uma."
    };
  }

  // as 2 barras de um gráfico, cada uma do tamanho do valor (a maior vai
  // até o fim); a menor nunca some, mesmo muito menor que a outra
  function setBars(kind, values, fmt) {
    var fig = compareBox.querySelector('[data-chart="' + kind + '"]');
    var max = Math.max.apply(null, values) || 1;
    Produtos.list.forEach(function (p, i) {
      var row = fig.querySelector('[data-bar="' + p.key + '"]');
      row.querySelector(".cbar__fill").style.width = "max(4px, " + (values[i] / max * 100).toFixed(2) + "%)";
      setText(row.querySelector("[data-val]"), fmt(values[i]));
    });
  }

  function syncCompare(cs) {
    var lista = Produtos.list.map(function (p) { return cs[p.key]; });
    var pronto = lista.every(function (c) { return c.valor !== null; });
    compareBox.querySelector("[data-empty]").hidden = pronto;
    compareBox.querySelector("[data-full]").hidden = !pronto;

    if (!pronto) {
      Produtos.list.forEach(function (p) {
        var c = cs[p.key];
        var li = compareBox.querySelector('[data-status="' + p.key + '"]');
        li.classList.toggle("is-done", c.valor !== null);
        setText(li.querySelector("[data-status-text]"), c.valor !== null
          ? "Pronto: " + Format.custo(c.valor) + " por hora"
          : pendencia(c));
      });
      return;
    }

    var a = lista[0], b = lista[1];
    var v = veredito(a, b);
    setText(compareBox.querySelector("[data-v-title]"), v.title);
    setHTML(compareBox.querySelector("[data-v-text]"), v.text);
    setText(compareBox.querySelector("[data-takeaway]"), v.licao);

    var empate = Format.custo(a.valor) === Format.custo(b.valor);
    Produtos.list.forEach(function (p, i) {
      var li = compareBox.querySelector('[data-legend="' + p.key + '"]');
      var nome = nomeDe(p);
      setText(li.querySelector("[data-legend-name]"), "Produto " + p.num + (nome ? " · " + nome : ""));
      var outro = lista[1 - i];
      li.querySelector("[data-badge]").hidden = empate || lista[i].valor > outro.valor;
    });

    setBars("preco", [a.preco, b.preco], Format.money);
    setBars("horas", [a.total, b.total], function (x) { return Format.num(x) + " h"; });
    setBars("custo", [a.valor, b.valor], Format.custo);
  }

  function sync() {
    var cs = {};
    Produtos.list.forEach(function (p) { cs[p.key] = syncCard(p); });
    syncCompare(cs);
  }

  /* ============ guardado ============ */
  // O aviso do alto: onde está guardado. reason (só quando está só no
  // navegador) vai no title, pra o professor descobrir o motivo.
  var STATUS = {
    loading: { icon: "relogio", text: "Abrindo…" },
    saving: { icon: "relogio", text: "Salvando…" },
    cloud: { icon: "conferir", text: "Salvo na sua conta" },
    local: { icon: "alerta", text: "Salvo só neste navegador" }
  };

  function setStatus(state, reason) {
    var s = STATUS[state];
    var box = el("c-save");
    if (!s || !box) return;
    box.title = reason || "";
    if (box.getAttribute("data-state") === state) return;
    box.setAttribute("data-state", state);
    box.innerHTML = Icons.svg(s.icon) + "<span>" + s.text + "</span>";
  }

  /* ============ eventos ============ */
  // A máscara dos campos de dinheiro (mask.js): só algarismos, o ponto e a
  // vírgula; os pontos de milhar entram sozinhos e o cursor fica no mesmo
  // lugar dos algarismos.
  function soNumero(s) {
    return s.replace(/[^\d.,]/g, "").replace(/,/g, function (c, i, all) {
      return all.indexOf(",") === i ? c : "";
    });
  }

  function mascarar(input, inputType) {
    var raw = input.value;
    var end = input.selectionEnd == null ? raw.length : input.selectionEnd;
    var limpo = soNumero(raw);
    var masked = Mask.live(limpo, /^delete/.test(inputType));
    if (masked === null) masked = limpo;
    if (masked === raw) return;
    var after = Mask.significant(soNumero(raw.slice(end)));
    input.value = masked;
    var p = Mask.caret(masked, after, /Backward$/.test(inputType));
    input.setSelectionRange(p, p);
  }

  // As horas e os anos: só algarismos e uma vírgula (o ponto vira vírgula),
  // com até 2 casas depois dela.
  function soDecimal(input) {
    var v = input.value.replace(/\./g, ",").replace(/[^\d,]/g, "").replace(/,/g, function (c, i, all) {
      return all.indexOf(",") === i ? c : "";
    });
    var m = /^(\d*),(\d*)$/.exec(v);
    if (m && m[2].length > 2) v = m[1] + "," + m[2].slice(0, 2);
    if (v !== input.value) input.value = v;
  }

  function handleInput(e) {
    var t = e.target;
    var id = t.getAttribute && t.getAttribute("data-f");
    var f = id && Produtos.field(id);
    if (!f) return;
    if (f.type === "money" && !e.isComposing) mascarar(t, e.inputType || "");
    if (f.type === "decimal") soDecimal(t);
    if (f.type === "text") {
      // o nome é uma linha só: uma quebra colada vira espaço
      if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/\s*[\r\n]+\s*/g, " ");
      crescer(t);
    }
    Sheet.set(id, t.value);
    sync();
  }

  // O campo do nome cresce pra baixo quando o nome não cabe numa linha (no
  // celular, quase sempre) e volta a uma linha quando cabe.
  function crescer(t) {
    t.style.height = "auto";
    t.style.height = t.scrollHeight + "px";
  }

  function crescerTodos() {
    Array.prototype.forEach.call(root.querySelectorAll("textarea[data-f]"), crescer);
  }

  // o por dia / por semana / por mês
  function handleChange(e) {
    var t = e.target;
    var key = t.getAttribute && t.getAttribute("data-periodo");
    if (!key || !t.checked) return;
    Sheet.set(Produtos.byKey(key).campos.periodo.id, t.value);
    sync();
  }

  function handleFocus(e) {
    focado = (e.target.getAttribute && e.target.getAttribute("data-f")) || null;
  }

  // Ao sair do campo, o número se completa: no dinheiro, "1.200" vira
  // "1.200,00"; nas horas e nos anos, "0,50" vira "0,5". E aí o erro do
  // zero pode aparecer.
  function handleBlur(e) {
    var t = e.target;
    var id = t.getAttribute && t.getAttribute("data-f");
    var f = id && Produtos.field(id);
    focado = null;
    if (!f) return;
    var n = f.type === "text" ? null : Parse.money(t.value);
    if (n !== null && f.type === "money") t.value = Format.plain(n);
    if (n !== null && f.type === "decimal") t.value = Format.decimal(n);
    Sheet.set(id, t.value);
    sync();
  }

  // No celular, o "Próximo" do teclado leva pro campo seguinte (do I ao III,
  // e do Produto 1 pro Produto 2); no último, fecha o teclado.
  function handleKey(e) {
    if (e.key !== "Enter" || !e.target.getAttribute || !e.target.getAttribute("data-f")) return;
    e.preventDefault();
    var campos = Array.prototype.slice.call(root.querySelectorAll("[data-f]"));
    var next = campos[campos.indexOf(e.target) + 1];
    if (next) next.focus();
    else e.target.blur();
  }

  /* ============ API ============ */
  function render() {
    root.innerHTML = cardHTML(Produtos.list[0], 0) +
      '<div class="prods__vs" aria-hidden="true"><span>×</span></div>' +
      cardHTML(Produtos.list[1], 1);
    compareBox.innerHTML = compareHTML();
    Icons.mount(root);
    Icons.mount(compareBox);
    crescerTodos();
    sync();
  }

  function mount(prods, compare) {
    root = prods;
    compareBox = compare;
    render();
    root.addEventListener("input", handleInput);
    root.addEventListener("change", handleChange);
    root.addEventListener("focusin", handleFocus);
    root.addEventListener("focusout", handleBlur);
    root.addEventListener("keydown", handleKey);
    // a largura do campo do nome muda ao virar o celular, mudar o tamanho da
    // janela ou quando a fonte termina de carregar: a altura acompanha
    var quadroPedido = false;
    global.addEventListener("resize", function () {
      if (quadroPedido) return;
      quadroPedido = true;
      requestAnimationFrame(function () { quadroPedido = false; crescerTodos(); });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(crescerTodos);
  }

  global.CalcView = {
    mount: mount,
    render: render,
    setStatus: setStatus
  };
})(window);
