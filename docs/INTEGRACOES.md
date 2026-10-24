# Integrações

Uma integração é um arquivo em `querencia/js/integrations/` que usa a API
`window.Querencia` para adicionar **linhas** (blocos na tela) e **ações** (o que
acontece no OK). O núcleo não precisa mudar.

Modelo pronto: [querencia/js/integrations/exemplo.js](../querencia/js/integrations/exemplo.js).

## Passo a passo

1. Copie `exemplo.js` para `js/integrations/<nome>.js`.
2. Em `index.html`, adicione antes de `js/main.js`:
   ```html
   <script src="js/integrations/<nome>.js"></script>
   ```
3. Teste no PC com `npm run dev` e depois `npm run deploy`.
4. Registre a novidade no `CHANGELOG.md` (seção "Não lançado").

## API

### `Querencia.registerRow(linha)`

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | sim | único; também usado em `config.linhasOcultas` |
| `titulo` | | texto acima da linha |
| `ordem` | | posição (padrão 100). Padrão: favoritos 10, sites 20, entradas 30, sistema 40, todos 90 |
| `itens(ctx)` | sim | devolve um array de [itens](ARQUITETURA.md#item) ou uma `Promise` dele |

`itens` é chamado a cada atualização (abrir o menu, voltar para ele, botão
azul). Se devolver uma Promise, o menu mostra o resultado anterior e redesenha
quando ela resolver, sem travar a tela nem perder o foco. Erros vão para o
console (veja com `npm run inspect`) e a linha fica vazia.

`ctx` traz:

| Campo | Descrição |
|---|---|
| `cfg` | o `MENU_CONFIG` inteiro (dá para pôr configurações da integração lá) |
| `installed` | mapa `id -> launchPoint` dos apps da TV, ou `null` |
| `isAvailable(id)` | se o app está instalado |
| `toItem(id)` | item pronto para um app/link conhecido |
| `favoriteIds()` | ids fixados |
| `isTV` | `false` no navegador do PC |

### `Querencia.registerAction(tipo, fn)`

`fn(item, ctx)` roda quando o usuário aperta OK num item com
`acao.tipo === tipo`. Pode devolver uma Promise; se ela falhar, a mensagem
aparece na tela.

### Outras funções

| Função | Uso |
|---|---|
| `Querencia.toast(texto)` | aviso rápido na tela |
| `Querencia.refresh()` | remonta as linhas com os dados atuais |
| `Querencia.reload()` | relê os apps da TV e remonta |
| `Querencia.version` | versão do app |
| `Luna.launch(id, params)` / `Luna.openUrl(url)` | abrir apps e sites |

## Boas práticas

- **Prefixe os ids** dos itens com o nome da integração (`ha:luz-sala`).
- **ES5:** sem `let`, `const`, arrow functions ou `fetch` com recursos novos;
  `XMLHttpRequest` funciona em todas as versões. Veja
  [ARQUITETURA.md](ARQUITETURA.md#restrições-que-guiam-o-código).
- **Tempo limite** em chamadas de rede: a TV pode estar sem internet.
- **Segredos** (tokens de API) ficam no `config.js` da sua TV, nunca em
  arquivos que você vá compartilhar. Lembre que o pacote `.ipk` contém o config.
- **Rede local:** o app roda como página `file://`. Servidores na rede (Home
  Assistant, Jellyfin, etc.) precisam permitir CORS para essa origem.
- Itens que não fazem sentido nos Favoritos (ex.: um botão de cena) devem
  usar `fixavel: false`.

## Ideias de integrações

| Integração | Linha | Ação |
|---|---|---|
| Home Assistant | cenas e luzes (`/api/states`) | `ha-servico`: POST em `/api/services/...` |
| Clima | previsão como itens ou no topo | nenhuma (`fixavel: false`) |
| Jellyfin / Plex | "continuar assistindo" | `app` com `params` de deep link |
| Gaia / Artes do Sul | conteúdos recentes do site (feed JSON/RSS) | `url` |
| Canais favoritos | canais da TV | `app` `com.webos.app.livetv` com `params` |
