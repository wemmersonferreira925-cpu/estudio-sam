// Sam Studio v8 — API 3D para o motor 2D (window.Sam3D)
import { VERSION, SamLayer, SetLayer, SETS, EXPR, paintFace, rbcGeometry, RIM } from './core.js';
import { Director, PLANOS, PLANO_NAMES, SET_NAMES8, PROP_NAMES_3D } from './director.js';
import { TELAO_TIPOS, ICONES, drawTelao } from './telao.js';
export { VERSION, EXPR, paintFace, rbcGeometry, RIM, PLANOS, PLANO_NAMES, PROP_NAMES_3D, TELAO_TIPOS, ICONES, drawTelao };
export const SET_NAMES = SET_NAMES8;
export function create(opts = {}) {
  const style = opts.estilo === 'B' ? 'B' : 'A';
  let sam = null, sets = null, dir = null;
  const fallback = (def) => (def && SETS[def.cenario]) ? def : Object.assign({}, def, { cenario: 'estudio' });   // 16:9 usa os cenários do v7
  return {
    style, version: VERSION, v8: true,
    drawSam(ctx, st, o) { (sam || (sam = new SamLayer(style))).draw(ctx, st, o); },
    drawSet(ctx, def, t, view, assets) { (sets || (sets = new SetLayer(style, opts.qualidade))).draw(ctx, fallback(def), t, view, assets); },
    anchor(def, name, t, assets, vert) { return (sets || (sets = new SetLayer(style, opts.qualidade))).anchor(fallback(def), name, t, assets, vert); },
    setLight(def) { return ({ arteria: 'arteria', estudio: 'neutro', cerebro: 'noite', quarto: 'noite', cozinha: 'quente' })[def && def.cenario] || null; },
    drawShot(ctx, F) { return (dir || (dir = new Director(style, opts.qualidade))).draw(ctx, F); },
    lastShot() { return dir && dir.last; },
  };
}
