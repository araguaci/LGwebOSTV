// Linhas padrão da Querência. "ordem" define a posição (menor = mais acima).
// Integrações usam a mesma chamada; ver js/integrations/exemplo.js.

(function () {
  var M = window.Querencia;

  function ids(list) {
    return (list || []).map(function (x) { return x.id; });
  }

  M.registerRow({
    id: "favoritos",
    titulo: "Favoritos",
    tipo: "favoritos",
    ordem: 10,
    itens: function (ctx) {
      return ctx.favoriteIds().filter(ctx.isAvailable).map(ctx.toItem);
    }
  });

  M.registerRow({
    id: "sites",
    titulo: "Sites",
    ordem: 20,
    itens: function (ctx) {
      return ids(ctx.cfg.links).map(ctx.toItem);
    }
  });

  M.registerRow({
    id: "entradas",
    titulo: "Entradas",
    ordem: 30,
    itens: function (ctx) {
      return ids(ctx.cfg.entradas).filter(ctx.isAvailable).map(ctx.toItem);
    }
  });

  M.registerRow({
    id: "sistema",
    titulo: "Sistema",
    ordem: 40,
    itens: function (ctx) {
      return ids(ctx.cfg.sistema).filter(ctx.isAvailable).map(ctx.toItem);
    }
  });

  // Tudo que a TV informa, menos o que já aparece em outras linhas e o que está em "ocultar".
  M.registerRow({
    id: "todos",
    titulo: "Todos os apps",
    ordem: 90,
    itens: function (ctx) {
      if (!ctx.installed) return [];
      var hidden = {};
      ctx.cfg.ocultar.concat(ids(ctx.cfg.entradas), ids(ctx.cfg.sistema))
        .forEach(function (id) { hidden[id] = true; });

      return Object.keys(ctx.installed)
        .filter(function (id) { return !hidden[id]; })
        .map(function (id) {
          var it = ctx.toItem(id);
          it.legenda = id;
          return it;
        })
        .sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); });
    }
  });
})();
