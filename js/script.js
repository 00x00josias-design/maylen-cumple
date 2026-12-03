const $ = id => document.getElementById(id);

/* =====================================================================
   ✏ CONFIGURACIÓN: lo que vas a tocar vos
   ===================================================================== */

// 🎵 Discos del tocadiscos: [título, archivo de audio, carátula]
// Para agregar otro, sumá una línea más a la lista.
const CANCIONES = [
  ['Lágrimas Negras', 'audio/lagrimas.mp3', 'img/discos/lagrimas_negras.jpg'],
  ['Zona de Promesas', 'audio/zona_de_promesas.mp3', 'img/discos/Zona_De_Promesas.jpg'],
  ['Raíz', 'audio/raiz.mp3', 'img/discos/raiz.jpeg'],
  ['Te llevo para que me lleves', 'audio/te_llevo_para_que_me_lleves.mp3', 'img/discos/te_llevo_para_que_me_lleves.jpeg'],
  ['From the Start', 'audio/From_The_Start.mp3', 'img/discos/from_the_star.jpg'],
  ['Hasta dónde te quiero', 'audio/hasta_donde_te_quiero.mp3', 'img/discos/hasta_donde_te_quiero.jpeg']
];

// 🎬 Música de fondo de cada escena
const FONDOS = {
  2: 'audio/Kyle_Dixon.mp3',
  3: 'audio/shoot_to_thrill.mp3',
  4: 'audio/auron_camarón.mp3'
};

// 🌄 Fondos que cambian suavemente en las escenas 2 y 3.
// Para agregar más: subí "cantidad" y guardá fondo_st4.jpg, etc. (o usá "extras").
// El oscurecido se cambia en css/style.css → "--oscuro".
const FONDOS_IMG = {
  2: { carpeta: 'img/fondo_st/', prefijo: 'fondo_st', cantidad: 3, ext: 'jpg', extras: [] },
  3: { carpeta: 'img/fondo_im/', prefijo: 'fondo_im', cantidad: 4, ext: 'jpg', extras: [] }
};
const SEGUNDOS_FONDO = 7;   // cada cuántos segundos cambia el fondo

// 🪧 Cartelitos de la torta (img/auron/auron1.jpg, auron2.jpg...). Subí "cantidad" para sumar más.
const CARTELITOS = { carpeta: 'img/auron/', prefijo: 'auron', cantidad: 4, ext: 'jpg', extras: [] };

// 🎬 Video de la escena final
const VIDEO_FINAL = 'video_final/no_muevas_la_montaña.mp4';

// ⏰ Fecha y hora en que se habilita la sorpresa (-03:00 = hora de Argentina)
const FECHA_APERTURA = new Date('2026-12-03T00:00:00-03:00');

// Arma la lista de archivos: imágenes numeradas + (opcional) videos numerados + extras.
// Videos: "videos" = cuántos hay, se llaman <prefijoVideo>1.mp4, <prefijoVideo>2.mp4...
const armar = o => Array.from({length: o.cantidad}, (_, i) => `${o.carpeta}${o.prefijo}${i + 1}.${o.ext}`)
  .concat(Array.from({length: o.videos || 0}, (_, i) => `${o.carpeta}${o.prefijoVideo}${i + 1}.${o.extVideo || 'mp4'}`))
  .concat(o.extras);

// 🖼 Mini imágenes y 🎞 videos (clips de TikTok) que salen de las piñatas.
// Para agregar más imágenes: subí "cantidad". Para más videos: subí "videos" y guardá
// el clip con el siguiente número (ej: video_st4.mp4).
const OBJETOS = {
  st: { carpeta: 'img/objetos-st/', prefijo: 'st', cantidad: 7, ext: 'jpg', videos: 3, prefijoVideo: 'video_st', extras: [] },
  im: { carpeta: 'img/objetos-im/', prefijo: 'im', cantidad: 8, ext: 'jpg', videos: 3, prefijoVideo: 'video_im', extras: [] }
  // ejemplo de extras: extras: ['img/objetos-st/waffle.png', 'img/objetos-st/dado.webp']
};

const GOLPES = 6;          // golpes hasta que se rompe la piñata
const POR_GOLPE = 4;       // mini imágenes que salen en cada golpe
const AL_ROMPERSE = 18;    // mini imágenes que salen cuando se rompe
const TOTAL_VELAS = 17;    // velas de la torta
const CARA_AURON = 'img/auron/auron.jpg';

const esVideo = s => /\.(mp4|webm|mov|m4v)$/i.test(s);

/* =====================================================================
   TOCADISCOS
   ===================================================================== */
const audio = $('audio-principal'), audioFondo = new Audio();
audioFondo.loop = true;
audioFondo.volume = $('fondo-vol').value;
let actual = -1;

const fmt = s => isNaN(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
audio.volume = $('volumen').value;

CANCIONES.forEach(([titulo, , tapa], i) => {
  const b = document.createElement('button');
  b.className = 'disco-mini';
  b.innerHTML = `<img src="${tapa}" alt=""><span>${titulo}</span>`;
  b.onclick = () => elegir(i);
  $('lista-discos').appendChild(b);
});
$('img-disco').src = CANCIONES[0][2];

function elegir(i) {
  actual = i;
  const [titulo, src, tapa] = CANCIONES[i];
  audio.src = src; audio.play().catch(() => {});
  $('img-disco').src = tapa;
  $('sonando').textContent = '♪ ' + titulo;
  document.querySelectorAll('.disco-mini').forEach((b, k) => b.classList.toggle('activo', k === i));
}
function estado(on) {
  ['vinilo:girando', 'brazo:tocando', 'led:on', 'btn-play-pause:pausando'].forEach(p => {
    const [id, cl] = p.split(':'); $(id).classList.toggle(cl, on);
  });
}
audio.addEventListener('play', () => estado(true));
audio.addEventListener('pause', () => estado(false));
audio.addEventListener('ended', () => elegir((actual + 1) % CANCIONES.length));
audio.addEventListener('loadedmetadata', () => { $('progreso').max = audio.duration; $('tiempo-total').textContent = fmt(audio.duration); });
audio.addEventListener('timeupdate', () => {
  $('progreso').value = audio.currentTime; $('tiempo-actual').textContent = fmt(audio.currentTime);
  if (audio.duration) $('brazo').style.transform = `rotate(${-47 - 5 * audio.currentTime / audio.duration}deg)`;
});
audio.addEventListener('pause', () => $('brazo').style.transform = '');
$('progreso').oninput = () => audio.currentTime = $('progreso').value;
$('volumen').oninput = e => { audio.volume = e.target.value; };
$('btn-play-pause').onclick = () => {
  if (actual < 0) return elegir(0);
  audio.paused ? audio.play().catch(() => {}) : audio.pause();
};

/* =====================================================================
   MÚSICA DE FONDO: control de pausa y volumen (escenas 2, 3 y 4)
   ===================================================================== */
let escenaActual = 0, pausaUsuario = false, pausadoPorVisor = false;

audioFondo.addEventListener('play', () => $('fondo-pp').textContent = '⏸');
audioFondo.addEventListener('pause', () => $('fondo-pp').textContent = '▶');
$('fondo-vol').oninput = e => { audioFondo.volume = e.target.value; };
$('fondo-pp').onclick = () => {
  if (audioFondo.paused) { pausaUsuario = false; pausadoPorVisor = false; audioFondo.play().catch(() => {}); }
  else { pausaUsuario = true; audioFondo.pause(); }
};
// Al abrir un video se silencia la música sola; al cerrarlo (o pasar a una imagen) vuelve.
function pausarFondoPorVideo() {
  if (!audioFondo.paused) { pausadoPorVisor = true; audioFondo.pause(); }
}
function reanudarFondo() {
  if (!pausadoPorVisor) return;
  pausadoPorVisor = false;
  if (!pausaUsuario && FONDOS[escenaActual]) audioFondo.play().catch(() => {});
}

/* =====================================================================
   ESCENAS
   ===================================================================== */
function irEscena(n) {
  escenaActual = n; pausaUsuario = false; pausadoPorVisor = false;
  document.querySelectorAll('.escena').forEach(e => e.classList.remove('activa'));
  $('escena-' + n).classList.add('activa');
  audio.pause(); audioFondo.pause(); $('video-final').pause();
  clearInterval(timerFondo);
  $('ctrl-fondo').hidden = !FONDOS[n];
  if (FONDOS_IMG[n]) rotarFondo(n);
  if (n === 5) $('video-final').play().catch(() => {});
  if (FONDOS[n]) { audioFondo.src = FONDOS[n]; audioFondo.volume = $('fondo-vol').value; audioFondo.play().catch(() => {}); }
  scrollTo(0, 0);
}

/* =====================================================================
   FONDOS QUE CAMBIAN SUAVEMENTE
   ===================================================================== */
let timerFondo;
const capas = {};
Object.entries(FONDOS_IMG).forEach(([n, o]) => {
  const cont = document.createElement('div');
  cont.className = 'fondo'; cont.setAttribute('aria-hidden', 'true');
  armar(o).forEach(src => { const im = new Image(); im.src = src; im.alt = ''; im.onerror = () => im.remove(); cont.appendChild(im); });
  $('escena-' + n).prepend(cont); capas[n] = cont;
});
function rotarFondo(n) {
  const imgs = () => [...capas[n].children];
  const mostrar = k => imgs().forEach((im, j) => im.classList.toggle('visible', j === k));
  if (!imgs().length) return;
  let k = imgs().findIndex(im => im.classList.contains('visible'));
  if (k < 0) mostrar(k = 0);
  if (imgs().length > 1) timerFondo = setInterval(() => mostrar(k = (k + 1) % imgs().length), SEGUNDOS_FONDO * 1000);
}

/* =====================================================================
   VISOR (imágenes y videos de la colección, y cartelitos)
   ===================================================================== */
let vLista = [], vIdx = 0;
function mostrarVisor() {
  const src = vLista[vIdx], vid = $('visor-video'), img = $('visor-img');
  vid.pause();
  if (esVideo(src)) {
    img.hidden = true; vid.hidden = false;
    vid.src = src; vid.play().catch(() => {});
    pausarFondoPorVideo();
  } else {
    vid.hidden = true; vid.removeAttribute('src'); vid.load();
    img.hidden = false; img.src = src;
    reanudarFondo();
  }
  document.querySelectorAll('.v-nav').forEach(b => b.hidden = vLista.length < 2);
}
function abrirVisor(lista, i) { vLista = lista; vIdx = Math.max(i, 0); mostrarVisor(); $('visor').hidden = false; }
const cerrarVisor = () => {
  $('visor').hidden = true;
  const vid = $('visor-video'); vid.pause(); vid.removeAttribute('src'); vid.load();
  reanudarFondo();
};
const moverVisor = d => { vIdx = (vIdx + d + vLista.length) % vLista.length; mostrarVisor(); };
$('visor').onclick = e => { if (e.target === $('visor')) cerrarVisor(); };
document.querySelector('.v-cerrar').onclick = cerrarVisor;
document.querySelector('.v-prev').onclick = () => moverVisor(-1);
document.querySelector('.v-sig').onclick = () => moverVisor(1);
document.addEventListener('keydown', e => {
  if ($('visor').hidden) return;
  if (e.key === 'Escape') cerrarVisor();
  if (e.key === 'ArrowLeft') moverVisor(-1);
  if (e.key === 'ArrowRight') moverVisor(1);
});

/* =====================================================================
   DIBUJOS (SVG)
   ===================================================================== */
// tira de flecos / gotas de crema con borde ondulado
const fleco = (cx, y, n, c, w = 20, h = 26, d = 16) => {
  let p = `M${cx - n * w / 2} ${y}h${n * w}v${h}`;
  for (let i = 0; i < n; i++) p += `q${-w / 2} ${d + (i % 3) * 5} ${-w} 0`;
  return `<path d="${p}z" fill="${c}" stroke="#0003" stroke-width="1.2"/>`;
};

function svgST() {
  const tiers = [[70, 5, '#b2001e'], [92, 7, '#141414'], [114, 8, '#b2001e'], [136, 7, '#141414'], [158, 5, '#b2001e']]
    .reverse().map(([y, n, c]) => fleco(110, y, n, c)).join('');
  const col = ['#ff2a3d', '#ffd23f', '#4de1ff', '#7dff6b', '#ff7ad9'];
  let bulbos = '';
  for (let i = 0; i < 9; i++) {
    const t = .08 + i * .105, x = 2 * (1 - t) * t * 110 + (1 - t) ** 2 * 14 + t * t * 206, y = (1 - t) ** 2 * 62 + 2 * (1 - t) * t * 130 + t * t * 62;
    bulbos += `<circle class="bulbo" cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="5.5" fill="${col[i % 5]}" style="animation-delay:${(i * .23).toFixed(2)}s"/>`;
  }
  return `<svg viewBox="0 0 220 270" aria-hidden="true">
    <path d="M110 0v56" stroke="#ddd" stroke-width="3"/>
    ${tiers}
    <ellipse cx="110" cy="70" rx="50" ry="15" fill="#d4122f" stroke="#0003"/>
    <circle cx="92" cy="113" r="8" fill="#fff"/><circle cx="128" cy="113" r="8" fill="#fff"/>
    <circle cx="94" cy="115" r="3.5" fill="#111"/><circle cx="126" cy="115" r="3.5" fill="#111"/>
    <path d="M90 136q20 16 40 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M14 62Q110 130 206 62" fill="none" stroke="#222" stroke-width="2.5"/>${bulbos}</svg>`;
}

function svgIM() {
  return `<svg viewBox="0 0 220 270" aria-hidden="true">
    <path d="M110 0v36" stroke="#ddd" stroke-width="3"/>
    ${fleco(110, 214, 5, '#f0b429', 20, 22)}${fleco(110, 196, 7, '#c8102e', 20, 24)}
    <path d="M110 34C64 34 44 72 48 124c3 36 14 62 32 80h60c18-18 29-44 32-80 4-52-16-90-62-90z" fill="#c8102e" stroke="#6e0a19" stroke-width="3"/>
    <ellipse cx="78" cy="72" rx="10" ry="22" fill="#fff" opacity=".2" transform="rotate(20 78 72)"/>
    <path d="M76 76h68l12 56c-3 30-18 52-46 62-28-10-43-32-46-62z" fill="#f0b429" stroke="#8a5d00" stroke-width="3"/>
    <path d="M80 116l22 5-2 9-21-5zM140 116l-22 5 2 9 21-5z" fill="#e8fbff" class="brillo"/>
    <path d="M100 162h20M70 150l14 4M150 150l-14 4M110 134v18" stroke="#8a5d00" stroke-width="2.5" stroke-linecap="round"/></svg>`;
}

/* =====================================================================
   PIÑATAS
   ===================================================================== */
$('wrap-st').innerHTML = svgST();
$('wrap-im').innerHTML = svgIM();

const lista = t => armar(OBJETOS[t]);
const estadoP = {st: {n: 0, roto: false}, im: {n: 0, roto: false}};
const hallados = {st: new Set(), im: new Set()};
const COL = {st: ['#ff2a3d', '#fff', '#4de1ff', '#ffd23f'], im: ['#c8102e', '#f0b429', '#fff', '#4de1ff']};
const r = (a, b) => a + Math.random() * (b - a);

// Crea la miniatura: <img> para imágenes, <video> mudo (primer cuadro) para clips
function medio(src, cls) {
  if (esVideo(src)) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'metadata';
    v.src = src + '#t=0.1';
    if (cls) v.className = cls;
    return v;
  }
  const im = new Image(); im.src = src; im.alt = '';
  if (cls) im.className = cls;
  return im;
}

function info(t) {
  $('info-' + t).textContent = `Golpes ${estadoP[t].n}/${GOLPES}  ·  Descubiertos ${hallados[t].size}/${lista(t).length}`;
}
function papelitos(el, t) {
  const b = el.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('i'); p.className = 'papel';
    p.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height * .55}px;background:${COL[t][i % 4]}`;
    document.body.appendChild(p);
    p.animate([{transform: 'none', opacity: 1}, {transform: `translate(${r(-150, 150)}px,${r(60, 260)}px) rotate(${r(0, 720)}deg)`, opacity: 0}],
      {duration: r(900, 1500), easing: 'ease-out'}).onfinish = () => p.remove();
  }
}
function lanzar(t, cant) {
  const pool = lista(t), b = $('wrap-' + t).getBoundingClientRect();
  for (let i = 0; i < cant; i++) {
    const src = pool[Math.floor(Math.random() * pool.length)];
    const im = medio(src, 'objeto'); im.onerror = () => im.remove();
    const x0 = b.left + b.width / 2 - 23 + r(-25, 25), y0 = b.top + b.height * .5;
    im.style.cssText = `left:${x0}px;top:${y0}px`;
    document.body.appendChild(im);
    const dx = r(-1, 1) * Math.min(innerWidth * .42, 260), alto = r(80, 190), caida = Math.max(innerHeight - y0 - 70, 120), giro = r(-540, 540);
    im.animate([
      {transform: 'translate(0,0) scale(.3) rotate(0)', opacity: 0},
      {transform: `translate(${dx * .55}px,${-alto}px) scale(1.2) rotate(${giro / 2}deg)`, opacity: 1, offset: .35},
      {transform: `translate(${dx}px,${caida}px) scale(1) rotate(${giro}deg)`, opacity: 1, offset: .85},
      {transform: `translate(${dx}px,${caida}px) scale(.9) rotate(${giro}deg)`, opacity: 0}
    ], {duration: r(1500, 2300), delay: i * 45, easing: 'ease-in-out', fill: 'backwards'}).onfinish = () => {
      im.remove();
      if (!hallados[t].has(src)) {
        hallados[t].add(src);
        const b = document.createElement('button');
        b.className = 'mini'; b.setAttribute('aria-label', esVideo(src) ? 'Ver video' : 'Ver imagen ampliada');
        if (esVideo(src)) b.classList.add('es-video');
        b.appendChild(medio(src));
        b.onclick = () => abrirVisor([...hallados[t]], [...hallados[t]].indexOf(src));
        $('col-' + t).appendChild(b); info(t);
      }
    };
  }
}
function golpear(t) {
  const e = estadoP[t], w = $('wrap-' + t);
  if (e.roto) return;
  e.n++;
  w.classList.remove('golpe'); void w.offsetWidth; w.classList.add('golpe');
  papelitos(w, t);
  if (e.n >= GOLPES) {
    e.roto = true; lanzar(t, AL_ROMPERSE);
    setTimeout(() => w.classList.add('rota'), 200);
    $('otra-' + t).hidden = false;
  } else lanzar(t, POR_GOLPE);
  info(t);
}
['st', 'im'].forEach(t => {
  const w = $('wrap-' + t);
  w.onclick = () => golpear(t);
  w.addEventListener('animationend', e => { if (e.animationName === 'golpe') w.classList.remove('golpe'); });
  $('otra-' + t).onclick = () => {
    estadoP[t] = {n: 0, roto: false}; w.classList.remove('rota', 'golpe'); $('otra-' + t).hidden = true; info(t);
  };
  info(t);
});

/* =====================================================================
   TORTA DE AURON
   ===================================================================== */
(function () {
  const cx = 180, cy = 92, rx = 70, ry = 15, col = ['#ffc4d6', '#fff3c9', '#9fe3ff', '#c9f7c0'];
  const velas = Array.from({length: TOTAL_VELAS}, (_, i) => {
    const a = i / TOTAL_VELAS * Math.PI * 2 + Math.PI / 2;
    return {x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a)};
  }).sort((p, q) => p.y - q.y).map(({x, y}, i) => `
    <g class="vela" data-v>
      <rect x="${x - 4}" y="${y - 34}" width="8" height="34" rx="2" fill="${col[i % 4]}"/>
      <path d="M${x} ${y - 34}v-5" stroke="#444" stroke-width="1.5"/>
      <path class="humo" d="M${x} ${y - 46}q-6-8 0-14t0-14" fill="none" stroke="#cbbbe0" stroke-width="3" stroke-linecap="round"/>
      <path class="llama" d="M${x} ${y - 58}c5 6 7 10 7 14a7 7 0 0 1-14 0c0-4 2-8 7-14z" fill="url(#gf)"/>
      <rect x="${x - 12}" y="${y - 64}" width="24" height="66" fill="transparent"/>
    </g>`).join('');
  $('torta-svg').innerHTML = `
    <defs>
      <radialGradient id="gf" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffd54a"/><stop offset="1" stop-color="#ff8a00"/></radialGradient>
      <clipPath id="cc"><circle cx="180" cy="252" r="30"/></clipPath>
    </defs>
    <ellipse cx="180" cy="294" rx="170" ry="14" fill="#0005"/>
    <ellipse cx="180" cy="288" rx="165" ry="14" fill="#e9e1f5"/>
    <rect x="28" y="198" width="304" height="90" rx="14" fill="#ff8fbf"/>
    <ellipse cx="180" cy="200" rx="152" ry="22" fill="#ffb3d3"/>${fleco(180, 214, 15, '#fff3c9', 20, 22)}
    <rect x="60" y="142" width="240" height="64" rx="12" fill="#ffd23f"/>
    <ellipse cx="180" cy="144" rx="120" ry="20" fill="#ffe27a"/>${fleco(180, 158, 12, '#fff3c9', 20, 20)}
    <rect x="95" y="92" width="170" height="54" rx="12" fill="#ff6fae"/>
    <ellipse cx="180" cy="94" rx="85" ry="20" fill="#ff9fc9"/>${fleco(180, 108, 8, '#fff3c9', 21.25, 18, 12)}
    <circle cx="180" cy="252" r="36" fill="#ffd23f"/><circle cx="180" cy="252" r="31" fill="#fff3c9"/>
    <text x="180" y="262" text-anchor="middle" font-size="30">😎</text>
    <image href="${CARA_AURON}" x="150" y="222" width="60" height="60" clip-path="url(#cc)" preserveAspectRatio="xMidYMid slice" onerror="this.remove()"/>
    ${velas}`;
})();

armar(CARTELITOS).forEach((src, i, todas) => {
  const b = document.createElement('button');
  b.className = 'cartel'; b.setAttribute('aria-label', 'Ver foto ampliada');
  const im = new Image(); im.src = src; im.alt = ''; im.onerror = () => b.remove();
  b.appendChild(im); b.onclick = () => abrirVisor(todas, i);
  $('guirnalda').appendChild(b);
});

let quedan = TOTAL_VELAS, stream = null, ctx = null;
function textoVelas() { $('texto-velas').textContent = quedan ? `Quedan ${quedan} velas. Soplá o tocá cada llama 🕯` : ''; }
function revisar() {
  textoVelas();
  if (quedan > 0) return;
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (ctx) ctx.close();
  $('mensaje-final').classList.remove('oculto'); confeti();
}
function apagar(v) { if (!v.classList.contains('apagada')) { v.classList.add('apagada'); quedan--; revisar(); } }
document.querySelectorAll('[data-v]').forEach(v => v.onclick = () => apagar(v));
const apagarTodas = () => document.querySelectorAll('[data-v]:not(.apagada)').forEach(apagar);
$('apagar-todas').onclick = apagarTodas;
textoVelas();

$('soplar').onclick = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const an = ctx.createAnalyser(); an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize); let seguidos = 0;
    $('texto-velas').textContent = 'Escuchando… soplá fuerte 🎤';
    (function medir() {
      if (quedan === 0) return;
      an.getByteTimeDomainData(buf);
      let s = 0; for (const v of buf) { const x = (v - 128) / 128; s += x * x; }
      seguidos = Math.sqrt(s / buf.length) > .12 ? seguidos + 1 : 0;
      if (seguidos > 12) return apagarTodas();
      requestAnimationFrame(medir);
    })();
  } catch (e) { $('texto-velas').textContent = 'No pude usar el micrófono. Tocá las llamas o el botón.'; }
};

/* ---------- video final ---------- */
const video = $('video-final');
video.src = VIDEO_FINAL;
video.addEventListener('play', () => $('fin-video').classList.add('oculto'));
video.addEventListener('ended', () => { $('fin-video').classList.remove('oculto'); confeti(); });
$('repetir-video').onclick = () => { video.currentTime = 0; video.play().catch(() => {}); };

/* ---------- confeti ---------- */
function confeti() {
  const c = $('confeti'), g = c.getContext('2d'), col = ['#ffd23f', '#ff6fae', '#9fe3ff', '#fff3c9', '#fff'];
  c.width = innerWidth; c.height = innerHeight;
  const ps = Array.from({length: 200}, () => ({x: r(0, c.width), y: -r(0, c.height), w: r(6, 14), h: r(8, 18), vy: r(2, 5.5), vx: r(-1, 1), a: r(0, 6.28), va: r(-.2, .2), c: col[Math.floor(r(0, col.length))]}));
  const t0 = performance.now();
  (function paso(t) {
    g.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.x += p.vx + Math.sin(p.a); p.y += p.vy; p.a += p.va;
      if (p.y > c.height && t - t0 < 8000) { p.y = -10; p.x = r(0, c.width); }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    t - t0 < 10500 ? requestAnimationFrame(paso) : g.clearRect(0, 0, c.width, c.height);
  })(t0);
}

/* ---------- cuenta regresiva de apertura ---------- */
(function () {
  const pad = n => String(n).padStart(2, '0');
  let espero = false, t;
  function abrir() {
    clearInterval(t);
    $('escena-cuenta').classList.remove('activa');
    $('escena-0').classList.add('activa');
    if (espero) confeti();
  }
  function tick() {
    const ms = FECHA_APERTURA - Date.now();
    if (ms <= 0) return abrir();
    espero = true;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    $('cuenta').textContent = `${d ? d + 'd ' : ''}${pad(Math.floor(s % 86400 / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
  }
  t = setInterval(tick, 1000);
  tick();
})();
