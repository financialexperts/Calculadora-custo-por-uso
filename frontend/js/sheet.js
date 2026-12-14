(function (global) {
  "use strict";

  var Produtos = global.Produtos;

  // O estado da calculadora: o que o aluno escreveu em cada campo dos 2
  // produtos. Não toca no DOM e não faz conta nenhuma: só guarda o que o
  // aluno escreve (o custo por hora sai disso, no produtos.js, e não fica
  // guardado). Aqui ficam também o que já foi preenchido e o guardar no
  // navegador; o guardar no banco é o sync.js.
  //
  // data:    { id do campo (produtos.js): o texto, do jeito que o aluno
  //          escreveu }. Campo vazio não fica guardado (nem o período "por
  //          dia", que é o padrão).
  // savedAt: quando mudou pela última vez (ISO), pra saber qual é a mais
  //          nova: a deste navegador ou a do banco (sync.js).
  var data = {};
  var savedAt = null;
  var touched = false;   // o aluno já mexeu desde que a página abriu
  var listeners = [];

  // Tudo fica guardado no navegador, separado por conta ("custo-por-uso:" e
  // o id de quem entrou). O open() escolhe a conta.
  var BASE = "custo-por-uso";
  var KEY = BASE;

  function get(id) { return data[id] || ""; }
  function filled(id) { return get(id).trim() !== ""; }

  // o período do II de um produto ("dia", "semana" ou "mes")
  function periodo(key) {
    var f = Produtos.byKey(key).campos.periodo;
    return get(f.id) || f.padrao;
  }

  // o que serve de um texto guardado: só os campos que existem, no tamanho
  // de cada um (e, no período, só um que existe)
  function clean(src) {
    var out = {};
    if (!src || typeof src !== "object") return out;
    Produtos.storedIds().forEach(function (id) {
      var v = src[id];
      if (typeof v !== "string" && typeof v !== "number") return;
      var f = Produtos.field(id);
      v = String(v).slice(0, f.max);
      if (f.type === "choice" && (!Produtos.periodo(v) || v === f.padrao)) return;
      if (v.trim()) out[id] = v;
    });
    return out;
  }

  function changed() {
    savedAt = new Date().toISOString();
    save();
    listeners.forEach(function (fn) { fn(); });
  }

  /* ============ mudanças ============ */
  // muda um campo (o texto do jeito que o aluno escreveu)
  function set(id, value) {
    var f = Produtos.field(id);
    if (!f) return;
    var v = String(value == null ? "" : value).slice(0, f.max);
    if (f.type === "choice" && v === f.padrao) v = "";
    if (v === get(id)) return;
    if (v.trim()) data[id] = v;
    else delete data[id];
    touched = true;
    changed();
  }

  function reset() {
    data = {};
    touched = true;
    changed();
  }

  // o que veio do banco, mais novo que o deste navegador (sync.js)
  function replace(src, when) {
    data = clean(src);
    savedAt = when || null;
    save();
  }

  // avisa (o sync.js) a cada mudança
  function onChange(fn) { listeners.push(fn); }

  /* ============ o que já foi preenchido ============ */
  // os 3 campos da conta (I, II e III) de um produto
  function progressOf(key) {
    var ids = Produtos.byKey(key).conta.map(function (f) { return f.id; });
    var n = ids.filter(filled).length;
    return { filled: n, total: ids.length };
  }

  // já tem alguma coisa escrita? (pra perguntar antes de apagar tudo)
  function started() { return Produtos.storedIds().some(filled); }

  /* ============ guardar no navegador ============ */
  // Pode não ter como guardar (janela anônima, navegador que bloqueia): aí a
  // calculadora funciona igual, só não lembra depois de recarregar (a não
  // ser que esteja no banco).
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ data: data, savedAt: savedAt }));
    } catch (err) {}
  }

  function load() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (err) { saved = null; }
    if (!saved || typeof saved !== "object") return;
    data = clean(saved.data);
    savedAt = typeof saved.savedAt === "string" && !isNaN(Date.parse(saved.savedAt)) ? saved.savedAt : null;
  }

  function open(userId) {
    KEY = BASE + ":" + userId;
    data = {};
    savedAt = null;
    touched = false;
    load();
  }

  global.Sheet = {
    open: open,
    get: get,
    filled: filled,
    periodo: periodo,
    set: set,
    reset: reset,
    replace: replace,
    onChange: onChange,
    progressOf: progressOf,
    started: started,
    touched: function () { return touched; },
    snapshot: function () { return { data: data, savedAt: savedAt }; }
  };
})(window);
