// Integração de exemplo: modelo para novas linhas e ações.
//
// Para ativar, descomente a linha deste arquivo em index.html.
// Para criar a sua, copie este arquivo para js/integrations/<nome>.js e
// adicione o <script> em index.html antes de js/main.js.
// Guia completo: docs/INTEGRACOES.md

(function () {
  var M = window.Querencia;

  // 1) Uma ação nova. Itens com acao.tipo === "aviso" chamam esta função.
  //    Deve devolver uma Promise (ou nada). Erros viram aviso na tela.
  M.registerAction("aviso", function (item) {
    M.toast(item.acao.texto);
  });

  // 2) Uma linha nova. itens() pode devolver um array ou uma Promise
  //    (ex.: buscar dados de uma API). Linhas sem itens não aparecem.
  M.registerRow({
    id: "exemplo",
    titulo: "Exemplo",
    ordem: 25, // entre Sites (20) e Entradas (30)
    itens: function () {
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve([
            {
              id: "exemplo:ola",
              nome: "Olá",
              icone: "estrela",
              cor: "#e6c458",
              legenda: "linha carregada depois",
              acao: { tipo: "aviso", texto: "Olá da integração de exemplo!" }
            },
            {
              id: "exemplo:site",
              nome: "Artes do Sul",
              icone: "globo",
              cor: "#38bdf8",
              acao: { tipo: "url", url: "https://artesdosul.com/" }
            }
          ]);
        }, 800);
      });
    }
  });
})();
