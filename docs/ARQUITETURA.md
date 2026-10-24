# Arquitetura

A Querência é uma página web empacotada como app webOS (`type: "web"`). Não há
build nem dependências: os arquivos de `querencia/` vão para a TV como estão.

## Restrições que guiam o código

- **ES5, sem módulos:** TVs com webOS 4 usam Chromium 53. Nada de `let`/`const`,
  arrow functions, `class`, `Element.closest` ou `inset` no CSS. Os scripts de
  `scripts/` rodam no PC e podem usar JS moderno.
- **Leve:** sem fontes externas, sombras pesadas ou blur. Animações só em
  `transform`.
- **Tela fixa 1920x1080:** declarada em `appinfo.json` (`resolution`).
- **Funciona offline:** nada é baixado da internet, exceto o que uma integração
  decidir buscar.

## Ordem de carregamento

Definida em `index.html`. Cada arquivo publica algo em `window` para o próximo:

| Arquivo | Publica | Papel |
|---|---|---|
| `js/version.js` | `MENU_VERSION` | versão gerada |
| `js/icons.js` | `MENU_ICONS`, `menuIconSvg()` | ícones SVG |
| `js/config.js` | `MENU_CONFIG` | escolhas do usuário |
| `js/luna.js` | `Luna` | ponte com os serviços da TV |
| `js/core.js` | `Querencia` | núcleo e API |
| `js/rows.js` | (registra linhas) | linhas padrão |
| `js/integrations/*.js` | (registra linhas/ações) | extensões |
| `js/main.js` | `Querencia.start()` | início |

## Fluxo

```
start()
  ├─ refresh()            pinta já, só com o config
  └─ reload()
       ├─ Luna.listApps() mapa de apps instalados (ou null se a TV negar)
       └─ refresh()
            ├─ collect()  chama itens(ctx) de cada linha registrada
            │               array   -> entra agora
            │               Promise -> usa o último resultado; redesenha ao chegar
            └─ render()   monta o HTML e restaura o foco por id
```

`reload()` também roda quando o app volta a aparecer (`visibilitychange`), é
reaberto pelo atalho do controle (`webOSRelaunch`) ou com o botão azul.

## Item

Formato único depois de `normalize()` (em `core.js`). As linhas podem devolver
só parte dos campos.

| Campo | Padrão | Uso |
|---|---|---|
| `id` | obrigatório | único no menu. Apps usam o ID do webOS; links usam `link:...`; integrações usam `<integração>:...` |
| `nome` | `id` | texto do bloco |
| `icone` | | chave de `MENU_ICONS` (tem prioridade sobre `imagem`) |
| `imagem` | | URL/caminho de imagem (os apps da TV vêm com a deles) |
| `cor` | coral | cor do ícone e da faixa do bloco |
| `legenda` | | texto pequeno que aparece com o bloco focado |
| `fixavel` | `true` | se pode ir para os Favoritos |
| `acao` | `{tipo:"url"}` se tiver `url`, senão `{tipo:"app", id}` | o que o OK faz |

## Ações

`acao.tipo` escolhe a função registrada com `Querencia.registerAction`:

| Tipo | Campos | Faz |
|---|---|---|
| `app` | `id`, `params` (opcional) | `applicationManager/launch` |
| `url` | `url` | abre no navegador da TV (`com.webos.app.browser` com `target`) |

Fora da TV (`Luna.isTV === false`) as ações padrão só mostram um aviso de
simulação.

## Linhas padrão (`js/rows.js`)

| id | ordem | Conteúdo |
|---|---|---|
| `favoritos` | 10 | ids salvos no `localStorage` (`querencia.favoritos`) ou `config.favoritos` |
| `sites` | 20 | `config.links` |
| `entradas` | 30 | `config.entradas` instaladas |
| `sistema` | 40 | `config.sistema` instalados |
| `todos` | 90 | tudo de `listLaunchPoints`, menos `ocultar`, entradas e sistema |

Integrações escolhem uma `ordem` entre esses números. Linhas vazias não
aparecem. `config.linhasOcultas` esconde qualquer linha pelo id.

## Serviços da TV (`js/luna.js`)

Usa `window.PalmServiceBridge` direto (o mesmo que o `webOSTV.js` faz), então
não há biblioteca para baixar.

| Função | Serviço |
|---|---|
| `Luna.launch(id, params)` | `luna://com.webos.applicationManager/launch` |
| `Luna.openUrl(url)` | `launch` do navegador com `{ target: url }` |
| `Luna.listApps()` | `luna://com.webos.applicationManager/listLaunchPoints` |

`listLaunchPoints` não é documentado publicamente; se uma versão do webOS
negar, o menu segue só com o config. Para chamar outros serviços, adicione uma
função em `luna.js` usando `request()`.

## Estado salvo

Só o `localStorage` da TV, na chave `querencia.favoritos` (array de ids). Ele
some se o app for desinstalado ou o Developer Mode expirar.
