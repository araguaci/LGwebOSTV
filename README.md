# Querência

> *Querência*: no Sul, o lugar onde a gente se sente em casa e para onde
> sempre volta. Aqui, a tela inicial da TV.

Launcher próprio para TV LG webOS: rápido, sem propaganda e com o tema
**Artes do Sul** (coral `#FF7F50` · roxo `#691345`). É um app web (HTML, CSS e
JavaScript) instalado pelo caminho oficial da LG (Developer Mode + webOS CLI),
sem root e sem mexer no sistema.

- Favoritos que você fixa e reordena pelo controle
- Sites (abrem no navegador da TV), entradas HDMI e atalhos do sistema
- Lista automática de todos os apps instalados, sem os de propaganda
- Ícones próprios no traço Artes do Sul
- Linhas e ações extensíveis por integrações ([docs/INTEGRACOES.md](docs/INTEGRACOES.md))

Testado em: LG 32LR651CBSA, webOS 23 (SDK 8.5). Requer webOS 4 ou mais novo.

## Estrutura

```
querencia/                 o app (é isto que vai para a TV)
  appinfo.json           identidade do app: id, versão, ícones
  index.html             carrega os scripts na ordem certa
  css/style.css          tema Artes do Sul
  js/version.js          versão (gerado, não edite)
  js/icons.js            ícones SVG
  js/config.js           favoritos, sites, entradas, apps ocultos  <- personalize aqui
  js/luna.js             ponte para os serviços da TV
  js/core.js             núcleo: render, navegação, ações, API Querencia
  js/rows.js             linhas padrão
  js/integrations/       integrações opcionais (exemplo.js é o modelo)
  js/main.js             início
scripts/                 check, sync-version e deploy (Node)
docs/                    arquitetura e integrações
dist/                    pacotes .ipk gerados (fora do git)
CHANGELOG.md             histórico de versões
```

## Comandos

Rode na pasta do projeto. Os comandos que falam com a TV (`deploy`, `launch`,
`inspect`) precisam do seu terminal com a TV já configurada (veja abaixo).

| Comando | O que faz |
|---|---|
| `npm run dev` | abre o menu no navegador do PC em http://localhost:8080 (modo simulação) |
| `npm run check` | valida appinfo, versões, CHANGELOG, scripts e sintaxe |
| `npm run build` | `check` + gera `dist/com.artesdosul.querencia_<versão>_all.ipk` |
| `npm run deploy` | `build` + instala na TV + abre o app |
| `npm run launch` | só abre o app na TV |
| `npm run inspect` | abre o DevTools do app rodando na TV |

No PC (modo simulação) use setas, Enter, Esc e as teclas R/G/Y/B no lugar dos
botões coloridos. Para usar outra TV: `$env:TV_DEVICE = "sala"; npm run deploy`
(Windows) ou `TV_DEVICE=sala npm run deploy` (Linux). Primeira vez? Siga o
[guia passo a passo](#guia-passo-a-passo-do-zero-ao-deploy).

## Uso na TV

| Botão do controle | Ação |
|---|---|
| Setas | navegar |
| OK | abrir |
| Vermelho | fixar / desafixar nos Favoritos |
| Verde / Amarelo | mover o favorito para a esquerda / direita |
| Azul | recarregar a lista de apps |
| Voltar | ir para o primeiro item; de novo, fecha o menu |

Na linha **Todos os apps**, o ID de cada app aparece embaixo do bloco focado.

## Personalizar

Tudo em [querencia/js/config.js](querencia/js/config.js):

```js
favoritos: [
  { id: "netflix", nome: "Netflix", icone: "filme", cor: ADS.roxo }
],
links: [
  { id: "link:gaia", nome: "Gaia", url: "https://gaia.artesdosul.com/", icone: "folha", cor: ADS.emerald }
],
linhasOcultas: ["sistema"],   // esconde linhas inteiras
ocultar: ["com.webos.app.discovery"]   // esconde apps de "Todos os apps"
```

Ícones disponíveis: `tv`, `play`, `filme`, `prime`, `estrela`, `musica`, `hdmi`,
`globo`, `pasta`, `ajustes`, `folha`, `radio` (em [icons.js](querencia/js/icons.js), onde
também dá para criar novos). Cores: `ADS.coral`, `roxo`, `sky`, `gold`,
`emerald`, `slate`.

Os favoritos fixados pelo controle ficam salvos na TV e têm prioridade sobre a
lista do config.

## Guia passo a passo: do zero ao deploy

Este roteiro leva um PC sem nada instalado até a Querência rodando na TV. Cada
passo traz o comando para **Windows (PowerShell)** e **Linux (bash)**. No macOS
valem os comandos de Linux.

### 0. O que você vai precisar

| Item | Para quê | Link |
|---|---|---|
| TV LG com webOS 4 ou mais novo | onde o app roda | — |
| PC e TV na **mesma rede** | o PC instala o app pela rede local | — |
| Conta de desenvolvedor LG (grátis) | entrar no app Developer Mode | [webostv.developer.lge.com](https://webostv.developer.lge.com/) |
| App **Developer Mode** (na TV) | libera a instalação de apps próprios | [Guia do Developer Mode](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app) |
| **Node.js 18+** (com npm) | roda os scripts e o webOS CLI | [nodejs.org](https://nodejs.org/) |
| **webOS CLI** (`@webos-tools/cli`) | empacota, instala e abre o app na TV (`ares-*`) | [instalação](https://webostv.developer.lge.com/develop/tools/cli-installation) · [guia de comandos](https://webostv.developer.lge.com/develop/tools/cli-dev-guide) · [npm](https://www.npmjs.com/package/@webos-tools/cli) |
| **Git** | baixar o projeto e versionar | [git-scm.com](https://git-scm.com/downloads) |
| `http-server` | modo simulação no PC (baixado sozinho pelo `npx`) | [npm](https://www.npmjs.com/package/http-server) |

O projeto não tem dependências de npm: não há `npm install` a rodar dentro
dele. As únicas peças externas são o Node.js, o Git e o webOS CLI (global).

### 1. Instalar Node.js e Git

**Windows (PowerShell):**

```powershell
winget install OpenJS.NodeJS.LTS
winget install Git.Git
```

Feche e abra o PowerShell de novo para o `PATH` ser atualizado. Sem `winget`,
baixe os instaladores nos links da tabela.

**Linux (Debian/Ubuntu):**

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs git
```

Em outras distros use o gerenciador de pacotes ou o [nvm](https://github.com/nvm-sh/nvm).

Confira (as duas plataformas):

```bash
node -v    # v18 ou mais novo
npm -v
git --version
```

### 2. Instalar o webOS CLI

```bash
npm install -g @webos-tools/cli
ares -V
```

No **Linux**, se o `npm -g` pedir permissão, não use `sudo`: configure um
prefixo do usuário uma vez e rode o comando acima de novo.

```bash
npm config set prefix ~/.npm-global
echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
```

No **Windows**, se o PowerShell bloquear `ares` com "execução de scripts
desabilitada", libere só para o seu usuário:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### 3. Baixar o projeto

```bash
git clone <URL_DO_REPOSITORIO> TVLGWebOS
cd TVLGWebOS
npm run check
```

Sem repositório remoto, copie a pasta inteira (incluindo `.git`) e entre nela.
O `npm run check` deve terminar com `OK: com.artesdosul.querencia <versão>`.

### 4. Preparar a TV

1. Crie a conta em [webostv.developer.lge.com](https://webostv.developer.lge.com/).
2. Na TV, abra a **LG Content Store**, procure **Developer Mode**, instale e
   entre com a conta.
3. Ligue **Dev Mode Status**. A TV reinicia.
4. Abra o Developer Mode de novo e ligue **Key Server**.
5. Anote o **IP** e a **Passphrase** que aparecem na tela. Não salve esses
   dados em arquivos do projeto (veja a seção 8).

Dica: se puder, reserve um IP fixo para a TV no roteador (DHCP estático).
Sem isso o endereço pode mudar quando a TV reinicia; o `npm run deploy`
percebe, procura a TV na rede local pela porta do Developer Mode (9922) e
atualiza o cadastro do `ares` sozinho. Com mais de uma TV em Developer Mode
na mesma rede, defina `TV_MAC` com o MAC da TV certa
(`$env:TV_MAC = "E0:85:4D:00:00:00"` no PowerShell, `TV_MAC=... npm run deploy`
no Linux).

### 5. Ligar o PC à TV

Os comandos são iguais nas duas plataformas. Troque `IP_DA_TV` e
`SUA_PASSPHRASE` pelos valores da TV **só no terminal**:

```bash
ares-setup-device --add tv --info "host=IP_DA_TV" --info "port=9922" --info "username=prisoner" --info "default=true"
ares-novacom --device tv --getkey
ares-setup-device --modify tv --info "privatekey=tv_webos" --info "passphrase=SUA_PASSPHRASE"
ares-device --device tv --system-info
```

No PowerShell, rode um comando por vez. O último deve mostrar modelo e versão
do webOS. O `--getkey` baixa a chave, mas não grava a passphrase: o terceiro
comando é obrigatório, senão aparece `All configured authentication methods
failed`.

Onde o CLI guarda isso (fora do projeto, nunca vai para o git):

| | Windows | Linux |
|---|---|---|
| chave privada | `%USERPROFILE%\.ssh\tv_webos` | `~/.ssh/tv_webos` |
| dispositivos (IP, passphrase) | `%USERPROFILE%\.webos\` | `~/.webos/` |

### 6. Testar no PC (opcional)

```bash
npm run dev
```

Abra http://localhost:8080. Use setas, Enter, Esc e R/G/Y/B no lugar dos
botões coloridos. Pare com `Ctrl+C`.

### 7. Personalizar, versionar e publicar na TV

1. Edite [querencia/js/config.js](querencia/js/config.js) (veja
   [Personalizar](#personalizar)).
2. Registre a mudança em `CHANGELOG.md`, seção `## [Não lançado]`.
3. Teste: `npm run check` e, se quiser, `npm run dev`.
4. Feche a versão (seção [Versões](#versões)):

   **Windows (PowerShell):**
   ```powershell
   git add CHANGELOG.md querencia
   npm version minor
   ```

   **Linux (bash):**
   ```bash
   git add CHANGELOG.md querencia
   npm version minor
   ```

5. Publique:

   ```bash
   npm run deploy
   ```

   Isso valida, gera `dist/com.artesdosul.querencia_<versão>_all.ipk` com o
   `ares-package`, instala na TV e abre o app.

Para outra TV cadastrada com outro nome no passo 5:

```powershell
# Windows
$env:TV_DEVICE = "sala"; npm run deploy
```
```bash
# Linux
TV_DEVICE=sala npm run deploy
```

Sempre gere o `.ipk` com `npm run build`/`npm run deploy`. Pacotes montados à
mão (com `ar`/`tar`) costumam ser recusados pela TV com `IPK Extraction
Failure`.

### 8. Dados sensíveis

O que **não** pode ir para o git, para o Google Drive compartilhado nem para
o código do app:

| Dado | Onde fica | Cuidado |
|---|---|---|
| IP da TV, passphrase | `~/.webos/` (perfil do usuário) | digite só no terminal; não cole em README, issues ou scripts |
| chave `tv_webos` | `~/.ssh/` | é o acesso de desenvolvedor à TV; se vazar, desligue e religue o Key Server para gerar outra |
| conta LG | navegador / app da TV | não guarde no projeto |
| tokens de APIs usadas por integrações | `querencia/js/secrets.local.js` | ignorado pelo git, ver abaixo |

Regras do projeto:

- Tudo dentro de `querencia/` vai para o pacote `.ipk` e pode ser lido por
  quem tiver acesso à TV. Prefira APIs públicas ou com chaves de baixo risco.
- Se uma integração precisar de chave, crie `querencia/js/secrets.local.js`
  (já está no `.gitignore`), carregue-o no `index.html` antes da integração e
  deixe no git só um modelo sem valores, `secrets.example.js`:

  ```js
  // secrets.example.js -> copie para secrets.local.js e preencha
  window.MENU_SECRETS = { clima: { apiKey: "" } };
  ```

  Quem clonar o projeto precisa criar o `secrets.local.js` antes do
  `npm run check`, senão o check acusa script ausente.
- `.env`, `*.local.js`, `*.key`, `*.pem` e a pasta `dist/` estão no
  `.gitignore`. Antes de cada commit, confira com `git status` e
  `git diff --cached`.
- Se um segredo for commitado por engano, troque o segredo (apagar o commit
  não basta, ele continua no histórico e em clones).
- O projeto pode viver no Google Drive, mas a pasta `.git` sincronizada é
  frágil: evite trabalhar nela em dois PCs ao mesmo tempo e prefira um remoto
  privado (GitHub/GitLab) para backup.

### 9. Problemas comuns

| Erro | Causa provável | Solução |
|---|---|---|
| `All configured authentication methods failed` | passphrase não gravada | rode o 3º comando do passo 5 |
| `connect ECONNREFUSED` / timeout | TV desligada, IP mudou ou Dev Mode desligado | o `npm run deploy` já procura a TV se o IP mudou; se ele disser que não achou, ligue o Dev Mode e o Key Server na TV. À mão: `ares-setup-device --modify tv --info "host=NOVO_IP"` |
| `IPK Extraction Failure` | pacote inválido ou TV sem espaço | gere de novo com `npm run build`; se persistir, desinstale apps de teste |
| app sumiu da TV | sessão do Developer Mode expirou | abra o Developer Mode, renove (**Extend**) e rode `npm run deploy` |
| `ares` não é reconhecido | CLI fora do `PATH` | reabra o terminal; no Linux confira o prefixo do passo 2 |
| `npm run check` falha em versão | versões fora de sincronia | `node scripts/sync-version.js` |

A sessão do Developer Mode tem prazo (veja "Login Session" no app). Renove
antes de vencer para não perder os apps instalados.

## Usar como menu principal

Sem root não dá para trocar a tela Home da LG. O mais perto:

1. Com a Querência aberta, segure um número do controle (ex.: `1`) e associe o
   app. Segurar `1` passa a abrir o menu.
2. No launcher da LG, mova a Querência para a primeira posição.
3. Desligue recomendações e publicidade em Configurações → Geral (Sobre esta
   TV → Contratos do usuário, e Configurações da Home).

## Versões

O projeto segue [SemVer](https://semver.org/lang/pt-BR/) e o histórico fica em
[CHANGELOG.md](CHANGELOG.md). A versão vive no `package.json` e é copiada para
o app por `scripts/sync-version.js`.

Para lançar uma versão:

1. Escreva as mudanças em `CHANGELOG.md`, numa seção `## [x.y.z] - AAAA-MM-DD`
   (mova o que estava em "Não lançado").
2. Rode `npm version patch` (correção), `minor` (recurso novo) ou `major`
   (mudança que quebra config ou integrações). Isso valida, atualiza
   `appinfo.json` e `js/version.js`, faz o commit e cria a tag `vx.y.z`.
   Inclua o CHANGELOG no commit com `git add CHANGELOG.md` antes.
3. `npm run deploy`.

A versão aparece no canto do rodapé do menu.

## Documentação

- [docs/ARQUITETURA.md](docs/ARQUITETURA.md): como o app funciona por dentro
- [docs/INTEGRACOES.md](docs/INTEGRACOES.md): como criar linhas e ações novas
- [CHANGELOG.md](CHANGELOG.md): histórico
