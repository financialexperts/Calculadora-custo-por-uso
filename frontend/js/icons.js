(function (global) {
  "use strict";

  // Os ícones da tela, todos de traço numa grade de 24×24 (os mesmos do
  // Milionário em 3 passos, mais os desta calculadora). A cor vem do texto em
  // volta (currentColor). As peças com classe (ico-coin, ico-beam…) são as
  // que se mexem na animação de cada ícone (styles.css, "Ícones animados").
  // pathLength="1" deixa o traço "se desenhar" sem precisar medir o caminho.
  var PATHS = {
    // a calculadora: a etiqueta de preço
    etiqueta: '<g class="ico-tag"><path d="M3.5 12.4V4.8a1.3 1.3 0 0 1 1.3-1.3h7.6l8.1 8.1a1.3 1.3 0 0 1 0 1.8l-7 7a1.3 1.3 0 0 1-1.8 0z"/><circle cx="8.2" cy="8.2" r="1.5"/></g>',

    // os 2 produtos: o 1 (caro) é a pilha de moedas; o 2 (barato), uma moeda só
    moedas: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    moeda: '<g class="ico-flip"><circle cx="12" cy="12" r="8.5"/><path class="ico-thin" d="M14 9.7c-.4-.7-1.1-1-1.9-1-1.1 0-1.9.6-1.9 1.4 0 2 4 1.1 4 3.1 0 .9-.9 1.5-2.1 1.5-.9 0-1.7-.4-2.1-1M12 7.4v1.3M12 15.3v1.3"/></g>',

    // o I, o II e o III, e o resultado
    relogio: '<circle cx="12" cy="12" r="9"/><path class="ico-hands" d="M12 7v5l3 2"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/><path class="ico-pips" d="M8 13.6h.01M12 13.6h.01M16 13.6h.01M8 17.2h.01M12 17.2h.01"/>',
    calculadora: '<rect x="5" y="2.5" width="14" height="19" rx="2.2"/><rect x="8" y="5.5" width="8" height="3.8" rx=".8"/><path class="ico-keys" d="M8.8 13h.01M12 13h.01M15.2 13h.01M8.8 16.6h.01M12 16.6h.01M15.2 16.6h.01"/>',

    // a comparação: a balança, e a lâmpada da lição
    balanca: '<path d="M12 4.6v15.9M8 20.5h8"/><circle cx="12" cy="3.6" r="1"/>' +
      '<g class="ico-beam"><path d="M4.2 7h15.6"/><path class="ico-thin" d="M4.2 7 2 12.6M4.2 7l2.2 5.6M19.8 7 17.6 12.6M19.8 7l2.2 5.6"/>' +
      '<path d="M1.6 12.6h5.2a2.6 2.6 0 0 1-5.2 0zM17.2 12.6h5.2a2.6 2.6 0 0 1-5.2 0z"/></g>',
    lampada: '<path d="M9.3 17.6h5.4M10.2 20.6h3.6"/><path d="M12 3.4a5.9 5.9 0 0 0-3.5 10.6c.6.5 1 1.1 1 1.9v.2h5v-.2c0-.8.4-1.4 1-1.9A5.9 5.9 0 0 0 12 3.4z"/>' +
      '<path class="ico-rays ico-thin" d="M12 .9v.01M4.6 4.1l.01.01M19.4 4.1l-.01.01M1.9 10.2h.01M22.1 10.2h-.01"/>',

    // o salvar e os botões
    conferir: '<circle cx="12" cy="12" r="9"/><path class="ico-line" pathLength="1" d="M7.8 12.4l2.9 2.9 5.5-6"/>',
    alerta: '<path d="M12 3.5 21.5 20h-19z"/><path class="ico-mark" d="M12 9.8v4.6M12 17.1h.01"/>',
    lixeira: '<path d="M4 6.5h16"/><path class="ico-lid" d="M9.5 6.5V4h5v2.5"/><path d="M6 6.5l1 14h10l1-14"/><path d="M10 10.5v6M14 10.5v6"/>'
  };

  function svg(name) {
    return '<svg class="ico ico--' + name + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (PATHS[name] || "") + "</svg>";
  }

  // o ícone dentro de um quadrinho colorido; tone = a cor (green, blue,
  // amber…); extra = classes a mais (tamanho…)
  function tile(name, tone, extra) {
    return '<span class="itile itile--' + (tone || "neutral") + (extra ? " " + extra : "") + '" aria-hidden="true">' +
      svg(name) + "</span>";
  }

  // Os ícones fixos da página são marcados com data-icon="nome" e
  // desenhados aqui, pra os desenhos ficarem num lugar só.
  function mount(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll("[data-icon]"), function (el) {
      el.innerHTML = svg(el.getAttribute("data-icon"));
      el.setAttribute("aria-hidden", "true");
    });
  }

  global.Icons = {
    svg: svg,
    tile: tile,
    mount: mount
  };
})(window);
