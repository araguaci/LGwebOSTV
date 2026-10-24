// Instala o pacote da versão atual na TV e abre o app.
// Uso: npm run deploy   (empacota antes, via "build")
// Outra TV: defina TV_DEVICE com o nome usado no ares-setup-device.
//   PowerShell: $env:TV_DEVICE = "sala"; npm run deploy

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const appinfo = JSON.parse(fs.readFileSync(path.join(root, "querencia", "appinfo.json"), "utf8"));
const device = process.env.TV_DEVICE || "tv";
const ipk = path.join("dist", `${appinfo.id}_${appinfo.version}_all.ipk`);

if (!fs.existsSync(path.join(root, ipk))) {
  console.error(`Pacote não encontrado: ${ipk}. Rode "npm run build" antes.`);
  process.exit(1);
}

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd: root, stdio: "inherit" });
}

run(`ares-install --device ${device} "${ipk}"`);
run(`ares-launch --device ${device} ${appinfo.id}`);
