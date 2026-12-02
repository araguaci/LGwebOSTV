// Núcleo da Querência: estado, render, navegação pelo controle e ações.
// As linhas da tela NÃO ficam aqui: cada uma é registrada com Querencia.registerRow
// (as padrão em js/rows.js, integrações em js/integrations/). Ver docs/ARQUITETURA.md.
//
// ES5 de propósito: o navegador das TVs webOS 4 é Chromium 53.

(function () {
  var cfg = window.MENU_CONFIG;
  var FAVS_KEY = "querencia.favoritos";

  var KEY = {
    LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, OK: 13, BACK: 461,
    RED: 403, GREEN: 404, YELLOW: 405, BLUE: 406
  };

  var providers = [];     // linhas registradas: { id, titulo, ordem, tipo, itens(ctx) }
  var actions = {};       // tipo de ação -> function(item, ctx) => Promise
  var cache = {};         // id da linha -> últimos itens (para linhas assíncronas)
  var itemIndex = {};     // id do item -> item (para favoritos vindos de integrações)
  var installed = null;   // id -> launchPoint da TV (null = não foi possível listar)
  var rows = [];          // linhas montadas e visíveis
  var focus = { row: 0, col: 0 };
  var lastCol = {};       // coluna lembrada por id de linha
  var rowsEl;
  var renderPending = false;
  var UNPIN_CONFIRM_MS = 3000;
  var pendingUnpin = null; // { id, until }: first red press on a favorite

  // ---------- utilidades ----------

  // webOS antigos (Chromium < 41) não têm Element.closest
  function closestTile(el) {
    while (el && el !== rowsEl) {
      if (el.classList && el.classList.contains("tile")) return el;
      el = el.parentNode;
    }
    return null;
  }

  function storageGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }

  function storageSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* sem storage */ }
  }

  var toastTimer;
  function toast(msg, ms) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, ms || 2200);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function findConfigItem(id) {
    var all = cfg.favoritos.concat(cfg.links || [], cfg.entradas, cfg.sistema);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  // Item a partir de um id: junta config, o que a TV informa e itens de integrações.
  function toItem(id) {
    if (itemIndex[id] && !findConfigItem(id) && !(installed && installed[id])) {
      return itemIndex[id];
    }
    var c = findConfigItem(id) || {};
    var lp = installed && installed[id];
    return normalize({
      id: id,
      url: c.url,
      icone: c.icone,
      nome: c.nome || (lp && lp.title) || id,
      cor: c.cor,
      imagem: lp && (lp.largeIcon || lp.mediumLargeIcon || lp.icon) || ""
    });
  }

  // Formato único de item. Ver docs/ARQUITETURA.md (Item).
  function normalize(it) {
    var acao = it.acao;
    if (!acao) acao = it.url ? { tipo: "url", url: it.url } : { tipo: "app", id: it.id };
    return {
      id: it.id,
      nome: it.nome || it.id,
      icone: it.icone || "",
      imagem: it.imagem || "",
      cor: it.cor || "#FF7F50",
      legenda: it.legenda || "",
      fixavel: it.fixavel !== false,
      acao: acao
    };
  }

  function isAvailable(id) {
    if (id.indexOf("link:") === 0 || itemIndex[id]) return true;
    return !installed || !!installed[id];
  }

  function favoriteIds() {
    var defaults = cfg.favoritos.map(function (f) { return f.id; });
    // An empty saved list falls back to the config, so the row never vanishes.
    var saved = storageGet(FAVS_KEY, null);
    return saved && saved.length ? saved : defaults;
  }

  function context() {
    return {
      cfg: cfg,
      installed: installed,
      isAvailable: isAvailable,
      toItem: toItem,
      favoriteIds: favoriteIds,
      isTV: window.Luna.isTV
    };
  }

  // ---------- montagem das linhas ----------

  function hiddenRows() {
    var map = {};
    (cfg.linhasOcultas || []).forEach(function (id) { map[id] = true; });
    return map;
  }

  // Pede os itens a cada linha. Linhas síncronas entram já; as que devolvem
  // Promise usam o último resultado e redesenham quando chegarem.
  function collect() {
    var ctx = context();
    var hidden = hiddenRows();
    providers.forEach(function (p) {
      if (hidden[p.id]) { cache[p.id] = []; return; }
      var res;
      try { res = p.itens(ctx); } catch (e) { res = []; logError(p.id, e); }
      if (res && typeof res.then === "function") {
        res.then(function (list) {
          cache[p.id] = (list || []).map(normalize);
          scheduleRender();
        }, function (e) { logError(p.id, e); });
      } else {
        cache[p.id] = (res || []).map(normalize);
      }
    });
  }

  function logError(id, e) {
    if (window.console) console.error("[Querência] linha " + id + ":", e);
  }

  function buildRows() {
    itemIndex = {};
    providers.forEach(function (p) {
      (cache[p.id] || []).forEach(function (it) { itemIndex[it.id] = it; });
    });
    rows = providers
      .map(function (p) { return { id: p.id, titulo: p.titulo, tipo: p.tipo, itens: cache[p.id] || [] }; })
      .filter(function (r) { return r.itens.length > 0; });
  }

  function scheduleRender() {
    if (renderPending) return;
    renderPending = true;
    setTimeout(function () {
      renderPending = false;
      render();
    }, 0);
  }

  function render() {
    // guarda o foco por id (linha e item) para não pular quando uma linha chega depois
    var cur = current();
    var curRow = rows[focus.row] && rows[focus.row].id;

    buildRows();

    var favs = favoriteIds();
    var html = rows.map(function (row, r) {
      var tiles = row.itens.map(function (it, c) {
        var favMark = row.tipo !== "favoritos" && favs.indexOf(it.id) >= 0
          ? '<span class="pin">★</span>' : "";
        var inner = it.icone ? window.menuIconSvg(it.icone)
          : it.imagem ? '<img src="' + escapeHtml(it.imagem) + '" alt="" onerror="this.remove()">'
          : "";
        return '<div class="tile" data-r="' + r + '" data-c="' + c + '" style="--tile:' + escapeHtml(it.cor) + '">' +
                 favMark +
                 '<div class="art">' + inner + '<span class="letter">' + escapeHtml(it.nome.charAt(0)) + '</span></div>' +
                 '<div class="name">' + escapeHtml(it.nome) + '</div>' +
                 (it.legenda ? '<div class="appid">' + escapeHtml(it.legenda) + '</div>' : "") +
               '</div>';
      }).join("");
      return '<section class="row" data-r="' + r + '">' +
               '<h2>' + escapeHtml(row.titulo) + '</h2>' +
               '<div class="track">' + tiles + '</div>' +
             '</section>';
    }).join("");

    rowsEl.innerHTML = html || '<p class="empty">Nenhum app encontrado.</p>';
    restoreFocus(curRow, cur && cur.id);
    applyFocus();
  }

  // ---------- foco e navegação ----------

  function restoreFocus(rowId, itemId) {
    if (!rows.length) return;
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].id !== rowId) continue;
      focus.row = r;
      for (var c = 0; c < rows[r].itens.length; c++) {
        if (rows[r].itens[c].id === itemId) { focus.col = c; return; }
      }
      break;
    }
    focus.row = Math.max(0, Math.min(focus.row, rows.length - 1));
    focus.col = Math.max(0, Math.min(focus.col, rows[focus.row].itens.length - 1));
  }

  function tileEl(r, c) {
    return rowsEl.querySelector('.tile[data-r="' + r + '"][data-c="' + c + '"]');
  }

  function applyFocus() {
    var prev = rowsEl.querySelector(".tile.focused");
    if (prev) prev.classList.remove("focused");
    var el = tileEl(focus.row, focus.col);
    if (!el) return;
    el.classList.add("focused");

    // rolagem horizontal da linha: mantém o bloco focado visível
    var track = el.parentNode;
    var offset = Math.max(0, el.offsetLeft - 120);
    track.style.transform = "translateX(" + (-offset) + "px)";

    // rolagem vertical: linha focada perto do topo
    var section = track.parentNode;
    rowsEl.style.transform = "translateY(" + (-Math.max(0, section.offsetTop - 40)) + "px)";

    lastCol[rows[focus.row].id] = focus.col;
  }

  function move(dRow, dCol) {
    if (!rows.length) return;
    if (dCol) {
      focus.col = Math.max(0, Math.min(focus.col + dCol, rows[focus.row].itens.length - 1));
    }
    if (dRow) {
      var nr = focus.row + dRow;
      if (nr < 0 || nr >= rows.length) return;
      focus.row = nr;
      focus.col = Math.min(lastCol[rows[nr].id] || 0, rows[nr].itens.length - 1);
    }
    applyFocus();
  }

  function current() {
    return rows[focus.row] && rows[focus.row].itens[focus.col];
  }

  // ---------- ações ----------

  function open(item) {
    if (!item) return;
    var handler = actions[item.acao.tipo];
    if (!handler) {
      toast("Ação desconhecida: " + item.acao.tipo);
      return;
    }
    Promise.resolve()
      .then(function () { return handler(item, context()); })
      .catch(function (err) {
        toast("Não foi possível abrir " + item.nome + ": " + (err && err.message || err));
      });
  }

  function simulated(item, alvo) {
    toast("Simulação: abriria " + item.nome + " (" + alvo + ")");
    return Promise.resolve();
  }

  actions.app = function (item) {
    var id = item.acao.id || item.id;
    if (!window.Luna.isTV) return simulated(item, id);
    return window.Luna.launch(id, item.acao.params);
  };

  actions.url = function (item) {
    if (!window.Luna.isTV) return simulated(item, item.acao.url);
    return window.Luna.openUrl(item.acao.url);
  };

  function togglePin() {
    var item = current();
    if (!item) return;
    if (!item.fixavel) {
      toast(item.nome + " não pode ser fixado");
      return;
    }
    var favs = favoriteIds();
    var i = favs.indexOf(item.id);
    if (i >= 0) {
      // Removing needs a second press on the same item within UNPIN_CONFIRM_MS.
      var now = Date.now();
      if (!pendingUnpin || pendingUnpin.id !== item.id || now > pendingUnpin.until) {
        pendingUnpin = { id: item.id, until: now + UNPIN_CONFIRM_MS };
        toast("Aperte o vermelho de novo para tirar " + item.nome, UNPIN_CONFIRM_MS);
        return;
      }
      pendingUnpin = null;
      favs.splice(i, 1);
      toast(item.nome + " removido dos favoritos");
    } else {
      favs.push(item.id);
      toast(item.nome + " fixado nos favoritos");
    }
    storageSet(FAVS_KEY, favs);
    refresh();
  }

  function moveFavorite(dir) {
    if (rows[focus.row].tipo !== "favoritos") {
      toast("Só dá para reordenar na linha Favoritos");
      return;
    }
    var visible = rows[focus.row].itens.map(function (it) { return it.id; });
    var j = focus.col + dir;
    if (j < 0 || j >= visible.length) return;
    var tmp = visible[focus.col];
    visible[focus.col] = visible[j];
    visible[j] = tmp;
    // mantém no fim os favoritos salvos que não estão disponíveis agora
    var rest = favoriteIds().filter(function (id) { return visible.indexOf(id) < 0; });
    storageSet(FAVS_KEY, visible.concat(rest));
    focus.col = j;
    refresh();
  }

  function goHomeOrExit() {
    if (focus.row !== 0 || focus.col !== 0) {
      focus.row = 0;
      focus.col = 0;
      applyFocus();
    } else {
      window.close();
    }
  }

  // ---------- dados ----------

  function loadInstalled() {
    if (!window.Luna.isTV) {
      installed = null;
      return Promise.resolve();
    }
    return window.Luna.listApps().then(function (list) {
      installed = {};
      list.forEach(function (lp) { installed[lp.id] = lp; });
    }).catch(function () {
      installed = null; // sem permissão para listar: usa só o config
    });
  }

  function refresh() {
    collect();
    render();
  }

  function reload() {
    return loadInstalled().then(refresh);
  }

  // ---------- eventos ----------

  function bindEvents() {
    // A held key repeats keydown; each red press must be a fresh press.
    var redHeld = false;
    document.addEventListener("keyup", function (e) {
      if (e.keyCode === KEY.RED || e.keyCode === 82) redHeld = false;
    });
    window.addEventListener("blur", function () { redHeld = false; });

    document.addEventListener("keydown", function (e) {
      if (e.keyCode === KEY.RED || e.keyCode === 82) {
        if (e.repeat || redHeld) { e.preventDefault(); return; }
        redHeld = true;
      }
      switch (e.keyCode) {
        case KEY.LEFT: move(0, -1); break;
        case KEY.RIGHT: move(0, 1); break;
        case KEY.UP: move(-1, 0); break;
        case KEY.DOWN: move(1, 0); break;
        case KEY.OK: open(current()); break;
        case KEY.BACK: case 8: case 27: goHomeOrExit(); break;
        case KEY.RED: case 82: togglePin(); break;          // R no teclado do PC
        case KEY.GREEN: case 71: moveFavorite(-1); break;   // G
        case KEY.YELLOW: case 89: moveFavorite(1); break;   // Y
        case KEY.BLUE: case 66: reload().then(function () { toast("Lista atualizada"); }); break; // B
        default: return;
      }
      e.preventDefault();
    });

    // Ponteiro do Magic Remote / mouse
    rowsEl.addEventListener("mouseover", function (e) {
      var t = closestTile(e.target);
      if (!t) return;
      var r = +t.getAttribute("data-r"), c = +t.getAttribute("data-c");
      if (r === focus.row && c === focus.col) return;
      focus.row = r;
      focus.col = c;
      applyFocus();
    });
    rowsEl.addEventListener("click", function (e) {
      if (closestTile(e.target)) open(current());
    });

    // Reaberto (ex.: atalho de número no controle) com o app já em memória
    document.addEventListener("webOSRelaunch", function () {
      focus.row = 0;
      focus.col = 0;
      reload();
    });

    // Ao voltar para o menu, atualiza a lista (app instalado/removido)
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) reload();
    });
  }

  // ---------- relógio ----------

  function tick() {
    var now = new Date();
    document.getElementById("time").textContent =
      now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    var d = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    document.getElementById("date").textContent = d.charAt(0).toUpperCase() + d.slice(1);
  }

  // ---------- API pública ----------

  window.Querencia = {
    version: window.MENU_VERSION || "dev",

    // Registra uma linha. itens(ctx) devolve um array de itens ou uma Promise dele.
    registerRow: function (p) {
      if (!p || !p.id || typeof p.itens !== "function") {
        throw new Error("registerRow: precisa de id e itens()");
      }
      providers = providers.filter(function (x) { return x.id !== p.id; });
      providers.push({
        id: p.id,
        titulo: p.titulo || p.id,
        ordem: typeof p.ordem === "number" ? p.ordem : 100,
        tipo: p.tipo || "",
        itens: p.itens
      });
      providers.sort(function (a, b) { return a.ordem - b.ordem; });
      if (rowsEl) refresh();
    },

    // Registra um tipo de ação para itens com acao.tipo === tipo.
    registerAction: function (tipo, fn) {
      actions[tipo] = fn;
    },

    toast: toast,
    refresh: refresh,
    reload: reload,

    start: function () {
      rowsEl = document.getElementById("rows");
      var v = document.getElementById("version");
      if (v) v.textContent = "v" + this.version;
      bindEvents();
      tick();
      setInterval(tick, 15000);
      // primeira pintura imediata com o config, depois completa com a lista real
      refresh();
      reload();
    }
  };
})();
