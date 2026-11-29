// Sam Studio v8 — objetos 3D (estilo A: toon com contorno). Cada objeto: { obj, grip, alto, anima, icone }.
// grip = ponto do objeto onde a mão segura (coordenadas do objeto) · alto = altura aproximada (unidades)
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, V, cv, tex, rng, grad, rimToon, addOutline, outlineGeo, outlineMat } from './core.js';

export function kit(style) {
  const A = style !== 'B';
  const toon = (color, o = {}) => A ? rimToon(new THREE.MeshToonMaterial({ color, gradientMap: grad(), ...o }))
    : new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.45, clearcoat: o.clear ?? 0.3, transparent: !!o.transparent, opacity: o.opacity ?? 1, map: o.map || null, emissive: o.emissive || 0x000000 });
  const glow = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o });
  const mesh = (geo, mat, ow = 0.025, parent = null, pos = null) => {
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
    if (pos) m.position.copy(pos); if (A && ow) addOutline(m, ow); if (parent) parent.add(m); return m;
  };
  return { A, toon, glow, mesh };
}

const lathe = (pts, seg = 48) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.computeVertexNormals(); return g; };
const smoothGeo = (g) => { g.deleteAttribute('normal'); if (g.attributes.uv) g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g; };

function labelTex(txt, bg, fg, sub) {
  const c = cv(512, 256), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 40, 512, 18); g.fillRect(0, 198, 512, 10);
  g.fillStyle = fg; g.font = 'bold 96px "Archivo Black", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, 256, 128); if (sub) { g.font = 'bold 34px "Archivo Black", Arial, sans-serif'; g.fillText(sub, 256, 200); }
  return tex(c);
}

/* ---------- catálogo ---------- */
const B = {};

B.cafe = (K) => {   // caneca com café e vapor
  const g = new THREE.Group();
  const cup = K.mesh(lathe([[0.001, 0], [0.36, 0], [0.4, 0.04], [0.43, 0.7], [0.45, 0.78], [0.41, 0.78], [0.38, 0.12], [0.001, 0.12]], 56), K.toon(0xf4f1ea), 0.022, g);
  K.mesh(new THREE.CylinderGeometry(0.437, 0.425, 0.16, 48, 1, true), K.toon(0xd9513b, { side: THREE.DoubleSide }), 0.0, g, V(0, 0.42, 0));
  const handle = K.mesh(new THREE.TorusGeometry(0.2, 0.06, 14, 32, Math.PI * 1.25), K.toon(0xf4f1ea), 0.018, g, V(0.44, 0.42, 0)); handle.rotation.z = -Math.PI * 0.62;
  K.mesh(new THREE.CircleGeometry(0.39, 40), K.toon(0x5a3420), 0, g, V(0, 0.7, 0)).rotation.x = -Math.PI / 2;
  const steam = new THREE.Group(); g.add(steam);
  const sm = K.glow(0xffffff, { transparent: true, opacity: 0.7, depthWrite: false });
  for (let i = 0; i < 3; i++) {
    const pts = []; for (let k = 0; k <= 12; k++) { const y = k / 12; pts.push(V(Math.sin(y * 5 + i * 2) * 0.08 + (i - 1) * 0.14, 0.8 + y * 0.75, Math.cos(y * 4 + i) * 0.05)); }
    const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 8), sm); s.userData.ph = i * 2.1; steam.add(s);
  }
  return { obj: g, grip: V(0.62, 0.42, 0), alto: 1.55, anima: 'vapor', steam, icone: 'cafe' };
};

B.copo_agua = (K) => {
  const g = new THREE.Group();
  K.mesh(lathe([[0.001, 0], [0.3, 0], [0.36, 0.9], [0.34, 0.9], [0.28, 0.05], [0.001, 0.05]], 48), K.toon(0xcfeeff, { transparent: true, opacity: 0.45, depthWrite: false }), 0.018, g);
  K.mesh(lathe([[0.001, 0.05], [0.28, 0.05], [0.33, 0.68], [0.001, 0.68]], 48), K.toon(0x3aa8ff, { transparent: true, opacity: 0.8 }), 0, g);
  const cube = K.mesh(new RoundedBoxGeometry(0.18, 0.18, 0.18, 2, 0.04), K.toon(0xeefcff, { transparent: true, opacity: 0.85 }), 0.01, g, V(0.08, 0.66, 0.05)); cube.rotation.set(0.4, 0.6, 0.2);
  return { obj: g, grip: V(0.36, 0.42, 0), alto: 0.95, anima: 'quicar', icone: 'gota' };
};

B.celular = (K, o = {}) => {
  const g = new THREE.Group();
  K.mesh(new RoundedBoxGeometry(0.62, 1.22, 0.09, 3, 0.07), K.toon(0x1d2129), 0.02, g, V(0, 0.61, 0));
  const c = cv(256, 512), x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3b6cff'); gr.addColorStop(1, '#b14bff');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 512); x.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 4; i++) { x.globalAlpha = 0.92 - i * 0.12; x.beginPath(); x.roundRect(18, 70 + i * 92, 220, 74, 14); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = '#ff3b4d'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(46, 107 + i * 92, 15, 0, TAU); x.fill(); }
  x.fillStyle = '#fff'; x.font = 'bold 34px Arial'; x.textAlign = 'center'; x.fillText('2:47 AM', 128, 44);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.1), K.glow(0xffffff, { map: tex(c) })); scr.position.set(0, 0.61, 0.047); g.add(scr);
  return { obj: g, grip: V(0, 0.35, 0), alto: 1.22, anima: 'vibrar', icone: 'celular' };
};

B.relogio = (K) => {   // despertador
  const g = new THREE.Group();
  const body = K.mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.32, 48), K.toon(0xe5393f), 0.024, g, V(0, 0.68, 0)); body.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.46, 48), K.toon(0xfffbef)); face.position.set(0, 0.68, 0.165); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, t = new THREE.Mesh(new THREE.BoxGeometry(0.03, i % 3 ? 0.06 : 0.11, 0.01), K.toon(0x222222)); t.position.set(Math.sin(a) * 0.38, 0.68 + Math.cos(a) * 0.38, 0.17); t.rotation.z = -a; g.add(t); }
  const hH = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.02), K.toon(0x111111)); hH.geometry.translate(0, 0.1, 0); hH.position.set(0, 0.68, 0.18); g.add(hH);
  const hM = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.02), K.toon(0x111111)); hM.geometry.translate(0, 0.15, 0); hM.position.set(0, 0.68, 0.185); g.add(hM);
  for (const s of [-1, 1]) { K.mesh(new THREE.SphereGeometry(0.2, 24, 16, 0, TAU, 0, Math.PI / 2), K.toon(0xf2c230), 0.018, g, V(s * 0.36, 1.13, 0)).rotation.z = -s * 0.5;
    K.mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 10), K.toon(0x333333), 0.012, g, V(s * 0.34, 0.12, 0)).rotation.z = s * 0.35; }
  return { obj: g, grip: V(0, 0.68, -0.16), alto: 1.3, anima: 'tremer', hands: [hH, hM], icone: 'relogio' };
};

B.coracao = (K) => {   // coração estilizado (batendo)
  const g = new THREE.Group(), red = K.toon(0xe0303f);
  const shape = new THREE.Shape(); shape.moveTo(0, -0.62); shape.bezierCurveTo(0.1, -0.45, 0.62, -0.18, 0.62, 0.15); shape.bezierCurveTo(0.62, 0.48, 0.25, 0.6, 0, 0.32);
  shape.bezierCurveTo(-0.25, 0.6, -0.62, 0.48, -0.62, 0.15); shape.bezierCurveTo(-0.62, -0.18, -0.1, -0.45, 0, -0.62);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 8, curveSegments: 32 });
  geo.translate(0, 0, -0.17); const m = K.mesh(smoothGeo(geo), red, 0.03, g, V(0, 0.75, 0));
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), K.glow(0xffffff, { transparent: true, opacity: 0.75 })); hl.scale.set(1, 0.6, 0.3); hl.position.set(-0.32, 0.98, 0.36); g.add(hl);
  return { obj: g, grip: V(0, 0.2, 0), alto: 1.5, anima: 'bater', core: m, icone: 'coracao' };
};

B.cerebro = (K) => {
  const g = new THREE.Group(), r = rng(5);
  const pink = K.toon(0xff9fb8), dark = K.toon(0xd9708e);
  for (const s of [-1, 1]) {
    let geo = new THREE.IcosahedronGeometry(0.62, 5); geo = smoothGeo(geo);
    const p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = 1 + 0.05 * Math.sin(v.x * 14 + v.y * 9) * Math.sin(v.z * 12 - v.y * 7); p.setXYZ(i, v.x * d * 0.82, v.y * d * 0.9, v.z * d * 1.12); }
    geo.computeVertexNormals(); K.mesh(geo, pink, 0.03, g, V(s * 0.33, 0.85, 0));
    for (let k = 0; k < 7; k++) { const pts = []; const y0 = 0.45 + r() * 0.85, z0 = -0.5 + r() * 1.0;
      for (let q = 0; q <= 8; q++) { const a = q / 8; pts.push(V(s * (0.33 + 0.5 * Math.cos(a * 2.6 - 1.3)), y0 + Math.sin(a * 9 + k) * 0.08, z0 + (a - 0.5) * 0.5)); }
      const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.028, 6), dark); g.add(tb); }
  }
  K.mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.42, 16), K.toon(0xf28aa6), 0.018, g, V(0, 0.22, -0.05));
  return { obj: g, grip: V(0, 0.2, 0), alto: 1.55, anima: 'pulsar', icone: 'cerebro' };
};

B.pulmao = (K) => {
  const g = new THREE.Group(), pink = K.toon(0xf08a9a);
  for (const s of [-1, 1]) { let geo = smoothGeo(new THREE.IcosahedronGeometry(0.5, 4)); const m = K.mesh(geo, pink, 0.026, g, V(s * 0.42, 0.62, 0)); m.scale.set(0.75, 1.15, 0.6); }
  K.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 16), K.toon(0xf5c3c9), 0.016, g, V(0, 1.3, 0));
  for (const s of [-1, 1]) { const b = K.mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 12), K.toon(0xf5c3c9), 0.012, g, V(s * 0.16, 0.95, 0.05)); b.rotation.z = s * 0.9; }
  return { obj: g, grip: V(0, 0.3, 0), alto: 1.6, anima: 'respirar', icone: 'pulmao' };
};

B.maca = (K) => {
  const g = new THREE.Group();
  const geo = lathe(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI; const r = Math.sin(a) * (0.5 + 0.05 * Math.sin(a * 2)); return [Math.max(r, 0.001), 0.5 - Math.cos(a) * 0.46 + (a < 0.3 || a > 2.9 ? 0.05 : 0)]; }), 48);
  K.mesh(geo, K.toon(0xe23a3a), 0.026, g, V(0, 0.05, 0));
  K.mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 8), K.toon(0x6b3d1e), 0.01, g, V(0.02, 1.05, 0)).rotation.z = -0.25;
  const leaf = K.mesh(new THREE.SphereGeometry(0.16, 16, 8), K.toon(0x3fb24f), 0.012, g, V(0.17, 1.06, 0)); leaf.scale.set(1, 0.35, 0.55); leaf.rotation.z = 0.5;
  return { obj: g, grip: V(0, 0.4, 0), alto: 1.1, anima: 'girar', icone: 'maca' };
};

B.rosquinha = (K) => {
  const g = new THREE.Group(), r = rng(9);
  const d = K.mesh(new THREE.TorusGeometry(0.42, 0.2, 24, 48), K.toon(0xd9a05b), 0.024, g, V(0, 0.2, 0)); d.rotation.x = Math.PI / 2;
  const ice = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.205, 24, 48, TAU), K.toon(0xff7eb6)); ice.rotation.x = Math.PI / 2; ice.position.y = 0.245; ice.scale.set(1, 1, 0.55); g.add(ice);
  const cols = [0xffffff, 0x4cc9ff, 0xffd21f, 0x7cff8a];
  for (let i = 0; i < 26; i++) { const a = r() * TAU, rad = 0.3 + r() * 0.24; const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.06, 4, 6), K.toon(cols[i % 4])); s.position.set(Math.cos(a) * rad, 0.36, Math.sin(a) * rad); s.rotation.set(Math.PI / 2, 0, r() * TAU); g.add(s); }
  return { obj: g, grip: V(0.6, 0.2, 0), alto: 0.5, anima: 'girar', icone: 'rosquinha' };
};

B.hamburguer = (K) => {
  const g = new THREE.Group();
  K.mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.16, 40), K.toon(0xd9963f), 0.022, g, V(0, 0.08, 0));
  K.mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.16, 40), K.toon(0x6b3a22), 0.022, g, V(0, 0.25, 0));
  const ch = K.mesh(new THREE.BoxGeometry(0.95, 0.04, 0.95), K.toon(0xffc93c), 0.012, g, V(0, 0.35, 0)); ch.rotation.y = 0.5;
  const let_ = K.mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 20), K.toon(0x5ccf4a), 0.012, g, V(0, 0.4, 0));
  K.mesh(new THREE.SphereGeometry(0.58, 40, 20, 0, TAU, 0, Math.PI / 2), K.toon(0xe0a14a), 0.024, g, V(0, 0.43, 0)).scale.set(1, 0.62, 1);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), K.toon(0xfff3d6)); s.scale.set(1, 0.5, 1.6); s.position.set(Math.cos(a) * 0.3, 0.75 - 0.06 * (i % 3), Math.sin(a) * 0.3); g.add(s); }
  return { obj: g, grip: V(0, 0.4, 0), alto: 0.82, anima: 'girar', icone: 'hamburguer' };
};

B.halter = (K) => {
  const g = new THREE.Group();
  const bar = K.mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 16), K.toon(0xb8c0c8), 0.014, g, V(0, 0.4, 0)); bar.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const w = K.mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.26, 6), K.toon(0x2b2f36), 0.022, g, V(s * 0.55, 0.4, 0)); w.rotation.z = Math.PI / 2; }
  return { obj: g, grip: V(0, 0.4, 0), alto: 0.8, anima: 'levantar', icone: 'halter' };
};

B.garrafa = (K) => {
  const g = new THREE.Group();
  K.mesh(lathe([[0.001, 0], [0.26, 0], [0.28, 0.08], [0.28, 0.95], [0.18, 1.12], [0.12, 1.2], [0.001, 1.2]], 40), K.toon(0x5ec8ff, { transparent: true, opacity: 0.7 }), 0.02, g);
  K.mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 24), K.toon(0x1e6fd9), 0.014, g, V(0, 1.27, 0));
  K.mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.32, 40, 1, true), K.toon(0xffffff, { map: labelTex('H2O', '#1e6fd9', '#fff') }), 0, g, V(0, 0.5, 0));
  return { obj: g, grip: V(0, 0.55, 0), alto: 1.35, anima: 'quicar', icone: 'gota' };
};

function lata(K, txt, bg, fg) {
  const g = new THREE.Group();
  K.mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.92, 40), K.toon(0xffffff, { map: labelTex(txt, bg, fg) }), 0.02, g, V(0, 0.5, 0));
  K.mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.08, 40), K.toon(0xc9ced6), 0.012, g, V(0, 1.0, 0));
  K.mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.06, 40), K.toon(0xc9ced6), 0.012, g, V(0, 0.02, 0));
  return { obj: g, grip: V(0, 0.5, 0), alto: 1.05, anima: 'girar', icone: 'lata' };
}
B.refri = (K) => lata(K, 'SODA', '#d62839', '#ffffff');
B.energetico = (K) => lata(K, 'ZAP!', '#1b1b1b', '#7cff4f');

B.acucar = (K) => {
  const g = new THREE.Group(), m = K.toon(0xffffff);
  [[0, 0.17, 0, 0.1], [0.36, 0.17, 0.05, -0.2], [0.17, 0.5, 0.02, 0.35]].forEach(([x, y, z, ry]) => { const c = K.mesh(new RoundedBoxGeometry(0.32, 0.32, 0.32, 2, 0.04), m, 0.018, g, V(x - 0.18, y, z)); c.rotation.y = ry; });
  return { obj: g, grip: V(0, 0.3, 0), alto: 0.7, anima: 'quicar', icone: 'acucar' };
};

B.sal = (K) => {
  const g = new THREE.Group();
  K.mesh(lathe([[0.001, 0], [0.24, 0], [0.26, 0.6], [0.22, 0.72], [0.001, 0.72]], 32), K.toon(0xe9f6ff, { transparent: true, opacity: 0.7 }), 0.018, g);
  K.mesh(new THREE.SphereGeometry(0.23, 24, 12, 0, TAU, 0, Math.PI / 2), K.toon(0xc9ced6), 0.016, g, V(0, 0.7, 0));
  return { obj: g, grip: V(0, 0.35, 0), alto: 0.95, anima: 'chacoalhar', icone: 'sal' };
};

B.gota = (K) => {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 16; i++) { const f = i / 16 * 0.62 * Math.PI; pts.push([Math.max(0.42 * Math.sin(f), 0.001), 0.42 - 0.42 * Math.cos(f)]); }
  const r0 = pts[16][0], y0 = pts[16][1];
  for (let j = 1; j <= 10; j++) { const u = j / 10; pts.push([Math.max(r0 * Math.pow(1 - u, 1.3), 0.001), y0 + u * (1.15 - y0)]); }
  K.mesh(lathe(pts, 40), K.toon(0x3aa8ff), 0.024, g);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), K.glow(0xffffff)); hl.scale.set(0.6, 1.2, 0.4); hl.position.set(-0.17, 0.42, 0.3); g.add(hl);
  return { obj: g, grip: V(0, 0.3, 0), alto: 1.1, anima: 'quicar', icone: 'gota' };
};

B.virus = (K) => {
  const g = new THREE.Group(), core = K.mesh(new THREE.IcosahedronGeometry(0.46, 3), K.toon(0x7bd65a), 0.024, g, V(0, 0.75, 0));
  const ico = new THREE.IcosahedronGeometry(1, 1), p = ico.attributes.position, seen = new Set();
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i).normalize(); const k = v.toArray().map(x => x.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), K.toon(0x4f9c3a)); s.position.copy(v.clone().multiplyScalar(0.55)).add(V(0, 0.75, 0)); s.quaternion.setFromUnitVectors(V(0, 1, 0), v); g.add(s);
    K.mesh(new THREE.SphereGeometry(0.07, 12, 8), K.toon(0xe5393f), 0.01, g, v.clone().multiplyScalar(0.67).add(V(0, 0.75, 0))); }
  return { obj: g, grip: V(0, 0.3, 0), alto: 1.5, anima: 'girar', icone: 'virus' };
};

B.sol = (K) => {
  const g = new THREE.Group(); K.mesh(new THREE.SphereGeometry(0.5, 32, 24), K.glow(0xffd23f), 0.026, g, V(0, 0.8, 0));
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, c = K.mesh(new THREE.ConeGeometry(0.1, 0.3, 12), K.glow(0xffa62b), 0.012, g, V(Math.sin(a) * 0.72, 0.8 + Math.cos(a) * 0.72, 0)); c.rotation.z = -a; }
  return { obj: g, grip: V(0, 0.3, 0), alto: 1.6, anima: 'girar', icone: 'sol' };
};

B.lua = (K) => {
  const g = new THREE.Group();
  const c = cv(256, 128), x = c.getContext('2d'); x.fillStyle = '#fff2b8'; x.fillRect(0, 0, 256, 128); const r = rng(3);
  for (let i = 0; i < 22; i++) { x.fillStyle = `rgba(200,170,90,${0.25 + r() * 0.3})`; x.beginPath(); x.arc(r() * 256, r() * 128, 4 + r() * 12, 0, TAU); x.fill(); }
  K.mesh(new THREE.SphereGeometry(0.55, 32, 24), K.toon(0xffffff, { map: tex(c) }), 0.026, g, V(0, 0.8, 0));
  return { obj: g, grip: V(0, 0.3, 0), alto: 1.4, anima: 'flutuar', icone: 'lua' };
};

function molecule(K, atoms, bonds, cols) {
  const g = new THREE.Group(), stick = K.toon(0xe9eef5);
  atoms.forEach(([x, y, z, r, c]) => K.mesh(new THREE.SphereGeometry(r, 24, 16), K.toon(cols[c]), 0.016, g, V(x, y + 0.8, z)));
  bonds.forEach(([a, b]) => { const A = V(atoms[a][0], atoms[a][1] + 0.8, atoms[a][2]), Bv = V(atoms[b][0], atoms[b][1] + 0.8, atoms[b][2]), d = Bv.clone().sub(A);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, d.length(), 10), stick); s.position.copy(A).addScaledVector(d, 0.5); s.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(s); });
  return g;
}
B.adenosina = (K) => ({ obj: molecule(K, [[0, 0, 0, 0.2, 0], [0.42, 0.22, 0, 0.17, 1], [0.42, 0.66, 0.05, 0.2, 0], [0, 0.86, 0, 0.17, 1], [-0.4, 0.62, -0.05, 0.2, 0], [-0.4, 0.2, 0, 0.17, 1], [0.85, -0.1, 0.1, 0.16, 2], [-0.8, -0.1, 0, 0.16, 2]],
  [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [5, 7]], [0x46d1ff, 0xffffff, 0x5ee6a8]), grip: V(0, 0.4, 0), alto: 1.4, anima: 'girar', icone: 'molecula' });
B.cafeina = (K) => ({ obj: molecule(K, [[0, 0, 0, 0.2, 0], [0.42, 0.22, 0, 0.17, 1], [0.42, 0.66, 0.05, 0.2, 0], [0, 0.86, 0, 0.17, 1], [-0.4, 0.62, -0.05, 0.2, 0], [-0.4, 0.2, 0, 0.17, 1], [0.86, 0.92, 0.1, 0.16, 2], [-0.84, -0.04, 0, 0.16, 2], [0, 1.3, 0, 0.16, 2]],
  [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6], [5, 7], [3, 8]], [0x9b5a32, 0xffffff, 0xff6f61]), grip: V(0, 0.4, 0), alto: 1.5, anima: 'girar', icone: 'molecula' });

B.dente = (K) => {
  const g = new THREE.Group(), w = K.toon(0xfbfbf4);
  K.mesh(new RoundedBoxGeometry(0.8, 0.6, 0.6, 3, 0.22), w, 0.024, g, V(0, 0.95, 0));
  for (const s of [-1, 1]) { const r = K.mesh(new THREE.ConeGeometry(0.17, 0.7, 16), w, 0.02, g, V(s * 0.2, 0.42, 0)); r.rotation.z = Math.PI + s * 0.12; }
  return { obj: g, grip: V(0, 0.5, 0), alto: 1.3, anima: 'girar', icone: 'dente' };
};
B.osso = (K) => {
  const g = new THREE.Group(), w = K.toon(0xf6efdc);
  const bar = K.mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 16), w, 0.02, g, V(0, 0.6, 0)); bar.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) for (const z of [-0.1, 0.1]) K.mesh(new THREE.SphereGeometry(0.2, 20, 14), w, 0.02, g, V(s * 0.62, 0.6 + z * 1.2, 0));
  return { obj: g, grip: V(0, 0.6, 0), alto: 0.9, anima: 'girar', icone: 'osso' };
};

export const PROP_NAMES_3D = Object.keys(B);
const CACHE = new Map();
export function makeProp(name, style) {
  const fn = B[name]; if (!fn) return null;
  const P = fn(kit(style)); P.nome = name; P.obj.userData.prop = name;
  P.obj.traverse(o => { if (o.isMesh && !o.userData.outline) { o.castShadow = true; } });
  return P;
}
// animação idle do objeto (pura função de t)
export function animateProp(P, t, k, extra = {}) {
  const o = P.obj, a = extra.anima || P.anima, s0 = extra.escala || 1;
  let sx = 1, sy = 1, rotY = 0, dy = 0, rotZ = 0;
  switch (a) {
    case 'girar': rotY = t * 0.9; dy = Math.sin(t * 2.1) * 0.06; break;
    case 'flutuar': dy = Math.sin(t * 1.6) * 0.1; rotY = Math.sin(t * 0.7) * 0.4; break;
    case 'quicar': { const ph = (t * 1.6) % 1; dy = Math.abs(Math.sin(ph * Math.PI)) * 0.12; rotY = Math.sin(t) * 0.3; break; }
    case 'bater': { const ph = (t * 1.2) % 1, b = Math.exp(-((ph - 0.08) ** 2) / 0.002) * 0.14 + Math.exp(-((ph - 0.3) ** 2) / 0.002) * 0.08; sx = sy = 1 + b; rotY = Math.sin(t * 0.8) * 0.35; break; }
    case 'pulsar': { const b = 0.04 * Math.sin(t * 5); sx = sy = 1 + b; rotY = Math.sin(t * 0.6) * 0.5; break; }
    case 'respirar': { const b = 0.06 * Math.sin(t * 2.2); sx = 1 + b; sy = 1 + b * 0.5; rotY = Math.sin(t * 0.5) * 0.3; break; }
    case 'tremer': rotZ = Math.sin(t * 60) * 0.06 * (Math.sin(t * 2.5) > 0 ? 1 : 0.15); dy = Math.abs(Math.sin(t * 60)) * 0.02; break;
    case 'vibrar': rotZ = Math.sin(t * 70) * 0.04 * ((t % 1.4) < 0.5 ? 1 : 0); break;
    case 'levantar': dy = Math.abs(Math.sin(t * 2.4)) * 0.18; break;
    case 'chacoalhar': rotZ = Math.sin(t * 14) * 0.35; break;
    case 'vapor': rotY = Math.sin(t * 0.6) * 0.25; break;
  }
  const pop = k;   // 0..1 entrada/saída (já com elástico)
  o.scale.set(sx * pop * s0, sy * pop * s0, sx * pop * s0);
  o.userData.dy = dy; o.userData.rotY = rotY; o.userData.rotZ = rotZ;
  if (P.steam) P.steam.children.forEach((s, i) => { const ph = (t * 0.55 + s.userData.ph) % 1; s.scale.set(1, 0.6 + ph * 0.7, 1); s.material.opacity = 0.65 * Math.sin(ph * Math.PI); s.position.y = ph * 0.1; });
  if (P.hands) { P.hands[0].rotation.z = -t * 0.5; P.hands[1].rotation.z = -t * 6; }
}
