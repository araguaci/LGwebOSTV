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
botões coloridos. Para usar outra TV: `$env:TV_DEVICE = "sala"; npm run deploy`.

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

## Configurar o ambiente (primeira vez)

### PC (Windows)

```bash
npm install -g @webos-tools/cli
```

Precisa do Node.js 18 ou superior.

### TV

1. Crie uma conta em webostv.developer.lge.com.
2. Na LG Content Store, instale **Developer Mode** e entre com a conta.
3. Ligue **Dev Mode Status** (a TV reinicia) e depois **Key Server**.
4. Anote o **IP** e a **Passphrase** mostrados no app.

### Ligar o PC à TV

```bash
ares-setup-device --add tv --info "host=IP_DA_TV" --info "port=9922" --info "username=prisoner" --info "default=true"
```
```bash
ares-novacom --device tv --getkey
```
```bash
ares-setup-device --modify tv --info "privatekey=tv_webos" --info "passphrase=SUA_PASSPHRASE"
```
```bash
ares-device --device tv --system-info
```

O `--getkey` baixa a chave, mas não grava a passphrase: o terceiro comando é
obrigatório, senão aparece `All configured authentication methods failed`.

A sessão do Developer Mode tem prazo (veja "Login Session" no app). Se expirar,
os apps instalados por você somem: renove no app e rode `npm run deploy`.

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
