// A calculadora só abre quando alguém entra (session.js): cada conta tem os
// seus produtos, guardados no banco e neste navegador.
window.Session.ready(function (user) {
  "use strict";

  var Sheet = window.Sheet;
  var View = window.CalcView;
  var Sync = window.Sync;

  Sheet.open(user.id);

  function el(id) { return document.getElementById(id); }

  // o tema, o vidro e os ícones animados ficam no ui.js
  var semAnimacao = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ a calculadora ============ */
  View.mount(el("c-prods"), el("c-compare"));

  // o que está no banco, quando é mais novo que o deste navegador, entra no
  // lugar e a tela se redesenha
  Sync.start(user.id, window.Session.fullName, View.render, View.setStatus);

  /* ============ apagar ============ */
  // Tira tudo o que o aluno escreveu (aqui e no banco): se já tem alguma
  // coisa, pergunta antes.
  el("btn-clear").addEventListener("click", function () {
    if (Sheet.started() && !window.confirm("Apagar os dois produtos e começar de novo? O que você escreveu sai da sua conta também.")) return;
    Sheet.reset();
    View.render();
    window.scrollTo({ top: 0, behavior: semAnimacao ? "auto" : "smooth" });
  });
});
