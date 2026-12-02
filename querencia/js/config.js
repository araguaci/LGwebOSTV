// Configuração da Querência. Edite à vontade e reinstale o app.
//
// "favoritos" são os apps que aparecem na primeira linha, na ordem abaixo.
// O "id" é o ID do app no webOS. Para descobrir IDs, rode no PC:
//   ares-install --device tv --list
// ou abra a Querência: a linha "Todos os apps" mostra o ID de cada app (no rodapé do bloco).
// Apps que não estiverem instalados na TV são escondidos automaticamente.
//
// "icone" é uma chave de js/icons.js (tv, play, filme, prime, estrela, musica,
// hdmi, globo, pasta, ajustes, folha, radio). Sem "icone", usa o ícone da própria TV.
// "cor" é a cor do ícone e da faixa do bloco: use a paleta Artes do Sul abaixo.

var ADS = {
  coral: "#FF7F50",
  roxo: "#C2387F",     // roxo #691345 clareado para aparecer sobre o fundo escuro
  sky: "#38bdf8",
  gold: "#e6c458",
  emerald: "#10b981",
  slate: "#94a3b8"
};

window.MENU_CONFIG = {
  favoritos: [
    { id: "com.webos.app.livetv", nome: "TV ao vivo", icone: "tv", cor: ADS.coral },
    { id: "youtube.leanback.v4", nome: "YouTube", icone: "play", cor: ADS.coral },
    { id: "netflix", nome: "Netflix", icone: "filme", cor: ADS.roxo },
    { id: "amazon", nome: "Prime Video", icone: "prime", cor: ADS.sky },
    { id: "com.disney.disneyplus-prod", nome: "Disney+", icone: "estrela", cor: ADS.sky },
    { id: "spotify-beehive", nome: "Spotify", icone: "musica", cor: ADS.emerald }
  ],

  // Sites que abrem no navegador da TV. O "id" só precisa ser único.
  links: [
    { id: "link:gaia", nome: "Gaia", url: "https://gaia.artesdosul.com/", icone: "folha", cor: ADS.emerald },
    { id: "link:cinejoy", nome: "CineJoy", url: "https://cinejoy.pk/", icone: "filme", cor: ADS.coral },
    { id: "link:radiomariae", nome: "Rádio Maria", url: "https://radiomariae.com/", icone: "radio", cor: ADS.gold }
  ],

  entradas: [
    { id: "com.webos.app.hdmi1", nome: "HDMI 1", icone: "hdmi", cor: ADS.gold },
    { id: "com.webos.app.hdmi2", nome: "HDMI 2", icone: "hdmi", cor: ADS.gold },
    { id: "com.webos.app.hdmi3", nome: "HDMI 3", icone: "hdmi", cor: ADS.gold },
    { id: "com.webos.app.hdmi4", nome: "HDMI 4", icone: "hdmi", cor: ADS.gold }
  ],

  sistema: [
    { id: "com.webos.app.browser", nome: "Navegador", icone: "globo", cor: ADS.sky },
    { id: "com.webos.app.mediadiscovery", nome: "Mídia / USB", icone: "pasta", cor: ADS.gold },
    { id: "com.palm.app.settings", nome: "Configurações", icone: "ajustes", cor: ADS.slate }
  ],

  // Linhas que não devem aparecer (ids: favoritos, sites, entradas, sistema, todos
  // ou o id de uma integração).
  linhasOcultas: ["todos"],

  // IDs que nunca devem aparecer em "Todos os apps" (propaganda, lojas, etc.)
  ocultar: [
    "com.webos.app.discovery",
    "com.webos.app.lgchannels",
    "com.webos.app.homeconnect",
    "com.webos.app.voice",
    "com.artesdosul.querencia",
    "com.meumenu.app"            // nome antigo (até a 1.3.0)
  ]
};
