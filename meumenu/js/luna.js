// Ponte mínima para os serviços Luna do webOS (o mesmo que o webOSTV.js faz por baixo),
// sem precisar baixar biblioteca nenhuma. No navegador do PC cai no modo simulação.

(function () {
  var isTV = typeof window.PalmServiceBridge !== "undefined";

  function request(uri, params) {
    return new Promise(function (resolve, reject) {
      if (!isTV) {
        reject(new Error("Fora da TV (PalmServiceBridge indisponível)"));
        return;
      }
      var bridge = new window.PalmServiceBridge();
      var timer = setTimeout(function () {
        reject(new Error("Tempo esgotado: " + uri));
      }, 8000);
      bridge.onservicecallback = function (msg) {
        clearTimeout(timer);
        var res;
        try { res = JSON.parse(msg); } catch (e) { reject(e); return; }
        if (res.returnValue === false) {
          reject(new Error(res.errorText || ("Erro em " + uri)));
        } else {
          resolve(res);
        }
      };
      bridge.call(uri, JSON.stringify(params || {}));
    });
  }

  window.Luna = {
    isTV: isTV,

    launch: function (appId, params) {
      return request("luna://com.webos.applicationManager/launch", { id: appId, params: params || {} });
    },

    openUrl: function (url) {
      return this.launch("com.webos.app.browser", { target: url });
    },

    // Lista o que aparece no launcher da LG (apps + entradas).
    listApps: function () {
      return request("luna://com.webos.applicationManager/listLaunchPoints", {})
        .then(function (res) { return res.launchPoints || []; });
    }
  };
})();
