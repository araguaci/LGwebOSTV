// Copia a versão do package.json (fonte da verdade) para o app:
//   querencia/appinfo.json  -> "version" (o que a TV mostra)
//   querencia/js/version.js -> window.MENU_VERSION (rodapé do menu)
// Roda sozinho no "npm version"; pode ser chamado à mão também.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const { version } = require(path.join(root, "package.json"));

const appinfoPath = path.join(root, "querencia", "appinfo.json");
const appinfo = JSON.parse(fs.readFileSync(appinfoPath, "utf8"));
appinfo.version = version;
fs.writeFileSync(appinfoPath, JSON.stringify(appinfo, null, 2) + "\n");

fs.writeFileSync(
  path.join(root, "querencia", "js", "version.js"),
  "// Gerado por scripts/sync-version.js. Não edite à mão.\n" +
  `window.MENU_VERSION = "${version}";\n`
);

console.log(`Versão ${version} aplicada em appinfo.json e js/version.js`);
