// Instala o pacote da versão atual na TV e abre o app.
// Uso: npm run deploy   (empacota antes, via "build")
// Outra TV: defina TV_DEVICE com o nome usado no ares-setup-device.
//   PowerShell: $env:TV_DEVICE = "sala"; npm run deploy
//
// Se a TV não responder no IP cadastrado (o roteador deu outro IP a ela), o
// script procura na rede local quem está com a porta do Developer Mode aberta
// e atualiza o cadastro do ares sozinho. Com mais de uma TV em Developer Mode
// na rede, defina TV_MAC com o MAC da TV certa (ex.: E0:85:4D:00:00:00).

const { execSync } = require("child_process");
const fs = require("fs");
const net = require("net");
const os = require("os");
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

// Reads only ip/port of the device; never prints the rest (it holds the passphrase).
function deviceAddress(name) {
  const out = execSync("ares-setup-device --listfull", { encoding: "utf8" });
  const list = JSON.parse(out.slice(out.indexOf("[")));
  const dev = list.find((d) => d.name === name);
  if (!dev) {
    console.error(`Dispositivo "${name}" não cadastrado. Veja o passo 5 do README.`);
    process.exit(1);
  }
  return { ip: dev.deviceinfo.ip, port: Number(dev.deviceinfo.port) };
}

function portOpen(ip, port, timeoutMs) {
  return new Promise((resolve) => {
    const s = net.connect({ host: ip, port });
    const done = (ok) => { s.destroy(); resolve(ok); };
    s.setTimeout(timeoutMs, () => done(false));
    s.once("connect", () => done(true));
    s.once("error", () => done(false));
  });
}

// /24 networks of this machine's private IPv4 interfaces.
function localPrefixes() {
  const prefixes = new Set();
  for (const addrs of Object.values(os.networkInterfaces())) {
    for (const a of addrs || []) {
      if (a.family !== "IPv4" && a.family !== 4) continue;
      if (a.internal || a.address.startsWith("169.254.")) continue;
      prefixes.add(a.address.split(".").slice(0, 3).join("."));
    }
  }
  return [...prefixes];
}

function normMac(mac) {
  return String(mac).toLowerCase().replace(/[^0-9a-f]/g, "");
}

// MAC of an IP from the ARP cache (filled by the scan itself).
function macOf(ip) {
  try {
    const out = execSync(`arp -a ${ip}`, { encoding: "utf8" });
    const m = out.match(/([0-9a-f]{2}[-:]){5}[0-9a-f]{2}/i);
    return m ? normMac(m[0]) : "";
  } catch (e) {
    return "";
  }
}

async function findTv(port) {
  const ips = [];
  for (const p of localPrefixes()) for (let i = 1; i < 255; i++) ips.push(`${p}.${i}`);
  const open = [];
  await Promise.all(ips.map(async (ip) => { if (await portOpen(ip, port, 1200)) open.push(ip); }));
  const wanted = process.env.TV_MAC ? normMac(process.env.TV_MAC) : "";
  return wanted ? open.filter((ip) => macOf(ip) === wanted) : open;
}

async function ensureReachable() {
  const { ip, port } = deviceAddress(device);
  if (await portOpen(ip, port, 3000)) return;

  console.log(`A TV não respondeu em ${ip}:${port}. Procurando na rede local...`);
  const found = (await findTv(port)).filter((x) => x !== ip);

  if (found.length === 0) {
    console.error(
      "Nenhuma TV com o Developer Mode ativo foi encontrada.\n" +
      "Confira na TV: app Developer Mode aberto, Dev Mode Status e Key Server ligados, " +
      "sessão não expirada. PC e TV precisam estar na mesma rede."
    );
    process.exit(1);
  }
  if (found.length > 1) {
    console.error(
      `Mais de uma TV encontrada: ${found.join(", ")}.\n` +
      "Defina TV_MAC com o MAC da TV certa e rode de novo."
    );
    process.exit(1);
  }

  console.log(`TV encontrada em ${found[0]}. Atualizando o cadastro "${device}".`);
  execSync(`ares-setup-device --modify ${device} --info "host=${found[0]}"`, { stdio: "ignore" });
}

(async () => {
  await ensureReachable();
  run(`ares-install --device ${device} "${ipk}"`);
  run(`ares-launch --device ${device} ${appinfo.id}`);
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
