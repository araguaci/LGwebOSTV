// Ícones da Querência no traço Artes do Sul (linha 1.8, cantos arredondados).
// Use a chave em "icone" no config.js. A cor vem do CSS (currentColor).

window.MENU_ICONS = {
  tv: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 3l4 4 4-4"/><path d="M8 22h8"/>',
  play: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" class="fill"/>',
  filme: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/>',
  prime: '<circle cx="12" cy="10.5" r="7"/><path d="M10.5 8v5l4-2.5z" class="fill"/><path d="M5 20.5c4.5 1.8 9.5 1.8 14 0M17 19l2 1.5-2.3.9"/>',
  estrela: '<path d="M12 3l2.2 5.6L20 9.5l-4.5 3.8L17 19l-5-3.2L7 19l1.5-5.7L4 9.5l5.8-.9z"/><path d="M19 3v4M17 5h4"/>',
  musica: '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.8 9 .7M8 12.6c2.5-.7 5.3-.5 7.4.7M8.6 15.4c2-.5 4-.3 5.6.5"/>',
  hdmi: '<path d="M3 8h18v5l-3 3H6l-3-3z"/><path d="M7 11h10"/>',
  globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  pasta: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M10.5 10.5v4l3.5-2z" class="fill"/>',
  ajustes: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  folha: '<path d="M5 19C5 11 10 5 20 5c0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l10-4"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6.5 12h4M6.5 15h4M6.5 18h4"/>'
};

window.menuIconSvg = function (key) {
  var body = window.MENU_ICONS[key];
  if (!body) return "";
  return '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
         'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
};
