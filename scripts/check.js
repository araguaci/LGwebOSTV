// Verificações rápidas antes de empacotar (npm run check):
//  - appinfo.json válido e com os campos obrigatórios
//  - versões iguais em package.json, appinfo.json e js/version.js
//  - CHANGELOG.md tem uma seção para a versão atual
//  - todo <script src> do index.html existe
//  - todo .js do app tem sintaxe válida

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const app = path.join(root, "querencia");
const errors = [];

function read(p) { return fs.readFileSync(p, "utf8"); }

const pkg = JSON.parse(read(path.join(root, "package.json")));

let appinfo = {};
try {
  appinfo = JSON.parse(read(path.join(app, "appinfo.json")));
} catch (e) {
  errors.push(`appinfo.json inválido: ${e.message}`);
}
["id", "version", "type", "main", "title", "icon"].forEach((k) => {
  if (!appinfo[k]) errors.push(`appinfo.json sem "${k}"`);
});
["icon", "largeIcon"].forEach((k) => {
  if (appinfo[k] && !fs.existsSync(path.join(app, appinfo[k]))) {
    errors.push(`appinfo.json: arquivo de ${k} não existe (${appinfo[k]})`);
  }
});

if (appinfo.version !== pkg.version) {
  errors.push(`versão diferente: package.json ${pkg.version} x appinfo.json ${appinfo.version} (rode node scripts/sync-version.js)`);
}
const versionJs = path.join(app, "js", "version.js");
if (!fs.existsSync(versionJs) || !read(versionJs).includes(`"${pkg.version}"`)) {
  errors.push(`js/version.js não está em ${pkg.version} (rode node scripts/sync-version.js)`);
}

const changelog = read(path.join(root, "CHANGELOG.md"));
if (!changelog.includes(`## [${pkg.version}]`)) {
  errors.push(`CHANGELOG.md não tem a seção "## [${pkg.version}]"`);
}

const html = read(path.join(app, "index.html")).replace(/<!--[\s\S]*?-->/g, "");
const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
scripts.forEach((src) => {
  if (!fs.existsSync(path.join(app, src))) errors.push(`index.html carrega ${src}, que não existe`);
});

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]
  );
}
walk(path.join(app, "js")).filter((f) => f.endsWith(".js")).forEach((f) => {
  try {
    new vm.Script(read(f), { filename: f });
  } catch (e) {
    errors.push(`erro de sintaxe em ${path.relative(root, f)}: ${e.message}`);
  }
});

if (errors.length) {
  console.error("Falhou:\n - " + errors.join("\n - "));
  process.exit(1);
}
console.log(`OK: ${appinfo.id} ${pkg.version}, ${scripts.length} scripts verificados`);
