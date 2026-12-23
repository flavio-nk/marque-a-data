// Página inicial (site de divulgação): preço do painel Vendas, "Entrar"/"Meus convites",
// venda aberta ou fechada, abas dos tipos de evento e passagem para o aplicativo.
(function () {
  var site = document.getElementById('site');
  if (!site) return;
  var root = document.documentElement;

  // abas "Para cada evento" (teclado: setas, Home, End)
  var abas = [].slice.call(site.querySelectorAll('[role="tab"]'));
  function escolhe(aba, foco) {
    abas.forEach(function (a) {
      var on = a === aba;
      a.setAttribute('aria-selected', on ? 'true' : 'false');
      a.tabIndex = on ? 0 : -1;
      var painel = document.getElementById(a.getAttribute('aria-controls'));
      if (painel) painel.hidden = !on;
    });
    if (foco) aba.focus();
  }
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { escolhe(a); });
    a.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      escolhe(abas[(j + abas.length) % abas.length], true);
    });
  });

  // conta, preço e venda aberta/fechada vêm do mesmo lugar que o aplicativo usa
  fetch('/api/auth?action=me', { credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (me) {
      if (!me) return;
      var info = me.site || {};
      var logado = !!me.logged;
      [].forEach.call(site.querySelectorAll('[data-entrar]'), function (a) { if (logado) a.textContent = 'Meus convites'; });
      [].forEach.call(site.querySelectorAll('[data-preco]'), function (el) { el.textContent = info.priceLabel || 'Em breve'; });
      var aberto = !!info.open || logado;
      site.classList.toggle('fechado', !aberto);
    })
    .catch(function () { /* sem resposta: a página continua com os botões padrão */ });

  // o aplicativo assume quando o endereço vira uma rota (#/Main, #/Novo…)
  window.addEventListener('hashchange', function () {
    if (/^#\/./.test(window.location.hash)) root.classList.remove('site');
  });
})();
