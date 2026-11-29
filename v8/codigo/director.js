// Sam Studio v8 — DIRETOR VERTICAL. O quadro 9:16 inteiro é renderizado em 3D: o Sam fica DENTRO do cenário
// (luz, sombra e profundidade de verdade) e uma câmera retrato escolhe o plano. Nada de recorte de um quadro 16:9.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { D2R, TAU, PX, H_CY, clamp, lerp, ease, V, cv, tex, buildSam, applyState, RIM } from './core.js';
import { makeProp, animateProp, PROP_NAMES_3D } from './props.js';
import { drawTelao, TW, TH } from './telao.js';
import { SETS8, SET_NAMES8 } from './sets8.js';

/* Planos (px de um quadro 1080×1920): ppu = pixels por unidade na distância do Sam (1 unidade = raio da cabeça),
   hx/hy = onde fica o centro da cabeça na tela, yaw/pitch = ângulo da câmera em volta do Sam, fov = lente. */
export const PLANOS = {
  geral:   { ppu: 150, hy: 760, hx: 540, yaw: 0,   pitch: 7,   fov: 34 },
  medio:   { ppu: 285, hy: 700, hx: 540, yaw: 9,   pitch: 4,   fov: 30 },
  perto:   { ppu: 430, hy: 690, hx: 540, yaw: -11, pitch: 2,   fov: 26 },
  rosto:   { ppu: 470, hy: 735, hx: 540, yaw: 4,   pitch: 0,   fov: 22 },
  baixo:   { ppu: 255, hy: 650, hx: 560, yaw: 17,  pitch: -15, fov: 32 },
  lateral: { ppu: 300, hy: 700, hx: 610, yaw: 36,  pitch: 4,   fov: 28 },
  alto:    { ppu: 205, hy: 900, hx: 540, yaw: -16, pitch: 30,  fov: 32 },
  tela:    { especial: true, fov: 30 },
  objeto:  { especial: true, fov: 28 },
  detalhe: { especial: true, fov: 24 },
};
export const PLANO_NAMES = Object.keys(PLANOS);
const SIDE = { R: 1, L: -1 };
// onde o objeto aparece, no espaço do Sam (ele olha para +z; +x = direita da tela)
const ONDE = { lado: V(1.8, 4.6, 0.95), lado_esq: V(-1.8, 4.6, 0.95), frente: V(1.1, 2.5, 2.6), chao: V(-1.9, 0, 1.3), alto: V(0, 7.6, 0.4) };
const elastic = k => (k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1);
const inv = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion();

export class Director {
  constructor(style, quality) {
    this.style = style === 'B' ? 'B' : 'A'; this.quality = quality || 'alta';
    this.canvas = cv(4, 4);
    const r = this.r = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = this.style === 'A' ? THREE.PCFShadowMap : THREE.VSMShadowMap;
    this.cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 400);
    this.rig = buildSam(this.style);
    this.telaoC = cv(TW, TH); this.telaoG = this.telaoC.getContext('2d'); this.telaoTex = tex(this.telaoC);
    this.sets = {}; this.props = new Map(); this.size = [0, 0]; this.last = null;
  }
  set(name) {
    if (!this.sets[name]) { const fn = SETS8[name] || SETS8.estudio, S = fn(this.style, this.telaoTex); S.name = SETS8[name] ? name : 'estudio'; S.composer = null; this.sets[name] = S; }
    return this.sets[name];
  }
  composerFor(S, w, h) {
    if (S.composer && S.cw === w && S.ch === h) return S.composer;
    if (S.composer) { S.composer.renderTarget1.dispose(); S.composer.renderTarget2.dispose(); }
    const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType });
    const c = new EffectComposer(this.r, rt); c.setSize(w, h); c.addPass(new RenderPass(S.scene, this.cam)); c.addPass(new OutputPass());
    S.composer = c; S.cw = w; S.ch = h; return c;
  }
  prop(name, slot, S) {   // instância do objeto por (nome, posição), presa ao cenário atual
    const key = name + '#' + slot; let P = this.props.get(key);
    if (!P) { P = makeProp(name, this.style); if (!P) return null; this.props.set(key, P); }
    if (P.obj.parent !== S.scene) S.scene.add(P.obj);
    return P;
  }

  /* ---------- câmera ---------- */
  aimCamera(spec, aim, W, H, k, seed, mov, extraYaw) {
    const cam = this.cam, fov = spec.fov, ppu = spec.ppu;
    let yaw = (spec.yaw + (extraYaw || 0)) * D2R, pitch = spec.pitch * D2R;
    yaw += ((seed % 1) - 0.5) * 5 * D2R * (k - 0.5) * 2;   // arco lento
    let d = (H / ppu) / 2 / Math.tan(fov / 2 * D2R);
    d *= mov === 'pull' ? 0.94 + 0.06 * ease(k) : mov === 'fixo' ? 1 : 1 - 0.065 * ease(k);   // push-in lento (ou pull-out)
    const dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    cam.fov = fov; cam.aspect = W / H; cam.position.copy(aim).addScaledVector(dir, d);
    cam.position.x += Math.sin(this.t * 1.3 + seed * 9) * 0.012 * d / 12; cam.position.y += Math.sin(this.t * 1.7 + seed * 5) * 0.01 * d / 12;   // câmera "na mão", bem de leve
    cam.up.set(0, 1, 0); cam.lookAt(aim); cam.rotateZ(Math.sin(this.t * 0.9 + seed * 3) * 0.0035);
    cam.setViewOffset(W, H, W / 2 - spec.hx, H / 2 - spec.hy, W, H); cam.updateProjectionMatrix();
    return { yaw, d };
  }
  // enquadra um conjunto de pontos dentro do retângulo rect (px), com a câmera vinda de (yaw, pitch)
  frameBox(pts, rect, yawD, pitchD, fov, W, H, k, mov) {
    const cam = this.cam, C = new THREE.Vector3(); pts.forEach(p => C.add(p)); C.multiplyScalar(1 / pts.length);
    const yaw = yawD * D2R, pitch = pitchD * D2R, dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    cam.fov = fov; cam.aspect = W / H; cam.clearViewOffset();
    const box = (d) => { cam.position.copy(C).addScaledVector(dir, d); cam.up.set(0, 1, 0); cam.lookAt(C); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { _v.copy(p).project(cam); const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };
    let lo = 2, hi = 90;
    for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, b = box(m); if (b[2] - b[0] <= rect[2] - rect[0] && b[3] - b[1] <= rect[3] - rect[1]) hi = m; else lo = m; }
    let d = hi * (mov === 'pull' ? 0.95 + 0.05 * ease(k) : 1 - 0.05 * ease(k));
    const b = box(d), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, tx = (rect[0] + rect[2]) / 2, ty = (rect[1] + rect[3]) / 2;
    cam.rotateZ(Math.sin(this.t * 0.9) * 0.003);
    cam.setViewOffset(W, H, cx - tx, cy - ty, W, H); cam.updateProjectionMatrix();
    return { yaw, d };
  }

  /* ---------- quadro ---------- */
  // F = { t, W, H, cenario, def, st, shot:{plano,layout,k,seed,mov,yaw,alvo}, punch, objetos:[{nome,onde,t0,t1,anima,pos,escala}], acoes:{aponta,olha,bebe}, telao, samDx, assets, auto }
  draw(ctx, F) {
    const t = this.t = F.t, W = F.W, H = F.H, S = this.set(F.cenario || 'estudio'), R = this.rig, A = this.style === 'A';
    const st = Object.assign({}, F.st || {});
    if (R.root.parent !== S.scene) S.scene.add(R.root);
    // telão / holograma
    const tel = F.telao && F.telao.tipo ? F.telao : null;
    drawTelao(this.telaoG, tel || { tipo: 'ecg', t0: -10 }, t, F.assets); this.telaoTex.needsUpdate = true;
    const holo = S.marks.holo; let holoK = 0;
    if (holo) {   // holograma: só aparece no plano do telão (nos outros planos ele sairia cortado na borda)
      const sh0 = F.shot || {}, a0 = Math.max(tel ? tel.t0 : 0, sh0.t ?? 0);
      holoK = tel && tel.tipo !== 'ecg' && sh0.plano === 'tela' ? elastic(inv(a0, a0 + 0.5, t)) * (1 - inv(tel.t1 - 0.25, tel.t1, t)) : 0;
      holo.visible = holoK > 0.01; holo.scale.setScalar(Math.max(0.001, holoK)); }
    S.update(t, F.def || {}, F.assets, F);
    RIM.color.value.setHex(S.rim || 0xffffff); RIM.strength.value = A ? 0.55 : 0;
    // Sam na marca
    const mk = S.marks.sam, prancha = !!(mk.prancha || st.prancha === 'hemacia');
    const dx = clamp(F.samDx || 0, -9, 9), jump = (st.jump || 0) / PX;
    R.root.visible = st.visible !== false && !st.peek;
    R.root.position.set(mk.x + dx + (st.shakeX || 0) / PX, mk.y + jump, mk.z); R.root.rotation.set(0, mk.rotY || 0, 0);
    R.board.visible = prancha;
    if (prancha) { R.root.rotation.set(0.04 * Math.sin(t * 0.9), (mk.rotY || 0) + 0.18 + 0.06 * Math.sin(t * 0.5), 0.035 * Math.sin(t * 1.3)); R.root.position.y += 0.08 * Math.sin(t * 1.7); }
    const base = R.root.position.clone(), headW = V(mk.x + clamp(dx, -2.2, 2.2), mk.y + H_CY, mk.z);
    if (prancha) headW.y += R.board.position.y * 0 + 0.0;
    // objetos soltos (posição não depende da mão)
    const objs = [], held = { R: null, L: null };
    (F.objetos || []).forEach((o, i) => {
      if (t < o.t0 || t > o.t1) return; const P = this.prop(o.nome, i, S); if (!P) return;
      const k = elastic(inv(o.t0, o.t0 + 0.5, t)) * (1 - ease(inv(o.t1 - 0.28, o.t1, t)));
      const item = { o, P, k, slot: i }; objs.push(item);
      if (o.onde === 'mao' || o.onde === 'mao_esq') { held[o.onde === 'mao' ? 'R' : 'L'] = item; return; }
      const off = o.pos ? V(o.pos[0], o.pos[1], o.pos[2]) : (ONDE[o.onde] || ONDE.lado).clone();
      item.world = V(base.x, mk.y, base.z).add(off.applyAxisAngle(V(0, 1, 0), mk.rotY || 0));
    });
    for (const P of this.props.values()) if (!objs.some(it => it.P === P)) P.obj.visible = false;

    // câmera
    const sh = F.shot || { plano: 'medio' }; let spec = PLANOS[sh.plano] || PLANOS.medio; const k = clamp(sh.k ?? 0, 0, 1), seed = sh.seed ?? 0.37;
    let camYaw = 0;
    const telObj = S.marks.telao ? S.marks.telao.obj : (holo && (holo.visible || sh.plano === 'tela') ? holo : null);
    const heldPts = [];
    for (const key of ['R', 'L']) { const it = held[key]; if (!it || t < it.o.t0) continue; const sd = SIDE[key], m = it.o.mostrar;
      const hp = V(base.x, mk.y, base.z).add(V(sd * (m ? 1.3 : 0.72), m ? 4.0 : 3.0, m ? 0.8 : 1.05).applyAxisAngle(V(0, 1, 0), mk.rotY || 0));
      heldPts.push(hp.clone().add(V(sd * (m ? 0.95 : 0.2), 0.6, 0)), hp.clone().add(V(sd * (m ? 0.95 : 0.2), -0.5, 0))); }
    const headPts = (c, r = 1.15) => [c.clone().add(V(-r, -r * 1.05, 0)), c.clone().add(V(r, r * 1.05, 0)), c.clone().add(V(0, -2.2, 0))].concat(heldPts);
    if (sh.plano === 'tela' && telObj) {
      telObj.updateMatrixWorld(true); const w = (S.marks.telao ? S.marks.telao.w : holo.userData.w) / 2, h = (S.marks.telao ? S.marks.telao.h : holo.userData.h) / 2;
      const cs = [V(-w, -h, 0), V(w, -h, 0), V(w, h, 0), V(-w, h, 0)].map(p => p.applyQuaternion(telObj.quaternion).add(telObj.position));   // tamanho cheio (o holograma pode estar no começo do pop)
      const tc = telObj.position.clone(), yawT = Math.atan2(tc.x - headW.x, 1) / D2R;
      camYaw = this.frameBox(cs.concat(headPts(headW)), [70, 300, 1010, 1200], clamp(yawT * 0.3, -18, 18), 6, 30, W, H, k, sh.mov).yaw;   // câmera do lado do telão: o Sam não tapa a tela
    } else if ((sh.plano === 'objeto' || sh.plano === 'detalhe') && objs.some(it => it.world)) {
      const it = objs.find(q => q.world && (!sh.alvo || q.o.nome === sh.alvo)) || objs.find(q => q.world);
      const c = it.world.clone().add(V(0, it.P.alto * 0.5 * (it.o.escala || 1.15), 0)), r = it.P.alto * 0.78 * (it.o.escala || 1.15);
      const op = [c.clone().add(V(-r, -r, 0)), c.clone().add(V(r, r, 0))];
      camYaw = this.frameBox(sh.plano === 'detalhe' ? op : op.concat(headPts(headW)), sh.plano === 'detalhe' ? [180, 420, 900, 1150] : [110, 320, 970, 1180], clamp(-(c.x - headW.x) * 6, -22, 22), 5, sh.plano === 'detalhe' ? 24 : 28, W, H, k, sh.mov).yaw;
    } else {
      if (spec.especial) spec = PLANOS.medio;
      if ((sh.plano === 'perto' || sh.plano === 'rosto') && ['R', 'L'].some(q => held[q] && held[q].o.mostrar && t >= held[q].o.t0)) spec = PLANOS.medio;   // mostrando algo: close não cabe
      spec = Object.assign({}, spec);
      if (sh.layout === 'cartao' || sh.layout === 'gancho') {
        if (!['geral', 'medio', 'lateral', 'alto'].includes(sh.plano)) spec = Object.assign({}, PLANOS.medio);
        if (sh.plano === 'geral' || sh.plano === 'alto') { spec.ppu = Math.min(spec.ppu, 150); spec.hy = 1010; } else { spec.ppu = Math.min(spec.ppu, 232); spec.hy = 985; }
        spec.hx = 540;
      }
      if (prancha) spec.hy -= 40;
      for (const key of ['R', 'L']) if (held[key] && held[key].o.mostrar && t >= held[key].o.t0) spec.hx -= SIDE[key] * 150;
      camYaw = this.aimCamera(spec, headW, W, H, k, seed, sh.mov, sh.yaw).yaw;
    }
    if (F.punch) { this.cam.zoom = 1 + F.punch; this.cam.updateProjectionMatrix(); } else if (this.cam.zoom !== 1) { this.cam.zoom = 1; this.cam.updateProjectionMatrix(); }
    this.cam.updateMatrixWorld();

    // olhar para a câmera (apresentador fala com quem assiste), virando o corpo de leve
    const engage = Math.abs(camYaw) < 0.55 ? 1 : 0.4;
    if (!st.look) { st.look = clamp(camYaw / 0.38 * 0.55 * engage, -0.9, 0.9); st.yaw = (st.yaw || 0) + camYaw * 0.25 * engage; }
    // ações de mão (IK): segurar, apontar, beber
    applyState(R, st, false); R.root.updateMatrixWorld(true);
    const ik = {}, acoes = F.acoes || {};
    const toTorso = (p) => R.torso.worldToLocal(p.clone());
    const pointAt = (key, P, w) => { const sh0 = R.arms[key].sh.getWorldPosition(new THREE.Vector3()); const dir = P.clone().sub(sh0).normalize();
      ik[key] = { alvo: toTorso(sh0.clone().addScaledVector(dir, 1.62)), polo: V(SIDE[key] * 0.3, -1, -0.4), w, dedo: true }; };
    const resolve = (alvo) => {
      if (!alvo) return null; if (Array.isArray(alvo)) return V(alvo[0], alvo[1], alvo[2]);
      if (alvo === 'tela') return telObj ? telObj.getWorldPosition(new THREE.Vector3()) : null;
      if (alvo === 'camera') return this.cam.position.clone();
      if (alvo === 'objeto') { const it = objs.find(q => q.world); return it ? it.world.clone().add(V(0, it.P.alto * 0.5, 0)) : null; }
      if (S.heroes[alvo]) return S.heroes[alvo].getWorldPosition(new THREE.Vector3());
      const it = objs.find(q => q.o.nome === alvo && q.world); return it ? it.world.clone().add(V(0, it.P.alto * 0.5, 0)) : null;
    };
    let lookP = null, lookW = 0;
    if (acoes.aponta && acoes.aponta.w > 0) { const P = resolve(acoes.aponta.alvo); if (P) { const key = acoes.aponta.mao || (P.x - base.x >= 0 ? 'R' : 'L'); pointAt(key, P, acoes.aponta.w); lookP = P; lookW = acoes.aponta.w; } }
    if (acoes.olha && acoes.olha.w > 0) { const P = resolve(acoes.olha.alvo); if (P) { lookP = P; lookW = acoes.olha.w; } }
    // automático: quando um objeto aparece ao lado, o Sam olha e aponta para ele
    const livre = !st.poseName || /^(idle|neutro|explicar|explicar_esq|falando)$/.test(st.poseName);
    if (F.auto !== false && !acoes.aponta) for (const it of objs) if (it.world) {
      const d = t - it.o.t0, w = ease(inv(0, 0.3, d)) * (1 - ease(inv(1.5, 2.0, d)));
      const P0 = it.world.clone().add(V(0, it.P.alto * 0.5, 0)); _v2.copy(P0).project(this.cam); const naTela = Math.abs(_v2.x) < 0.95 && Math.abs(_v2.y) < 0.95 && _v2.z < 1;
      if (w > 0.01 && naTela) { const P = P0; const key = P.x - base.x >= 0 ? 'R' : 'L';
        if (livre && !held[key]) pointAt(key, P, w); if (w > lookW) { lookP = P; lookW = w; } }
    }
    // segurar
    for (const key of ['R', 'L']) { const it = held[key]; if (!it) continue; const sd = SIDE[key];
      const d = t - it.o.t0, wIn = ease(inv(0, 0.3, d)) * (1 - ease(inv(it.o.t1 - 0.3 - it.o.t0, it.o.t1 - it.o.t0, d)));
      let target = V(sd * 0.72, 3.0, 1.05), polo = V(sd * 1, -0.6, -0.5);
      if (it.o.mostrar) target = V(sd * 1.3, 4.0, 0.8);
      const bb = acoes.bebe && acoes.bebe.mao !== (key === 'R' ? 'L' : 'R') ? acoes.bebe : null;
      if (bb && bb.k > 0 && bb.k < 1) { const m = Math.sin(Math.PI * bb.k); target.lerp(V(sd * 0.3, 4.05, 1.15), m); polo = V(sd, -0.8, 0); it.tilt = sd * 0.95 * m; } else it.tilt = 0;
      if (!ik[key]) ik[key] = { alvo: target, polo, w: wIn };
    }
    if (lookP && lookW > 0) { R.headG.updateMatrixWorld(true); const hp = R.headG.getWorldPosition(new THREE.Vector3()); const lp = R.body.worldToLocal(lookP.clone()), hl = R.body.worldToLocal(hp.clone());
      const yawL = Math.atan2(lp.x - hl.x, Math.max(0.3, lp.z - hl.z + 2.5)), pitchL = Math.atan2(lp.y - hl.y, 3.5);
      st.look = lerp(st.look || 0, clamp(yawL / 0.38, -1, 1), lookW); st.lookY = lerp(st.lookY || 0, clamp(-pitchL * 3, -1.2, 1.2), lookW * 0.6);
      st.yaw = lerp(st.yaw || 0, clamp(yawL * 0.35, -0.4, 0.4), lookW); }
    st.ik = ik; applyState(R, st, false); R.root.updateMatrixWorld(true);

    // objetos: posição final + animação
    for (const it of objs) {
      const P = it.P, o = it.o; P.obj.visible = it.k > 0.001;
      const ang = Math.atan2(this.cam.position.x - (it.world ? it.world.x : base.x), this.cam.position.z - (it.world ? it.world.z : base.z));
      if (it.world) { animateProp(P, t, it.k, { anima: o.anima, escala: (o.escala || (o.onde === 'frente' ? 1.35 : o.onde === 'chao' ? 1.6 : 1.15)) });
        P.obj.position.copy(it.world); P.obj.position.y += P.obj.userData.dy; P.obj.rotation.set(0, ang + P.obj.userData.rotY, P.obj.userData.rotZ); }
      else { const key = o.onde === 'mao' ? 'R' : 'L', s = o.escala || 0.95; animateProp(P, t, it.k, { anima: 'parado', escala: s });
        const hw = R.arms[key].hand.getWorldPosition(new THREE.Vector3()); P.obj.rotation.set(0, ang + ((key === 'L') !== !!o.mostrar ? Math.PI : 0), it.tilt || 0);   // mostrando: o objeto fica para fora, longe do rosto P.obj.updateMatrix();
        const g = P.grip.clone().multiplyScalar(s).applyEuler(P.obj.rotation); P.obj.position.copy(hw).sub(g); }
    }

    // render
    const sc = this.quality === 'rapida' ? 0.75 : 1, pw = Math.round(W * sc), ph = Math.round(H * sc);
    if (pw !== this.size[0] || ph !== this.size[1]) { this.r.setSize(pw, ph, false); this.size = [pw, ph]; }
    this.composerFor(S, pw, ph).render();
    const shk = F.shake || [0, 0], over = shk[0] || shk[1] ? 1.03 : 1;
    ctx.save(); ctx.translate(W / 2 + shk[0], H / 2 + shk[1]); ctx.scale(over, over); ctx.drawImage(this.canvas, -W / 2, -H / 2, W, H); ctx.restore();
    // vinheta
    const vg = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.5, H * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.30)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    // informação de tela para o motor 2D (cartões desviam do rosto, rótulos apontam para objetos)
    const proj = (p) => { _v.copy(p).project(this.cam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; };
    const hc = R.headG.getWorldPosition(new THREE.Vector3()), camRight = V(1, 0, 0).applyQuaternion(this.cam.quaternion);
    const hp = proj(hc), hr = Math.hypot(...proj(hc.clone().addScaledVector(camRight, 1)).map((v, i) => v - hp[i]));
    const foot = proj(R.root.position);
    const info = { head: [hp[0], hp[1], hr], headBox: [hp[0] - hr * 1.05, hp[1] - hr * 0.95, hp[0] + hr * 1.05, hp[1] + hr * 0.9],
      body: [hp[0] - hr * 1.25, hp[1] - hr, hp[0] + hr * 1.25, Math.min(H, foot[1])], hands: {}, anchors: {}, visible: R.root.visible, cenario: S.name };
    for (const key of ['R', 'L']) info.hands[key] = proj(R.arms[key].hand.getWorldPosition(new THREE.Vector3()));
    for (const [n, o] of Object.entries(S.heroes)) info.anchors[n] = proj(o.getWorldPosition(new THREE.Vector3()));
    for (const it of objs) info.anchors[it.o.nome] = proj(it.P.obj.getWorldPosition(new THREE.Vector3()).add(V(0, it.P.alto * 0.5 * (it.o.escala || 1), 0)));
    if (telObj && (S.marks.telao || holoK > 0.01)) { telObj.updateMatrixWorld(true); const w = (S.marks.telao ? S.marks.telao.w : holo.userData.w) / 2, h = (S.marks.telao ? S.marks.telao.h : holo.userData.h) / 2;
      const cs = [V(-w, -h, 0), V(w, -h, 0), V(w, h, 0), V(-w, h, 0)].map(p => proj(telObj.localToWorld(p)));
      info.telao = [Math.min(...cs.map(c => c[0])), Math.min(...cs.map(c => c[1])), Math.max(...cs.map(c => c[0])), Math.max(...cs.map(c => c[1]))]; info.anchors.tela = proj(telObj.getWorldPosition(new THREE.Vector3())); }
    this.last = info; return info;
  }
}
export { SET_NAMES8, PROP_NAMES_3D };
