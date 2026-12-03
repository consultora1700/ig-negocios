// Reel 06 «¿Cuánto gana el que tiene un DIA?» — mundo 3D.
// Zonas: calle horneada del reel 03 con el frente DIA (x≈-5,4, z≈-1,7), la tienda por dentro (x≈300) y la trastienda
// con el escritorio del franquiciado (x≈400). El dato vive en un objeto: llave, escritura con sello, visor de la caja,
// recibos de sueldo, ticket de la cuenta del mes, billete de $100 que se parte, mapa del barrio con stickers DIA, contrato.
// Modelos: Day Job Supermarket LITE (CC0) y Poly Haven (CC0). Logo DIA: Wikimedia Commons (PD-textlogo, marca registrada).
import * as THREE from "./lib/three.module.min.js";
import { GLTFLoader } from "./lib/GLTFLoader.js";
import { RGBELoader } from "./lib/RGBELoader.js";
import * as SkeletonUtils from "./lib/SkeletonUtils.js";
import { RoundedBoxGeometry } from "./lib/RoundedBoxGeometry.js";
import { EffectComposer } from "./lib/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./lib/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "./lib/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "./lib/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "./lib/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./lib/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "./lib/jsm/postprocessing/ShaderPass.js";
import { T } from "./tiempos.js";
export { T };

export const W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eo = (u) => 1 - Math.pow(1 - clamp(u), 3);
const back = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const mix = (a, b, u) => a + (b - a) * u;
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const pesos = (v) => "$" + Math.round(v).toLocaleString("es-AR");
const entre = (t, a, b) => t >= a && t < b;
// azar determinístico (seek-safe)
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); const cielo = new THREE.Color("#000000"); scene.background = cielo;
const cam = new THREE.PerspectiveCamera(40, W / H, 0.02, 400);
function lienzo(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext("2d"), t, w, h, firma: "" }; }
function tex(w, h, draw) { const L = lienzo(w, h); draw(L.g, w, h); L.t.needsUpdate = true; return L.t; }
const F = (peso, px, fam = "Montserrat") => `${peso} ${px}px ${fam}`;
function redondo(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function dibujar(L, firma, fn) { if (L.firma === firma) return; L.firma = firma; fn(L.g, L.w, L.h); L.t.needsUpdate = true; }
const ROJO = "#E30613", NEG = "#0B0C0E", AZ = "#007BFF", AMA = "#FFD400";

// ---------- cargadores ----------
const gl = new GLTFLoader(), hdr = new RGBELoader(), pmrem = new THREE.PMREMGenerator(renderer);
const carga = (u) => new Promise((ok, mal) => gl.load(u, ok, undefined, mal));
const cargaHDR = (u) => new Promise((ok) => hdr.load(u, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; const e = pmrem.fromEquirectangular(t).texture; t.dispose(); ok(e); }));
const texLoader = new THREE.TextureLoader();
const cargaTex = (u) => new Promise((ok) => texLoader.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }));
function textura(u, rep = 1, color = true) { const t = texLoader.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const [ENV_DIA, ENV_NOCHE, ENV_OFI] = await Promise.all(["urban_street_04", "shanghai_bund", "artist_workshop"].map((n) => cargaHDR(`assets/hdri/${n}.hdr`)));
const LOGO = await cargaTex("assets/super/logos/dia_2019_2048.png");

// ---------- calle horneada (reel 03) ----------
const [gSet, indice] = await Promise.all([carga("assets/horneado/set.glb"), fetch("assets/horneado/luz/indice.json").then((r) => r.json())]);
const mapas = {};
await Promise.all(Object.keys(indice).map((n) => new Promise((ok) => hdr.load(`assets/horneado/luz/${encodeURIComponent(n)}.hdr`, (t) => {
  t.flipY = false; t.colorSpace = THREE.LinearSRGBColorSpace; t.channel = 1; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
  mapas[n.replace(/[.:\/\[\]]/g, "")] = t; ok(); }, undefined, () => ok()))));
const set = gSet.scene; scene.add(set);
const MATS = [];
set.traverse((o) => {
  if (!o.isMesh) return; const lm = mapas[o.name] || mapas[o.parent?.name]; const src = o.material;
  if (lm && !o.geometry.attributes.uv1) lm.channel = 0;
  o.material = new THREE.MeshBasicMaterial({ map: src.map || null, color: src.color || new THREE.Color("#999999"), lightMap: lm || null, lightMapIntensity: Math.PI, transparent: src.transparent, alphaTest: src.alphaTest || 0 });
  const brilla = !!(src.emissive && src.emissive.getHex() && !src.map);
  if (brilla) o.material.color = src.emissive.clone().multiplyScalar(1 + (src.emissiveIntensity || 0) * 0.3);
  MATS.push([o.material, o.material.color.clone(), brilla]); o.receiveShadow = true;
  if (/^(copa|tronco|cantero)/.test(o.name) || /^(copa|tronco|cantero)/.test(o.parent?.name || "")) o.visible = false;
});
// vereda de enfrente (donde está la cámara) y pasto
{ const losa = tex(512, 512, (c, w, h) => { c.fillStyle = "#A39C90"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8C857A"; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } });
  losa.wrapS = losa.wrapT = THREE.RepeatWrapping; losa.repeat.set(30, 2);
  const v = new THREE.Mesh(new THREE.BoxGeometry(60, 0.15, 3.2), new THREE.MeshStandardMaterial({ map: losa, roughness: 0.9 })); v.position.set(0, 0.075, 8.6); v.receiveShadow = true; scene.add(v);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: "#3E4636", roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.02, 30); p.receiveShadow = true; scene.add(p); }

// ---------- luces de calle ----------
const hemi = new THREE.HemisphereLight("#C6D6F2", "#8A7C6A", 0.6); scene.add(hemi);
const sol = new THREE.DirectionalLight("#FFE6C8", 3.0); scene.add(sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 60 }); sol.shadow.radius = 6; sol.shadow.blurSamples = 16; sol.shadow.bias = -0.0005;
const haloTex = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(255,240,215,1)"); r.addColorStop(0.25, "rgba(255,210,150,.55)"); r.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function halo(x, y, z, s, tinte = "#FFFFFF") { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: tinte, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); scene.add(m); return m; }
const FAROLES = [-12, -6, 0, 6, 12].map((x) => { const p = new THREE.PointLight("#FFC98A", 0, 9, 1.6); p.position.set(x, 4.2, 0.4); scene.add(p); return [p, halo(x, 4.3, 0.4, 2.2)]; });
const VENT = new THREE.MeshBasicMaterial({ color: "#FFCF8A", transparent: true, opacity: 0, toneMapped: false });
{ for (let i = 0; i < 46; i++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + rnd(i) * 0.4, 0.9), VENT); const x = -14 + rnd(i + 50) * 28; if (x > -8.6 && x < -2.2) continue; v.position.set(x, 3.4 + Math.floor(rnd(i + 99) * 4) * 2.1, -1.48); scene.add(v); } }

// ---------- autos estacionados (Quaternius, CC0, del reel 05) ----------
const PROTO_AUTO = (await carga("assets/p2/auto-v5.glb")).scene;
function auto(pintura, x, z, ry) {
  const o = PROTO_AUTO.clone(true); o.scale.setScalar(1.03); o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o);
  o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((src) => { const mn = src.name || "";
      if (/Paint 1|^Blue$/.test(mn)) return new THREE.MeshPhysicalMaterial({ color: pintura, metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
      if (/Glass|^Windows$/.test(mn)) return new THREE.MeshPhysicalMaterial({ color: "#06080B", roughness: 0.03, clearcoat: 1, envMapIntensity: 1.6 });
      if (/Rim|^Grey$/.test(mn)) return new THREE.MeshStandardMaterial({ color: "#B9BDC4", metalness: 1, roughness: 0.28 });
      const c = src.clone(); c.side = THREE.FrontSide; return c; });
    m.material = Array.isArray(m.material) ? mats : mats[0]; });
  return o;
}
auto("#BFC3C8", -9.6, 0.15 + 1.9, Math.PI / 2); auto("#2B2F36", 1.2, 0.15 + 1.9, -Math.PI / 2); auto("#7A1C22", 6.0, 6.0, Math.PI / 2);

// ---------- frente DIA (copiado de las fotos de Caballito y Coghlan) ----------
const FX = -5.4, FZ = -1.70; // centro del frente, plano de la fachada
const FACH = new THREE.Group(); FACH.position.set(FX, 0.15, FZ); scene.add(FACH);
const carbon = new THREE.MeshStandardMaterial({ color: "#3C4047", roughness: 0.75 });
const blanco = new THREE.MeshStandardMaterial({ color: "#F2F2EF", roughness: 0.6 });
const vidrioLuz = new THREE.MeshBasicMaterial({ color: "#FFF4E0", toneMapped: false, transparent: true, opacity: 1 });
export const logoMat = new THREE.MeshBasicMaterial({ map: LOGO, transparent: true, toneMapped: false, color: new THREE.Color(1, 1, 1) });
const franjaMat = new THREE.MeshBasicMaterial({ color: ROJO, toneMapped: false });
let PERSIANA;
{ const panel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 4.6, 0.12), carbon); panel.position.set(0, 2.3, 0.04); FACH.add(panel);
  const banda = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 0.1), blanco); banda.position.set(-0.6, 3.15, 0.14); FACH.add(banda);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * 1073 / 2048), logoMat); logo.position.set(-0.6, 3.15, 0.2); FACH.add(logo);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, 0.12), franjaMat); franja.position.set(-0.6, 2.58, 0.16); FACH.add(franja);
  // vidriera con el interior iluminado (lienzo con góndolas vistas desde la calle)
  const vista = tex(1024, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#FFFDF6"); gr.addColorStop(1, "#E9E3D6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { const x = 40 + i * 140; g.fillStyle = "#D9D6CF"; g.fillRect(x, 220, 100, 360); for (let k = 0; k < 4; k++) for (let j = 0; j < 6; j++) { g.fillStyle = ["#C8102E", "#1F5FAD", "#F2B705", "#2E8B57", "#E87A1E", "#7A3E9D"][(i + j + k) % 6]; g.fillRect(x + 6 + j * 15, 250 + k * 84, 11, 40); } }
    g.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 4; i++) g.fillRect(80 + i * 260, 40, 160, 14);
    g.fillStyle = ROJO; g.fillRect(60, 120, 230, 70); g.fillStyle = "#fff"; g.font = F(900, 40); g.fillText("OFERTAS", 80, 170); });
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.35), new THREE.MeshBasicMaterial({ map: vista, toneMapped: false })); vidrio.position.set(-0.6, 1.25, 0.11); FACH.add(vidrio); vidrio.userData.vidrio = true;
  [-2.3, -0.6, 1.1].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.06), new THREE.MeshStandardMaterial({ color: "#8E949B", metalness: 0.8, roughness: 0.35 })); m.position.set(x, 1.25, 0.14); FACH.add(m); });
  // cartel de ofertas pegado en el vidrio
  const of = tex(512, 640, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = ROJO; g.fillRect(0, 0, w, 120); g.fillStyle = "#fff"; g.font = F(900, 64); g.fillText("2do al 70%", 40, 88);
    for (let i = 0; i < 4; i++) { g.fillStyle = AMA; g.fillRect(30, 150 + i * 118, w - 60, 96); g.fillStyle = NEG; g.font = F(900, 54); g.fillText("$" + [2490, 1890, 3290, 990][i], 60, 220 + i * 118); } });
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshBasicMaterial({ map: of, toneMapped: false })); cart.position.set(1.95, 1.3, 0.12); FACH.add(cart);
  // persiana metálica (baja al final)
  const pers = tex(256, 512, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = y % 32 ? "#8C9096" : "#7A7E84"; g.fillRect(0, y, w, 16); g.fillStyle = "#666A70"; g.fillRect(0, y + 14, w, 2); } });
  PERSIANA = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.45), new THREE.MeshStandardMaterial({ map: pers, metalness: 0.6, roughness: 0.5 })); PERSIANA.position.set(-0.6, 1.25, 0.18); FACH.add(PERSIANA);
  // cartel de pie (pilón) a la derecha, como Villa Real
  const pilon = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.25), carbon); pilon.position.set(2.6, 1.6, 0.9); FACH.add(pilon);
  const caja = new THREE.Mesh(new RoundedBoxGeometry(1.15, 1.15, 0.3, 3, 0.05), carbon); caja.position.set(2.6, 3.6, 0.9); FACH.add(caja);
  [0.16, -0.16].forEach((z) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0 * 1073 / 2048), logoMat); l.position.set(2.6, 3.6, 0.9 + z); if (z < 0) l.rotation.y = Math.PI; FACH.add(l); });
  FACH.traverse((m) => { if (m.isMesh) { m.castShadow = !m.material.isMeshBasicMaterial; m.receiveShadow = true; } }); }
const luzFrente = new THREE.PointLight("#FFF1DC", 0, 7, 1.5); luzFrente.position.set(FX - 0.6, 3.0, FZ + 0.5); scene.add(luzFrente);
const haloLogo = halo(FX - 0.6, 3.3, FZ + 0.4, 3.2, "#FF4A4A");
export const marcaFrente = new THREE.Object3D(); marcaFrente.position.set(FX - 0.6, 3.9, FZ + 0.3); scene.add(marcaFrente);
export const marcaPuerta = new THREE.Object3D(); marcaPuerta.position.set(FX - 0.6, 2.2, FZ + 0.6); scene.add(marcaPuerta);

// ---------- personas ----------
const TIPOS = ["clienta", "vecino", "vendedor", "repartidor"]; const PP = {};
await Promise.all(TIPOS.map(async (n) => { PP[n] = await carga(`assets/personas/${n}.glb`); }));
function persona(tipo) {
  const g = PP[tipo]; const o = SkeletonUtils.clone(g.scene); scene.add(o);
  o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; if ("sheen" in m.material) m.material.sheen = 0; } });
  const mixer = new THREE.AnimationMixer(o); const acc = {};
  g.animations.forEach((c) => { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); acc[c.name] = a; });
  return { o, mixer, acc };
}
function pose(p, lista) { Object.values(p.acc).forEach((a) => a.setEffectiveWeight(0)); for (const [n, t, w] of lista) { const a = p.acc[n] || p.acc.parado; a.setEffectiveWeight(w); a.time = t % a.getClip().duration; } p.mixer.update(0); }
// recorrido por puntos (seek-safe): camina de punto en punto a 1,1 m/s y se queda en el último
function recorrido(p, t, t0, pts, y = 0, fase = 0, mira = null) {
  let d = Math.max(0, t - t0) * 1.1, i = 0;
  while (i + 1 < pts.length) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (d <= L) break; d -= L; i++; }
  const anda = i + 1 < pts.length && t > t0; const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; const L = Math.max(0.001, Math.hypot(b[0] - a[0], b[1] - a[1])); const u = anda ? d / L : 1;
  const x = mix(a[0], b[0], u), z = mix(a[1], b[1], u); p.o.position.set(x, y, z);
  p.o.rotation.y = anda ? Math.atan2(b[0] - a[0], b[1] - a[1]) : mira ? Math.atan2(mira[0] - x, mira[1] - z) : p.o.rotation.y;
  pose(p, [["caminar", (t - t0) * 1.15 + fase, anda ? 1 : 0], ["parado", t + fase, anda ? 0 : 1]]);
}
export const lucasP = persona("vendedor");
export const marcaLucas = new THREE.Object3D(); scene.add(marcaLucas);
const transeuntes = [persona("clienta"), persona("repartidor")];

// ===== LA TIENDA POR DENTRO (x = 300) =====
export const TX = 300; const TANCHO = 10, TFONDO = 15, TALTO = 3.3;
const M = {};
const LISTA = ["gondola_double_1m", "gondola_end_cap", "fridge_glass_1door", "checkout_belt", "cash_register", "shopping_cart", "shopping_basket", "pallet_wood", "door_sliding_auto", "carton_krunchadoo", "carton_open_cereal_krunchadoo",
  "milk_meadow_full", "soda_fizz_cola", "water_glacia_600", "can_tomato_soup", "cereal_krunchadoo", "chips_coast_salt", "crate_apple", "mounted_fluorescent_lights", "bananas", "long_life_food", "wine_bottles_01", "bleach_bottle", "multi_cleaner_bottle",
  "plastic_crate_02", "yellow_onion", "lemon", "food_apple_01", "steel_frame_shelves_01", "cardboard_box_01"];
await Promise.all(LISTA.map(async (n) => { M[n] = (await carga(`assets/super/m/${n}.glb`)).scene; }));
// carteles en inglés de los muebles → carteles propios en castellano; manijas verdes → rojo DIA
const cartelTex = (txt, fondo = "#3C4047", alto = 128) => tex(1024, alto, (g, w, h) => { g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = F(900, h * 0.55); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4); });
const CARTELES = { g_signs_aisle: cartelTex("ALMACÉN", ROJO), g_signs_fascia: cartelTex("OFERTAS", ROJO), g_signs_fascia_e: cartelTex("LÁCTEOS", "#3C4047") };
function arreglar(o) {
  o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
    const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((src) => {
      if (CARTELES[src.name]) { const c = new THREE.MeshStandardMaterial({ map: CARTELES[src.name], roughness: 0.6, emissive: "#ffffff", emissiveMap: CARTELES[src.name], emissiveIntensity: src.name === "g_signs_fascia_e" ? 0.8 : 0.15 }); return c; }
      if (/pl_green|pc_green/.test(src.name)) { const c = src.clone(); c.color = new THREE.Color(ROJO); return c; }
      return src; });
    m.material = Array.isArray(m.material) ? mats : mats[0]; });
  return o;
}
function poner(o, x, y, z, ry = 0, esc = 1) { const c = arreglar(o.clone(true)); c.position.set(x, y, z); c.rotation.y = ry; c.scale.setScalar(esc); scene.add(c); return c; }
// productos en instancias (cientos de unidades sin pesar)
const INST = [];
function lote(nombre, items) {
  const proto = M[nombre]; proto.updateWorldMatrix(true, true); const partes = []; proto.traverse((m) => { if (m.isMesh) partes.push(m); });
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (const pt of partes) {
    const im = new THREE.InstancedMesh(pt.geometry, pt.material, items.length); im.castShadow = false; im.receiveShadow = true;
    items.forEach(([x, y, z, ry, e = 1], k) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); s.setScalar(e); mm.compose(new THREE.Vector3(x, y, z), q, s).multiply(pt.matrixWorld); im.setMatrixAt(k, mm); });
    im.instanceMatrix.needsUpdate = true; scene.add(im); INST.push(im);
  }
}
{ // piso de porcellanato, paredes grises claras, cielorraso blanco
  const g = new THREE.Group(); g.position.set(TX, 0, 0); scene.add(g);
  const losas = tex(512, 512, (c, w, h) => { c.fillStyle = "#E9E1D2"; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(120,100,80,${0.02 + rnd(i * 4 + j) * 0.04})`; c.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
    c.strokeStyle = "#CFC6B6"; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } });
  losas.wrapS = losas.wrapT = THREE.RepeatWrapping; losas.repeat.set(TANCHO / 2.4, TFONDO / 2.4);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(TANCHO, TFONDO), new THREE.MeshStandardMaterial({ map: losas, roughness: 0.28, metalness: 0.0 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
  const pared = new THREE.MeshStandardMaterial({ color: "#E4E5E7", roughness: 0.9 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(TANCHO, TALTO), pared); fondo.position.set(0, TALTO / 2, -TFONDO / 2); g.add(fondo);
  [-1, 1].forEach((sg) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(TFONDO, TALTO), pared); l.position.set(sg * TANCHO / 2, TALTO / 2, 0); l.rotation.y = -sg * Math.PI / 2; l.receiveShadow = true; g.add(l); });
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(TANCHO, TALTO), new THREE.MeshStandardMaterial({ color: "#3C4047", roughness: 0.8 })); frente.position.set(0, TALTO / 2, TFONDO / 2); frente.rotation.y = Math.PI; g.add(frente);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(TANCHO, TFONDO), new THREE.MeshStandardMaterial({ color: "#F4F4F2", roughness: 1 })); techo.position.y = TALTO; techo.rotation.x = Math.PI / 2; g.add(techo);
  // banda gris oscura con texto como en la foto («PRODUCTOS FRESCOS»), columna roja al fondo
  const banda = new THREE.Mesh(new THREE.PlaneGeometry(TFONDO - 1, 0.75), new THREE.MeshStandardMaterial({ map: tex(2048, 110, (c, w, h) => { c.fillStyle = "#4A4E55"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = F(900, 62); c.fillText("PRODUCTOS FRESCOS", 80, 78); c.fillStyle = ROJO; c.font = "italic 700 58px Manrope"; c.fillText("todos los días", 760, 78); c.fillStyle = "#fff"; c.font = F(900, 62); c.fillText("LÁCTEOS · FIAMBRES · BEBIDAS", 1180, 78); }), roughness: 0.8 }));
  banda.position.set(-TANCHO / 2 + 0.02, TALTO - 0.45, -0.5); banda.rotation.y = Math.PI / 2; g.add(banda);
  const col = new THREE.Mesh(new THREE.BoxGeometry(1.2, TALTO, 0.3), new THREE.MeshStandardMaterial({ color: "#B3262E", roughness: 0.8 })); col.position.set(2.6, TALTO / 2, -TFONDO / 2 + 0.16); g.add(col);
  const logoFondo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6 * 1073 / 2048), logoMat); logoFondo.position.set(-1.2, 2.45, -TFONDO / 2 + 0.02); g.add(logoFondo);
}
// heladeras murales a la izquierda (miran a +x), góndolas en dos pasillos, pared de almacén a la derecha, cajas al frente
const ZG = [-5.5, -4.5, -3.5, -2.5, -1.5, -0.5];
for (let k = 0; k < 11; k++) poner(M.fridge_glass_1door, TX - 4.55, 0, -6.6 + k * 0.8, Math.PI / 2);
[-1.2, 1.6].forEach((x) => { ZG.forEach((z) => poner(M.gondola_double_1m, TX + x, 0, z, Math.PI / 2)); poner(M.gondola_end_cap, TX + x, 0, 0.27, 0); });
ZG.forEach((z) => poner(M.gondola_double_1m, TX + 4.55, 0, z, Math.PI / 2));
poner(M.gondola_double_1m, TX + 4.55, 0, 0.5, Math.PI / 2); poner(M.gondola_double_1m, TX + 4.55, 0, 1.5, Math.PI / 2);
const CAJA_X = TX + 2.4, CAJA_Z = 4.6;
poner(M.checkout_belt, CAJA_X, 0, CAJA_Z, 0); poner(M.checkout_belt, CAJA_X - 3.0, 0, CAJA_Z, 0);
const registradora = poner(M.cash_register, CAJA_X + 0.95, 0.9, CAJA_Z - 0.05, Math.PI); poner(M.cash_register, CAJA_X - 3.0 + 0.95, 0.9, CAJA_Z - 0.05, Math.PI);
poner(M.door_sliding_auto, TX, 0, TFONDO / 2 - 0.1, 0);
for (let i = 0; i < 4; i++) poner(M.shopping_cart, TX - 3.6 + i * 0.22, 0, 6.3, Math.PI / 2 + 0.05);
for (let i = 0; i < 5; i++) poner(M.shopping_basket, TX + 4.2, i * 0.12, 6.4, 0.1 * i);
poner(M.pallet_wood, TX - 2.2, 0, 2.6, 0.2); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) poner(M.carton_krunchadoo, TX - 2.45 + j * 0.62, 0.14 + i * 0.3, 2.6, 0.2);
poner(M.carton_open_cereal_krunchadoo, TX - 1.6, 0.14 + 0.9, 2.6, 0.2);
for (let i = 0; i < 3; i++) poner(M.plastic_crate_02, TX + 3.3, 0, 2.4 + i * 0.45, 0.04 * i);
poner(M.bananas, TX + 3.3, 0.26, 2.4, 0); poner(M.yellow_onion, TX + 3.3, 0.26, 2.85, 0, 1); poner(M.crate_apple, TX + 3.3, 0.26, 3.3, Math.PI / 2);
// tubos fluorescentes en fila (como la foto)
for (let k = 0; k < 7; k++) [-2.9, 0.2, 3.1].forEach((x) => poner(M.mounted_fluorescent_lights, TX + x, TALTO - 0.05, -6.2 + k * 2.0, Math.PI / 2));
const tubosMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });
for (let k = 0; k < 7; k++) [-2.9, 0.2, 3.1].forEach((x) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.85), tubosMat); t.position.set(TX + x, TALTO - 0.08, -6.2 + k * 2.0); scene.add(t); });
// mercadería: llena los estantes (0,16 / 0,57 / 0,99 / 1,40 m) de cada cara de cada góndola
const ESTANTES = [0.165, 0.575, 0.995, 1.405];
const PROD = [["chips_coast_salt", 0.205, 1], ["cereal_krunchadoo", 0.195, 1], ["can_tomato_soup", 0.075, 1], ["milk_meadow_full", 0.075, 1], ["soda_fizz_cola", 0.072, 1], ["water_glacia_600", 0.075, 1], ["bleach_bottle", 0.095, 1], ["multi_cleaner_bottle", 0.095, 1]];
const porProd = {}; PROD.forEach(([n]) => (porProd[n] = []));
export const HUECOS = []; // posiciones de la góndola del primer plano donde «falta mercadería»
function llenarCara(x0, zc, cara, semilla, hueco = false) { // cara: +1 mira a +x, -1 a -x; la góndola va a lo largo de z (1 m)
  ESTANTES.forEach((y, e) => {
    const [n, ancho] = PROD[(semilla + e * 3) % PROD.length]; const cant = Math.floor(0.94 / ancho);
    for (let i = 0; i < cant; i++) for (let f = 0; f < 2; f++) {
      const z = zc - 0.47 + ancho * (i + 0.5); const x = x0 + cara * (0.42 - f * 0.17);
      porProd[n].push([x, y, z, cara > 0 ? Math.PI / 2 : -Math.PI / 2, 1, hueco && (e === 1 || e === 2) && f === 0 && i % 3 === 1]);
    }
  });
}
[-1.2, 1.6].forEach((x, a) => ZG.forEach((z, k) => { llenarCara(TX + x, z, 1, a * 5 + k); llenarCara(TX + x, z, -1, a * 5 + k + 2, x === 1.6 && (z === -3.5 || z === -2.5)); }));
[...ZG, 0.5, 1.5].forEach((z, k) => llenarCara(TX + 4.55, z, -1, k + 4));
// heladeras: leche y agua detrás del vidrio
const heladera = []; for (let k = 0; k < 11; k++) [0.22, 0.6, 0.94, 1.28, 1.58].forEach((y, e) => { for (let i = 0; i < 6; i++) heladera.push([TX - 4.55 + 0.1, y + 0.01, -6.6 + k * 0.8 - 0.28 + i * 0.11, Math.PI / 2]); });
porProd.milk_meadow_full.push(...heladera.filter((_, i) => i % 2 === 0)); porProd.water_glacia_600.push(...heladera.filter((_, i) => i % 2 === 1).map((p) => [p[0], p[1], p[2], p[3], 0.92]));
// separa los «huecos» (mercadería que falta) para mostrarlos/ocultarlos
const HUECO_LOTES = [];
for (const [n] of PROD) { const todos = porProd[n]; const llenos = todos.filter((p) => !p[5]); const vacios = todos.filter((p) => p[5]); lote(n, llenos); if (vacios.length) { const antes = INST.length; lote(n, vacios); HUECO_LOTES.push(...INST.slice(antes)); HUECOS.push(...vacios); } }
// etiquetas amarillas de precio en el borde de cada estante
{ const precios = tex(1024, 64, (g, w, h) => { g.fillStyle = "#F4F4F2"; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = AMA; g.fillRect(12 + i * 170, 6, 120, 52); g.fillStyle = NEG; g.font = F(900, 32); g.fillText("$" + [2490, 1890, 3290, 990, 4200, 2590][i], 20 + i * 170, 45); } });
  const pm = new THREE.MeshBasicMaterial({ map: precios, toneMapped: true }); const geo = new THREE.PlaneGeometry(1.0, 0.045); const pos = [];
  [-1.2, 1.6].forEach((x) => ZG.forEach((z) => ESTANTES.forEach((y) => [1, -1].forEach((c) => pos.push([TX + x + c * 0.505, y - 0.02, z, c])))));
  [...ZG, 0.5, 1.5].forEach((z) => ESTANTES.forEach((y) => pos.push([TX + 4.55 - 0.505, y - 0.02, z, -1])));
  const im = new THREE.InstancedMesh(geo, pm, pos.length); const mm = new THREE.Matrix4(); const q = new THREE.Quaternion();
  pos.forEach(([x, y, z, c], k) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c > 0 ? Math.PI / 2 : -Math.PI / 2); mm.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(k, mm); }); scene.add(im); }
// luz interior: cálida-neutra desde el techo
const luzTienda = []; for (let k = 0; k < 4; k++) [-1.5, 2.5].forEach((x) => { const p = new THREE.PointLight("#FFF6EA", 0, 9, 1.3); p.position.set(TX + x, TALTO - 0.3, -5.5 + k * 3.4); scene.add(p); luzTienda.push(p); });
const solTienda = new THREE.DirectionalLight("#FFF7EE", 0); solTienda.position.set(TX + 2, 12, 4); solTienda.target.position.set(TX, 0, 0); solTienda.castShadow = true; solTienda.shadow.mapSize.set(2048, 2048);
Object.assign(solTienda.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 30 }); solTienda.shadow.radius = 8; solTienda.shadow.blurSamples = 16; solTienda.shadow.bias = -0.0005; scene.add(solTienda, solTienda.target);
// visor de la caja registradora: la venta del mes
export const VISOR = lienzo(640, 300);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.197), new THREE.MeshBasicMaterial({ map: VISOR.t, toneMapped: false })); m.position.set(CAJA_X + 0.95, 1.58, CAJA_Z + 0.25); scene.add(m); }
export const marcaVisor = new THREE.Object3D(); marcaVisor.position.set(CAJA_X + 0.95, 1.72, CAJA_Z + 0.25); scene.add(marcaVisor);
export const marcaGondola = new THREE.Object3D(); marcaGondola.position.set(TX + 1.6 - 0.5, 1.5, -2.5); scene.add(marcaGondola);
export const marcaHeladera = new THREE.Object3D(); marcaHeladera.position.set(TX - 4.2, 2.15, -2.6); scene.add(marcaHeladera);
export const marcaHueco = new THREE.Object3D(); scene.add(marcaHueco);
// clientes de la tienda: recorridos por los pasillos
const CLIENTES = [persona("clienta"), persona("vecino"), persona("repartidor"), persona("clienta"), persona("vecino"), persona("clienta")];
const RUTAS = [
  [[TX - 0.8, 6.2], [TX - 0.2, 3.2], [TX - 0.2, -4.5], [TX + 3.0, -6.6], [TX + 3.0, -1.0], [TX + 3.0, 2.0], [TX + 1.4, 3.7]],
  [[TX - 3.6, -6.4], [TX - 3.6, 1.0], [TX - 3.0, 3.0], [TX - 1.0, 3.8]],
  [[TX + 3.1, 6.0], [TX + 3.1, 1.2], [TX + 3.1, -5.8], [TX + 0.2, -6.7], [TX + 0.2, 1.4]],
  [[TX + 0.2, -6.5], [TX + 0.2, 2.6], [TX + 2.6, 3.8]],
  [[TX - 3.7, 3.4], [TX - 3.7, -5.8], [TX - 0.3, -6.6], [TX - 0.3, 0.4]],
  [[TX + 1.0, 6.4], [TX - 0.3, 3.3], [TX - 3.6, 3.0], [TX - 3.6, -3.0]],
];
export const lucasCaja = [CAJA_X + 0.95, CAJA_Z - 0.75];

// ===== TRASTIENDA: escritorio del franquiciado (x = 400) =====
export const OX = 400;
const PH = {};
await Promise.all(["metal_office_desk", "clipboard", "binder_notebook", "vintage_stapler"].map(async (n) => { PH[n] = (await carga(`assets/p2/${n}/${n}_1k.gltf`)).scene; }));
{ const g = new THREE.Group(); g.position.set(OX, 0, 0); scene.add(g);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), new THREE.MeshStandardMaterial({ map: textura("assets/tex/Concrete044C/Concrete044C_Color.jpg", 3), roughnessMap: textura("assets/tex/Concrete044C/Concrete044C_Roughness.jpg", 3, false), roughness: 1 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; g.add(piso);
  const mw = new THREE.MeshStandardMaterial({ map: textura("assets/tex/Plaster003/Plaster003_Color.jpg", 3), roughness: 1, color: "#E8E2D8" });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.2), mw); fondo.position.set(0, 1.6, -3.5); fondo.receiveShadow = true; g.add(fondo);
  [-1, 1].forEach((s) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.2), mw); l.position.set(s * 4, 1.6, 0); l.rotation.y = -s * Math.PI / 2; g.add(l); }); }
const esc = PH.metal_office_desk.clone(true); esc.position.set(OX, 0, 0); esc.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(esc);
const MESA = new THREE.Box3().setFromObject(esc).max.y + 0.001;
{ const b = PH.binder_notebook.clone(true); b.position.set(OX - 0.62, MESA, -0.25); b.rotation.y = 0.3; scene.add(b); const s = PH.vintage_stapler.clone(true); s.position.set(OX + 0.62, MESA, -0.25); s.rotation.y = -0.6; scene.add(s); }
// estanterías de depósito con cajas detrás
for (let i = 0; i < 3; i++) { const e = arreglar(M.steel_frame_shelves_01.clone(true)); e.position.set(OX - 2.4 + i * 1.2, 0, -3.15); scene.add(e); for (let k = 0; k < 3; k++) { const c = arreglar(M.cardboard_box_01.clone(true)); c.position.set(OX - 2.4 + i * 1.2 + (k - 1) * 0.3, 0.06 + k * 0.7, -3.1); c.scale.setScalar(0.7); scene.add(c); } }
const lamparaLuz = new THREE.PointLight("#FFD9A8", 0, 6, 1.4); lamparaLuz.position.set(OX - 0.5, 1.8, 0.6); scene.add(lamparaLuz);
function papel(w, h, cw, ch, x, z, ry = 0) {
  const L = lienzo(cw, ch); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: L.t, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, MESA + 0.0015, z); m.receiveShadow = true; scene.add(m); L.mesh = m; return L;
}
export const ESCRITURA = papel(0.21, 0.297, 840, 1188, OX + 0.06, 0.08, -0.06);
export const TICKET = papel(0.13, 0.36, 520, 1440, OX + 0.0, 0.06, 0.02);
export const RECIBOS = [0, 1, 2, 3, 4].map((k) => papel(0.16, 0.11, 640, 440, OX - 0.32 + k * 0.012, 0.18 - k * 0.006, 0.12 - k * 0.05));
export const BILLETE = [lienzo(900, 420), lienzo(100, 420)]; // 90 % / 10 %
export const MAPA = papel(0.42, 0.297, 1680, 1188, OX, 0.06, 0.0);
export const CONTRATO = papel(0.21, 0.297, 840, 1188, OX - 0.02, 0.08, 0.04);
const billG = [0, 1].map((k) => { const w = k ? 0.016 : 0.144; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.067), new THREE.MeshStandardMaterial({ map: BILLETE[k].t, roughness: 0.85 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m; });
// sello, llave del local, casita en miniatura (la garantía)
const sello = new THREE.Group(); scene.add(sello);
{ const madera = new THREE.MeshStandardMaterial({ color: "#6B4A2E", roughness: 0.55 }); const goma = new THREE.MeshStandardMaterial({ color: "#2A2A2A", roughness: 0.9 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.025, 0.045, 2, 0.004), madera); base.position.y = 0.0185; sello.add(base);
  const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.006, 0.04), goma); g2.position.y = 0.003; sello.add(g2);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 16), madera); mango.position.y = 0.065; sello.add(mango);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 14), madera); bola.position.y = 0.105; sello.add(bola);
  sello.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
const llave = new THREE.Group(); scene.add(llave);
{ const met = new THREE.MeshStandardMaterial({ color: "#C9A86A", roughness: 0.25, metalness: 1 });
  const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 28), met); llave.add(cabeza);
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.003, 0.055), met); hoja.position.set(0, 0, 0.044); llave.add(hoja);
  [0.03, 0.045, 0.058].forEach((z, i) => { const d = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.003, 0.005), met); d.position.set(0.006, 0, z); d.scale.x = 1 + i * 0.4; llave.add(d); });
  const llavero = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.006, 0.04, 2, 0.003), new THREE.MeshStandardMaterial({ color: ROJO, roughness: 0.5 })); llavero.position.set(0, 0, -0.04); llave.add(llavero);
  llave.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
const casita = new THREE.Group(); scene.add(casita);
{ const pared = new THREE.MeshStandardMaterial({ color: "#EDE3D1", roughness: 0.8 }), teja = new THREE.MeshStandardMaterial({ color: "#A8442E", roughness: 0.7 }), marco = new THREE.MeshStandardMaterial({ color: "#3A3E46", roughness: 0.6 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.07), pared); cuerpo.position.y = 0.03; casita.add(cuerpo);
  const techo = new THREE.Mesh(new THREE.CylinderGeometry(0.0001, 0.07, 0.04, 4, 1), teja); techo.position.y = 0.08; techo.rotation.y = Math.PI / 4; techo.scale.set(1.0, 1, 0.82); casita.add(techo);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.03, 0.002), marco); puerta.position.set(0, 0.015, 0.036); casita.add(puerta);
  [-0.026, 0.026].forEach((x) => { const v = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, 0.002), new THREE.MeshBasicMaterial({ color: "#FFE3A8", toneMapped: false })); v.position.set(x, 0.035, 0.036); casita.add(v); });
  casita.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
// lapicera para el contrato
const birome = new THREE.Group(); scene.add(birome);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 12), new THREE.MeshStandardMaterial({ color: "#1C3F94", roughness: 0.4 })); b.rotation.z = Math.PI / 2; birome.add(b);
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.012, 12), new THREE.MeshStandardMaterial({ color: "#C9CCD1", metalness: 1, roughness: 0.3 })); p.rotation.z = -Math.PI / 2; p.position.x = 0.076; birome.add(p); birome.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
// stickers DIA sobre el mapa del barrio (1 a 4 tiendas)
const STICK = [[-0.11, -0.05], [0.07, 0.07], [0.13, -0.08], [-0.05, 0.09]].map(([dx, dz]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05 * 1073 / 2048), new THREE.MeshBasicMaterial({ map: LOGO, transparent: true, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(OX + dx, MESA + 0.004, 0.06 + dz); scene.add(m); return m; });
export const marcaLlave = new THREE.Object3D(), marcaCasa = new THREE.Object3D(), marcaTicket = new THREE.Object3D(), marcaRecibos = new THREE.Object3D(), marcaB90 = new THREE.Object3D(), marcaB10 = new THREE.Object3D(), marcaMapa = new THREE.Object3D(), marcaContrato = new THREE.Object3D();
scene.add(marcaLlave, marcaCasa, marcaTicket, marcaRecibos, marcaB90, marcaB10, marcaMapa, marcaContrato);

// ---------- posproceso: AO + profundidad de campo + brillo + color ----------
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const gtao = new GTAOPass(scene, cam, W, H); gtao.blendIntensity = 0.85; composer.addPass(gtao);
const bokeh = new BokehPass(scene, cam, { focus: 5, aperture: 0.002, maxblur: 0.012 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.6, 0.85); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grado = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vin: { value: 0.4 }, oscuro: { value: 0 }, noche: { value: 0 }, gris: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vin, oscuro, noche, gris; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; c.rgb *= (1.0 - vin * dot(q, q) * 1.6) * (1.0 - oscuro);
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.25); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); c.rgb = mix(vec3(l), c.rgb, (1.08 - 0.3 * noche) * (1.0 - 0.7 * gris));
      gl_FragColor = c; }` });
composer.addPass(grado);

// ---------- planos ----------
// [desde, zona, pos0, pos1, mira0, mira1, fov, apertura, escena]
const PL = [
  // GANCHO: de noche, el cartel se enciende; Lucas en la puerta
  [T.gancho, "calle", [-1.2, 1.2, 12.5], [-3.4, 2.0, 8.2], [-5.6, 2.6, -1.7], [-5.8, 2.8, -1.7], 38, 0.0008, "noche"],
  [T.pregunta, "calle", [-4.6, 1.5, 6.4], [-5.0, 1.55, 5.2], [-5.9, 1.6, -1.0], [-5.9, 1.7, -1.2], 36, 0.002, "lucasPuerta"],
  // CAP. 1 — LO QUE PONÉS
  [T.necesitas, "ofi", [OX + 0.12, MESA + 0.7, 0.7], [OX + 0.08, MESA + 0.62, 0.62], [OX + 0.02, MESA, 0.1], [OX + 0.02, MESA, 0.1], 36, 0.005, "escritura"],
  [T.aCambio, "tienda", [TX + 4.2, 3.0, 7.0], [TX + 3.2, 2.6, 6.2], [TX - 1.0, 0.8, -3.0], [TX - 1.2, 0.8, -3.5], 50, 0.0006, "armado"],
  [T.nadie, "tienda", [TX + 0.55, 1.25, -1.2], [TX + 0.6, 1.2, -2.0], [TX + 1.1, 0.95, -3.0], [TX + 1.1, 0.95, -3.6], 40, 0.006, "abierta"],
  [T.vos, "tienda", [CAJA_X + 0.6, 1.8, CAJA_Z + 1.9], [CAJA_X + 0.75, 1.75, CAJA_Z + 1.5], [CAJA_X + 0.95, 1.3, CAJA_Z - 0.1], [CAJA_X + 0.95, 1.35, CAJA_Z - 0.1], 40, 0.004, "abierta"],
  // CAP. 2 — LA CUENTA DE UN MES
  [T.tomemos, "tienda", [TX + 0.3, 9.0, 3.5], [TX + 0.3, 9.6, 2.5], [TX + 0.1, 0, -0.2], [TX + 0.1, 0, -0.5], 52, 0.0003, "timelapse"],
  [T.once, "ofi", [OX + 0.0, MESA + 0.62, 0.42], [OX + 0.0, MESA + 0.56, 0.38], [OX + 0.0, MESA, 0.04], [OX + 0.0, MESA, 0.03], 36, 0.006, "ticket"],
  [T.empleados, "ofi", [OX - 0.28, MESA + 0.4, 0.5], [OX - 0.26, MESA + 0.34, 0.44], [OX - 0.28, MESA, 0.16], [OX - 0.27, MESA, 0.15], 36, 0.008, "recibos"],
  [T.luz, "tienda", [TX - 1.9, 1.45, 1.6], [TX - 2.4, 1.4, 0.4], [TX - 4.4, 1.2, -2.0], [TX - 4.4, 1.2, -2.8], 42, 0.003, "abierta"],
  [T.iibb, "ofi", [OX + 0.0, MESA + 0.58, 0.4], [OX + 0.0, MESA + 0.52, 0.36], [OX + 0.0, MESA, 0.04], [OX + 0.0, MESA, 0.02], 36, 0.006, "ticket"],
  [T.pierde, "tienda", [TX + 0.2, 1.3, -0.6], [TX + 0.4, 1.25, -1.6], [TX + 1.1, 0.95, -2.5], [TX + 1.1, 0.95, -3.3], 40, 0.006, "inventario"],
  [T.quedan, "ofi", [OX + 0.0, MESA + 0.5, 0.5], [OX + 0.0, MESA + 0.44, 0.46], [OX + 0.0, MESA, 0.12], [OX + 0.0, MESA, 0.1], 36, 0.008, "ticket"],
  // CAP. 3 — SI VENDE UN POCO MENOS
  [T.cap3, "tienda", [TX - 0.2, 2.4, 6.6], [TX - 0.2, 2.2, 5.6], [TX + 0.2, 1.0, -2.0], [TX + 0.2, 1.0, -2.5], 48, 0.0008, "menos"],
  [T.gratis, "calle", [-4.8, 1.4, 6.8], [-5.0, 1.6, 5.6], [-5.8, 2.4, -1.7], [-5.8, 2.6, -1.7], 36, 0.0015, "titila"],
  [T.porque, "ofi", [OX + 0.03, MESA + 0.85, 0.32], [OX + 0.03, MESA + 0.78, 0.28], [OX + 0.03, MESA, 0.03], [OX + 0.03, MESA, 0.03], 32, 0.004, "billete"],
  [T.punto, "tienda", [TX + 0.15, 1.15, -1.4], [TX + 0.25, 1.1, -2.0], [TX + 1.1, 1.0, -2.5], [TX + 1.1, 1.0, -3.2], 38, 0.006, "huecos"],
  // ¿POR QUÉ LA ABREN?
  [T.entonces, "calle", [3.5, 9.0, 17.0], [0.5, 7.0, 14.0], [-5.2, 1.5, -1.6], [-5.4, 1.8, -1.6], 40, 0.0005, "noche2"],
  [T.pusiste, "ofi", [OX + 0.3, MESA + 0.42, 0.5], [OX + 0.22, MESA + 0.36, 0.42], [OX + 0.05, MESA, 0.08], [OX + 0.05, MESA, 0.08], 36, 0.008, "escritura"],
  [T.mitad, "ofi", [OX + 0.0, MESA + 0.62, 0.2], [OX + 0.0, MESA + 0.56, 0.16], [OX + 0.0, MESA, 0.05], [OX + 0.0, MESA, 0.05], 40, 0.004, "mapa"],
  // MÉTODO
  [T.antes, "ofi", [OX + 0.28, MESA + 0.42, 0.5], [OX + 0.2, MESA + 0.36, 0.42], [OX - 0.02, MESA, 0.08], [OX - 0.02, MESA, 0.08], 36, 0.008, "contrato"],
  [T.abririas, "calle", [-4.4, 1.6, 7.6], [-4.0, 2.2, 10.6], [-5.8, 1.6, -1.7], [-5.6, 2.0, -1.7], 38, 0.001, "cierra"],
];
function plano(t) { let i = 0; while (i + 1 < PL.length && t >= PL[i + 1][0]) i++; return i; }

// ---------- lienzos ----------
function selloSobre(g, cx, cy, txt, color, rot = -0.12, esc = 1) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(esc, esc); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 9; g.font = F(900, 62); const tw = g.measureText(txt).width;
  redondo(g, -tw / 2 - 30, -56, tw + 60, 100, 14); g.stroke(); g.textAlign = "center"; g.fillText(txt, 0, 18); g.restore(); g.textAlign = "left";
}
function escrituraAt(t) {
  const st = t >= T.casa + 0.35; dibujar(ESCRITURA, String(st), (g, w, h) => {
    g.fillStyle = "#FBF8F2"; g.fillRect(0, 0, w, h); g.fillStyle = "#3A3E46"; g.font = F(900, 46); g.textAlign = "center"; g.fillText("ESCRITURA", w / 2, 110); g.font = F(700, 26, "Inter"); g.fillStyle = "#5A6070"; g.fillText("Inmueble ofrecido en garantía", w / 2, 156); g.textAlign = "left";
    g.strokeStyle = "#D7D2C6"; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(70, 240 + i * 52); g.lineTo(w - 70 - (i % 3) * 90, 240 + i * 52); g.stroke(); }
    g.fillStyle = "#9299A3"; g.font = F(700, 22, "Inter"); g.fillText("Documento de ejemplo", 70, h - 50);
    if (st) selloSobre(g, w / 2, 640, "GARANTÍA HIPOTECARIA", "rgba(179,38,46,.9)", -0.16, 0.95);
  });
}
function visorAt(t, venta, rot = "VENTA DEL MES") {
  dibujar(VISOR, String(Math.round(venta / 10000)) + rot, (g, w, h) => {
    g.fillStyle = "#06110A"; g.fillRect(0, 0, w, h); g.fillStyle = "#7CFFB2"; g.font = F(800, 30); g.fillText(rot, 30, 56);
    g.font = F(700, 84, "Inter"); g.textAlign = "right"; g.fillText(pesos(venta), w - 26, 170); g.textAlign = "left"; g.fillStyle = "#3C8F5E"; g.font = F(700, 26, "Inter"); g.fillText("TIENDA DE EJEMPLO · DIA", 30, 250);
  });
}
function partir(g, txt, ancho) { const out = []; for (const par of txt.split("\n")) { let l = ""; for (const w of par.split(" ")) { const p = l ? l + " " + w : w; if (g.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p; } out.push(l); } return out; }
function ticketAt(L, t, lineas, cab, sellos) {
  const vis = lineas.filter((l) => t >= l[0]).length; const sv = sellos.filter((s) => t >= s[0]).length;
  dibujar(L, vis + "|" + sv, (g, w, h) => {
    g.fillStyle = "#FBFAF7"; g.fillRect(0, 0, w, h); const Mg = 28;
    g.drawImage(LOGO.image, w / 2 - 70, 30, 140, 140 * 1073 / 2048);
    g.fillStyle = NEG; g.font = F(900, 34, "Inter"); g.textAlign = "center"; g.fillText(cab[0], w / 2, 150); g.font = F(700, 23, "Inter"); g.fillStyle = "#5A6070"; g.fillText(cab[1], w / 2, 186); g.fillText(cab[2], w / 2, 216); g.textAlign = "left";
    g.strokeStyle = "#BDB7AA"; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(Mg, 246); g.lineTo(w - Mg, 246); g.stroke(); g.setLineDash([]);
    let y = 296;
    lineas.slice(0, vis).forEach(([, txt, val, tipo]) => {
      const tot = tipo === "total"; if (tot) { g.strokeStyle = NEG; g.lineWidth = 3; g.beginPath(); g.moveTo(Mg, y - 28); g.lineTo(w - Mg, y - 28); g.stroke(); y += 8; }
      const vSz = tot ? 36 : 27, lSz = tot ? 30 : 24, lh = tot ? 32 : 27;
      g.font = F(900, vSz, "Inter"); const vw = g.measureText(val).width;
      g.font = F(tot ? 900 : 600, lSz, "Inter"); const filas = partir(g, txt, w - 2 * Mg - vw - 14);
      g.fillStyle = tipo === "menos" ? "#9E2A30" : NEG; filas.forEach((f, i) => g.fillText(f, Mg, y + i * lh));
      g.font = F(900, vSz, "Inter"); g.textAlign = "right"; g.fillText(val, w - Mg, y + (tot ? 2 : 0)); g.textAlign = "left";
      y += lh * filas.length + (tot ? 30 : 24); });
    sellos.slice(0, sv).forEach(([, txt, color]) => { g.font = F(900, 54); const ancho = g.measureText(txt).width + 60; selloSobre(g, w / 2, Math.min(h - 80, Math.max(y + 60, h * 0.8)), txt, color, -0.08, Math.min(0.85, (w - 50) / ancho)); });
  });
}
const TK = () => [[T.once + 0.3, "Comisión 11 %\nsobre $160.000.000", "$17.600.000"], [T.empleados + 0.6, "5 empleados (cargas\ny aguinaldo)", "−$10.217.074", "menos"], [T.luz + 0.4, "Luz (súper con\nheladeras)", "−$1.300.000", "menos"],
  [T.iibb + 0.2, "Ingresos Brutos", "−$792.000", "menos"], [T.iibb + 1.0, "Contador, uniformes,\nmantenimiento", "−$500.000", "menos"], [T.pierde + 0.6, "Merma 0,5 %\n(vencido, roto, robado)", "−$800.000", "menos"], [T.quedan + 0.4, "TE QUEDAN", "$3.990.926", "total"]];
function recibosAt(t) {
  RECIBOS.forEach((L, k) => dibujar(L, "r" + k, (g, w, h) => {
    g.fillStyle = "#FBF8F2"; g.fillRect(0, 0, w, h); g.fillStyle = NEG; g.font = F(900, 34); g.fillText("RECIBO DE SUELDO", 30, 56); g.fillStyle = "#5A6070"; g.font = F(700, 20, "Inter"); g.fillText(["Cajera · Cajero A", "Repositor · Vendedor B", "Cajero A", "Repositora · Vendedor B", "Encargada · Cajero A"][k] + " · CCT 130/75", 30, 88);
    g.strokeStyle = "#D7D2C6"; g.lineWidth = 2; [120, 300].forEach((y) => { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); });
    g.fillStyle = "#3A3E46"; g.font = F(600, 22, "Inter"); g.fillText("Básico nov. 2026", 30, 160); g.fillText("Presentismo 8,33 %", 30, 196); g.fillText("Cargas sociales + aguinaldo", 30, 232);
    g.textAlign = "right"; g.fillText("$1.370.972", w - 30, 160); g.fillText("$114.248", w - 30, 196); g.fillText("+$558.195", w - 30, 232); g.textAlign = "left";
    g.fillStyle = NEG; g.font = F(900, 26, "Inter"); g.fillText("COSTO PARA VOS", 30, 350); g.textAlign = "right"; g.font = F(900, 40, "Inter"); g.fillText("$2.043.415", w - 30, 356); g.textAlign = "left";
    g.fillStyle = "#9299A3"; g.font = F(700, 16, "Inter"); g.fillText("Ejemplo · cargas 27 % (supuesto)", 30, h - 24);
  }));
}
function billeteAt(t) {
  const corte = t >= T.cien + 0.3; [0, 1].forEach((k) => dibujar(BILLETE[k], String(k) + corte, (g, w, h) => {
    const W2 = 1000; g.save(); g.translate(k ? -900 : 0, 0);
    g.fillStyle = "#6F8FB8"; g.fillRect(0, 0, W2, h); g.fillStyle = "#4F74A3"; g.fillRect(16, 16, W2 - 32, h - 32); g.fillStyle = "#C9D8EA"; g.beginPath(); g.ellipse(W2 * 0.72, h / 2, 110, 140, 0, 0, 7); g.fill();
    g.fillStyle = "#FFFFFF"; g.font = F(900, 150); g.fillText("100", 50, 190); g.font = F(800, 36); g.fillText("BILLETE DE EJEMPLO", 54, 260); g.strokeStyle = "#2E4A6B"; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W2 * 0.72, h / 2, 30 + i * 13, 0, 7); g.stroke(); }
    g.restore(); if (corte) { g.strokeStyle = "rgba(0,0,0,.35)"; g.setLineDash([10, 8]); g.lineWidth = 4; g.beginPath(); g.moveTo(k ? 2 : w - 2, 0); g.lineTo(k ? 2 : w - 2, h); g.stroke(); g.setLineDash([]); }
  }));
}
function mapaAt(t) {
  dibujar(MAPA, "m", (g, w, h) => {
    g.fillStyle = "#F1EFE8"; g.fillRect(0, 0, w, h); const B = 150, G = 26;
    for (let i = -1; i < 12; i++) for (let j = -1; j < 9; j++) { g.fillStyle = (i * 7 + j * 3) % 11 === 0 ? "#CFE3C4" : "#E2DED3"; redondo(g, i * (B + G) + 30 - j * 14, j * (B + G) + 20, B, B, 8); g.fill(); }
    g.strokeStyle = "#FFFFFF"; g.lineWidth = 34; g.beginPath(); g.moveTo(0, h * 0.58); g.lineTo(w, h * 0.46); g.stroke(); g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.44, h); g.stroke();
    g.fillStyle = "#5A6070"; g.font = F(800, 30); g.fillText("AV. RIVADAVIA", w * 0.06, h * 0.56 - 24); g.fillStyle = NEG; g.font = F(900, 44); g.fillText("MIS TIENDAS", 40, 70); g.fillStyle = "#9299A3"; g.font = F(700, 22, "Inter"); g.fillText("Barrio de ejemplo", 40, 104);
  });
}
function contratoAt(t) {
  const k = [T.c1, T.c2, T.c3].filter((a) => t >= a + 0.2).length; dibujar(CONTRATO, String(k), (g, w, h) => {
    g.fillStyle = "#FBF8F2"; g.fillRect(0, 0, w, h); g.fillStyle = NEG; g.font = F(900, 44); g.fillText("CONTRATO DE FRANQUICIA", 60, 110); g.fillStyle = "#5A6070"; g.font = F(700, 24, "Inter"); g.fillText("Antes de firmar, pedí por escrito:", 60, 160);
    const L = ["Cuánto te pagan y sobre qué", "Venta real de los últimos 12 meses", "Cómo se cuenta lo que falta"];
    L.forEach((x, i) => { const y = 270 + i * 150; g.strokeStyle = "#3A3E46"; g.lineWidth = 5; g.strokeRect(60, y - 50, 64, 64); g.fillStyle = i < k ? NEG : "#B9B4A8"; g.font = F(800, 36, "Inter"); g.fillText(x, 150, y);
      if (i < k) { g.strokeStyle = AZ; g.lineWidth = 12; g.beginPath(); g.moveTo(68, y - 18); g.lineTo(90, y + 6); g.lineTo(134, y - 58); g.stroke(); } });
    g.strokeStyle = "#D7D2C6"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(60, 760 + i * 50); g.lineTo(w - 60 - (i % 2) * 120, 760 + i * 50); g.stroke(); }
    g.fillStyle = "#9299A3"; g.font = F(700, 22, "Inter"); g.fillText("Documento de ejemplo", 60, h - 50);
  });
}

// ---------- utilidades ----------
const _v = new THREE.Vector3();
export function aPantalla(obj, local = [0, 0, 0]) { obj.updateWorldMatrix(true, false); _v.set(...local); obj.localToWorld(_v); _v.project(cam); return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, vis: _v.z < 1 && _v.z > -1 }; }
export const estado = { plano: 0, zona: "calle" };
// venta del mes según el momento (escalera del capítulo 3)
export function ventaAt(t) {
  if (t < T.cap3) return 160e6;
  const pasos = [[T.v150, 150e6], [T.v140, 140e6], [T.v130, 130e6], [T.v120, 120e6]]; let v = 160e6;
  for (const [a, x] of pasos) if (t >= a) v = x; return v;
}

export function render(t, oscuro = 0) {
  const i = plano(t); const P = PL[i]; const [t0, zona] = P; const escn = P[8] || ""; const t1 = i + 1 < PL.length ? PL[i + 1][0] : T.fin; const u = ease(clamp((t - t0) / (t1 - t0))); const s = t - t0;
  const calle = zona === "calle", tienda = zona === "tienda", ofi = zona === "ofi";
  // --- calle: siempre de noche (el súper de barrio iluminado) ---
  const n = calle ? 1 : 0;
  const encendido = escn === "noche" && i === 0 ? sstep(0.4, 1.6, t) : 1;
  const titila = escn === "titila" ? (Math.sin(t * 31) > 0.2 || (t - t0) > 1.6 ? 0.25 : 1) * (0.6 + 0.4 * Math.sin(t * 7)) : 1;
  const cierra = escn === "cierra" ? eo((t - t0 - 0.6) / 2.2) : 0;
  logoMat.color.setScalar(mix(0.18, 1, encendido) * titila); haloLogo.material.opacity = encendido * titila * 0.55; haloLogo.visible = calle;
  luzFrente.intensity = calle ? 3 * encendido * titila : 0;
  PERSIANA.position.y = 1.25 + (1 - cierra) * 2.45; PERSIANA.visible = cierra > 0.001;
  FAROLES.forEach(([p, h]) => { p.intensity = n * 14; h.material.opacity = n; h.visible = n > 0.01; });
  VENT.opacity = n * 0.95;
  // --- personas ---
  lucasP.o.visible = false; transeuntes.forEach((p) => (p.o.visible = false)); CLIENTES.forEach((p) => (p.o.visible = false));
  if (calle) {
    transeuntes.forEach((p, k) => { p.o.visible = true; const L = 26, v = 1.1, ss = ((t * v + k * 13) % L); const ida = k % 2 === 0; recorrido(p, ss / v, 0, [[ida ? -13 : 13, 0.2 + k * 0.4], [ida ? 13 : -13, 0.2 + k * 0.4]], 0.15, k * 0.7); });
    if (escn === "lucasPuerta" || escn === "cierra") { lucasP.o.visible = true; recorrido(lucasP, t, 0, [[FX - 0.5, FZ + 0.75]], 0.15, 0.4, escn === "cierra" ? [FX - 0.5, FZ] : [P[2][0], P[2][2]]); }
  }
  if (tienda) {
    // cuántos clientes hay: lleno con 160 M, se vacía a medida que baja la venta; de noche (inventario) nadie
    const v = ventaAt(t); let cant = escn === "inventario" || escn === "armado" ? 0 : escn === "huecos" ? 2 : Math.round(mix(1, 6, (v - 120e6) / 40e6));
    const vel = escn === "timelapse" ? 3.2 : 1; const t0c = escn === "timelapse" ? T.tomemos : t0;
    CLIENTES.forEach((p, k) => { if (k >= cant) return; p.o.visible = true; const ruta = RUTAS[k]; const dur = ruta.reduce((a, q, j) => a + (j ? Math.hypot(q[0] - ruta[j - 1][0], q[1] - ruta[j - 1][1]) : 0), 0) / 1.1 + 2;
      const tt = ((t - t0c) * vel + k * 2.7) % dur; recorrido(p, t0c + tt, t0c, ruta, 0, k * 0.9); });
    if (escn !== "timelapse" && escn !== "armado") { lucasP.o.visible = true; recorrido(lucasP, t, 0, [lucasCaja], 0, 0.2, [lucasCaja[0], lucasCaja[1] + 3]); }
  }
  marcaLucas.position.copy(lucasP.o.position).add(new THREE.Vector3(0, 1.95, 0));
  // --- tienda: se arma (timelapse) y mercadería que falta ---
  const arma = escn === "armado" ? eo((t - t0 - 0.2) / 2.4) : 1;
  INST.forEach((im) => (im.visible = arma > 0.98 || (arma > 0.4 && !HUECO_LOTES.includes(im))));
  HUECO_LOTES.forEach((im) => (im.visible = arma > 0.98 && escn !== "huecos"));
  if (HUECOS.length) marcaHueco.position.set(HUECOS[0][0] + 0.2, HUECOS[0][1] + 0.18, HUECOS[0][2]);
  const nocheTienda = escn === "inventario" ? 0.55 : 0; const parpadeo = escn === "menos" && t >= T.v120 ? (Math.sin(t * 40) > 0.6 ? 0.4 : 1) : 1;
  luzTienda.forEach((p) => (p.intensity = tienda ? 5 * (1 - nocheTienda) * mix(0.3, 1, arma) * parpadeo : 0)); solTienda.intensity = tienda ? 0.9 * (1 - nocheTienda) * parpadeo : 0;
  tubosMat.color.setScalar(tienda ? (1 - nocheTienda * 0.8) * parpadeo : 1);
  // --- escritorio: qué hay sobre la mesa ---
  ESCRITURA.mesh.visible = escn === "escritura"; casita.visible = llave.visible = escn === "escritura";
  casita.position.set(OX + 0.2, MESA, 0.0); casita.rotation.y = -0.5; llave.position.set(OX - 0.12, MESA + 0.003, 0.2); llave.rotation.y = 0.7;
  const baja = (ta) => { const d = t - ta; return d < -0.35 || d > 0.6 ? 1 : d < 0 ? 1 - eo((d + 0.35) / 0.35) : d < 0.25 ? 0 : eo((d - 0.25) / 0.35); };
  sello.visible = escn === "escritura" && t > T.casa - 0.4 && t < T.aCambio; sello.position.set(OX + 0.06, MESA + 0.16 * baja(T.casa + 0.35), 0.13);
  TICKET.mesh.visible = escn === "ticket"; RECIBOS.forEach((L) => (L.mesh.visible = escn === "recibos" || escn === "ticket"));
  RECIBOS.forEach((L, k) => { L.mesh.position.set(OX - 0.33 + k * 0.012, MESA + 0.0015 + k * 0.0004, 0.2 - k * 0.006); if (escn === "recibos") { const ap = eo((t - T.empleados - 0.15 - k * 0.22) / 0.3); L.mesh.position.y += (1 - ap) * 0.12; L.mesh.visible = ap > 0.02; } });
  const enBill = escn === "billete"; billG.forEach((m) => (m.visible = enBill)); const sep = enBill ? eo((t - T.cien - 0.5) / 0.8) : 0;
  billG[0].position.set(OX - 0.008 - sep * 0.04, MESA + 0.002, 0.03); billG[1].position.set(OX + 0.072 + sep * 0.04, MESA + 0.002, 0.03 + sep * 0.01); billG[1].rotation.z = -sep * 0.25;
  MAPA.mesh.visible = escn === "mapa"; STICK.forEach((m, k) => { const a = escn === "mapa" ? back((t - (T.mitad + 0.6 + k * 0.55)) / 0.35) : 0; m.visible = a > 0.01; m.scale.setScalar(Math.max(0.01, a)); });
  CONTRATO.mesh.visible = birome.visible = escn === "contrato"; birome.position.set(OX + 0.14, MESA + 0.004, 0.0); birome.rotation.y = 0.5;
  marcaLlave.position.set(OX - 0.12, MESA + 0.01, 0.2); marcaCasa.position.set(OX + 0.2, MESA + 0.1, 0.0); marcaTicket.position.set(OX, MESA + 0.002, -0.08); marcaRecibos.position.set(OX - 0.31, MESA + 0.01, 0.17);
  marcaB90.position.set(OX - 0.008 - sep * 0.04, MESA + 0.004, 0.03); marcaB10.position.set(OX + 0.072 + sep * 0.04, MESA + 0.004, 0.04); marcaMapa.position.set(OX, MESA + 0.004, -0.06); marcaContrato.position.set(OX - 0.02, MESA + 0.004, -0.04);
  // --- lienzos ---
  if (escn === "escritura") escrituraAt(t);
  if (tienda) visorAt(t, escn === "timelapse" ? 160e6 * eo((t - T.tomemos - 0.3) / 3.0) : ventaAt(t));
  if (escn === "ticket") ticketAt(TICKET, t, TK(), ["TU TIENDA · UN MES", "Venta: $160.000.000", "Ejemplo · nov. 2026"], [[T.sueldos + 0.2, "≈ 2,9 SUELDOS", "rgba(0,87,217,.9)"]]);
  if (escn === "recibos" || escn === "ticket") recibosAt(t);
  if (enBill) billeteAt(t);
  if (escn === "mapa") mapaAt(t);
  if (escn === "contrato") contratoAt(t);
  // --- cámara ---
  const cp = new THREE.Vector3(...P[2].map((v, k) => mix(v, P[3][k], u))), cm = new THREE.Vector3(...P[4].map((v, k) => mix(v, P[5][k], u)));
  cam.position.copy(cp); cam.fov = P[6]; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(cm);
  // --- luz y ambiente ---
  scene.environment = calle ? ENV_NOCHE : ENV_OFI;
  scene.environmentIntensity = calle ? 0.35 : tienda ? 0.3 * (1 - nocheTienda) : 0.7;
  const tinte = new THREE.Color().setRGB(0.42, 0.48, 0.72);
  MATS.forEach(([m, c, brilla]) => { m.color.copy(c); if (!brilla) m.color.multiply(tinte); else m.color.multiplyScalar(2.5); });
  hemi.intensity = calle ? 0.15 : tienda ? 0.25 : 0.2;
  sol.intensity = ofi ? 2.4 : 0; if (ofi) { sol.target.position.set(OX, 0.8, 0); sol.position.set(OX - 4, 6.8, 3); Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); sol.shadow.camera.updateProjectionMatrix(); sol.color.set("#FFE2BC"); }
  lamparaLuz.intensity = ofi ? 2.5 : 0;
  cielo.setRGB(0.02, 0.035, 0.09);
  renderer.toneMappingExposure = calle ? 1.25 : ofi ? 1.05 : 0.88;
  bokeh.uniforms.focus.value = cam.position.distanceTo(cm); bokeh.uniforms.aperture.value = P[7]; bokeh.uniforms.maxblur.value = 0.014;
  bloom.strength = calle ? 0.45 : tienda ? 0.06 : 0.12;
  grado.uniforms.vin.value = calle ? 0.75 : 0.45; grado.uniforms.oscuro.value = oscuro; grado.uniforms.noche.value = n;
  grado.uniforms.gris.value = escn === "menos" ? clamp((160e6 - ventaAt(t)) / 40e6) : escn === "titila" ? 0.6 : 0;
  composer.render();
  estado.plano = i; estado.zona = zona; return { plano: i, zona };
}
