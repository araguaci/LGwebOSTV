# Changelog

Mudanças relevantes da Querência (até a 1.3.0, "Meu Menu"). Formato baseado em
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versões seguem
[SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [2.3.0] - 2026-12-02

### Adicionado
- `npm run deploy` acha a TV sozinho quando o IP dela muda: se a TV não
  responde no IP cadastrado, o script procura na rede local quem está com a
  porta do Developer Mode (9922) aberta e atualiza o cadastro do `ares`.
  Com mais de uma TV na rede, a variável `TV_MAC` escolhe a certa.

## [2.2.2] - 2026-12-02

### Corrigido
- Segurar o botão vermelho apagava vários favoritos: a tecla repetida contava
  como apertos novos e o foco pulava para o app seguinte. Agora segurar o
  vermelho conta como um aperto só.

### Alterado
- Tirar um favorito pede confirmação: o primeiro aperto do vermelho mostra
  "Aperte o vermelho de novo para tirar …", e só um segundo aperto no mesmo
  app em até 3 segundos tira. Fixar continua com um aperto só.

## [2.2.1] - 2026-12-02

### Corrigido
- Linha "Favoritos" sumia quando todos os favoritos eram desfixados pelo
  controle (lista vazia gravada na TV). Agora uma lista vazia volta aos
  favoritos do `config.js`.

### Alterado
- Linha "Todos os apps" oculta por padrão (`linhasOcultas: ["todos"]`). No
  webOS 23 (TV LG 32LR651CBSA) a listagem de apps já é recusada
  (`Denied method call "listLaunchPoints"`), então a linha não aparecia.

## [2.2.0] - 2026-11-01

### Adicionado
- Link da Rádio Maria (https://radiomariae.com/) na linha "Sites".
- Ícone `radio` em `js/icons.js`.

### Removido
- Link do Popcorn Movies (https://popcornmovies.ac/), que não funciona na TV.

## [2.1.0] - 2026-10-24

### Adicionado
- Links na linha "Sites" para os players de filmes CineJoy
  (https://cinejoy.pk/) e Popcorn Movies (https://popcornmovies.ac/).

## [2.0.0] - 2026-10-23

O projeto passa a se chamar **Querência**: no Sul, o lugar onde a gente se
sente em casa e para onde sempre volta.

### Alterado (quebra compatibilidade)
- ID do app: `com.meumenu.app` → `com.artesdosul.querencia`. A TV trata como
  um app novo: desinstale o antigo com
  `ares-install --device tv --remove com.meumenu.app`.
- Favoritos fixados pelo controle recomeçam do `config.js` (chave do
  `localStorage` passou de `meumenu.favoritos` para `querencia.favoritos`).
- API de integrações: `window.MeuMenu` → `window.Querencia`.
- Pasta do app: `meumenu/` → `querencia/`; pacote npm `querencia`.

### Alterado
- Título na TV e no topo da tela: "Querência". Fabricante: "Artes do Sul".
- O app antigo `com.meumenu.app` fica oculto em "Todos os apps".

## [1.3.0] - 2026-10-23

### Adicionado
- API de extensão `window.MeuMenu` com `registerRow` (linhas síncronas ou
  assíncronas) e `registerAction` (tipos de ação novos).
- Pasta `js/integrations/` com a integração de modelo `exemplo.js`
  (desativada por padrão).
- `config.linhasOcultas` para esconder linhas inteiras.
- Campos de item `legenda`, `fixavel` e `acao`.
- Versão do app no rodapé do menu.
- `package.json` com os comandos `dev`, `check`, `build`, `deploy`, `launch`
  e `inspect`.
- `scripts/check.js` (validação), `scripts/sync-version.js` e
  `scripts/deploy.js` (variável `TV_DEVICE` para outras TVs).
- Documentação: `README.md`, `docs/ARQUITETURA.md`, `docs/INTEGRACOES.md`
  e este changelog.
- Repositório git com tag por versão.

### Alterado
- `js/app.js` foi dividido em `core.js` (núcleo), `rows.js` (linhas padrão) e
  `main.js` (início).
- O foco é preservado por id ao redesenhar, em vez de por posição.
- Pacotes `.ipk` agora vão para `dist/`.
- `LEIAME.md` substituído por `README.md`.

## [1.2.0] - 2026-10-23

### Adicionado
- Tema Artes do Sul (dark): fundo `#0a1118`, cartões `#1e293b`, coral
  `#FF7F50` e roxo `#691345`.
- Ícones SVG próprios por app (`js/icons.js`): tv, play, filme, prime,
  estrela, música, hdmi, globo, pasta, ajustes e folha.
- Ícone do app no launcher da LG nas cores da marca.

### Corrigido
- Data no topo com só a primeira letra maiúscula.

## [1.1.0] - 2026-10-23

### Adicionado
- Linha "Sites" com links que abrem no navegador da TV (`config.links`).
- Link para https://gaia.artesdosul.com/.

## [1.0.0] - 2026-10-23

### Adicionado
- Primeira versão: favoritos, entradas HDMI, atalhos do sistema e "Todos os
  apps" via `listLaunchPoints`.
- Navegação pelo controle, ponteiro do Magic Remote e botões coloridos para
  fixar, reordenar e recarregar.
- Modo simulação no navegador do PC.

[Não lançado]: ./CHANGELOG.md
[2.2.0]: ./CHANGELOG.md#220---2026-11-01
[2.1.0]: ./CHANGELOG.md#210---2026-10-24
[2.0.0]: ./CHANGELOG.md#200---2026-10-23
[1.3.0]: ./CHANGELOG.md#130---2026-10-23
[1.2.0]: ./CHANGELOG.md#120---2026-10-23
[1.1.0]: ./CHANGELOG.md#110---2026-10-23
[1.0.0]: ./CHANGELOG.md#100---2026-10-23
