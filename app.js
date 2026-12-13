import { createK2DEngine } from './k2d/engine.js?v=21';
// v12: Callum Raine (default) / Soren Hale / Lyra. v9: multi-character (pure scheme A). Switching reloads with ?char=..., so each character gets a fresh engine.
const CHARS = {
  callum: { name: 'Callum Raine', k2d: './callum_base_lite.k2d', outfits: { coat: './callum_outfit_coat.k2dpart', battle: './callum_outfit_battle.k2dpart' }, poses: { folded: './callum_pose_coat_arms_folded.k2dpart', forehead: './callum_pose_coat_forehead.k2dpart', palm: './callum_pose_coat_palm.k2dpart', shrug: './callum_pose_coat_shrug.k2dpart', raise: './callum_pose_coat_raise.k2dpart' }, defaultOutfit: 'coat', flow: './callum_mouth_flow.json', vis: './callum_mouth_vis.webp', flowPng: './callum_mouth_flow.webp', visemes: './audio/callum_visemes.json', color: '#4a7fa0' },
  owen: { name: 'Owen Mercer', k2d: './owen_base_lite.k2d', outfits: { trench: './owen_outfit_trench.k2dpart', white: './owen_outfit_white.k2dpart', rain: './owen_outfit_rain.k2dpart' }, poses: {trench_rubbing_neck: './owen_pose_trench_rubbing_neck.k2dpart', trench_head_tilted: './owen_pose_trench_head_tilted.k2dpart', white_head_tilted: './owen_pose_white_head_tilted.k2dpart', rain_hanging_head: './owen_pose_rain_hanging_head.k2dpart', rain_rubbing_neck: './owen_pose_rain_rubbing_neck.k2dpart', rain_head_tilted: './owen_pose_rain_head_tilted.k2dpart'}, defaultOutfit: 'trench', flow: './owen_mouth_flow.json', vis: './owen_mouth_vis.webp', flowPng: './owen_mouth_flow.webp', visemes: './audio/owen_visemes.json', color: '#8a6a4a' },
  soren: { name: 'Soren Hale', k2d: './soren_lite.k2d', flow: './soren_mouth_flow.json', vis: './soren_mouth_vis.webp', flowPng: './soren_mouth_flow.webp', visemes: './audio/soren_visemes.json', color: '#3f6fa8' },
  lyra:  { name: 'Lyra', k2d: './lyra_lite_v5.k2d', flow: './lyra_mouth_flow.json', vis: './lyra_mouth_vis.webp', flowPng: './lyra_mouth_flow.png', visemes: './audio/lyra_visemes.json', color: '#b24c7a' },
};

const q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const cv = $('cv');
// v14: old ?char=callum_battle URL now opens the single Callum runtime with the Battle outfit component.
if (q.get('char') === 'callum_battle') { q.set('char', 'callum'); if (!q.get('outfit')) q.set('outfit', 'battle'); }
const CK = CHARS[q.get('char')] ? q.get('char') : 'callum';
const CH = CHARS[CK];
const S = {
  gain: Number.isFinite(parseFloat(q.get('gain'))) ? clamp(parseFloat(q.get('gain')), 0, 1) : 0.35,
  talk: false, tilt: false, happy: false, half: false, nodT: -1, k2dBytes: 0,
  px: 0, py: 0, fps: 0,
};
window.__lite = S;

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}


// ---- v14: outfit component packs (.k2dpart, same K2D1 layout) merged into the base bundle ONCE before the engine starts.
// All outfits live in the same WebGL runtime; switching only flips layer visibility (no .k2d reload, no engine rebuild).
function parseK2D(buf) {
  const dv = new DataView(buf);
  const n = dv.getUint32(4, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n)));
  return { meta, payload: new Uint8Array(buf, 8 + n) };
}
function mergeOutfits(baseBuf, parts) {
  const B = parseK2D(baseBuf);
  const meta = B.meta, chunks = [B.payload];
  let off = B.payload.byteLength;
  const after = (meta.outfitSlot && meta.outfitSlot.insertAfter) || 'torso_base';
  let at = meta.layers.findIndex((L) => L.name === after) + 1;
  if (at <= 0) at = meta.layers.length;
  const ins = [], behind = [], front = [], outfits = {}, poses = {};
  for (const buf of parts) {
    const P = parseK2D(buf);
    if (P.meta.kind === 'seq') meta.seqInfo = { frames: P.meta.frames, bytes: buf.byteLength, texture: P.meta.texture, source: P.meta.source };
    else if (P.meta.kind === 'pose') poses[P.meta.pose] = { outfit: P.meta.outfit, label: P.meta.label, hand: P.meta.handAnchored || 0.56, headGain: P.meta.headGain || 1, headRoll: P.meta.headRoll || 0, headPitch: P.meta.headPitch || 0, order: P.meta.order || (P.meta.pose === 'folded' ? 2 : 9), bytes: buf.byteLength };
    else outfits[P.meta.outfit] = { label: P.meta.label, hides: P.meta.hides || [], bytes: buf.byteLength };
    for (const L of P.meta.layers) { const L2 = Object.assign({}, L, { off: L.off + off, outfit: P.meta.outfit }); (L.slot === 'behindNeck' ? behind : L.slot === 'fg' ? front : ins).push(L2); }
    chunks.push(P.payload); off += P.payload.byteLength;
  }
  meta.layers.splice(at, 0, ...ins);
  // collar backs / linings sit behind the neck skin
  let nk = meta.layers.findIndex((L) => L.name === '首');
  if (nk < 0) nk = at;
  meta.layers.splice(nk, 0, ...behind);
  meta.layers.push(...front);   // v20: foreground hands (hand over forehead) draw above head + front hair
  meta.layers.forEach((L, i) => { L.id = i; });
  meta.outfits = outfits; meta.poses = poses;
  const js = new TextEncoder().encode(JSON.stringify(meta));
  const out = new Uint8Array(8 + js.byteLength + off);
  out.set([75, 50, 68, 49], 0);
  new DataView(out.buffer).setUint32(4, js.byteLength, true);
  out.set(js, 8);
  let p = 8 + js.byteLength;
  for (const c of chunks) { out.set(c, p); p += c.byteLength; }
  return out.buffer;
}

async function main() {
  fitCanvas();
  const loadImg = (u) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('load ' + u)); im.src = u; });
  const [resp, fmeta, sprImg, flowImg] = await Promise.all([
    fetch(CH.k2d + '?v=21'),
    fetch(CH.flow + '?v=21').then((r) => r.json()),
    loadImg(CH.vis + '?v=21'),
    loadImg(CH.flowPng + '?v=21'),
  ]);
  let buf = await resp.arrayBuffer();
  S.k2dBytes = buf.byteLength;
  if (CH.outfits) {
    const keys = Object.keys(CH.outfits);
    const pkeys = Object.keys(CH.poses || {});
    const parts = await Promise.all(keys.concat(pkeys).map((k) => fetch((CH.outfits[k] || CH.poses[k]) + '?v=21').then((r) => r.arrayBuffer())));
    S.baseBytes = buf.byteLength; S.outfitBytes = parts.map((b) => b.byteLength);
    S.k2dBytes = buf.byteLength + parts.reduce((a, b) => a + b.byteLength, 0);
    buf = mergeOutfits(buf, parts);
  }
  S.flowBytes = 0;
  for (const u of [CH.vis + '?v=21', CH.flowPng + '?v=21', CH.flow + '?v=21']) {
    try { const r = await fetch(u); S.flowBytes += (await r.arrayBuffer()).byteLength; } catch (e) {}
  }
  const eng = await createK2DEngine(cv, { bundleBytes: buf, query: q, preserveDrawingBuffer: q.has('test'), mouthMode: 'flow',
    flowMouth: { meta: fmeta, sprImg, flowImg, ss: 3 } });
  S.eng = eng;
  S.engineId = (window.__engCount = (window.__engCount || 0) + 1);
  // ---- v14 outfit hot-swap (in place) ----
  S.outfit = 'base'; S.swaps = 0;
  // v21: outfit buttons are generated per character from its outfit packs (素体 + every outfit), so Callum / Owen each get their own row.
  if (CH.outfits) {
    const row = document.getElementById('outfit-row'), om = eng.model.outfits || {};
    row.innerHTML = '';
    for (const k of ['base'].concat(Object.keys(CH.outfits))) { const b = document.createElement('button'); b.dataset.outfit = k; b.textContent = k === 'base' ? '素体 Base' : ((om[k] || {}).label || k); row.appendChild(b); }
  }
  const outfitBtns = document.querySelectorAll('[data-outfit]');
  const setOutfit = (k) => {
    const meta = eng.model.outfits || {};
    if (k !== 'base' && !meta[k]) k = 'base';
    const hide = new Set(k === 'base' ? [] : meta[k].hides);
    for (const L of eng.model.layers) {
      if (L.pose || L.seq) continue;   // pose layers are driven by applyAlpha()
      if (L.outfit) L.hidden = L.outfit !== k;
      else if (L.baseBody) L.hidden = hide.has(L.name);
    }
    if (S.outfit !== k) S.swaps++;
    S.outfit = k;
    if (S.resetPose) S.resetPose();   // v16: leaving/entering an outfit always starts from the standing pose
    for (const b of outfitBtns) b.classList.toggle('on', b.dataset.outfit === k);
  };
  S.setOutfit = setOutfit;
  if (CH.outfits) {
    for (const b of outfitBtns) b.onclick = () => setOutfit(b.dataset.outfit);
    setOutfit(q.get('outfit') || CH.defaultOutfit || 'base');
  } else { const r = document.getElementById('outfit-row'); if (r) r.style.display = 'none'; }

  // ---- v20: multi-pose quick cut (商业快切 / Live2D rhythm) between ANY two poses of the current outfit.
  //   anticipation 0.10s (dip + small nod) -> 0.12s fast layer handoff -> 0.12s damped settle. Outfit change => back to standing.
  const POSES = eng.model.poses || {};
  S.pose = 'stand'; S.tr = null; S.pending = null; S.nudge = { pitch: 0, roll: 0 }; S.poseSwitches = 0; S.gainMul = 1;
  S.alpha = { stand: 1 };
  const poseRow = document.getElementById('pose-row'), poseBox = document.getElementById('pose-btns'), poseTitle = document.getElementById('pose-title');
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const posesOf = (o) => Object.keys(POSES).filter((k) => POSES[k].outfit === o).sort((a, b) => (POSES[a].order || 9) - (POSES[b].order || 9));
  S.posesOf = posesOf;
  const handOf = (p) => p === 'stand' || !POSES[p] ? 1 : POSES[p].hand;
  const gainOf = (p) => p === 'stand' || !POSES[p] ? 1 : (POSES[p].headGain || 1);
  const rollOf = (p) => p === 'stand' || !POSES[p] ? 0 : (POSES[p].headRoll || 0);
  const pitchOf = (p) => p === 'stand' || !POSES[p] ? 0 : (POSES[p].headPitch || 0);
  const PRE = 0.10, CORE = 0.12, POST = 0.12, TOT = PRE + CORE + POST;
  S.trTotal = TOT;
  const cut = (x) => ({ n: ss(0, 0.5, x), o: 1 - ss(0.25, 0.8, x) });   // new layer in early, old leaves fast: (1-n)(1-o) leak ~1%
  const trEval = (from, to, t) => {
    const d = to === 'stand' ? -1 : 1, tc = (t - PRE) / CORE, A = {};
    if (t < PRE) A[from] = 1;
    else if (t >= PRE + CORE) A[to] = 1;
    else { const c = cut(tc); A[from] = c.o; A[to] = c.n; }
    let y;
    if (t < PRE) y = -7 * Math.sin(t / PRE * Math.PI / 2);
    else if (t < PRE + CORE) y = -7 + 9.5 * ss(0, 1, tc);
    else { const u = clamp((t - PRE - CORE) / POST, 0, 1); y = 2.5 * (1 - u) * (1 - u) * Math.cos(u * Math.PI * 1.5); }
    const k = Math.sin(Math.PI * clamp(t / TOT, 0, 1));
    return { A, y, x: 2.2 * d * k * (1 - 0.3 * ss(0.5, 1, t / TOT)), r: 0.0035 * d * k, nodDeg: 2.5 * k, rollDeg: 2.2 * d * k, mix: ss(PRE, TOT, t) };
  };
  const applyAlpha = (A, from, to, mix) => {
    const o = S.outfit, has = posesOf(o).length > 0;
    for (const L of eng.model.layers) {
      if (L.seq) { L.hidden = true; continue; }
      if (!L.outfit || L.outfit !== o) { if (L.pose) { L.hidden = true; L.opacity = 0; } continue; }
      if (L.pose) { const a = has ? (A[L.pose] || 0) : 0; L.opacity = a; L.hidden = !(a > 0.003); }
      else L.opacity = has ? (A.stand || 0) : 1;
    }
    S.alpha = A;
    eng.user.body = has ? lerp(handOf(from), handOf(to), mix) : 1;
    S.gainMul = has ? lerp(gainOf(from), gainOf(to), mix) : 1;
    S.poseRoll = has ? lerp(rollOf(from), rollOf(to), mix) : 0;      // v21: pose head angle (deg) carried by the shared rig head
    S.posePitch = has ? lerp(pitchOf(from), pitchOf(to), mix) : 0;
    eng.head.body.poseRoll = S.poseRoll * Math.PI / 180;
  };
  const steady = () => { const A = {}; A[S.pose] = 1; applyAlpha(A, S.pose, S.pose, 1); };
  const markBtns = () => { for (const b of poseBox.querySelectorAll('button')) b.classList.toggle('on', b.dataset.pose === S.pose); };
  S.setPose = (p, immediate) => {
    const list = posesOf(S.outfit);
    if (p !== 'stand' && !list.includes(p)) p = 'stand';
    if (S.tr && !immediate) { S.pending = p; return; }        // let the running cut finish, then go
    S.tr = null; S.pending = null; S.nudge.pitch = S.nudge.roll = 0;
    const prev = S.pose;
    if (p !== prev) { S.poseSwitches++; if (!immediate) S.tr = { from: prev, to: p, t: 0 }; }
    S.pose = p; markBtns();
    if (!S.tr) steady();
  };
  S.resetPose = () => {
    S.pose = 'stand'; S.tr = null; S.pending = null; S.nudge.pitch = S.nudge.roll = 0;
    const list = posesOf(S.outfit);
    poseBox.innerHTML = '';
    if (list.length) {
      const mk = (k, label) => { const b = document.createElement('button'); b.dataset.pose = k; b.textContent = label; b.onclick = () => S.setPose(k); poseBox.appendChild(b); };
      mk('stand', '站立'); for (const k of list) mk(k, POSES[k].label.replace(/^.*·/, '').replace(/\s+[A-Za-z].*$/, ''));
      poseTitle.textContent = '姿势（' + ((eng.model.outfits[S.outfit] || {}).label || S.outfit).replace(/\s.*$/, '') + ' · 商业快切 · 任意互切）';
    }
    poseRow.style.display = list.length ? '' : 'none';
    markBtns(); steady();
  };
  S.poseStep = (dt) => {
    const body = eng.head.body, u = (2 * eng.VIEW.half) / Math.max(1, cv.clientHeight);
    if (S.tr) {
      if (S.trFreeze == null) S.tr.t += dt * (S.speed || 1);
      const t = S.trFreeze != null ? S.trFreeze : S.tr.t, E = trEval(S.tr.from, S.tr.to, t);
      applyAlpha(E.A, S.tr.from, S.tr.to, E.mix);
      body.xfY = E.y * u; body.xfX = E.x * u; body.xfR = E.r;
      S.nudge.pitch = E.nodDeg; S.nudge.roll = E.rollDeg;
      if (S.trFreeze == null && S.tr.t >= TOT) {
        S.tr = null; S.nudge.pitch = S.nudge.roll = 0; body.xfY = body.xfX = body.xfR = 0; steady();
        if (S.pending && S.pending !== S.pose) { const pp = S.pending; S.pending = null; S.setPose(pp); }
      }
      return;
    }
    body.xfY = body.xfX = body.xfR = 0;
  };
  S.resetPose();
  if (q.get('pose')) S.setPose(q.get('pose'), true);
  const gpu = eng.gpu;
  const V0 = Object.assign({}, eng.VIEW0);
  eng.setMode('lite');          // not 'mouse' (we drive yaw/pitch with gain), not 'manual' (keep auto blink + acting)
  eng.start();

  // ---- texture memory (per-layer textures as uploaded; plus atlas-packed estimate) ----
  const L = eng.model.layers;
  let px = 0, astc4 = 0, astc6 = 0;
  for (const l of L) {
    px += l.w * l.h;
    astc4 += Math.ceil(l.w / 4) * Math.ceil(l.h / 4) * 16;
    astc6 += Math.ceil(l.w / 6) * Math.ceil(l.h / 6) * 16;
  }
  S.vram = { layers: L.length, px, rgba: px * 4, rgbaMip: px * 4 * 4 / 3, astc4, astc6 };

  // ---- input ----
  // v9 mobile: NO mouse follow. Gentle automatic 2.5D head turn (slow, small, non-repeating Lissajous).
  S.mouseFollow = false;
  S.autoTurn = (t) => {
    S.px = 0.55 * Math.sin(t * 0.31) + 0.25 * Math.sin(t * 0.83 + 1.3);
    S.py = 0.30 * Math.sin(t * 0.23 + 0.7) + 0.12 * Math.sin(t * 0.61);
  };
  window.addEventListener('resize', fitCanvas);
  // v4 mouth amplitude slider (30%..100%, default 65%)
  const sm0 = eng.spriteMouth;
  const mampEl = $('mamp'), mampV = $('mampv');
  const setAmp = (v) => { const a = sm0 ? sm0.setAmp(v) : v; S.mouthAmp = a; if (mampEl) { mampEl.value = a; mampV.textContent = Math.round(a * 100) + '%'; } };
  S.setMouthAmp = setAmp;
  setAmp(Number.isFinite(parseFloat(q.get('mamp'))) ? parseFloat(q.get('mamp')) : 0.5);
  if (mampEl) mampEl.oninput = () => setAmp(+mampEl.value);
  // v8: 插帧柔和度 (optical-flow transition duration multiplier)
  const fsoftEl = $('fsoft'), fsoftV = $('fsoftv');
  const setSoft = (v) => { const s = sm0 && sm0.setSoft ? sm0.setSoft(v) : v; S.flowSoft = s; if (fsoftEl) { fsoftEl.value = s; fsoftV.textContent = s.toFixed(1) + '×（表情 ' + Math.round(240 * s) + 'ms / 说话 ' + Math.round(60 * s) + '–' + Math.round(130 * s) + 'ms）' + (s <= 0.7 ? ' 利落' : s >= 1.9 ? ' 超丝滑' : ''); } };
  S.setFlowSoft = setSoft;
  setSoft(Number.isFinite(parseFloat(q.get('soft'))) ? parseFloat(q.get('soft')) : 1.0);
  if (fsoftEl) fsoftEl.oninput = () => setSoft(+fsoftEl.value);
  // v6 mouth mode toggle: optical-flow interpolated sprites (default) / v4 sprite swap / v5 continuous P2L mesh
  const modeBtns = document.querySelectorAll('[data-mmode]');
  const setMode = (v) => { const m = eng.setMouthMode ? eng.setMouthMode(v) : 'sprite'; S.mouthMode = m; for (const b of modeBtns) b.classList.toggle('on', b.dataset.mmode === m); };
  // playback speed (0.5x slow motion to inspect the interpolation)
  S.speed = 1;
  const spdBtns = document.querySelectorAll('[data-speed]');
  const setSpeed = (v) => {
    S.speed = v; if (sm0 && sm0.setSpeed) sm0.setSpeed(v);
    if (S.voice) { S.voice.audio.playbackRate = v; }
    for (const b of spdBtns) b.classList.toggle('on', +b.dataset.speed === v);
  };
  S.setSpeed = setSpeed;
  for (const b of spdBtns) b.onclick = () => setSpeed(+b.dataset.speed);
  S.setMouthMode = setMode;
  for (const b of modeBtns) b.onclick = () => setMode(b.dataset.mmode);
  setMode('flow');
  for (const b of document.querySelectorAll('[data-char]')) { b.classList.toggle('on', b.dataset.char === CK); b.onclick = () => { if (b.dataset.char === CK) return; const u = new URL(location.href); u.searchParams.set('char', b.dataset.char); location.href = u.toString(); }; }
  document.querySelector('#dialog .name').textContent = CH.name; document.querySelector('#dialog .name').style.background = CH.color;
  const tog = (id, key, fn) => { const b = $(id); b.onclick = () => { S[key] = !S[key]; b.classList.toggle('on', S[key]); fn && fn(S[key]); }; };
  tog('b-talk', 'talk');
  tog('b-tilt', 'tilt');
  // v6: all 14 live2d-forge BASE_EXPR presets
  const exBtns = document.querySelectorAll('[data-expr]');
  const setExpr = (k) => { eng.setExpr(k); S.expr = k; for (const x of exBtns) x.classList.toggle('on', x.dataset.expr === k); };
  S.setExpr = setExpr;
  for (const x of exBtns) x.onclick = () => setExpr(x.dataset.expr);
  if (q.get('expr')) setExpr(q.get('expr'));
  $('b-nod').onclick = () => { S.nodT = performance.now(); };
  $('b-dlg').onclick = () => { document.body.classList.toggle('dlg'); $('b-dlg').classList.toggle('on'); };
  $('b-frame').onclick = () => { S.half = !S.half; $('b-frame').classList.toggle('on', S.half); $('b-frame').textContent = S.half ? '全身' : '半身'; };
  $('b-wire').onclick = () => { gpu.wire = !gpu.wire; $('b-wire').classList.toggle('on', gpu.wire); };
  for (const b of document.querySelectorAll('[data-bg]')) b.onclick = () => {
    document.body.className = document.body.className.replace(/bg-\w+/, 'bg-' + b.dataset.bg);
    for (const o of document.querySelectorAll('[data-bg]')) o.classList.toggle('on', o === b);
  };
  if (q.get('bg')) document.querySelector('[data-bg="' + q.get('bg') + '"]')?.click();
  if (q.get('frame') === 'half') $('b-frame').click();

  // ---- speech: REAL English Lyra TTS + Rhubarb Lip Sync viseme timeline ----
  const VIS = await (await fetch(CH.visemes + '?v=21')).json();
  const lines = VIS.lines;
  // v4 short-cue smoothing: Rhubarb cues shorter than 75 ms (fast consonant flickers) are absorbed into the
  // neighbouring longer cue, so the mouth doesn't twitch back and forth on rapid consonants.
  const MIN_CUE = 0.075;
  for (const ln of lines) {
    const c = ln.cues.map((x) => x.slice());
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < c.length; i++) {
        if (c[i][1] - c[i][0] >= MIN_CUE || c.length < 2) continue;
        const pv = i > 0 ? c[i - 1] : null, nx = i < c.length - 1 ? c[i + 1] : null;
        const donor = !pv ? nx : !nx ? pv : (pv[1] - pv[0] >= nx[1] - nx[0] ? pv : nx);
        c[i][2] = donor[2];
      }
      const m = [];
      for (const x of c) { if (m.length && m[m.length - 1][2] === x[2]) m[m.length - 1][1] = x[1]; else m.push(x); }
      c.length = 0; c.push(...m);
    }
    ln.rawCues = ln.cues; ln.cues = c;
  }
  S.smoothedCues = lines.map((l) => l.cues.map((x) => [+x[0].toFixed(2), +(x[1] - x[0]).toFixed(3), x[2]]));
  const cueAt = (ln, t) => {
    const c = ln.cues;
    let lo = 0, hi = c.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (t < c[m][0]) hi = m - 1; else if (t >= c[m][1]) lo = m + 1; else { S.cueDur = c[m][1] - c[m][0]; return c[m][2]; } }
    S.cueDur = 0.12;
    return 'X';
  };
  const envAt = (ln, t) => {
    const f = t * ln.envFps, i = Math.floor(f);
    if (i < 0 || i >= ln.env.length - 1) return 0;
    return ln.env[i] + (ln.env[i + 1] - ln.env[i]) * (f - i);
  };
  S.voice = null; S.lineIdx = 0; S.silentT0 = 0;
  const vbtn = $('b-voice');
  const showLine = (ln) => { $('dlgtxt').textContent = ln.text; document.body.classList.add('dlg'); $('b-dlg').classList.add('on'); };
  function stopVoice() {
    if (S.voice) { try { S.voice.audio.pause(); } catch (e) {} }
    S.voice = null; vbtn.classList.remove('on'); vbtn.textContent = '▶ 试听 ' + CH.name + ' 英文配音（真口型）';
  }
  vbtn.onclick = () => {
    if (S.voice) { stopVoice(); return; }
    const ln = lines[S.lineIdx % lines.length]; S.lineIdx++;
    const audio = new Audio(ln.src + '?v=21');
    audio.preservesPitch = true; audio.playbackRate = S.speed || 1;
    S.voice = { ln, audio };
    audio.onended = () => { if (S.voice && S.voice.audio === audio) stopVoice(); };
    audio.play().catch((e) => { console.warn('audio play blocked', e); stopVoice(); });
    showLine(ln); vbtn.classList.add('on'); vbtn.textContent = '■ 停止（' + ln.id + '）';
  };
  $('b-talk').addEventListener('click', () => { S.silentT = 0; if (S.talk) showLine(lines[0]); });
  // returns [shape, env] for this frame, or null when not speaking
  function speech(now) {
    if (typeof S.forceViseme === 'string') return [S.forceViseme, S.forceEnv ?? 0.7];
    if (q.get('vis')) return [q.get('vis'), 0.7];
    if (S.voice) {
      const t = S.voice.audio.currentTime + 0.02;   // tiny anticipation: lips lead the sound slightly, like real speech
      S.voiceT = t;
      return [cueAt(S.voice.ln, t), envAt(S.voice.ln, t)];
    }
    if (S.talk) {  // silent demo: loop the real English timelines without sound (gap 0.6 s between lines)
      const total = lines.reduce((a, l) => a + l.duration + 0.6, 0);
      let t = (S.silentT || 0) % total;
      for (const ln of lines) { if (t < ln.duration + 0.6) { S.voiceT = t; return t < ln.duration ? [cueAt(ln, t), envAt(ln, t)] : ['X', 0]; } t -= ln.duration + 0.6; }
    }
    return null;
  }

  // ---- v5 continuous viseme -> Live2D params (ParamMouthOpenY / ParamMouthForm / ParamA,I,U,E,O) ----
  // Rhubarb English shapes:  X rest | A M/B/P closed | B K,S,T,EE clenched | C EH,AE open | D AA wide
  //                          E AO,ER rounded | F UW,OO,W puckered | G F,V | H L
  const PK = ['ParamMouthOpenY', 'ParamMouthForm', 'ParamA', 'ParamI', 'ParamU', 'ParamE', 'ParamO', 'ExCornerL', 'ExCornerR', 'ExCenter', 'ExWave', 'ExWidth'];
  const NP = PK.length;
  // v7 Scheme B: every live2d-forge expression gets its own resting mouth in parameter space
  //            OpenY  Form   A    I    U    E    O   cornerL cornerR centre wave  width
  const EXM = {
    '通常':   [0,     0,    0,   0,   0,   0,   0,   0,    0,    0,    0,    0],
    '閉じ目': [0,     0.1,  0,   0,   0,   0,   0,   0.15, 0.15, 0,    0,    0],
    'にこ':   [0,     0.9,  0,   0,   0,   0,   0,   1.0,  1.0,  -0.2, 0,    0.08],
    '照れ':   [0,     0.6,  0,   0,   0,   0,   0,   0.7,  0.7,  0.15, 0.25, -0.18],
    '笑顔':   [0.3,   1,    0,   0.35,0,   0.45,0,   1.0,  1.0,  0,    0,    0.12],
    'わーい': [0.42,  1,    0.55,0,   0,   0.2, 0,   1.0,  1.0,  0,    0,    0.08],
    'ウインク':[0.2,  0.9,  0,   0.45,0,   0.2, 0,   0.9,  1.0,  0,    0,    0.1],
    'にやり': [0,     0.35, 0,   0,   0,   0,   0,   -0.15,1.35, 0,    0,    0.02],
    '怒り':   [0,    -1,    0,   0,   0,   0,   0,   -1.1, -1.1, 0.55, 0,    -0.1],
    'ジト目': [0,    -0.5,  0,   0,   0,   0,   0,   -0.6, -0.5, 0.3,  0,    -0.12],
    'ぎゅっ': [0,    -0.7,  0,   0,   0,   0,   0,   -0.9, -0.9, 0.45, 0,    -0.05],
    '困り':   [0,    -0.7,  0,   0,   0,   0,   0,   -0.8, -0.8, 0.1,  0.9,  -0.06],
    '青ざめ': [0,    -0.8,  0,   0,   0,   0,   0,   -0.9, -0.9, 0.05, 1.1,  -0.08],
    'びっくり':[0.34,-0.45, 0,   0,   0.25,0,   0.8, 0,    0,    0,    0,    -0.3],
  };
  S.EXM = EXM;
  const VT = {
    X: [0, 0, 0, 0, 0, 0, 0],      A: [0, -0.08, 0, 0, 0, 0, 0],
    B: [0.13, 0.3, 0, 0.55, 0, 0, 0], C: [0.4, 0.15, 0, 0, 0, 0.55, 0],
    D: [0.82, 0.1, 0.85, 0, 0, 0, 0], E: [0.42, -0.3, 0, 0, 0, 0, 0.75],
    F: [0.16, -0.6, 0, 0, 0.9, 0, 0], G: [0.08, 0.1, 0, 0.35, 0, 0, 0],
    H: [0.3, 0.1, 0, 0, 0, 0.4, 0],
  };
  const MS = { x: new Float32Array(NP), v: new Float32Array(NP), t: new Float32Array(NP) };
  S.p2l = MS;
  function p2lTargets(sp) {
    const amp = S.mouthAmp ?? 0.65, t = MS.t;
    const ex = EXM[S.expr || '通常'] || EXM['通常'];
    // silent, or a pause (X) inside speech -> the expression's resting mouth
    if (!sp || sp[0] === 'X') { for (let i = 0; i < NP; i++) t[i] = ex[i]; return; }
    const vt = VT[sp[0]] || VT.X, env = clamp(sp[1] ?? 0.6, 0, 1);
    const os = (0.25 + 0.75 * amp) * (sp[0] === 'A' ? 1 : (0.72 + 0.5 * env));
    t[0] = clamp(vt[0] * os, 0, 1);
    // speaking: EN viseme shape + the expression's smile/frown bias (corners keep ~70% so a smiling Lyra talks smiling)
    t[1] = clamp(vt[1] * (0.6 + 0.4 * amp) + ex[1] * 0.6, -1, 1);
    for (let i = 2; i < 7; i++) t[i] = vt[i] * (0.55 + 0.45 * amp);
    for (let i = 7; i < 11; i++) t[i] = ex[i] * 0.7;
    t[11] = ex[11] * 0.5;
  }
  function p2lStep(dt) {
    // critically-damped springs (no overshoot, no popping); open/close a bit snappier than lip shape
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
    for (let k = 0; k < n; k++) for (let i = 0; i < NP; i++) {
      const w = i === 0 ? (MS.t[0] < MS.x[0] ? 30 : 26) : 19;
      MS.v[i] += (w * w * (MS.t[i] - MS.x[i]) - 2 * w * MS.v[i]) * h;   // (all NP params)
      MS.x[i] += MS.v[i] * h;
    }
    if (S.p2lImmediate) { MS.x.set(MS.t); MS.v.fill(0); }
    const P = eng.p2lMouthParams;
    if (!P) return;
    P.ParamMouthOpenY = clamp(MS.x[0], 0, 1);
    P.ParamMouthForm = clamp(MS.x[1] + (eng.cur.mouthForm || 0) * 0.6, -1, 1);
    for (let i = 2; i < 7; i++) P[PK[i]] = clamp(MS.x[i], 0, 1);
    for (let i = 7; i < NP; i++) P[PK[i]] = clamp(MS.x[i], -1.5, 1.5);
  }

  // ---- per-frame driver ----
  let last = performance.now(), acc = 0, frames = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.talk) S.silentT = (S.silentT || 0) + dt * (S.speed || 1);
    S.poseStep(dt);
    acc += dt; frames++;
    if (acc >= 0.5) { S.fps = frames / acc; acc = 0; frames = 0; }
    fitCanvas();
    if (!q.has('still')) S.autoTurn(now / 1000);
    const g = S.gain * (S.gainMul ?? 1), mx = S.px * g, my = S.py * g;   // v20: hand-on-forehead pose damps head turn
    eng.setPointer(mx, my);
    const T = eng.target;
    let nod = 0;
    if (S.nodT > 0) {
      const t = (now - S.nodT) / 1000;
      if (t > 0.9) S.nodT = -1; else nod = Math.sin(t / 0.9 * Math.PI * 2) * Math.sin(t / 0.9 * Math.PI) * 16;
    }
    T.yaw = clamp(mx * 30, -30, 30);
    T.pitch = clamp(-my * 22 - nod - S.nudge.pitch - (S.posePitch || 0), -25, 25);
    T.roll = clamp(mx * 8 + (S.tilt ? 13 : 0) + S.nudge.roll, -25, 25);
    T.bodyX = clamp(mx * 0.35, -1, 1);
    T.gazeX = clamp(mx * 0.9, -1, 1);
    T.gazeY = clamp(my * 0.75, -1, 1);
    const sp = speech(now), sm = eng.spriteMouth;
    if (S.mouthMode === 'p2l' && eng.p2lMouth) {
      p2lTargets(sp); p2lStep(dt);
      if (sm) sm.setViseme(null, 0);
      T.mouthOpen = typeof S.forceMouth === 'number' ? S.forceMouth : eng.p2lMouthParams.ParamMouthOpenY;
      S.shape = sp ? sp[0] : '-'; S.shapeShown = null;
    } else if (sp && sm) {
      let shape = sp[0];
      if (sm.setCueDur) sm.setCueDur(typeof S.forceViseme === 'string' ? 0 : (S.cueDur || 0) / (S.speed || 1));
      // v4: wide-open D only when the voice is genuinely loud (or the amplitude slider is high), else medium C
      if (shape === 'D' && sp[1] <= 0.55 && (S.mouthAmp ?? 0.65) < 0.9) shape = 'C';
      sm.setViseme(shape, sp[1]);
      // jaw hinge follows viseme openness, modulated by the real voice RMS envelope (engine smooths it, k=32)
      T.mouthOpen = sm.openOf(shape) * (0.55 + 0.45 * clamp(sp[1], 0, 1));
      S.shape = sp[0]; S.shapeShown = shape;
    } else {
      if (sm) sm.setViseme(null, 0);
      T.mouthOpen = typeof S.forceMouth === 'number' ? S.forceMouth : q.has('mouth') ? +q.get('mouth') : 0;
      S.shape = '-';
    }
    // framing
    const Vw = eng.VIEW;
    if (S.half) { Vw.cx = V0.cx; Vw.cy = V0.cy - V0.half * 0.47; Vw.half = V0.half * 0.54; }
    else { Vw.cx = V0.cx; Vw.cy = V0.cy; Vw.half = V0.half * 1.04; }
    const st = gpu.stats, v = S.vram, MB = (b) => (b / 1048576).toFixed(2) + ' MB';
    $('perf').textContent =
      'FPS          ' + S.fps.toFixed(0) + '\n' +
      'Draw calls   ' + st.drawCalls + '  (passes ' + st.passes + ')\n' +
      'Vertices     ' + st.verts + '\n' +
      'Triangles    ' + st.tris + '\n' +
      'Mouth mode   ' + (S.mouthMode === 'flow' ? 'A: NB3 + half-res flow soft ' + (S.flowSoft || 1).toFixed(1) + 'x' : 'v4 sprite swap') + '  ' + (S.speed || 1) + 'x\n' +
      (S.mouthMode === 'flow' && sm && sm.fs ? 'Flow mix     ' + sm.fs.slots.map((x) => x[0] >= 0 ? (sm.flow ? sm.flow.meta.names[x[0]].replace(/^(vis|emo)_/, '') : x[0]) + ' ' + x[1].toFixed(2) : '').join(' | ') + '\n' + 'Rest mouth   ' + sm.fs.rest + '\n' : '') +
      (S.mouthMode === 'flow' ? 'Flow assets  ' + (S.flowBytes / 1024).toFixed(0) + ' KB (+1 offscreen pass)\n' : '') +
      (S.mouthMode === 'p2l' ? 'OpenY/Form   ' + MS.x[0].toFixed(2) + ' / ' + MS.x[1].toFixed(2) + '  AIUEO ' + [2, 3, 4, 5, 6].map((i) => MS.x[i].toFixed(1)).join(' ') + '\n' + 'Corner L/R   ' + MS.x[7].toFixed(2) + ' / ' + MS.x[8].toFixed(2) + '  ctr ' + MS.x[9].toFixed(2) + ' wave ' + MS.x[10].toFixed(2) + '\n' : '') +
      'Viseme       ' + S.shape + (S.shapeShown && S.shapeShown !== S.shape ? '~>' + S.shapeShown : '') + (S.mouthMode === 'p2l' ? '' : ' -> ' + (eng.spriteMouth ? eng.spriteMouth.st.cur : '-')) + '  amp ' + Math.round((S.mouthAmp || 0) * 100) + '%' + (S.voice || S.talk ? '  t=' + (S.voiceT || 0).toFixed(2) + 's' : '') + '\n' +
      'Expression   ' + (S.expr || '通常') + '\n' +
      'Pose         ' + S.pose + (S.tr ? '  ⟳ ' + S.tr.from + '→' + S.tr.to + ' ' + S.tr.t.toFixed(2) + 's' : '') + '  [商业快切]  body ' + eng.user.body.toFixed(2) + '  head gain ×' + (S.gainMul ?? 1).toFixed(2) + '\n' +
      'Voice        ' + (S.voice ? 'EN TTS ' + S.voice.ln.id + ' (Rhubarb)' : S.talk ? 'silent loop (Rhubarb)' : 'idle') + '\n' +
      '.k2d (lite)  ' + MB(S.k2dBytes) + '\n' +
      'Tex RGBA     ' + MB(v.rgba) + ' (+mip ' + MB(v.rgbaMip) + ')\n' +
      'Tex ASTC4x4  ' + MB(v.astc4) + '\n' +
      'Tex ASTC6x6  ' + MB(v.astc6) + '\n' +
      'Character    ' + CH.name + (CH.outfits ? '  [' + S.outfit + ']' : '') + '\n' +
      (CH.outfits ? 'Outfit swap  in-place #' + S.swaps + ' · engine ' + S.engineId + ' · base ' + MB(S.baseBytes) + ' + parts ' + S.outfitBytes.length + ' parts (' + MB(S.outfitBytes.reduce((a,b)=>a+b,0)) + ')' + '\n' : '') + 'Renderer     WebGL2 · unlit · no relight · no mouse-follow';
    S.stats = { flowSlots: sm && sm.fs ? sm.fs.slots.map((x) => x.slice()) : null, flowPasses: sm && sm.flow ? sm.flow.passes : 0, fps: S.fps, drawCalls: st.drawCalls, passes: st.passes, verts: st.verts, tris: st.tris, k2d: S.k2dBytes, vram: v, mouth: eng.spriteMouth && eng.spriteMouth.st.cur, shape: S.shape, sx: eng.spriteMouth && eng.spriteMouth.st.sx, sy: eng.spriteMouth && eng.spriteMouth.st.sy };
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setSpeed(1);
  S.ready = true;
}
main().catch((e) => { console.error(e); $('err').textContent = String(e && e.stack || e); });
