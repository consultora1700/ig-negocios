// Reel 07 «¿Cuánto gana el que tiene un Grido?» — mundo 3D.
// Zonas: calle horneada del reel 03 con el frente Grido (x≈-5,4, z≈-1,7), la heladería por dentro (x≈300) y la trastienda
// con el escritorio del franquiciado y la balanza del canon (x≈400). Verano de noche / invierno con lluvia.
// El dato vive en un objeto: llave, balanza con 45 kg, pantallas de menú con el precio bloqueado, visor de la caja, baldes que se vacían,
// recibos de sueldo, ticket del mes, billete de $100 que se parte, mapa con dos locales, contrato.
// Modelos: Day Job Supermarket LITE (CC0), Poly Haven (CC0), Kenney (CC0). Logo Grido: folleto oficial de franquicias 2025 (marca registrada).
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
const AZG = "#14109E", ROJOG = "#E41E26", NEG = "#0B0C0E", AZ = "#007BFF", CREMA = "#FBF8F2";
// sabores (color de la crema en el balde)
const SABORES = [["Dulce de leche", "#C98B4E"], ["Chocolate", "#5A3524"], ["Frutilla", "#F08DA0"], ["Vainilla", "#F3E3B5"], ["Limón", "#F2EE9A"], ["Menta granizada", "#A9E3C9"],
  ["Crema americana", "#FAF3E1"], ["Chocolate suizo", "#7A4A30"], ["Banana split", "#F4DB86"], ["Tramontana", "#E9D3A8"], ["Frambuesa", "#C94A6B"], ["Granizado", "#EDE6D6"],
  ["Durazno", "#F6B784"], ["Sambayón", "#F1C96B"], ["Cookies", "#D8CBB8"], ["Mascarpone", "#F5E7C8"], ["Ananá", "#F7E07A"], ["Chocolate blanco", "#F6EEDC"]];

// ---------- cargadores ----------
const gl = new GLTFLoader(), hdr = new RGBELoader(), pmrem = new THREE.PMREMGenerator(renderer);
const carga = (u) => new Promise((ok, mal) => gl.load(u, ok, undefined, mal));
const cargaHDR = (u) => new Promise((ok) => hdr.load(u, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; const e = pmrem.fromEquirectangular(t).texture; t.dispose(); ok(e); }));
const texLoader = new THREE.TextureLoader();
const cargaTex = (u) => new Promise((ok) => texLoader.load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t); }));
function textura(u, rep = 1, color = true) { const t = texLoader.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const [ENV_DIA, ENV_NOCHE, ENV_OFI] = await Promise.all(["urban_street_04", "shanghai_bund", "artist_workshop"].map((n) => cargaHDR(`assets/hdri/${n}.hdr`)));
const [LOGO_B, LOGO_A, LOGO_G] = await Promise.all(["grido-oficial-blanco", "grido-oficial-azul", "grido-g-site"].map((n) => cargaTex(`assets/super/logos/${n}.png`)));
const LR = 586 / 902; // alto/ancho del logo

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
// lo que quedó del local del reel 03 delante del frente (vidrios/toldos translúcidos): se oculta
{ const b = new THREE.Box3(), c = new THREE.Vector3(); set.updateMatrixWorld(true);
  set.traverse((o) => { if (!o.isMesh) return; b.setFromObject(o); b.getCenter(c);
    if (c.x > -9.2 && c.x < -1.6 && c.z > -1.9 && c.z < 0.6 && c.y > 0.4 && (o.material.transparent || b.max.y - b.min.y < 1.6)) o.visible = false; }); }
// vereda de enfrente (donde está la cámara) y pasto
const losaMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
{ const losa = tex(512, 512, (c, w, h) => { c.fillStyle = "#A39C90"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8C857A"; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } });
  losa.wrapS = losa.wrapT = THREE.RepeatWrapping; losa.repeat.set(30, 2); losaMat.map = losa;
  const v = new THREE.Mesh(new THREE.BoxGeometry(60, 0.15, 3.2), losaMat); v.position.set(0, 0.075, 8.6); v.receiveShadow = true; scene.add(v);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: "#3E4636", roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.02, 30); p.receiveShadow = true; scene.add(p); }
// charcos (invierno): planos espejados sobre la calle
const CHARCO = new THREE.MeshStandardMaterial({ color: "#1A1E26", roughness: 0.05, metalness: 0.9, transparent: true, opacity: 0 });
for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.6 + rnd(i) * 0.9, 24), CHARCO); c.rotation.x = -Math.PI / 2; c.scale.x = 1.6; c.position.set(-12 + i * 3 + rnd(i + 9) * 1.5, 0.03 + (i % 2) * 0.12, 2.2 + rnd(i + 3) * 4.5); scene.add(c); }

// ---------- luces de calle ----------
const hemi = new THREE.HemisphereLight("#C6D6F2", "#8A7C6A", 0.6); scene.add(hemi);
const sol = new THREE.DirectionalLight("#FFE6C8", 3.0); scene.add(sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 60 }); sol.shadow.radius = 6; sol.shadow.blurSamples = 16; sol.shadow.bias = -0.0005;
const haloTex = tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, "rgba(255,240,215,1)"); r.addColorStop(0.25, "rgba(255,210,150,.55)"); r.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h); });
function halo(x, y, z, s, tinte = "#FFFFFF") { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: tinte, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.position.set(x, y, z); m.scale.set(s, s, 1); scene.add(m); return m; }
const FAROLES = [-12, -6, 0, 6, 12].map((x) => { const p = new THREE.PointLight("#FFC98A", 0, 9, 1.6); p.position.set(x, 4.2, 0.4); scene.add(p); return [p, halo(x, 4.3, 0.4, 2.2)]; });
const VENT = new THREE.MeshBasicMaterial({ color: "#FFCF8A", transparent: true, opacity: 0, toneMapped: false });
{ for (let i = 0; i < 46; i++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.7 + rnd(i) * 0.4, 0.9), VENT); const x = -14 + rnd(i + 50) * 28; if (x > -8.6 && x < -2.2) continue; v.position.set(x, 3.4 + Math.floor(rnd(i + 99) * 4) * 2.1, -1.48); scene.add(v); } }
// lluvia: gotas como trazos finos que caen (posición = función del tiempo)
const NG = 1400; const LLUVIA = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.38, 0.008), new THREE.MeshBasicMaterial({ color: "#C9D6E8", transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false }), NG);
LLUVIA.frustumCulled = false; scene.add(LLUVIA);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.12), _s = new THREE.Vector3(1, 1, 1);
function lluviaAt(t, cx, cz) { for (let k = 0; k < NG; k++) { const y = 9 - ((t * 9 + rnd(k) * 9) % 9); _m4.compose(new THREE.Vector3(cx - 9 + rnd(k + 7) * 18 + y * 0.12, y, cz - 6 + rnd(k + 13) * 16), _q, _s); LLUVIA.setMatrixAt(k, _m4); } LLUVIA.instanceMatrix.needsUpdate = true; }

// ---------- autos estacionados (Quaternius, CC0, del reel 05) y camión de reparto (Kenney, CC0) ----------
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
auto("#BFC3C8", -12.6, 0.15 + 1.9, Math.PI / 2); auto("#2B2F36", 1.2, 0.15 + 1.9, -Math.PI / 2); auto("#7A1C22", 6.0, 6.0, Math.PI / 2);
// camión de Grido: furgón Kenney + caja térmica blanca con el logo a los costados
const CAMION = new THREE.Group(); scene.add(CAMION);
{ const v = (await carga("assets/props/delivery.glb")).scene; const b = new THREE.Box3().setFromObject(v); const e = 4.6 / (b.max.x - b.min.x > b.max.z - b.min.z ? b.max.x - b.min.x : b.max.z - b.min.z);
  v.scale.setScalar(e); v.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); CAMION.add(v);
  const bb = new THREE.Box3().setFromObject(v); const largo = bb.max.z - bb.min.z > bb.max.x - bb.min.x;
  if (!largo) v.rotation.y = Math.PI / 2;
  const b2 = new THREE.Box3().setFromObject(v); const alto = b2.max.y;
  const caja = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.5, 2.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: "#F4F5F7", roughness: 0.5 })); caja.position.set(0, alto + 0.55, -(b2.max.z - b2.min.z) * 0.12); caja.castShadow = true; CAMION.add(caja);
  [1, -1].forEach((s) => { const fr = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.3), new THREE.MeshBasicMaterial({ color: AZG, toneMapped: false })); fr.position.set(s * 0.956, alto + 0.55, caja.position.z); fr.rotation.y = s * Math.PI / 2; CAMION.add(fr);
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7 * LR), new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false })); lg.position.set(s * 0.96, alto + 0.6, caja.position.z); lg.rotation.y = s * Math.PI / 2; CAMION.add(lg); });
  CAMION.position.set(-5.0, 0, 1.15); CAMION.rotation.y = Math.PI / 2; CAMION.visible = false; }
export const marcaCamion = new THREE.Object3D(); marcaCamion.position.set(-5.0, 3.0, 1.15); scene.add(marcaCamion);

// ---------- frente Grido (fascia azul con el logo blanco y la sonrisa roja, vidriera con la vitrina) ----------
const FX = -5.4, FZ = -1.70;
const FACH = new THREE.Group(); FACH.position.set(FX, 0.15, FZ); scene.add(FACH);
const azulFrente = new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.55 });
const blanco = new THREE.MeshStandardMaterial({ color: "#F2F2EF", roughness: 0.6 });
export const logoMat = new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false, color: new THREE.Color(1, 1, 1) });
const VISTA = lienzo(1024, 640); // la vidriera: interior visto desde la calle (verano / invierno)
let PERSIANA;
{ const panel = new THREE.Mesh(new THREE.BoxGeometry(6.0, 4.6, 0.12), blanco); panel.position.set(0, 2.3, 0.04); FACH.add(panel);
  const fascia = new THREE.Mesh(new RoundedBoxGeometry(5.0, 1.15, 0.16, 3, 0.04), azulFrente); fascia.position.set(-0.3, 3.2, 0.16); FACH.add(fascia);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45 * LR), logoMat); logo.position.set(-0.3, 3.2, 0.25); FACH.add(logo);
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.35), new THREE.MeshBasicMaterial({ map: VISTA.t, toneMapped: false })); vidrio.position.set(-0.3, 1.25, 0.11); FACH.add(vidrio);
  [-2.5, -0.9, 0.7, 1.9].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.06), new THREE.MeshStandardMaterial({ color: "#8E949B", metalness: 0.8, roughness: 0.35 })); m.position.set(x, 1.25, 0.14); FACH.add(m); });
  // cartel de promo pegado en el vidrio
  const of = tex(512, 700, (g, w, h) => { g.fillStyle = AZG; g.fillRect(0, 0, w, h); g.fillStyle = ROJOG; g.fillRect(0, 0, w, 150); g.fillStyle = "#fff"; g.font = F(900, 96); g.textAlign = "center"; g.fillText("2x1", w / 2, 115);
    g.font = F(900, 64); g.fillText("EN 1/4 KG", w / 2, 260); g.font = F(700, 40, "Inter"); g.fillText("de lunes a jueves", w / 2, 330); g.drawImage(LOGO_B.image, w / 2 - 150, 420, 300, 300 * LR); });
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.82), new THREE.MeshBasicMaterial({ map: of, toneMapped: false })); cart.position.set(1.3, 1.3, 0.12); FACH.add(cart);
  const pers = tex(256, 512, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = y % 32 ? "#8C9096" : "#7A7E84"; g.fillRect(0, y, w, 16); g.fillStyle = "#666A70"; g.fillRect(0, y + 14, w, 2); } });
  PERSIANA = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.45), new THREE.MeshStandardMaterial({ map: pers, metalness: 0.6, roughness: 0.5 })); PERSIANA.position.set(-0.3, 1.25, 0.18); FACH.add(PERSIANA);
  // marquesina con la sonrisa: toldo azul corto
  // cartel de pie (bandera) a la derecha
  const caja = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 40), azulFrente); caja.rotation.x = Math.PI / 2; caja.position.set(2.75, 3.6, 0.9); FACH.add(caja);
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.8), new THREE.MeshStandardMaterial({ color: "#8E949B", metalness: 0.8, roughness: 0.35 })); brazo.position.set(2.75, 4.3, 0.5); FACH.add(brazo);
  [0.12, -0.12].forEach((z) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.56, 40), new THREE.MeshBasicMaterial({ map: LOGO_G, transparent: true, toneMapped: false })); l.position.set(2.75, 3.6, 0.9 + z); if (z < 0) l.rotation.y = Math.PI; FACH.add(l); });
  FACH.traverse((m) => { if (m.isMesh) { m.castShadow = !m.material.isMeshBasicMaterial; m.receiveShadow = true; } }); }
const luzFrente = new THREE.PointLight("#F2F4FF", 0, 7, 1.5); luzFrente.position.set(FX - 0.3, 3.0, FZ + 0.9); scene.add(luzFrente);
const haloLogo = halo(FX - 0.3, 3.3, FZ + 0.5, 3.4, "#7A86FF");
export const marcaFrente = new THREE.Object3D(); marcaFrente.position.set(FX - 0.3, 3.9, FZ + 0.3); scene.add(marcaFrente);
function vistaAt(inv) { dibujar(VISTA, String(inv > 0.5), (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, inv > 0.5 ? "#E8ECF2" : "#FFFDF6"); gr.addColorStop(1, inv > 0.5 ? "#C9CED8" : "#EDE6D8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = AZG; g.fillRect(0, 0, w, 120); g.drawImage(LOGO_B.image, w / 2 - 110, 12, 220, 220 * LR);
  g.fillStyle = "#D9DDE3"; g.fillRect(60, 380, w - 120, 200); g.fillStyle = "rgba(200,230,255,.5)"; g.fillRect(60, 330, w - 120, 60);
  for (let i = 0; i < 12; i++) { g.fillStyle = SABORES[i][1]; g.beginPath(); g.ellipse(110 + i * 72, 360, 30, 18, 0, 0, 7); g.fill(); }
  if (inv <= 0.5) for (let i = 0; i < 5; i++) { g.fillStyle = ["#3A5BA0", "#B8404A", "#2F7D5B", "#6B4A8C", "#C77A2E"][i]; g.fillRect(150 + i * 150, 470, 60, 170); g.beginPath(); g.arc(180 + i * 150, 450, 30, 0, 7); g.fill(); }
  if (inv > 0.5) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; for (let i = 0; i < 80; i++) { const x = rnd(i) * w, y = rnd(i + 40) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 18 + rnd(i + 3) * 20); g.stroke(); } }
}); }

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
function recorrido(p, t, t0, pts, y = 0, fase = 0, mira = null) {
  let d = Math.max(0, t - t0) * 1.1, i = 0;
  while (i + 1 < pts.length) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (d <= L) break; d -= L; i++; }
  const anda = i + 1 < pts.length && t > t0; const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; const L = Math.max(0.001, Math.hypot(b[0] - a[0], b[1] - a[1])); const u = anda ? d / L : 1;
  const x = mix(a[0], b[0], u), z = mix(a[1], b[1], u); p.o.position.set(x, y, z);
  p.o.rotation.y = anda ? Math.atan2(b[0] - a[0], b[1] - a[1]) : mira ? Math.atan2(mira[0] - x, mira[1] - z) : p.o.rotation.y;
  pose(p, [["caminar", (t - t0) * 1.15 + fase, anda ? 1 : 0], ["parado", t + fase, anda ? 0 : 1]]);
}
export const lucasP = persona("vendedor");
// uniforme de Grido: ropa teñida de azul y gorra con el logo
{ lucasP.o.traverse((m) => { if (m.isMesh && /casualsuit/.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set("#6F86FF"); } });
  const cabeza = lucasP.o.getObjectByName("head"); const gorra = new THREE.Group(); cabeza.add(gorra);
  const az = new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.6 });
  const copa = new THREE.Mesh(new THREE.SphereGeometry(0.105, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), az); copa.scale.set(1, 0.75, 1.08); gorra.add(copa);
  const visera = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.01, 32, 1, false, -Math.PI / 2, Math.PI), az); visera.scale.set(1, 1, 0.9); visera.position.set(0, 0.0, 0.07); gorra.add(visera);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.09 * LR), new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false })); lg.position.set(0, 0.04, 0.108); lg.rotation.x = -0.35; gorra.add(lg);
  gorra.position.set(0, 0.15, 0.01); gorra.rotation.x = 0.17; lucasP.gorra = gorra; }
export const marcaLucas = new THREE.Object3D(); scene.add(marcaLucas);
const transeuntes = [persona("clienta"), persona("repartidor")];
const FILA_CALLE = [persona("clienta"), persona("vecino"), persona("clienta"), persona("vecino")];

// ===== LA HELADERÍA POR DENTRO (x = 300) =====
export const HX = 300; const HANCHO = 7, HFRENTE = 4.6, HFONDO = -2.6, HALTO = 3.0;
const M = {};
await Promise.all(["cash_register", "mounted_fluorescent_lights", "steel_frame_shelves_01", "cardboard_box_01"].map(async (n) => { M[n] = (await carga(`assets/super/m/${n}.glb`)).scene; }));
function poner(o, x, y, z, ry = 0, esc = 1) { const c = o.clone(true); c.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); c.position.set(x, y, z); c.rotation.y = ry; c.scale.setScalar(esc); scene.add(c); return c; }
const VIDRIO_FRENTE = lienzo(1024, 512); // calle vista desde adentro (verano/invierno)
export const PANTALLAS = [0, 1, 2].map(() => lienzo(1280, 720)); // menú digital detrás del mostrador
const SELLO = lienzo(512, 512); // ícono de precio bloqueado que aparece en la pantalla del medio
{ const g = new THREE.Group(); g.position.set(HX, 0, 0); scene.add(g);
  // porcelanato gris claro de 60×120 con junta fina
  const losas = tex(1024, 1024, (c, w, h) => { c.fillStyle = "#C9CCD2"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const v = 228 + Math.round(rnd(i * 7 + j) * 8); c.fillStyle = `rgb(${v},${v + 1},${v + 3})`; c.fillRect(i * 256 + 2, j * 512 + 2, 252, 508);
      for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(150,155,165,${0.05 * rnd(k + i * 50 + j * 9)})`; c.beginPath(); c.ellipse(i * 256 + rnd(k + i) * 250, j * 512 + rnd(k * 3 + j) * 500, 30 + rnd(k) * 60, 8 + rnd(k + 2) * 20, rnd(k + 5) * 3, 0, 7); c.fill(); } } });
  losas.wrapS = losas.wrapT = THREE.RepeatWrapping; losas.repeat.set(HANCHO / 2.4, (HFRENTE - HFONDO) / 2.4);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(HANCHO, HFRENTE - HFONDO), new THREE.MeshStandardMaterial({ map: losas, roughness: 0.16, metalness: 0.05 })); piso.rotation.x = -Math.PI / 2; piso.position.z = (HFRENTE + HFONDO) / 2; piso.receiveShadow = true; g.add(piso);
  const pared = new THREE.MeshStandardMaterial({ color: "#F4F5F8", roughness: 0.9 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(HANCHO, HALTO), pared); fondo.position.set(0, HALTO / 2, HFONDO); g.add(fondo);
  [-1, 1].forEach((sg) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(HFRENTE - HFONDO, HALTO), pared); l.position.set(sg * HANCHO / 2, HALTO / 2, (HFRENTE + HFONDO) / 2); l.rotation.y = -sg * Math.PI / 2; l.receiveShadow = true; g.add(l);
    const zocalo = new THREE.Mesh(new THREE.PlaneGeometry(HFRENTE - HFONDO, 0.12), new THREE.MeshStandardMaterial({ color: "#D5D8DE", roughness: 0.5 })); zocalo.position.set(sg * (HANCHO / 2 - 0.01), 0.06, (HFRENTE + HFONDO) / 2); zocalo.rotation.y = -sg * Math.PI / 2; g.add(zocalo); });
  // pared derecha: cuadro grande con ilustración de cucuruchos (sin texto)
  const cuadro = tex(1024, 768, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#1D1AB8"); gr.addColorStop(1, AZG); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.08; c.fillStyle = "#fff"; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(70 + i * 150 + (j % 2) * 75, 80 + j * 160, 26, 0, 7); c.fill(); } c.globalAlpha = 1;
    [[300, 1.0, 0], [560, 1.2, 1], [800, 0.9, 2]].forEach(([x, e, k]) => cucurucho(c, x, 640, e, k)); });
  const cu = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: cuadro, roughness: 0.5 })); cu.position.set(HANCHO / 2 - 0.02, 1.75, 0.9); cu.rotation.y = -Math.PI / 2; g.add(cu);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.86, 2.46), new THREE.MeshStandardMaterial({ color: "#F6F7F9", roughness: 0.4 })); marco.position.set(HANCHO / 2 - 0.035, 1.75, 0.9); g.add(marco); cu.position.x -= 0.03;
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(HANCHO, HFRENTE - HFONDO), new THREE.MeshStandardMaterial({ color: "#FAFAFA", roughness: 1 })); techo.position.set(0, HALTO, (HFRENTE + HFONDO) / 2); techo.rotation.x = Math.PI / 2; g.add(techo);
  // frente vidriado con la calle de fondo
  const vf = new THREE.Mesh(new THREE.PlaneGeometry(HANCHO, HALTO), new THREE.MeshBasicMaterial({ map: VIDRIO_FRENTE.t, toneMapped: false })); vf.position.set(0, HALTO / 2, HFRENTE); vf.rotation.y = Math.PI; g.add(vf);
  // pared del fondo: cenefa azul con el logo, listones de madera y tres pantallas de menú
  const banda = new THREE.Mesh(new THREE.BoxGeometry(HANCHO, 0.55, 0.12), new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.5 })); banda.position.set(0, HALTO - 0.275, HFONDO + 0.06); g.add(banda);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75 * LR), new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false })); lg.position.set(-2.4, HALTO - 0.275, HFONDO + 0.125); g.add(lg);
  const madera = new THREE.MeshStandardMaterial({ color: "#C9A27A", roughness: 0.65 });
  for (let i = 0; i < 52; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.045, HALTO - 0.55 - 1.0, 0.03), madera.clone()); l.material.color.offsetHSL(0, 0, (rnd(i) - 0.5) * 0.06); l.position.set(-1.25 + i * 0.075, 1.0 + (HALTO - 1.55) / 2, HFONDO + 0.02); g.add(l); }
  const negro = new THREE.MeshStandardMaterial({ color: "#111214", metalness: 0.4, roughness: 0.25 });
  PANTALLAS.forEach((L, k) => { const x = -0.45 + k * 1.15;
    const marcoP = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.64, 0.045, 3, 0.012), negro); marcoP.position.set(x, 1.98, HFONDO + 0.07); g.add(marcoP);
    const pa = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.6), new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false })); pa.position.set(x, 1.98, HFONDO + 0.094); g.add(pa); });
  const se = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: SELLO.t, transparent: true, toneMapped: false })); se.position.set(0.7 + 0.38, 2.14, HFONDO + 0.1); g.add(se); SELLO.mesh = se;
  // mueble del fondo: bajo mesada blanco con mesada de cuarzo, cucuruchos, vasos y la batidora
  const blanco = new THREE.MeshStandardMaterial({ color: "#F3F4F6", roughness: 0.35 });
  const mueble = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.9, 0.55, 2, 0.02), blanco); mueble.position.set(0.3, 0.45, HFONDO + 0.3); mueble.castShadow = mueble.receiveShadow = true; g.add(mueble);
  const mesada = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.04, 0.6), new THREE.MeshStandardMaterial({ color: "#E9E6E1", roughness: 0.2 })); mesada.position.set(0.3, 0.92, HFONDO + 0.3); mesada.receiveShadow = true; g.add(mesada);
  for (let i = 0; i < 6; i++) { const pu = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.8, 0.005), new THREE.MeshStandardMaterial({ color: "#D9DCE2" })); pu.position.set(-2.3 + i * 0.87 + 0.43, 0.45, HFONDO + 0.578); g.add(pu);
    const tir = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.012), new THREE.MeshStandardMaterial({ color: "#8E949B", metalness: 0.9, roughness: 0.3 })); tir.position.set(-2.3 + i * 0.87 + 0.2, 0.8, HFONDO + 0.59); g.add(tir); }
  const galleta = new THREE.MeshStandardMaterial({ color: "#D49A55", roughness: 0.8 });
  for (let i = 0; i < 4; i++) { const pila = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.32, 16), galleta); pila.rotation.x = Math.PI; pila.position.set(-1.9 + i * 0.1, 1.1, HFONDO + 0.25); g.add(pila); }
  const disp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: "#EAF4FF", transparent: true, opacity: 0.3, roughness: 0.05, side: THREE.DoubleSide })); disp.position.set(-1.6, 1.14, HFONDO + 0.3); g.add(disp);
  for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.34, 20), new THREE.MeshStandardMaterial({ color: i === 1 ? AZG : "#FFFFFF", roughness: 0.4 })); v.position.set(-1.25 + i * 0.13, 1.11, HFONDO + 0.3); v.castShadow = true; g.add(v); }
  const acero = new THREE.MeshStandardMaterial({ color: "#C3C7CD", metalness: 0.95, roughness: 0.22 });
  const bat = new THREE.Group(); bat.position.set(2.35, 0.94, HFONDO + 0.28); g.add(bat);
  [[0.12, 0.05, 0.16, 0.025], [0.04, 0.42, 0.04, 0.23], [0.1, 0.08, 0.1, 0.48]].forEach(([w, h, d, y]) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.01), blanco); m.position.y = y; bat.add(m); });
  const jarra = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.18, 20), acero); jarra.position.set(0, 0.15, 0.05); bat.add(jarra);
  for (let i = 0; i < 5; i++) { const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.11, 24), blanco); pt.position.set(1.3 + (i % 3) * 0.17, 0.995 + Math.floor(i / 3) * 0.115, HFONDO + 0.3); g.add(pt);
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.015, 24), new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.4 })); tp.position.set(1.3 + (i % 3) * 0.17, 1.055 + Math.floor(i / 3) * 0.115, HFONDO + 0.3); g.add(tp); }
}
// mostrador con vitrina refrigerada: base azul, frente de vidrio curvo, 18 baldes de sabores
export const VZ = 0.4; // frente del mostrador (cliente del lado z+)
const BALDES = [];
export const ROTULOS = lienzo(4096, 92); // nombres de los sabores en el borde del vidrio
{ const g = new THREE.Group(); g.position.set(HX + 0.3, 0, VZ); scene.add(g);
  const azul = new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.4 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.86, 0.9, 3, 0.03), azul); base.position.set(0, 0.47, -0.45); base.castShadow = base.receiveShadow = true; g.add(base);
  const zocV = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.08, 0.86), new THREE.MeshStandardMaterial({ color: "#1A1B1F", roughness: 0.6 })); zocV.position.set(0, 0.04, -0.47); g.add(zocV);
  const led = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: "#CFE6FF", toneMapped: false })); led.position.set(0, 0.085, 0.0); g.add(led);
  const borde = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.04, 0.96), new THREE.MeshStandardMaterial({ color: "#F1F2F4", roughness: 0.2 })); borde.position.set(0, 0.92, -0.45); borde.castShadow = true; g.add(borde);
  const sonrisa = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95 * LR), new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false })); sonrisa.position.set(-1.35, 0.47, 0.006); g.add(sonrisa);
  const acero = new THREE.MeshStandardMaterial({ color: "#C3C7CD", metalness: 0.95, roughness: 0.25 });
  const labio = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 0.02), acero); labio.position.set(0, 0.99, -0.005); g.add(labio);
  // vidrio curvo con cabezales de acero
  const vid = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 4.5, 40, 1, true, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#EAF4FF", transmission: 0.95, roughness: 0.03, thickness: 0.01, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  vid.rotation.z = Math.PI / 2; vid.position.set(0, 1.04, -0.62); g.add(vid);
  [-2.26, 2.26].forEach((x) => { const arco = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.014, 8, 32, Math.PI / 2), acero); arco.rotation.y = Math.PI / 2; arco.rotation.z = 0; arco.position.set(x, 1.04, -0.62); g.add(arco);
    const lat = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#EAF4FF", transparent: true, opacity: 0.12, roughness: 0.05, side: THREE.DoubleSide })); lat.rotation.y = Math.PI / 2; lat.position.set(x, 1.04, -0.62); g.add(lat); });
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.025, 0.34), new THREE.MeshPhysicalMaterial({ color: "#EAF4FF", transparent: true, opacity: 0.3, roughness: 0.05 })); tapa.position.set(0, 1.665, -0.78); g.add(tapa);
  const perfil = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.03, 0.03), acero); perfil.position.set(0, 1.665, -0.62); g.add(perfil);
  const luzV = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.012, 0.03), new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false })); luzV.position.set(0, 1.645, -0.72); g.add(luzV);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(4.46, 0.1), new THREE.MeshStandardMaterial({ map: ROTULOS.t, roughness: 0.4 })); rot.position.set(0, 0.99, 0.007); g.add(rot);
  // 18 bachas de acero abiertas, con la crema trabajada en ondas
  for (let i = 0; i < 9; i++) for (let f = 0; f < 2; f++) {
    const k = i * 2 + f; const x = -2.0 + i * 0.5, z = -0.27 - f * 0.38, TW = 0.46, TD = 0.34, TH = 0.14, top = 1.04;
    [[TW, 0.012, TD, 0, top - TH, 0], [TW, TH, 0.012, 0, top - TH / 2, TD / 2], [TW, TH, 0.012, 0, top - TH / 2, -TD / 2], [0.012, TH, TD, TW / 2, top - TH / 2, 0], [0.012, TH, TD, -TW / 2, top - TH / 2, 0]].forEach(([w, h, d, dx, y, dz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), acero); m.position.set(x + dx, y, z + dz); g.add(m); });
    const geo = new THREE.PlaneGeometry(TW - 0.02, TD - 0.02, 40, 30); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position; const a = rnd(k) * 3;
    for (let j = 0; j < p.count; j++) { const vx = p.getX(j), vz = p.getZ(j); const u = vx / ((TW - 0.02) / 2), v = vz / ((TD - 0.02) / 2);
      const domo = (1 - Math.pow(Math.abs(u), 3)) * (1 - Math.pow(Math.abs(v), 3));
      const onda = Math.sin((vx * Math.cos(a) + vz * Math.sin(a)) * 70 + k) * 0.5 + Math.sin((vx * Math.cos(a + 1.3) + vz * Math.sin(a + 1.3)) * 45) * 0.3;
      p.setY(j, TH * (domo * (0.95 + 0.25 * rnd(k + 9)) + 0.05) + 0.012 * onda * domo); }
    geo.computeVertexNormals();
    const cr = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: SABORES[k][1], roughness: 0.62 })); cr.position.set(x, top - TH, z); cr.castShadow = true; cr.receiveShadow = true; g.add(cr);
    const pala = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.006, 0.16), new THREE.MeshStandardMaterial({ color: "#E9ECF0", metalness: 0.7, roughness: 0.25 })); pala.position.set(x + 0.15, top + 0.06, z - 0.02); pala.rotation.x = -0.6; g.add(pala);
    cr.userData.y0 = top - TH; BALDES.push(cr);
  }
}
// freezers horizontales con potes y palitos (pared izquierda)
const FREEZER_LUZ = [];
{ const tapaM = new THREE.MeshPhysicalMaterial({ color: "#DDEBFA", transparent: true, opacity: 0.25, roughness: 0.05 });
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(HX - 3.0, 0, 1.4 + k * 1.05); g.rotation.y = Math.PI / 2; scene.add(g);
    const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.85, 0.7, 3, 0.03), new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.35 })); cuerpo.position.y = 0.425; cuerpo.castShadow = cuerpo.receiveShadow = true; g.add(cuerpo);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: LOGO_B, transparent: true, toneMapped: false })); fr.scale.set(0.62, 0.62 * 0.9 * LR / 0.3, 1); fr.position.set(0, 0.45, 0.352); g.add(fr);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.62), tapaM); t.position.y = 0.86; g.add(t);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.01, 0.58), new THREE.MeshBasicMaterial({ color: "#DFF0FF", toneMapped: false })); l.position.y = 0.6; g.add(l); FREEZER_LUZ.push(l.material);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const pt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: [AZG, ROJOG, "#F2F2EF", "#F7C948"][(i + j + k) % 4], roughness: 0.5 })); pt.position.set(-0.36 + i * 0.145, 0.66, -0.22 + j * 0.145); g.add(pt); } } }
export const marcaFreezer = new THREE.Object3D(); marcaFreezer.position.set(HX - 3.0, 1.25, 2.4); scene.add(marcaFreezer);
// mesitas
{ for (let k = 0; k < 2; k++) { const x = HX + 1.6 + k * 1.3, z = 3.1; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.03, 32), new THREE.MeshStandardMaterial({ color: "#F6F7F9", roughness: 0.4 })); m.position.set(x, 0.74, z); m.castShadow = true; scene.add(m);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 12), new THREE.MeshStandardMaterial({ color: "#8E949B", metalness: 0.8, roughness: 0.3 })); p.position.set(x, 0.37, z); scene.add(p);
    [-0.5, 0.5].forEach((dx) => { const s = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.05, 0.4, 2, 0.02), new THREE.MeshStandardMaterial({ color: k ? ROJOG : AZG, roughness: 0.5 })); s.position.set(x + dx, 0.45, z); s.castShadow = true; scene.add(s);
      const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), p.material); pp.position.set(x + dx, 0.225, z); scene.add(pp); }); } }
// caja registradora en la punta del mostrador
const CAJA_X = HX + 2.25, CAJA_Z = VZ - 0.45;
poner(M.cash_register, CAJA_X, 0.98, CAJA_Z, 0);
export const VISOR = lienzo(640, 300);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.197), new THREE.MeshBasicMaterial({ map: VISOR.t, toneMapped: false })); m.position.set(CAJA_X, 1.66, CAJA_Z + 0.25); scene.add(m); }
export const marcaVisor = new THREE.Object3D(); marcaVisor.position.set(CAJA_X, 1.8, CAJA_Z + 0.25); scene.add(marcaVisor);
export const marcaVitrina = new THREE.Object3D(); marcaVitrina.position.set(HX - 0.2, 1.25, VZ - 0.5); scene.add(marcaVitrina);
export const marcaPrecios = new THREE.Object3D(); marcaPrecios.position.set(HX + 0.7, 2.32, HFONDO + 0.1); scene.add(marcaPrecios);
// spots embutidos en el techo
{ const aro = new THREE.MeshStandardMaterial({ color: "#D5D8DE", roughness: 0.4 }), foco = new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = HX - 2.4 + i * 1.6, z = -1.8 + j * 1.8; const r = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), aro); r.rotation.x = Math.PI / 2; r.position.set(x, HALTO - 0.002, z); scene.add(r);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.065, 32), foco); f.rotation.x = Math.PI / 2; f.position.set(x, HALTO - 0.004, z); scene.add(f); } }
const luzHel = []; for (let k = 0; k < 3; k++) [-1.5, 1.5].forEach((x) => { const p = new THREE.PointLight("#F6F8FF", 0, 8, 1.3); p.position.set(HX + x, HALTO - 0.3, -1.2 + k * 2.2); scene.add(p); luzHel.push(p); });
const solHel = new THREE.DirectionalLight("#FFFFFF", 0); solHel.position.set(HX + 2, 10, 6); solHel.target.position.set(HX, 0, 0.8); solHel.castShadow = true; solHel.shadow.mapSize.set(2048, 2048);
Object.assign(solHel.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 }); solHel.shadow.radius = 8; solHel.shadow.blurSamples = 16; solHel.shadow.bias = -0.0005; scene.add(solHel, solHel.target);
// clientes: fila desde la puerta hasta el mostrador (verano); se va acortando
const CLIENTES = [persona("clienta"), persona("vecino"), persona("repartidor"), persona("clienta"), persona("vecino"), persona("clienta")];
const FILA = [[HX + 0.6, VZ + 0.55], [HX + 0.75, VZ + 1.25], [HX + 0.55, VZ + 1.95], [HX + 0.8, VZ + 2.6], [HX + 0.5, VZ + 3.3], [HX + 0.7, VZ + 3.95]];
export const lucasVit = [HX + 0.3, VZ - 1.25];

// ===== TRASTIENDA: escritorio del franquiciado y balanza (x = 400) =====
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
for (let i = 0; i < 3; i++) { const e = poner(M.steel_frame_shelves_01, OX - 2.4 + i * 1.2, 0, -3.15); for (let k = 0; k < 3; k++) { const c = poner(M.cardboard_box_01, OX - 2.4 + i * 1.2 + (k - 1) * 0.3, 0.06 + k * 0.7, -3.1); c.scale.setScalar(0.7); } }
const lamparaLuz = new THREE.PointLight("#FFD9A8", 0, 6, 1.4); lamparaLuz.position.set(OX - 0.5, 1.8, 0.6); scene.add(lamparaLuz);
function papel(w, h, cw, ch, x, z, ry = 0) {
  const L = lienzo(cw, ch); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: L.t, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = ry; m.position.set(x, MESA + 0.0015, z); m.receiveShadow = true; scene.add(m); L.mesh = m; return L;
}
export const FICHA = papel(0.21, 0.297, 840, 1188, OX + 0.06, 0.08, -0.06);
export const TICKET = papel(0.13, 0.36, 520, 1440, OX + 0.0, 0.06, 0.02);
export const RECIBOS = [0, 1, 2, 3].map((k) => papel(0.16, 0.11, 640, 440, OX - 0.32 + k * 0.012, 0.18 - k * 0.006, 0.12 - k * 0.05));
export const BILLETE = [lienzo(540, 420), lienzo(460, 420)]; // $54 se van / $46 quedan
export const MAPA = papel(0.42, 0.297, 1680, 1188, OX, 0.06, 0.0);
export const CONTRATO = papel(0.21, 0.297, 840, 1188, OX - 0.02, 0.08, 0.04);
const billG = [0, 1].map((k) => { const w = k ? 0.0736 : 0.0864; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.067), new THREE.MeshStandardMaterial({ map: BILLETE[k].t, roughness: 0.85 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); return m; });
const llave = new THREE.Group(); scene.add(llave);
{ const met = new THREE.MeshStandardMaterial({ color: "#C9A86A", roughness: 0.25, metalness: 1 });
  const cabeza = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 28), met); llave.add(cabeza);
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.003, 0.055), met); hoja.position.set(0, 0, 0.044); llave.add(hoja);
  [0.03, 0.045, 0.058].forEach((z, i) => { const d = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.003, 0.005), met); d.position.set(0.006, 0, z); d.scale.x = 1 + i * 0.4; llave.add(d); });
  const llavero = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.006, 32), new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.5 })); llavero.position.set(0, 0, -0.045); llave.add(llavero);
  const lg = new THREE.Mesh(new THREE.CircleGeometry(0.022, 32), new THREE.MeshBasicMaterial({ map: LOGO_G, transparent: true })); lg.rotation.x = -Math.PI / 2; lg.position.set(0, 0.0035, -0.045); llave.add(lg);
  llave.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
const birome = new THREE.Group(); scene.add(birome);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 12), new THREE.MeshStandardMaterial({ color: "#1C3F94", roughness: 0.4 })); b.rotation.z = Math.PI / 2; birome.add(b);
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.012, 12), new THREE.MeshStandardMaterial({ color: "#C9CCD1", metalness: 1, roughness: 0.3 })); p.rotation.z = -Math.PI / 2; p.position.x = 0.076; birome.add(p); birome.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
// stickers Grido sobre el mapa (los dos locales del dueño promedio)
const STICK = [[-0.1, -0.03], [0.1, 0.06]].map(([dx, dz]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.03, 32), new THREE.MeshBasicMaterial({ map: LOGO_G, transparent: true, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(OX + dx, MESA + 0.004, 0.06 + dz); scene.add(m); return m; });
// balanza de plataforma con baldes de 5 kg (el canon: 45 kg por semana)
const BX = OX + 1.7, BZ = -1.2;
export const BALANZA = lienzo(512, 200);
const baldes45 = [];
{ const met = new THREE.MeshStandardMaterial({ color: "#5E646C", metalness: 0.7, roughness: 0.4 });
  const plat = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.1, 0.8, 2, 0.02), met); plat.position.set(BX, 0.05, BZ); plat.castShadow = plat.receiveShadow = true; scene.add(plat);
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), met); col.position.set(BX, 0.6, BZ - 0.42); scene.add(col);
  const vis = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.22, 0.1, 2, 0.02), new THREE.MeshStandardMaterial({ color: "#2A2E35", roughness: 0.5 })); vis.position.set(BX, 1.2, BZ - 0.42); scene.add(vis);
  const pan = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.156), new THREE.MeshBasicMaterial({ map: BALANZA.t, toneMapped: false })); pan.position.set(BX, 1.2, BZ - 0.369); scene.add(pan);
  const cuerpoB = new THREE.MeshStandardMaterial({ color: "#F4F5F7", roughness: 0.45 }); const tapaB = new THREE.MeshStandardMaterial({ color: AZG, roughness: 0.5 });
  const etq = new THREE.MeshBasicMaterial({ map: LOGO_A, transparent: true });
  for (let k = 0; k < 9; k++) { const b = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.115, 0.24, 28), cuerpoB); c.position.y = 0.12; b.add(c);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.025, 28), tapaB); t.position.y = 0.25; b.add(t);
    const e = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16 * LR), etq); e.position.set(0, 0.13, 0.127); b.add(e);
    b.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    const capa = Math.floor(k / 4), i = k % 4; const pos = capa < 2 ? [BX - 0.15 + (i % 2) * 0.3, 0.1 + capa * 0.265, BZ - 0.12 + Math.floor(i / 2) * 0.28] : [BX, 0.1 + 2 * 0.265, BZ + 0.02];
    b.userData.pos = pos; scene.add(b); baldes45.push(b); } }
export const marcaBalanza = new THREE.Object3D(); marcaBalanza.position.set(BX - 0.25, 0.75, BZ); scene.add(marcaBalanza);
export const marcaLlave = new THREE.Object3D(), marcaTicket = new THREE.Object3D(), marcaRecibos = new THREE.Object3D(), marcaB54 = new THREE.Object3D(), marcaB46 = new THREE.Object3D(), marcaMapa = new THREE.Object3D(), marcaContrato = new THREE.Object3D();
scene.add(marcaLlave, marcaTicket, marcaRecibos, marcaB54, marcaB46, marcaMapa, marcaContrato);

// ---------- posproceso: AO + profundidad de campo + brillo + color ----------
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const gtao = new GTAOPass(scene, cam, W, H); gtao.blendIntensity = 0.85; composer.addPass(gtao);
const bokeh = new BokehPass(scene, cam, { focus: 5, aperture: 0.002, maxblur: 0.012 }); composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.6, 0.85); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grado = new ShaderPass({ uniforms: { tDiffuse: { value: null }, vin: { value: 0.4 }, oscuro: { value: 0 }, noche: { value: 0 }, gris: { value: 0 }, frio: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vin, oscuro, noche, gris, frio; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 q = vUv - 0.5; c.rgb *= (1.0 - vin * dot(q, q) * 1.6) * (1.0 - oscuro);
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.25); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); c.rgb = mix(vec3(l), c.rgb, (1.08 - 0.3 * noche) * (1.0 - 0.7 * gris));
      c.rgb = mix(c.rgb, c.rgb * vec3(0.86, 0.95, 1.12), frio);
      gl_FragColor = c; }` });
composer.addPass(grado);

// ---------- planos ----------
// [desde, zona, pos0, pos1, mira0, mira1, fov, apertura, escena]
const LV = lucasVit;
const PL = [
  // GANCHO: noche de verano, el cartel se enciende, fila en la vereda
  [T.gancho, "calle", [-1.6, 1.2, 12.5], [-3.6, 2.0, 8.2], [-5.6, 2.4, -1.7], [-5.8, 2.6, -1.7], 38, 0.0008, "noche"],
  [T.pregunta, "hel", [HX + 1.6, 1.95, VZ + 3.2], [HX + 1.3, 1.85, VZ + 2.4], [LV[0], 1.3, LV[1]], [LV[0], 1.35, LV[1]], 36, 0.003, "lucas"],
  // CAP. 1 — LO QUE PONÉS
  [T.necesitas, "ofi", [OX - 0.05, MESA + 0.5, 0.55], [OX - 0.08, MESA + 0.44, 0.5], [OX - 0.1, MESA, 0.18], [OX - 0.1, MESA, 0.18], 34, 0.006, "llave"],
  [T.porcentaje, "ofi", [BX + 1.3, 1.3, BZ + 2.2], [BX + 0.9, 1.15, BZ + 1.7], [BX, 0.55, BZ], [BX, 0.6, BZ], 40, 0.003, "balanza"],
  [T.compras, "calle", [-0.6, 1.4, 9.0], [-1.6, 1.6, 7.6], [-5.0, 1.8, 0.8], [-5.2, 1.9, 0.6], 40, 0.001, "camion"],
  [T.precio, "hel", [HX + 0.55, 1.75, VZ + 1.5], [HX + 0.65, 1.78, VZ + 1.15], [HX + 0.7, 1.95, HFONDO], [HX + 0.72, 1.97, HFONDO], 40, 0.002, "precios"],
  // CAP. 2 — UN MES DE ENERO
  [T.tomemos, "hel", [HX + 0.6, 7.0, VZ + 3.6], [HX + 0.6, 7.4, VZ + 3.0], [HX + 0.4, 0, VZ + 1.0], [HX + 0.4, 0, VZ + 0.8], 50, 0.0003, "timelapse"],
  [T.kilos, "hel", [HX - 1.6, 1.85, VZ + 1.3], [HX - 1.2, 1.8, VZ + 1.15], [HX + 0.2, 0.95, VZ - 0.6], [HX + 0.5, 0.95, VZ - 0.6], 42, 0.003, "vitrina"],
  [T.iva, "ofi", [OX + 0.0, MESA + 0.62, 0.42], [OX + 0.0, MESA + 0.56, 0.38], [OX + 0.0, MESA, 0.04], [OX + 0.0, MESA, 0.03], 36, 0.006, "ticket"],
  [T.canon, "ofi", [BX + 1.2, 1.2, BZ + 2.0], [BX + 1.0, 1.15, BZ + 1.7], [BX, 0.7, BZ - 0.1], [BX, 0.7, BZ - 0.1], 42, 0.003, "balanza"],
  [T.empleados, "ofi", [OX - 0.28, MESA + 0.4, 0.5], [OX - 0.26, MESA + 0.34, 0.44], [OX - 0.28, MESA, 0.16], [OX - 0.27, MESA, 0.15], 36, 0.008, "recibos"],
  [T.alquiler, "hel", [HX + 0.4, 1.9, VZ + 3.9], [HX + 0.1, 1.85, VZ + 3.6], [HX - 3.0, 0.7, 2.5], [HX - 3.0, 0.7, 2.4], 42, 0.002, "freezers"],
  [T.quedan, "ofi", [OX + 0.0, MESA + 0.5, 0.5], [OX + 0.0, MESA + 0.44, 0.46], [OX + 0.0, MESA, 0.12], [OX + 0.0, MESA, 0.1], 36, 0.008, "ticket"],
  // CAP. 3 — LLEGA JULIO
  [T.cap3, "calle", [-1.4, 1.5, 9.6], [-2.4, 1.6, 8.6], [-5.4, 1.8, -1.7], [-5.5, 1.9, -1.7], 40, 0.0008, "estaciones"],
  [T.julio, "hel", [HX + 2.6, 2.3, VZ + 3.8], [HX + 2.2, 2.1, VZ + 3.2], [HX - 0.2, 1.0, VZ - 0.6], [HX - 0.2, 1.0, VZ - 0.8], 46, 0.001, "invierno"],
  [T.dosEmp, "ofi", [OX - 0.28, MESA + 0.4, 0.5], [OX - 0.26, MESA + 0.34, 0.44], [OX - 0.28, MESA, 0.16], [OX - 0.27, MESA, 0.15], 36, 0.008, "recibos2"],
  [T.peroAlq, "hel", [HX + 0.4, 1.9, VZ + 3.9], [HX + 0.1, 1.85, VZ + 3.6], [HX - 3.0, 0.7, 2.5], [HX - 3.0, 0.7, 2.4], 42, 0.002, "freezersInv"],
  [T.kilosTamb, "ofi", [BX + 1.2, 1.2, BZ + 2.0], [BX + 1.0, 1.15, BZ + 1.7], [BX, 0.7, BZ - 0.1], [BX, 0.7, BZ - 0.1], 42, 0.003, "balanza2"],
  [T.dosM, "ofi", [OX - 0.08, MESA + 0.78, 0.5], [OX - 0.08, MESA + 0.72, 0.46], [OX - 0.08, MESA, 0.08], [OX - 0.08, MESA, 0.07], 38, 0.005, "ticketInv"],
  [T.todoDia, "hel", [HX - 0.7, 2.45, VZ + 2.0], [HX - 0.5, 2.4, VZ + 1.6], [LV[0], 1.45, LV[1]], [LV[0], 1.5, LV[1]], 38, 0.003, "solo"],
  [T.siVende, "calle", [-4.6, 1.4, 7.6], [-5.0, 1.6, 6.0], [-5.7, 2.4, -1.7], [-5.7, 2.6, -1.7], 36, 0.0015, "titila"],
  [T.porque, "ofi", [OX + 0.0, MESA + 0.62, 0.22], [OX + 0.0, MESA + 0.58, 0.2], [OX + 0.0, MESA, 0.03], [OX + 0.0, MESA, 0.03], 40, 0.004, "billete"],
  // ¿POR QUÉ LA ABREN?
  [T.entonces, "calle", [3.5, 9.0, 17.0], [0.5, 7.0, 14.0], [-5.2, 1.5, -1.6], [-5.4, 1.8, -1.6], 40, 0.0005, "anio"],
  [T.fijate, "ofi", [OX + 0.0, MESA + 0.62, 0.2], [OX + 0.0, MESA + 0.56, 0.16], [OX + 0.0, MESA, 0.05], [OX + 0.0, MESA, 0.05], 40, 0.004, "mapa"],
  // MÉTODO
  [T.antes, "ofi", [OX + 0.28, MESA + 0.42, 0.5], [OX + 0.2, MESA + 0.36, 0.42], [OX - 0.02, MESA, 0.08], [OX - 0.02, MESA, 0.08], 36, 0.008, "contrato"],
  [T.abririas, "calle", [-4.4, 1.6, 7.6], [-4.0, 2.2, 10.6], [-5.6, 1.6, -1.7], [-5.5, 2.0, -1.7], 38, 0.001, "cierra"],
];
function plano(t) { let i = 0; while (i + 1 < PL.length && t >= PL[i + 1][0]) i++; return i; }
let escnActual = "";
const INVIERNO = new Set(["invierno", "recibos2", "freezersInv", "balanza2", "ticketInv", "solo", "titila", "cierra"]);

// ---------- lienzos ----------
function selloSobre(g, cx, cy, txt, color, rot = -0.12, esc = 1) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(esc, esc); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 9; g.font = F(900, 62); const tw = g.measureText(txt).width;
  redondo(g, -tw / 2 - 30, -56, tw + 60, 100, 14); g.stroke(); g.textAlign = "center"; g.fillText(txt, 0, 18); g.restore(); g.textAlign = "left";
}
function cucurucho(c, x, y, e = 1, k = 0) { c.save(); c.translate(x, y); c.scale(e, e);
  c.fillStyle = "#D99A52"; c.beginPath(); c.moveTo(-60, -150); c.lineTo(60, -150); c.lineTo(0, 0); c.closePath(); c.fill();
  c.strokeStyle = "rgba(140,80,30,.55)"; c.lineWidth = 4; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 24 - 30, -150); c.lineTo(i * 24 + 30, -60); c.stroke(); }
  const cols = [[SABORES[k][1], SABORES[k + 3][1]], [SABORES[k + 6][1], SABORES[k + 1][1]], [SABORES[k + 2][1], SABORES[k + 8][1]]][k % 3];
  [[0, -200, 74, cols[0]], [0, -300, 62, cols[1]]].forEach(([cx, cy, r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r, Math.PI, 0); for (let i = 0; i <= 8; i++) c.lineTo(cx + r - i * r / 4, cy + 14 + (i % 2) * 14); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(cx - r * 0.35, cy - r * 0.45, r * 0.28, r * 0.14, -0.5, 0, 7); c.fill(); });
  c.restore(); }
function pote(c, x, y, e = 1) { c.save(); c.translate(x, y); c.scale(e, e);
  c.fillStyle = "#F6F7F9"; c.beginPath(); c.moveTo(-110, -150); c.lineTo(110, -150); c.lineTo(92, 0); c.lineTo(-92, 0); c.closePath(); c.fill();
  c.fillStyle = AZG; c.fillRect(-120, -178, 240, 34); c.fillStyle = ROJOG; c.fillRect(-100, -96, 200, 10);
  c.drawImage(LOGO_A.image, -70, -80, 140, 140 * LR); c.restore(); }
function palito(c, x, y, e = 1, col = "#5A3524") { c.save(); c.translate(x, y); c.scale(e, e); c.fillStyle = "#E7C9A0"; c.fillRect(-10, -40, 20, 80);
  c.fillStyle = col; redondo(c, -45, -230, 90, 200, 40); c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(-28, -210, 14, 150); c.restore(); }
function pantallaFondo(g, w, h) { const gr = g.createRadialGradient(w * 0.7, h * 0.45, 60, w * 0.6, h * 0.5, w * 0.8); gr.addColorStop(0, "#2B27D8"); gr.addColorStop(1, AZG); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,.06)"; g.beginPath(); g.arc(w * 0.75, h * 0.55, 300, 0, 7); g.fill(); }
function precioTag(g, x, y, nom, val, gran = 1) { g.fillStyle = "#fff"; g.font = F(800, 40 * gran); g.fillText(nom, x, y); g.fillStyle = "#FFE14D"; g.font = F(900, 72 * gran); g.fillText(val, x, y + 76 * gran); }
function preciosAt(t) {
  dibujar(PANTALLAS[0], "a", (g, w, h) => { pantallaFondo(g, w, h); cucurucho(g, 900, 640, 1.25, 0); palito(g, 1140, 600, 1.0);
    g.fillStyle = "#fff"; g.font = F(900, 66); g.fillText("CUCURUCHOS", 70, 120); g.fillStyle = ROJOG; g.fillRect(70, 140, 220, 9);
    precioTag(g, 70, 270, "CUCURUCHO", "$3.600"); precioTag(g, 70, 470, "PALITO", "$1.500"); });
  dibujar(PANTALLAS[1], "b", (g, w, h) => { pantallaFondo(g, w, h); pote(g, 960, 620, 1.55);
    g.fillStyle = "#fff"; g.font = F(900, 66); g.fillText("HELADO POR KILO", 70, 120); g.fillStyle = ROJOG; g.fillRect(70, 140, 220, 9);
    [["1 KG", "$22.500"], ["1/2 KG", "$14.600"], ["1/4 KG", "$9.000"]].forEach(([a, b], i) => { const y = 260 + i * 140; g.fillStyle = "#fff"; g.font = F(800, 52); g.fillText(a, 70, y); g.fillStyle = "#FFE14D"; g.font = F(900, 70); g.fillText(b, 300, y); });
    g.fillStyle = "rgba(255,255,255,.55)"; g.font = F(600, 24, "Inter"); g.fillText("Precios de ejemplo (app, dic. 2026) · lista de la cadena", 70, h - 36); });
  dibujar(PANTALLAS[2], "c", (g, w, h) => { pantallaFondo(g, w, h);
    g.fillStyle = "#F6F7F9"; redondo(g, 780, 230, 330, 400, 24); g.fill(); g.fillStyle = AZG; g.fillRect(780, 230, 330, 90); g.drawImage(LOGO_B.image, 875, 233, 140, 140 * LR); g.fillStyle = SABORES[1][1]; g.fillRect(800, 360, 290, 200); g.fillStyle = SABORES[0][1]; g.fillRect(800, 460, 290, 100);
    g.fillStyle = "#fff"; g.font = F(900, 66); g.fillText("PARA LLEVAR", 70, 120); g.fillStyle = ROJOG; g.fillRect(70, 140, 220, 9);
    precioTag(g, 70, 270, "TENTACIÓN 1 L", "$12.000"); precioTag(g, 70, 470, "2 × 1 EN 1/4", "lun. a jue.", 0.9); });
  const u = back((t - T.precio - 0.6) / 0.4); SELLO.mesh.visible = escnActual === "precios" && u > 0.01; SELLO.mesh.scale.setScalar(Math.max(0.01, u));
  dibujar(SELLO, "s", (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = ROJOG; g.beginPath(); g.arc(w / 2, h / 2, 230, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h / 2, 206, 0, 7); g.stroke();
    g.fillStyle = "#fff"; redondo(g, w / 2 - 95, h / 2 - 20, 190, 150, 20); g.fill(); g.lineWidth = 30; g.beginPath(); g.arc(w / 2, h / 2 - 20, 62, Math.PI, 0); g.stroke(); g.fillStyle = ROJOG; g.beginPath(); g.arc(w / 2, h / 2 + 45, 20, 0, 7); g.fill(); g.fillRect(w / 2 - 8, h / 2 + 45, 16, 45); });
  dibujar(ROTULOS, "r", (g, w, h) => { g.fillStyle = "#F6F7F9"; g.fillRect(0, 0, w, h); g.textAlign = "center";
    for (let i = 0; i < 9; i++) { const cx = (i + 0.5) * w / 9; g.fillStyle = "#1A1B1F"; g.font = F(800, 30, "Inter"); g.fillText(SABORES[i * 2][0].toUpperCase(), cx, 38); g.fillStyle = "#6A707C"; g.font = F(700, 26, "Inter"); g.fillText(SABORES[i * 2 + 1][0], cx, 76);
      if (i) { g.fillStyle = "#D5D8DE"; g.fillRect(i * w / 9 - 1, 12, 2, h - 24); } } g.textAlign = "left"; });
}
function vidrioFrenteAt(inv) { dibujar(VIDRIO_FRENTE, String(inv), (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, inv ? "#8D96A3" : "#1B2340"); gr.addColorStop(1, inv ? "#5E6670" : "#2B2A36"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { g.fillStyle = inv ? "rgba(60,66,76,.7)" : "rgba(20,22,30,.9)"; g.fillRect(i * 120 - 20, 120 + rnd(i) * 60, 100, h); if (!inv) { g.fillStyle = "rgba(255,206,140,.8)"; for (let j = 0; j < 4; j++) g.fillRect(i * 120 + 6 + (j % 2) * 44, 170 + rnd(i) * 60 + Math.floor(j / 2) * 70, 26, 36); } }
  if (inv) { g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = rnd(i) * w, y = rnd(i + 70) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 14 + rnd(i + 5) * 18); g.stroke(); } }
  g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, w, h);
}); }
function visorAt(venta, rot = "VENTA DEL MES") {
  dibujar(VISOR, String(Math.round(venta / 10000)) + rot, (g, w, h) => {
    g.fillStyle = "#06110A"; g.fillRect(0, 0, w, h); g.fillStyle = "#7CFFB2"; g.font = F(800, 30); g.fillText(rot, 30, 56);
    g.font = F(700, 84, "Inter"); g.textAlign = "right"; g.fillText(pesos(venta), w - 26, 170); g.textAlign = "left"; g.fillStyle = "#3C8F5E"; g.font = F(700, 26, "Inter"); g.fillText("LOCAL DE EJEMPLO · GRIDO", 30, 250);
  });
}
function balanzaAt(kg) { dibujar(BALANZA, kg.toFixed(1), (g, w, h) => { g.fillStyle = "#0A1A12"; g.fillRect(0, 0, w, h); g.fillStyle = "#7CFFB2"; g.font = F(700, 120, "Inter"); g.textAlign = "right"; g.fillText(kg.toFixed(1).replace(".", ","), w - 110, 150); g.font = F(800, 56); g.fillText("kg", w - 24, 150); g.textAlign = "left"; }); }
function partir(g, txt, ancho) { const out = []; for (const par of txt.split("\n")) { let l = ""; for (const w of par.split(" ")) { const p = l ? l + " " + w : w; if (g.measureText(p).width > ancho && l) { out.push(l); l = w; } else l = p; } out.push(l); } return out; }
function ticketAt(L, t, lineas, cab, sellos) {
  const vis = lineas.filter((l) => t >= l[0]).length; const sv = sellos.filter((s) => t >= s[0]).length;
  dibujar(L, cab[0] + vis + "|" + sv, (g, w, h) => {
    g.fillStyle = "#FBFAF7"; g.fillRect(0, 0, w, h); const Mg = 28;
    g.drawImage(LOGO_A.image, w / 2 - 80, 22, 160, 160 * LR);
    g.fillStyle = NEG; g.font = F(900, 34, "Inter"); g.textAlign = "center"; g.fillText(cab[0], w / 2, 160); g.font = F(700, 23, "Inter"); g.fillStyle = "#5A6070"; g.fillText(cab[1], w / 2, 194); g.fillText(cab[2], w / 2, 222); g.textAlign = "left";
    g.strokeStyle = "#BDB7AA"; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(Mg, 250); g.lineTo(w - Mg, 250); g.stroke(); g.setLineDash([]);
    let y = 298;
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
// ticket de enero (cuentas.py, mes pico)
const TK = () => [[T.tomemos + 0.3, "Venta del mes\n(con IVA)", "$40.000.000"], [T.iva + 0.3, "IVA 21 %", "−$6.942.149", "menos"], [T.helado + 0.3, "Helado comprado\na Grido (2.424 kg)", "−$12.121.212", "menos"],
  [T.canon + 0.3, "Canon: 195 kg\npor mes", "−$975.000", "menos"], [T.empleados + 0.6, "3,5 empleados (cargas\ny aguinaldo)", "−$7.749.000", "menos"],
  [T.alquiler + 0.3, "Alquiler", "−$1.000.000", "menos"], [T.luzF + 0.2, "Luz de los freezers", "−$680.000", "menos"], [T.contador + 0.2, "Contador, alarma,\nseguro, internet", "−$345.000", "menos"],
  [T.iibb + 0.2, "Ingresos Brutos 4 %", "−$1.322.314", "menos"], [T.posnet + 0.2, "Comisiones del posnet", "−$1.000.000", "menos"], [T.quedan + 0.4, "TE QUEDAN", "$7.865.325", "total"]];
// ticket de julio
const TKJ = () => [[T.dosM - 0.3, "Venta de julio", "$20.000.000"], [T.dosM - 0.3, "Helado + IVA + IIBB\n+ posnet", "−$10.692.837", "menos"], [T.dosM - 0.3, "Canon: los mismos\n195 kg", "−$975.000", "menos"],
  [T.dosM - 0.3, "2 empleados", "−$4.364.000", "menos"], [T.dosM - 0.3, "Alquiler, luz, varios", "−$1.795.000", "menos"], [T.dosM, "TE QUEDAN", "$2.173.163", "total"]];
function recibosAt(t) {
  RECIBOS.forEach((L, k) => dibujar(L, "r" + k, (g, w, h) => {
    g.fillStyle = CREMA; g.fillRect(0, 0, w, h); g.fillStyle = NEG; g.font = F(900, 34); g.fillText("RECIBO DE SUELDO", 30, 56); g.fillStyle = "#5A6070"; g.font = F(700, 20, "Inter"); g.fillText(["Dependiente de mostrador", "Dependienta de mostrador", "Dependiente (media jornada)", "Encargada de turno"][k] + " · CCT 273/96", 30, 88);
    g.strokeStyle = "#D7D2C6"; g.lineWidth = 2; [120, 300].forEach((y) => { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); });
    g.fillStyle = "#3A3E46"; g.font = F(600, 22, "Inter"); g.fillText("Básico dic. 2026 + temporada", 30, 160); g.fillText("No remunerativo", 30, 196); g.fillText("Cargas sociales + aguinaldo", 30, 232);
    g.textAlign = "right"; g.fillText("$1.483.300", w - 30, 160); g.fillText("$173.617", w - 30, 196); g.fillText("+$557.473", w - 30, 232); g.textAlign = "left";
    g.fillStyle = NEG; g.font = F(900, 26, "Inter"); g.fillText("COSTO PARA VOS", 30, 350); g.textAlign = "right"; g.font = F(900, 40, "Inter"); g.fillText("≈ $2.214.000", w - 30, 356); g.textAlign = "left";
    g.fillStyle = "#9299A3"; g.font = F(700, 16, "Inter"); g.fillText("Ejemplo · convenio Pasteleros, rama heladería", 30, h - 24);
  }));
}
function billeteAt(t) {
  const corte = t >= T.cien + 0.3; [0, 1].forEach((k) => dibujar(BILLETE[k], String(k) + corte, (g, w, h) => {
    const W2 = 1000; g.save(); g.translate(k ? -540 : 0, 0);
    g.fillStyle = "#6F8FB8"; g.fillRect(0, 0, W2, h); g.fillStyle = "#4F74A3"; g.fillRect(16, 16, W2 - 32, h - 32); g.fillStyle = "#C9D8EA"; g.beginPath(); g.ellipse(W2 * 0.72, h / 2, 110, 140, 0, 0, 7); g.fill();
    g.fillStyle = "#FFFFFF"; g.font = F(900, 150); g.fillText("100", 50, 190); g.font = F(800, 36); g.fillText("BILLETE DE EJEMPLO", 54, 260); g.strokeStyle = "#2E4A6B"; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W2 * 0.72, h / 2, 30 + i * 13, 0, 7); g.stroke(); }
    g.restore(); if (corte) { g.strokeStyle = "rgba(0,0,0,.35)"; g.setLineDash([10, 8]); g.lineWidth = 4; g.beginPath(); g.moveTo(k ? 2 : w - 2, 0); g.lineTo(k ? 2 : w - 2, h); g.stroke(); g.setLineDash([]); }
  }));
}
function mapaAt() {
  dibujar(MAPA, "m", (g, w, h) => {
    g.fillStyle = "#F1EFE8"; g.fillRect(0, 0, w, h); const B = 150, G = 26;
    for (let i = -1; i < 12; i++) for (let j = -1; j < 9; j++) { g.fillStyle = (i * 7 + j * 3) % 11 === 0 ? "#CFE3C4" : "#E2DED3"; redondo(g, i * (B + G) + 30 - j * 14, j * (B + G) + 20, B, B, 8); g.fill(); }
    g.strokeStyle = "#FFFFFF"; g.lineWidth = 34; g.beginPath(); g.moveTo(0, h * 0.58); g.lineTo(w, h * 0.46); g.stroke(); g.beginPath(); g.moveTo(w * 0.38, 0); g.lineTo(w * 0.44, h); g.stroke();
    g.fillStyle = "#5A6070"; g.font = F(800, 30); g.fillText("AV. SAN MARTÍN", w * 0.06, h * 0.56 - 24); g.fillStyle = NEG; g.font = F(900, 44); g.fillText("MIS HELADERÍAS", 40, 70); g.fillStyle = "#9299A3"; g.font = F(700, 22, "Inter"); g.fillText("Barrio de ejemplo", 40, 104);
  });
}
function contratoAt(t) {
  const k = [T.c1, T.c2, T.c3].filter((a) => t >= a + 0.2).length; dibujar(CONTRATO, String(k), (g, w, h) => {
    g.fillStyle = CREMA; g.fillRect(0, 0, w, h); g.fillStyle = NEG; g.font = F(900, 44); g.fillText("CONTRATO DE FRANQUICIA", 60, 110); g.fillStyle = "#5A6070"; g.font = F(700, 24, "Inter"); g.fillText("Antes de firmar, pedí por escrito:", 60, 160);
    const L = ["A cuánto te venden el kilo", "Kilos vendidos, mes por mes", "Cuánto vale el canon en pesos"];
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
// venta del mes según el momento: enero 40 M; julio 20 M y la escalera 18 / 16 / 15,3
export function ventaAt(t) {
  if (t < T.julio) return 40e6;
  const pasos = [[T.v18, 18e6], [T.v16, 16e6], [T.v15, 15330129]]; let v = 20e6;
  for (const [a, x] of pasos) if (t >= a) v = x; return v;
}

export function render(t, oscuro = 0) {
  const i = plano(t); const P = PL[i]; const [t0, zona] = P; const escn = P[8] || ""; const t1 = i + 1 < PL.length ? PL[i + 1][0] : T.fin; const u = ease(clamp((t - t0) / (t1 - t0))); const s = t - t0;
  const calle = zona === "calle", hel = zona === "hel", ofi = zona === "ofi";
  // estación: verano → invierno (lluvia) en el plano «estaciones»; después se queda en invierno
  const inv = escn === "estaciones" ? sstep(0.8, 3.2, s) : INVIERNO.has(escn) || escn === "anio" ? 1 : 0;
  const de_dia = escn === "camion" || escn === "estaciones" || escn === "anio";
  const n = calle && !de_dia ? 1 : 0;
  const encendido = escn === "noche" && i === 0 ? sstep(0.4, 1.6, t) : 1;
  const titila = escn === "titila" ? (Math.sin(t * 31) > 0.2 || (t - t0) > 1.6 ? 0.25 : 1) * (0.6 + 0.4 * Math.sin(t * 7)) : 1;
  const cierra = escn === "cierra" ? eo((t - t0 - 0.6) / 2.2) : 0;
  logoMat.color.setScalar(mix(0.25, 1, encendido) * titila); haloLogo.material.opacity = encendido * titila * 0.22 * n; haloLogo.visible = calle;
  luzFrente.intensity = calle ? 1.4 * encendido * titila * (n ? 1 : 0.3) : 0;
  PERSIANA.position.y = 1.25 + (1 - cierra) * 2.45; PERSIANA.visible = cierra > 0.001;
  FAROLES.forEach(([p, h]) => { p.intensity = n * 14; h.material.opacity = n; h.visible = n > 0.01; });
  VENT.opacity = n * 0.95;
  CAMION.visible = escn === "camion";
  const lluvia = calle && inv > 0.05; LLUVIA.visible = lluvia; if (lluvia) { lluviaAt(t, cam.position.x, cam.position.z - 6); LLUVIA.material.opacity = 0.45 * inv; }
  CHARCO.opacity = calle ? 0.85 * inv : 0; losaMat.color.setScalar(mix(1, 0.62, calle ? inv : 0));
  if (calle) vistaAt(inv);
  // --- personas ---
  lucasP.o.visible = false; transeuntes.forEach((p) => (p.o.visible = false)); FILA_CALLE.forEach((p) => (p.o.visible = false)); CLIENTES.forEach((p) => (p.o.visible = false));
  if (calle) {
    const cuantos = escn === "estaciones" ? Math.round(2 * (1 - inv)) : inv > 0.5 ? 0 : 2;
    transeuntes.forEach((p, k) => { if (k >= cuantos) return; p.o.visible = true; const L = 26, v = 1.1, ss = ((t * v + k * 13) % L); const ida = k % 2 === 0; recorrido(p, ss / v, 0, [[ida ? -13 : 13, 0.2 + k * 0.4], [ida ? 13 : -13, 0.2 + k * 0.4]], 0.15, k * 0.7); });
    // fila en la vereda en las noches de verano
    if (escn === "noche" || (escn === "estaciones" && inv < 0.4)) FILA_CALLE.forEach((p, k) => { p.o.visible = true; recorrido(p, t, 0, [[FX + 1.2 + k * 0.62, FZ + 0.85 + (k % 2) * 0.12]], 0.15, k * 0.6, [FX - 2, FZ + 0.4]); });
    if (escn === "cierra") { lucasP.o.visible = true; recorrido(lucasP, t, 0, [[FX - 0.3, FZ + 0.75]], 0.15, 0.4, [FX - 0.3, FZ]); }
  }
  if (hel) {
    // la fila: 6 en enero, 0-1 en julio
    let cant = escn === "timelapse" ? 6 : escn === "precios" ? 0 : escn === "lucas" || escn === "vitrina" ? 4 : INVIERNO.has(escn) ? (escn === "invierno" ? 1 : 0) : 3;
    const vel = escn === "timelapse" ? 3 : 1;
    CLIENTES.forEach((p, k) => { if (k >= cant) return; p.o.visible = true;
      // avanzan un lugar cada ~6 s: el primero se va hacia la puerta y vuelve al final (seek-safe)
      const ciclo = 6 / vel; const fase = ((t + k * 0.7) % ciclo) / ciclo; const [x, z] = FILA[k];
      const paso = fase > 0.8 ? eo((fase - 0.8) / 0.2) : 0; const [x2, z2] = FILA[Math.max(0, k - 1)];
      p.o.position.set(mix(x, x2, k ? paso : 0), 0, mix(z, z2, k ? paso : 0)); p.o.rotation.y = Math.PI;
      pose(p, [["caminar", t * 1.15 + k, paso > 0 && paso < 1 && k ? 1 : 0], ["parado", t + k, paso > 0 && paso < 1 && k ? 0 : 1]]); });
    if (escn !== "timelapse") { lucasP.o.visible = true; recorrido(lucasP, t, 0, [lucasVit], 0, 0.2, [lucasVit[0], lucasVit[1] + 3]); }
  }
  marcaLucas.position.copy(lucasP.o.position).add(new THREE.Vector3(0, 1.95, 0));
  // --- heladería: baldes que se vacían (enero) y luz fría en invierno ---
  const vacia = escn === "vitrina" ? eo((t - t0 - 0.4) / 3.0) : escn === "timelapse" ? 0.5 * eo((t - t0) / 6) : 0;
  BALDES.forEach((b, k) => { const nivel = 1 - vacia * (0.3 + 0.4 * rnd(k + 3)); b.scale.set(1, Math.max(0.12, nivel), 1); b.position.y = b.userData.y0; });
  const invH = hel && INVIERNO.has(escn) ? 1 : 0;
  luzHel.forEach((p) => (p.intensity = hel ? mix(4.5, 3.2, invH) : 0)); solHel.intensity = hel ? 0.8 : 0;
  FREEZER_LUZ.forEach((m) => m.color.setScalar(hel ? 1 : 1));
  escnActual = escn; if (hel) { vidrioFrenteAt(invH); preciosAt(t); }
  
  // --- trastienda ---
  FICHA.mesh.visible = false; llave.visible = escn === "llave"; llave.position.set(OX - 0.1, MESA + 0.003, 0.18); llave.rotation.y = 0.7;
  const enBal = escn === "balanza" || escn === "balanza2";
  baldes45.forEach((b, k) => { b.visible = enBal; if (!enBal) return; const a0 = escn === "balanza" ? (t0 + 0.6 + k * 0.22) : (t0 + 0.2 + k * 0.12); const d = eo((t - a0) / 0.3); const [x, y, z] = b.userData.pos; b.position.set(x, y + (1 - d) * 1.2, z); b.visible = d > 0.01; });
  if (enBal) { const n9 = baldes45.filter((b, k) => t >= (escn === "balanza" ? t0 + 0.6 + k * 0.22 : t0 + 0.2 + k * 0.12) + 0.3).length; balanzaAt(n9 * 5); }
  TICKET.mesh.visible = escn === "ticket" || escn === "ticketInv"; RECIBOS.forEach((L) => (L.mesh.visible = escn === "recibos" || escn === "ticket" || escn === "recibos2" || escn === "ticketInv"));
  RECIBOS.forEach((L, k) => { L.mesh.position.set(OX - 0.33 + k * 0.012, MESA + 0.0015 + k * 0.0004, 0.2 - k * 0.006);
    if (escn === "recibos") { const ap = eo((t - T.empleados - 0.15 - k * 0.22) / 0.3); L.mesh.position.y += (1 - ap) * 0.12; L.mesh.visible = ap > 0.02; }
    if (escn === "recibos2") { const sale = k >= 2 ? eo((t - t0 - 0.5 - (k - 2) * 0.3) / 0.4) : 0; L.mesh.position.x -= sale * 0.5; L.mesh.visible = sale < 0.98; }
    if (escn === "ticketInv") { L.mesh.visible = k === 0; L.mesh.position.set(OX - 0.2, MESA + 0.002, 0.12); } });
  if (escn === "ticketInv") TICKET.mesh.position.set(OX + 0.02, MESA + 0.0015, 0.06); else TICKET.mesh.position.set(OX, MESA + 0.0015, 0.06);
  const enBill = escn === "billete"; billG.forEach((m) => (m.visible = enBill)); const sep = enBill ? eo((t - T.cien - 0.5) / 0.8) : 0;
  billG[0].position.set(OX - 0.0368 - sep * 0.04, MESA + 0.002, 0.03); billG[1].position.set(OX + 0.0432 + sep * 0.04, MESA + 0.002, 0.03 + sep * 0.01); billG[1].rotation.z = -sep * 0.2;
  MAPA.mesh.visible = escn === "mapa"; STICK.forEach((m, k) => { const a = escn === "mapa" ? back((t - (T.mil + 0.3 + k * 0.6)) / 0.35) : 0; m.visible = a > 0.01; m.scale.setScalar(Math.max(0.01, a)); });
  CONTRATO.mesh.visible = birome.visible = escn === "contrato"; birome.position.set(OX + 0.14, MESA + 0.004, 0.0); birome.rotation.y = 0.5;
  marcaLlave.position.set(OX - 0.1, MESA + 0.01, 0.18); marcaTicket.position.set(escn === "ticketInv" ? OX + 0.02 : OX, MESA + 0.002, -0.08); marcaRecibos.position.set(escn === "ticketInv" ? OX - 0.2 : OX - 0.31, MESA + 0.01, escn === "ticketInv" ? 0.1 : 0.17);
  marcaB54.position.set(OX - 0.0368 - sep * 0.04, MESA + 0.004, 0.03); marcaB46.position.set(OX + 0.0432 + sep * 0.04, MESA + 0.004, 0.04); marcaMapa.position.set(OX, MESA + 0.004, -0.06); marcaContrato.position.set(OX - 0.02, MESA + 0.004, -0.04);
  // --- lienzos ---
  if (hel) visorAt(escn === "timelapse" ? 40e6 * eo((t - T.tomemos - 0.3) / 3.5) : ventaAt(t));
  if (escn === "ticket") ticketAt(TICKET, t, TK(), ["TU GRIDO · ENERO", "Local de barrio, pleno verano", "Ejemplo · dic. 2026"], [[T.unMes + 0.1, "EN UN SOLO MES", "rgba(0,87,217,.9)"]]);
  if (escn === "ticketInv") ticketAt(TICKET, t, TKJ(), ["TU GRIDO · JULIO", "El mismo local, en invierno", "Ejemplo · cuentas.py"], [[T.empleado + 0.2, "= 1 SUELDO", "rgba(179,38,46,.9)"]]);
  if (escn.startsWith("recibos") || escn.startsWith("ticket")) recibosAt(t);
  if (enBill) billeteAt(t);
  if (escn === "mapa") mapaAt();
  if (escn === "contrato") contratoAt(t);
  // --- cámara ---
  const cp = new THREE.Vector3(...P[2].map((v, k) => mix(v, P[3][k], u))), cm = new THREE.Vector3(...P[4].map((v, k) => mix(v, P[5][k], u)));
  cam.position.copy(cp); cam.fov = P[6]; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.lookAt(cm);
  // --- luz y ambiente ---
  scene.environment = calle ? (n ? ENV_NOCHE : ENV_DIA) : ENV_OFI;
  scene.environmentIntensity = calle ? (n ? 0.35 : mix(0.9, 0.45, inv)) : hel ? 0.35 : 0.7;
  const tinte = n ? new THREE.Color().setRGB(0.42, 0.48, 0.72) : new THREE.Color().setRGB(mix(1, 0.62, inv), mix(1, 0.66, inv), mix(1, 0.74, inv));
  MATS.forEach(([m, c, brilla]) => { m.color.copy(c); if (!brilla) m.color.multiply(tinte); else m.color.multiplyScalar(n ? 2.5 : 1); });
  hemi.intensity = calle ? (n ? 0.15 : mix(0.8, 0.5, inv)) : hel ? 0.3 : 0.2;
  sol.intensity = ofi ? 2.4 : calle && !n ? 2.6 * (1 - inv) : 0;
  if (ofi) { sol.target.position.set(OX, 0.8, 0); sol.position.set(OX - 4, 6.8, 3); Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); sol.color.set("#FFE2BC"); }
  else if (calle) { sol.target.position.set(-5, 0, 0); sol.position.set(4, 14, 12); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sol.color.set("#FFF0DC"); }
  sol.shadow.camera.updateProjectionMatrix();
  lamparaLuz.intensity = ofi ? 2.5 : 0;
  cielo.setRGB(...(n ? [0.02, 0.035, 0.09] : [mix(0.55, 0.42, inv), mix(0.72, 0.46, inv), mix(0.92, 0.52, inv)]));
  renderer.toneMappingExposure = calle ? (n ? 1.25 : 1.0) : ofi ? 1.05 : 0.95;
  bokeh.uniforms.focus.value = cam.position.distanceTo(cm); bokeh.uniforms.aperture.value = P[7]; bokeh.uniforms.maxblur.value = 0.014;
  bloom.strength = calle ? (n ? 0.25 : 0.12) : hel ? 0.08 : 0.12;
  gtao.enabled = !calle; // en la calle los halos (sprites) ensucian el AO y la luz ya está horneada
  grado.uniforms.vin.value = calle ? 0.75 : 0.45; grado.uniforms.oscuro.value = oscuro; grado.uniforms.noche.value = n;
  grado.uniforms.gris.value = escn === "titila" ? 0.55 : INVIERNO.has(escn) ? 0.25 : escn === "estaciones" ? 0.3 * inv : 0;
  grado.uniforms.frio.value = INVIERNO.has(escn) || escn === "estaciones" ? inv * 0.8 : 0;
  composer.render();
  estado.plano = i; estado.zona = zona; return { plano: i, zona };
}
