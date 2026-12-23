// Página inicial (site de divulgação): decide, antes de desenhar a página, se o endereço é o site
// ou o aplicativo. O site é a raiz "/" sem rota ("#/…"); âncoras como "#precos" continuam no site.
(function () {
  var l = window.location;
  // a antiga página de venda (/criar e #/Criar) agora é a página inicial
  if (/^\/criar\/?$/.test(l.pathname) || /^#\/Criar(\?|$)/.test(l.hash)) { l.replace('/'); return; }
  if (l.pathname === '/' && !/^#\/./.test(l.hash)) document.documentElement.classList.add('site');
})();
