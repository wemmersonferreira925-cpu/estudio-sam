// Sam Studio v8 — cenários 3D montados em volta do Sam (ele fica na marca "sam", olhando para +z).
// Pensados para câmera vertical: fundo atrás e dos lados, chão grande, algo no alto para os planos de baixo.
// Cada cenário: { scene, marks: { sam, telao?, holo }, heroes, luz, rim, update(t, def, assets, F) }
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, V, cv, tex, rng, grad, rimToon, addOutline, outlineGeo, outlineMat, rbcGeometry, materials, radialBg, wallTextures } from './core.js';
import { kit } from './props.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

function lights(scene, A, o) {
  const hemi = new THREE.HemisphereLight(o.sky, o.ground, A ? o.hemi : o.hemi * 0.4); scene.add(hemi);
  const key = new THREE.DirectionalLight(o.key, A ? o.keyI : o.keyI * 1.15); key.position.copy(o.keyPos || V(5, 13, 10)); key.target.position.set(0, 2.5, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 11, bottom: -5, near: 1, far: 60 });
  key.shadow.radius = A ? 2 : 6; key.shadow.blurSamples = 16; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(o.rim, A ? o.rimI : o.rimI * 1.4); rim.position.copy(o.rimPos || V(-7, 7, -8)); scene.add(rim);
  const fill = new THREE.DirectionalLight(o.fill || 0xffffff, A ? (o.fillI ?? 0.45) : (o.fillI ?? 0.45) * 1.3); fill.position.set(-8, 4, 8); scene.add(fill);
  return { hemi, key, rim, fill };
}
function telaoMesh(K, telaoTex, w, h) {   // telão de verdade (moldura + painel com o canvas do telão)
  const g = new THREE.Group();
  K.mesh(new RoundedBoxGeometry(w + 0.36, h + 0.36, 0.28, 3, 0.1), K.toon(0x161a20), 0.04, g);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: telaoTex, toneMapped: false })); panel.position.z = 0.15; g.add(panel);
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.5, h + 0.5), new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: 0.18, toneMapped: false, depthWrite: false })); edge.position.z = -0.16; g.add(edge);
  g.userData.panel = panel; return g;
}
export function holoPanel(telaoTex) {   // painel holográfico (cenários sem telão)
  const g = new THREE.Group(), w = 3.4, h = 2.55;
  const mat = new THREE.MeshBasicMaterial({ map: telaoTex, transparent: true, opacity: 0.94, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); g.add(p);
  const fr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w + 0.12, h + 0.12)), new THREE.LineBasicMaterial({ color: 0x8ff0ff, toneMapped: false }));
  g.add(fr); const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, h + 0.6), new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: 0.12, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.position.z = -0.02; g.add(glow); g.userData = { w, h, panel: p }; g.visible = false; return g;
}
const canvasTex = (w, h, draw, rep) => { const c = cv(w, h); draw(c.getContext('2d'), w, h); const t = tex(c); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
function spotCone(color, h, r, op = 0.07) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 40, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); m.geometry.translate(0, -h / 2, 0); return m; }

/* =================== ESTÚDIO (laboratório do Sam) =================== */
export function estudio8(style, telaoTex) {
  const A = style !== 'B', K = kit(style), scene = new THREE.Scene(), r = rng(21);
  scene.background = radialBg('#2c7a90', '#123a4d', '#06141c', 0.5, 0.45, 0.62);
  scene.fog = new THREE.Fog(0x08202b, 30, 70);
  const floorT = canvasTex(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); gr.addColorStop(0, '#16566a'); gr.addColorStop(1, '#082a36'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,230,255,0.10)'; g.lineWidth = 3; for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), K.toon(0xffffff, { map: floorT })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // palco redondo com aro de luz
  K.mesh(new THREE.CylinderGeometry(2.9, 3.05, 0.22, 72), K.toon(0x0f4152), 0.03, scene, V(0, 0.11, 0)).receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.045, 10, 120), K.glow(0x5fe6ff)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.23; scene.add(ring);
  // parede curva (ciclorama) com hexágonos
  const wallT = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b2b38'); gr.addColorStop(0.6, '#174e62'); gr.addColorStop(1, '#0d3443'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(160,240,255,0.10)'; g.lineWidth = 3; for (let y = 0; y < h + 30; y += 30) for (let x = (y / 30) % 2 ? 0 : 17, i = 0; x < w + 20; x += 34, i++) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + Math.PI / 6; g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); } g.closePath(); g.stroke(); } }, [3, 2]);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 22, 96, 1, true, Math.PI - 1.45, 2.9), K.toon(0xffffff, { map: wallT, side: THREE.BackSide })); wall.position.set(0, 11, 2); wall.receiveShadow = true; scene.add(wall);
  for (const [a, w] of [[-1.25, 0.14], [-0.62, 0.08], [-0.2, 0.05], [0.42, 0.08], [0.95, 0.14], [1.3, 0.06]]) { const th = Math.PI + a, s = new THREE.Mesh(new THREE.PlaneGeometry(w, 20), K.glow(0x63e3ff)); s.position.set(13.85 * Math.sin(th), 10.5, 2 + 13.85 * Math.cos(th)); s.rotation.y = th + Math.PI; scene.add(s); }
  // telão (esquerda da tela, atrás do ombro do Sam)
  const scr = telaoMesh(K, telaoTex, 4.6, 3.45); scr.position.set(-2.75, 6.25, -4.3); scr.rotation.y = 0.12; scene.add(scr);
  const leg = K.mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.4, 14), K.toon(0x161a20), 0.02, scene, V(-2.72, 2.2, -4.45));
  // DNA (direita)
  const dna = new THREE.Group(); dna.position.set(3.8, 0.3, -5.4); scene.add(dna);
  const mA = K.toon(0x46d1ff), mB = K.toon(0xff6fa8), mR = K.toon(0xe9f6ff), ball = new THREE.SphereGeometry(0.27, 22, 14), rung = new THREE.CylinderGeometry(0.07, 0.07, 1, 10);
  for (let i = 0; i < 28; i++) { const y = 0.4 + i * 0.36, a = i * 0.5, p1 = V(Math.cos(a) * 1.1, y, Math.sin(a) * 1.1), p2 = V(-Math.cos(a) * 1.1, y, -Math.sin(a) * 1.1);
    K.mesh(ball, mA, 0.03, dna, p1); K.mesh(ball, mB, 0.03, dna, p2); const rg = new THREE.Mesh(rung, mR); rg.position.copy(p1.clone().add(p2).multiplyScalar(0.5)); rg.scale.y = 2; rg.quaternion.setFromUnitVectors(V(0, 1, 0), p2.clone().sub(p1).normalize()); dna.add(rg); }
  // tubos de ensaio gigantes com bolhas (profundidade nos planos laterais)
  const bubbles = [];
  for (const [x, z, c] of [[-6.4, -1.8, 0x5fffc2], [6.8, -1.2, 0xff8ad8]]) {
    K.mesh(new THREE.CylinderGeometry(0.85, 0.85, 7.5, 40, 1, true), K.toon(0xd8f6ff, { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }), 0.03, scene, V(x, 3.95, z));
    K.mesh(new THREE.CylinderGeometry(0.8, 0.8, 5.2, 40), K.toon(c, { transparent: true, opacity: 0.55 }), 0, scene, V(x, 2.8, z));
    K.mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.5, 40), K.toon(0x1b2a33), 0.03, scene, V(x, 0.25, z)); K.mesh(new THREE.CylinderGeometry(1.0, 0.95, 0.4, 40), K.toon(0x1b2a33), 0.03, scene, V(x, 7.8, z));
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + r() * 0.1, 10, 8), K.glow(0xffffff, { transparent: true, opacity: 0.7 })); b.userData = { x: x + (r() - 0.5) * 1.1, z: z + (r() - 0.5) * 1.1, ph: r(), v: 0.3 + r() * 0.4 }; scene.add(b); bubbles.push(b); }
  }
  // treliça de luz no alto (aparece nos planos de baixo)
  const truss = K.toon(0x2a3a44);
  for (const x of [-4.5, 4.5]) K.mesh(new THREE.BoxGeometry(0.2, 0.2, 9), truss, 0.02, scene, V(x, 13.5, -0.5));
  for (const z of [-4.5, 3.5]) K.mesh(new THREE.BoxGeometry(9, 0.2, 0.2), truss, 0.02, scene, V(0, 13.5, z));
  for (const [x, z] of [[-3, -1.5], [0, 2.5], [3, -1.5]]) { K.mesh(new THREE.CylinderGeometry(0.35, 0.5, 0.8, 20), K.toon(0x111418), 0.02, scene, V(x, 13.0, z)); const c = spotCone(0xbff4ff, 12.5, 2.6, 0.045); c.position.set(x, 12.6, z); scene.add(c); }
  const L = lights(scene, A, { sky: 0xdff4ff, ground: 0x0a1a22, hemi: 1.45, key: 0xfff3e6, keyI: 2.25, keyPos: V(5, 12, 10), rim: 0x7fe0ff, rimI: 1.25, fill: 0xbfe9ff, fillI: 0.45 });
  const pl = new THREE.PointLight(0x6fd8ff, A ? 9 : 16, 12, 2); pl.position.set(-2.6, 6.2, -2.6); scene.add(pl);
  return { scene, luz: 'neutro', rim: 0x8fe6ff,
    marks: { sam: { x: 0, y: 0.22, z: 0, rotY: 0 }, telao: { obj: scr, w: 4.6, h: 3.45 }, holo: null },
    heroes: { tela: scr.userData.panel, dna },
    update(t) { dna.rotation.y = t * 0.35; for (const b of bubbles) { const ph = (b.userData.ph + t * b.userData.v * 0.25) % 1; b.position.set(b.userData.x + Math.sin(t * 2 + ph * 9) * 0.05, 0.6 + ph * 4.6, b.userData.z); b.material.opacity = 0.75 * Math.sin(ph * Math.PI); } } };
}

/* =================== ARTÉRIA (o Sam surfa numa hemácia) =================== */
export function arteria8(style, telaoTex) {
  const A = style !== 'B', M = materials(style === 'B' ? 'B' : 'A'), scene = new THREE.Scene(), r = rng(7);
  const FOG = A ? 0x7a1820 : 0x5c1018;
  scene.fog = A ? new THREE.Fog(FOG, 20, 70) : new THREE.FogExp2(FOG, 0.024);
  scene.background = radialBg(A ? '#ffb39a' : '#ff9a84', A ? '#d84a52' : '#b8323c', '#' + FOG.toString(16).padStart(6, '0'), 0.5, 0.42, 0.6);
  const [wm, wb] = wallTextures(3);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 140, 128, 50, true),
    A ? rimToon(new THREE.MeshToonMaterial({ color: 0xff9ea4, map: wm, gradientMap: grad(), side: THREE.BackSide }))
      : new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: wm, bumpMap: wb, bumpScale: 2.5, roughness: 0.42, clearcoat: 0.55, side: THREE.BackSide }));
  wall.rotation.x = Math.PI / 2; wall.position.set(0, 3.2, -40); wall.receiveShadow = true; scene.add(wall);
  const geo = rbcGeometry(1), heroes = {}, flow = [];
  const hero = (name, x, y, z, s, rx, ry, rz) => { const m = new THREE.Mesh(geo, M.rbc); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(rx, ry, rz);
    m.castShadow = m.receiveShadow = true; if (A) addOutline(m, 0.03); scene.add(m); m.userData.base = { x, y, z, rx, ry, rz }; if (name) heroes[name] = m; return m; };
  hero('celula1', 2.5, 5.9, -1.4, 1.15, 1.05, 0.2, 0.5); hero('celula2', -2.7, 2.4, -2.6, 1.25, 0.55, 0, -0.4); hero('celula3', 1.7, 8.6, -5.5, 1.1, 1.35, 0.3, 0.2);
  hero(null, -4.4, 6.8, -4, 1.0, 0.8, 0.1, -0.6); hero(null, 5.0, 2.0, -6, 1.1, 1.2, 0.4, 0.3);
  const N = 64, inst = new THREE.InstancedMesh(geo, M.rbc, N); inst.castShadow = true; scene.add(inst);
  let instO = null; if (A) { instO = new THREE.InstancedMesh(outlineGeo(geo), outlineMat(0.03), N); scene.add(instO); }
  for (let i = 0; i < N; i++) { const a = r() * TAU, rad = 2.6 + Math.sqrt(r()) * 4.6; flow.push({ x: Math.cos(a) * rad, y: 3.2 + Math.sin(a) * rad, z: r() * 80, s: 0.9 + r() * 0.5, rx: r() * 3, ry: r() * 3, rz: r() * 3, w: 0.2 + r() * 0.6, v: 0.85 + r() * 0.3 }); }
  let wg = new THREE.IcosahedronGeometry(2.1, 6); wg.deleteAttribute('normal'); wg.deleteAttribute('uv'); wg = mergeVertices(wg);
  { const p = wg.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = 1 + 0.07 * Math.sin(v.x * 9 + v.y * 4) * Math.sin(v.y * 8 - v.z * 5) + 0.05 * Math.sin(v.z * 13 + v.x * 6); p.setXYZ(i, v.x * 2.1 * d, v.y * 2.1 * d, v.z * 2.1 * d); } }
  wg.computeVertexNormals();
  const wbc = new THREE.Mesh(wg, A ? rimToon(new THREE.MeshToonMaterial({ color: 0xf3e9f7, gradientMap: grad() })) : new THREE.MeshPhysicalMaterial({ color: 0xf2e8f5, roughness: 0.55, sheen: 0.8 }));
  wbc.position.set(-3.2, 7.6, -15); wbc.scale.setScalar(0.85); wbc.castShadow = true; scene.add(wbc); if (A) addOutline(wbc, 0.05); heroes.globulo_branco = wbc;
  lights(scene, A, { sky: 0xfff6f4, ground: 0x4a3236, hemi: 1.55, key: 0xffffff, keyI: 2.3, keyPos: V(3, 13, 12), rim: 0xff9aa6, rimI: 1.4, fill: 0xfff0ee, fillI: 0.5 });
  const rim2 = new THREE.DirectionalLight(0xbfe3ff, A ? 0.6 : 1.4); rim2.position.set(9, 3, -6); scene.add(rim2);
  const holo = holoPanel(telaoTex); holo.position.set(-2.5, 6.6, -0.7); holo.rotation.y = 0.05; scene.add(holo);
  const dummy = new THREE.Object3D();
  return { scene, luz: 'arteria', rim: 0xffa0aa,
    marks: { sam: { x: 0, y: 1.25, z: 0, rotY: 0, prancha: true }, telao: null, holo },
    heroes,
    update(t, def) {
      const vel = def.fluxo ?? 1;
      for (const [n, m] of Object.entries(heroes)) { if (n === 'globulo_branco') { m.rotation.y = t * 0.15; m.position.z = -15 + Math.sin(t * 0.2) * 1.5; continue; }
        const b = m.userData.base; m.position.set(b.x + 0.25 * Math.sin(t * 0.5 + b.x), b.y + 0.3 * Math.sin(t * 0.7 + b.z), b.z); m.rotation.set(b.rx + t * 0.12, b.ry + t * 0.08, b.rz); }
      for (let i = 0; i < N; i++) { const f = flow[i]; const z = 14 - (((f.z + t * 7 * vel * f.v) % 80) + 80) % 80;   // vem do fundo e passa pela câmera
        dummy.position.set(f.x, f.y, z); dummy.rotation.set(f.rx + t * f.w, f.ry + t * f.w * 0.7, f.rz); dummy.scale.setScalar(f.s); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); if (instO) instO.setMatrixAt(i, dummy.matrix); }
      inst.instanceMatrix.needsUpdate = true; if (instO) instO.instanceMatrix.needsUpdate = true;
      wm.offset.y = -(t * 0.06 * vel) % 1; if (wb) wb.offset.y = wm.offset.y;
    } };
}

/* =================== CÉREBRO (neurônios e sinapses) =================== */
export function cerebro8(style, telaoTex) {
  const A = style !== 'B', K = kit(style), scene = new THREE.Scene(), r = rng(33);
  scene.background = radialBg('#7a3fd1', '#3a1470', '#0e0420', 0.5, 0.42, 0.62);
  scene.fog = new THREE.Fog(0x1a0836, 16, 52);
  // plataforma (membrana) onde o Sam pisa
  K.mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.3, 64), K.toon(0xc77dff), 0.03, scene, V(0, 0.15, 0)).receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.06, 10, 120), K.glow(0xff8bf0)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.31; scene.add(ring);
  const somaM = [K.toon(0xb57bff), K.toon(0xff8fd0), K.toon(0x7fb2ff)], axM = K.toon(0x9a6ce0);
  const neurons = [];
  const pos = [[-5.5, 6.5, -6], [6, 5, -7], [-8.5, 1.5, -11], [9, 9, -12], [-3, 11, -13], [3.5, 1.2, -14], [-11, 8, -16], [12, 3, -17], [0, 7, -20], [-6, 3, -4.5], [7.5, 1.5, -3.5], [-2, 13, -8]];
  for (let i = 0; i < pos.length; i++) {
    const [x, y, z] = pos[i], s = 0.65 + r() * 0.55; let sg = new THREE.IcosahedronGeometry(1, 4); sg.deleteAttribute('normal'); sg.deleteAttribute('uv'); sg = mergeVertices(sg);
    const p = sg.attributes.position, v = new THREE.Vector3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const d = 1 + 0.12 * Math.sin(v.x * 5 + i) * Math.sin(v.y * 4 - i) ; p.setXYZ(k, v.x * d, v.y * d, v.z * d); } sg.computeVertexNormals();
    const soma = K.mesh(sg, somaM[i % 3], 0.04, scene, V(x, y, z)); soma.scale.setScalar(s); neurons.push(soma);
    const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.32 * s, 16, 12), K.glow(0xfff0ff)); nuc.position.set(x, y, z + 0.82 * s); scene.add(nuc);
    for (let d = 0; d < 5; d++) { const a = d / 5 * TAU + r(), pts = [V(x, y, z)]; let px = x, py = y, pz = z;
      for (let q = 0; q < 4; q++) { px += Math.cos(a) * (0.7 + q * 0.3) + (r() - 0.5) * 0.4; py += Math.sin(a) * (0.7 + q * 0.3) + (r() - 0.5) * 0.4; pz += (r() - 0.5) * 0.6; pts.push(V(px, py, pz)); }
      const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.09 * s, 6), axM); scene.add(tb); }
  }
  // axônios entre neurônios com pulsos de luz viajando
  const pulses = [], pulseG = new THREE.SphereGeometry(0.16, 12, 8);
  const links = [[0, 9], [1, 10], [0, 4], [1, 3], [2, 6], [3, 7], [4, 8], [5, 8], [9, 2], [10, 7], [11, 0], [11, 1]];
  for (const [a, b] of links) { const A3 = neurons[a].position, B3 = neurons[b].position, mid = A3.clone().lerp(B3, 0.5).add(V((r() - 0.5) * 3, (r() - 0.5) * 3, 1.5));
    const curve = new THREE.CatmullRomCurve3([A3, mid, B3]); scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.07, 6), axM));
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(pulseG, K.glow(k ? 0x8ff0ff : 0xffe46b)); m.userData = { curve, ph: r(), v: 0.35 + r() * 0.35 }; scene.add(m); pulses.push(m); } }
  // moléculas de adenosina flutuando (pontinhos ciano)
  const motes = []; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07 + r() * 0.08, 8, 6), K.glow(r() < 0.5 ? 0x7ff3ff : 0xff9cf2, { transparent: true, opacity: 0.85 })); m.userData = { x: (r() - 0.5) * 22, y: r() * 14, z: -2 - r() * 16, ph: r() * TAU }; scene.add(m); motes.push(m); }
  lights(scene, A, { sky: 0xf7f4ff, ground: 0x3c3448, hemi: 1.6, key: 0xffffff, keyI: 2.25, keyPos: V(4, 12, 11), rim: 0xff7bf0, rimI: 1.25, fill: 0xe6eeff, fillI: 0.5 });
  const holo = holoPanel(telaoTex); holo.position.set(-2.5, 6.5, -0.8); holo.rotation.y = 0.05; scene.add(holo);
  return { scene, luz: 'noite', rim: 0xff9cf2,
    marks: { sam: { x: 0, y: 0.3, z: 0, rotY: 0 }, telao: null, holo },
    heroes: { neuronio: neurons[0], neuronio2: neurons[1], sinapse: neurons[9] },
    update(t) {
      neurons.forEach((n, i) => { const s = n.userData.s0 || (n.userData.s0 = n.scale.x); n.scale.setScalar(s * (1 + 0.03 * Math.sin(t * 2 + i))); });
      for (const p of pulses) { const k = (p.userData.ph + t * p.userData.v) % 1; p.position.copy(p.userData.curve.getPointAt(k)); }
      for (const m of motes) { const u = m.userData; m.position.set(u.x + Math.sin(t * 0.3 + u.ph) * 0.6, u.y + Math.sin(t * 0.5 + u.ph) * 0.4, u.z); }
      ring.material.color.setHSL(0.86 + 0.03 * Math.sin(t * 2), 1, 0.72);
    } };
}

/* =================== QUARTO (noite, sono) =================== */
export function quarto8(style, telaoTex) {
  const A = style !== 'B', K = kit(style), scene = new THREE.Scene(), r = rng(44);
  scene.background = new THREE.Color(0x0b1430);
  scene.fog = new THREE.Fog(0x0b1430, 22, 50);
  const wood = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#6e4a33' : '#7a5238'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * 64, w, 3);
    for (let k = 0; k < 18; k++) { g.strokeStyle = 'rgba(40,20,10,0.18)'; g.lineWidth = 2; g.beginPath(); const y = i * 64 + 8 + r() * 48; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 3); g.stroke(); } g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect((i * 173) % w, i * 64, 3, 64); } }, [6, 6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), K.toon(0xffffff, { map: wood })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(3.3, 64), K.toon(0x5a3fa0)); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.02; rug.receiveShadow = true; scene.add(rug);
  const paper = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1d2c5c'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } }, [5, 3]);
  const wallM = K.toon(0xffffff, { map: paper });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 18), wallM); back.position.set(0, 9, -6); back.receiveShadow = true; scene.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), wallM); left.position.set(-9, 9, 6); left.rotation.y = Math.PI / 2; scene.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(30, 18), wallM); right.position.set(10, 9, 6); right.rotation.y = -Math.PI / 2; scene.add(right);
  // janela com lua
  const sky = canvasTex(512, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1a4a'); gr.addColorStop(1, '#2b4c8f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * w, r() * h * 0.8, 2 + r() * 2, 2 + r() * 2); }
    g.fillStyle = '#fff6cf'; g.shadowColor = '#fff6cf'; g.shadowBlur = 40; g.beginPath(); g.arc(w * 0.66, h * 0.3, 70, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = '#2b4c8f'; g.beginPath(); g.arc(w * 0.66 + 38, h * 0.3 - 22, 64, 0, TAU); g.fill();
    g.fillStyle = '#0b1838'; for (let i = 0; i < 9; i++) { const bw = 40 + r() * 50, bh = 80 + r() * 160; g.fillRect(i * 60, h - bh, bw, bh); g.fillStyle = 'rgba(255,214,110,0.8)'; for (let k = 0; k < 6; k++) if (r() < 0.4) g.fillRect(i * 60 + 6 + (k % 3) * 12, h - bh + 14 + Math.floor(k / 3) * 22, 6, 9); g.fillStyle = '#0b1838'; } });
  const win = new THREE.Group(); win.position.set(2.4, 6.4, -5.95); scene.add(win);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.5), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false })); win.add(glass);
  const frM = K.toon(0xe9e4d8); for (const [x, y, w, h] of [[0, 2.35, 4.0, 0.25], [0, -2.35, 4.0, 0.25], [-1.92, 0, 0.25, 4.9], [1.92, 0, 0.25, 4.9], [0, 0, 0.12, 4.6], [0, 0, 3.7, 0.12]]) K.mesh(new THREE.BoxGeometry(w, h, 0.2), frM, 0.02, win, V(x, y, 0.08));
  // cama
  const bed = new THREE.Group(); bed.position.set(-4.0, 0, -2.6); scene.add(bed);
  K.mesh(new THREE.BoxGeometry(3.4, 0.7, 4.8), K.toon(0x5b3a26), 0.03, bed, V(0, 0.45, 0));
  K.mesh(new RoundedBoxGeometry(3.2, 0.62, 4.6, 3, 0.2), K.toon(0xf3f1ea), 0.03, bed, V(0, 1.1, 0));
  K.mesh(new RoundedBoxGeometry(3.3, 0.3, 3.1, 3, 0.12), K.toon(0x3f6fd6), 0.03, bed, V(0, 1.45, 0.75));
  K.mesh(new RoundedBoxGeometry(1.5, 0.45, 0.9, 3, 0.2), K.toon(0xffffff), 0.025, bed, V(-0.6, 1.62, -1.75));
  K.mesh(new RoundedBoxGeometry(1.5, 0.45, 0.9, 3, 0.2), K.toon(0xffffff), 0.025, bed, V(0.85, 1.62, -1.75));
  K.mesh(new THREE.BoxGeometry(3.5, 2.6, 0.3), K.toon(0x5b3a26), 0.03, bed, V(0, 1.6, -2.45));
  // criado-mudo com abajur, despertador e celular
  const ns = new THREE.Group(); ns.position.set(3.4, 0, -4.4); scene.add(ns);
  K.mesh(new THREE.BoxGeometry(1.5, 1.7, 1.2), K.toon(0x6b4630), 0.03, ns, V(0, 0.85, 0));
  K.mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.9, 20), K.toon(0xd9c9a8), 0.02, ns, V(-0.3, 2.15, 0));
  const shade = K.mesh(new THREE.CylinderGeometry(0.42, 0.7, 0.7, 32, 1, true), K.toon(0xffe2a8, { side: THREE.DoubleSide, emissive: 0x7a4a10 }), 0.02, ns, V(-0.3, 2.85, 0));
  const clockT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#120806'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3b30'; g.shadowColor = '#ff3b30'; g.shadowBlur = 16; g.font = 'bold 84px "DejaVu Sans Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2:47', w / 2, h / 2 + 4); });
  K.mesh(new RoundedBoxGeometry(0.9, 0.5, 0.45, 2, 0.08), K.toon(0x23262d), 0.02, ns, V(0.35, 1.95, 0.1));
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.36), new THREE.MeshBasicMaterial({ map: clockT, toneMapped: false })); lcd.position.set(0.35, 1.95, 0.335); ns.add(lcd);
  const lamp = new THREE.PointLight(0xffc27a, A ? 10 : 18, 9, 2); lamp.position.set(3.1, 2.9, -4.1); scene.add(lamp);
  // estrelinhas pela janela (luz da lua no chão)
  const moonbeam = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), new THREE.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  moonbeam.rotation.x = -Math.PI / 2; moonbeam.position.set(1.8, 0.03, -2.2); moonbeam.rotation.z = 0.25; scene.add(moonbeam);
  lights(scene, A, { sky: 0xe8eeff, ground: 0x2c2a38, hemi: 1.45, key: 0xffffff, keyI: 2.15, keyPos: V(6, 11, 10), rim: 0x8fb4ff, rimI: 1.5, rimPos: V(4, 8, -10), fill: 0xffe2c8, fillI: 0.4 });
  const holo = holoPanel(telaoTex); holo.position.set(-2.5, 6.2, -0.9); holo.rotation.y = 0.05; scene.add(holo);
  const zz = []; for (let i = 0; i < 3; i++) { const c = canvasTex(128, 128, (g) => { g.fillStyle = '#cfe2ff'; g.font = '110px "Archivo Black", Arial Black'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 64, 70); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: c, transparent: true, toneMapped: false, depthWrite: false })); s.userData.ph = i / 3; scene.add(s); zz.push(s); }
  return { scene, luz: 'noite', rim: 0x9fb8ff,
    marks: { sam: { x: 0, y: 0.02, z: 0, rotY: 0 }, telao: null, holo },
    heroes: { cama: bed, relogio: lcd, janela: glass },
    update(t) { lamp.intensity = (A ? 10 : 18) * (0.95 + 0.05 * Math.sin(t * 7)); zz.forEach((s, i) => { const ph = (t * 0.25 + s.userData.ph) % 1; s.position.set(-4.4 + ph * 1.2 + Math.sin(ph * 6) * 0.2, 2.3 + ph * 2.4, -3.6); s.scale.setScalar(0.4 + ph * 0.5); s.material.opacity = Math.sin(ph * Math.PI); }); } };
}

/* =================== COZINHA (manhã, café) =================== */
export function cozinha8(style, telaoTex) {
  const A = style !== 'B', K = kit(style), scene = new THREE.Scene(), r = rng(55);
  scene.background = new THREE.Color(0xfff1d6);
  scene.fog = new THREE.Fog(0xfff1d6, 26, 60);
  const tiles = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f4efe6' : '#2f3e4a'; g.fillRect(x * 64, y * 64, 64, 64); } }, [8, 8]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), K.toon(0xffffff, { map: tiles })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const subway = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9d3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let y = 0; y < 16; y++) for (let x = -1; x < 5; x++) g.fillRect(x * 128 + (y % 2) * 64 + 4, y * 32 + 3, 120, 26); }, [6, 2]);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 6), K.toon(0xffffff, { map: subway })); back.position.set(0, 3.0, -5.6); scene.add(back);
  const upper = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), K.toon(0xffe9b0)); upper.position.set(0, 13, -5.6); scene.add(upper);
  const sideW = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), K.toon(0xffe2a0)); sideW.position.set(-10, 10, 6); sideW.rotation.y = Math.PI / 2; scene.add(sideW);
  const sideE = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), K.toon(0xffe2a0)); sideE.position.set(11, 10, 6); sideE.rotation.y = -Math.PI / 2; scene.add(sideE);
  // balcão + armários
  const wood = K.toon(0x3f8f7a), top = K.toon(0xeeeae2);
  K.mesh(new THREE.BoxGeometry(16, 2.6, 1.7), wood, 0.03, scene, V(0, 1.3, -4.6)); K.mesh(new THREE.BoxGeometry(16.2, 0.22, 1.95), top, 0.03, scene, V(0, 2.71, -4.55));
  for (let i = -3; i <= 3; i++) K.mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), K.toon(0xd9d2c3), 0.01, scene, V(i * 2.2, 2.2, -3.72));
  K.mesh(new THREE.BoxGeometry(16, 2.4, 1.1), wood, 0.03, scene, V(0, 8.8, -5.0));
  // máquina de café com vapor
  const mc = new THREE.Group(); mc.position.set(1.8, 2.82, -4.6); scene.add(mc);
  K.mesh(new RoundedBoxGeometry(1.5, 2.2, 1.3, 3, 0.14), K.toon(0x2b2f36), 0.03, mc, V(0, 1.1, 0));
  K.mesh(new RoundedBoxGeometry(1.52, 0.5, 1.32, 3, 0.12), K.toon(0xd9513b), 0.025, mc, V(0, 2.0, 0));
  const pot = K.mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.8, 32), K.toon(0xd8f6ff, { transparent: true, opacity: 0.5 }), 0.02, mc, V(0, 0.45, 0.42));
  K.mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.45, 32), K.toon(0x5a3420), 0, mc, V(0, 0.28, 0.42));
  const steam = []; const sm = K.glow(0xffffff, { transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 10; k++) { const y = k / 10; pts.push(V(Math.sin(y * 5 + i * 2) * 0.12 + (i - 1) * 0.18, 2.4 + y * 1.3, 0.3 + Math.cos(y * 4 + i) * 0.06)); }
    const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.05, 8), sm.clone()); s.userData.ph = i * 0.33; mc.add(s); steam.push(s); }
  // canecas e fruteira
  for (const [x, c] of [[-0.4, 0xffffff], [0.3, 0xffd21f]]) { const m = new THREE.Group(); m.position.set(x + 4.0, 2.82, -4.3); scene.add(m); K.mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.6, 24), K.toon(c), 0.02, m, V(0, 0.3, 0)); }
  const bowl = K.mesh(new THREE.SphereGeometry(0.9, 32, 12, 0, TAU, Math.PI / 2, Math.PI / 2), K.toon(0xf2f2f2, { side: THREE.DoubleSide }), 0.025, scene, V(-2.2, 3.55, -4.4)); bowl.scale.set(1, 0.55, 1);
  for (const [x, y, z, c] of [[-2.5, 3.35, -4.3, 0xe23a3a], [-1.9, 3.4, -4.5, 0xff9a2b], [-2.2, 3.62, -4.2, 0x3fb24f]]) K.mesh(new THREE.SphereGeometry(0.33, 20, 14), K.toon(c), 0.02, scene, V(x, y, z));
  // janela com sol da manhã
  const skyT = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fd0ff'); gr.addColorStop(1, '#fff1c9'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff7c2'; g.shadowColor = '#ffe27a'; g.shadowBlur = 60; g.beginPath(); g.arc(w * 0.32, h * 0.62, 70, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [x, y, s] of [[0.7, 0.25, 1], [0.2, 0.2, 0.7]]) { g.beginPath(); g.arc(w * x, h * y, 40 * s, 0, TAU); g.arc(w * x + 45 * s, h * y + 8, 32 * s, 0, TAU); g.arc(w * x - 45 * s, h * y + 10, 28 * s, 0, TAU); g.fill(); } });
  const win = new THREE.Group(); win.position.set(-4.4, 6.2, -5.55); scene.add(win);
  win.add(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0), new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false })));
  for (const [x, y, w, h] of [[0, 1.6, 3.8, 0.25], [0, -1.6, 3.8, 0.25], [-1.82, 0, 0.25, 3.4], [1.82, 0, 0.25, 3.4], [0, 0, 0.12, 3.1]]) K.mesh(new THREE.BoxGeometry(w, h, 0.2), K.toon(0xffffff), 0.02, win, V(x, y, 0.08));
  // geladeira
  const fr = new THREE.Group(); fr.position.set(7.2, 0, -3.8); scene.add(fr);
  K.mesh(new RoundedBoxGeometry(2.6, 6.6, 2.3, 3, 0.25), K.toon(0xe9f1f4), 0.035, fr, V(0, 3.3, 0)); K.mesh(new THREE.BoxGeometry(2.5, 0.06, 0.05), K.toon(0x9aa7ad), 0, fr, V(0, 4.4, 1.17));
  K.mesh(new THREE.BoxGeometry(0.12, 1.6, 0.14), K.toon(0x9aa7ad), 0.01, fr, V(-0.95, 5.4, 1.24)); K.mesh(new THREE.BoxGeometry(0.12, 1.4, 0.14), K.toon(0x9aa7ad), 0.01, fr, V(-0.95, 3.4, 1.24));
  // luminárias pendentes
  for (const x of [-2.5, 2.5]) { K.mesh(new THREE.CylinderGeometry(0.02, 0.02, 4, 6), K.toon(0x222222), 0, scene, V(x, 14, -2)); K.mesh(new THREE.ConeGeometry(0.9, 0.9, 32, 1, true), K.toon(0x2b2f36, { side: THREE.DoubleSide }), 0.02, scene, V(x, 11.6, -2));
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), K.glow(0xfff2c4)); b.position.set(x, 11.3, -2); scene.add(b); }
  const L = lights(scene, A, { sky: 0xfffcf6, ground: 0x4c4640, hemi: 1.5, key: 0xffffff, keyI: 2.25, keyPos: V(-6, 12, 9), rim: 0xffd28a, rimI: 1.2, rimPos: V(6, 8, -9), fill: 0xffffff, fillI: 0.5 });
  const holo = holoPanel(telaoTex); holo.position.set(-2.5, 6.4, -0.9); holo.rotation.y = 0.05; scene.add(holo);
  return { scene, luz: 'quente', rim: 0xffd28a,
    marks: { sam: { x: 0, y: 0, z: 0, rotY: 0 }, telao: null, holo },
    heroes: { cafeteira: mc, janela: win, geladeira: fr },
    update(t) { steam.forEach(s => { const ph = (t * 0.5 + s.userData.ph) % 1; s.scale.set(1, 0.6 + ph * 0.7, 1); s.material.opacity = 0.6 * Math.sin(ph * Math.PI); s.position.y = ph * 0.15; }); } };
}

export const SETS8 = { estudio: estudio8, arteria: arteria8, cerebro: cerebro8, quarto: quarto8, cozinha: cozinha8 };
export const SET_NAMES8 = Object.keys(SETS8);
