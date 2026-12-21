var K = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // packages/k2d/player.js
  var player_exports = {};
  __export(player_exports, {
    createPortraitStage: () => createPortraitStage,
    demeanors: () => demeanors,
    expressions: () => expressions,
    loadPortrait: () => loadPortrait,
    motions: () => motions
  });

  // packages/k2d/idle-defaults.json
  var idle_defaults_default = {
    neutral_calm: { sway: 1, lockGaze: false },
    soft_smile: { sway: 0.8, lockGaze: false },
    warm_smile: { sway: 0.75, lockGaze: false },
    bright_grin: { sway: 0.9, lockGaze: false },
    polite_smile: { sway: 0.45, lockGaze: false },
    forced_smile: { sway: 0.3, lockGaze: true },
    forced_calm: { sway: 0.2, lockGaze: true },
    masking_pain: { sway: 0.15, lockGaze: true },
    tight_lipped: { sway: 0.3, lockGaze: true },
    weary_smile: { sway: 0.3, lockGaze: true },
    drained: { sway: 0.15, lockGaze: true },
    hollow_stare: { sway: 0, lockGaze: true },
    numb_blank: { sway: 0.05, lockGaze: true },
    holding_back_tears: { sway: 0.1, lockGaze: true },
    tearful: { sway: 0.2, lockGaze: true },
    quiet_grief: { sway: 0.15, lockGaze: true },
    bitter_smile: { sway: 0.3, lockGaze: true },
    simmering_anger: { sway: 0.15, lockGaze: true },
    cold_fury: { sway: 0.05, lockGaze: true },
    glaring: { sway: 0, lockGaze: true },
    clenched_jaw: { sway: 0.1, lockGaze: true },
    guarded: { sway: 0.2, lockGaze: true },
    wary_side_eye: { sway: 0.1, lockGaze: true },
    suspicious_squint: { sway: 0.15, lockGaze: true },
    nervous_tension: { sway: 0.35, lockGaze: true },
    startled: { sway: 0.1, lockGaze: true },
    panicked: { sway: 0.4, lockGaze: true },
    flustered_blush: { sway: 0.45, lockGaze: true },
    shy_blush: { sway: 0.25, lockGaze: true },
    longing_gaze: { sway: 0.25, lockGaze: true },
    tender_gaze: { sway: 0.4, lockGaze: true },
    smitten_smile: { sway: 0.5, lockGaze: true },
    teasing_smirk: { sway: 0.55, lockGaze: true },
    playful_grin: { sway: 0.9, lockGaze: false },
    wry_smile: { sway: 0.35, lockGaze: true },
    deadpan: { sway: 0.1, lockGaze: true },
    cold_dismissal: { sway: 0.15, lockGaze: true },
    sneering: { sway: 0.3, lockGaze: true },
    lost_in_thought: { sway: 0.2, lockGaze: true },
    distant_gaze: { sway: 0.1, lockGaze: true },
    avoiding_eyes: { sway: 0.2, lockGaze: true },
    downcast: { sway: 0.15, lockGaze: true },
    shocked_wide_eyes: { sway: 0, lockGaze: true },
    stunned_blank: { sway: 0, lockGaze: true },
    disbelief: { sway: 0.25, lockGaze: true }
  };

  // packages/k2d/performance.mjs
  function dialogueTrack({ cues, env, envFps, duration }, seconds) {
    // Keep exact boundary, pause and closure timings. Smooth only the rendered weights.
  const track = cues;
  return () => {
      const time = seconds();
      if (time == null || time < 0 || time >= duration) return null;
      const t = time + 0.02;
      const f = t * envFps, i = Math.floor(f);
      const level = i < env.length - 1 ? env[i] + (env[i + 1] - env[i]) * (f - i) : 0;
      const cue = track.find(([start, end]) => t >= start && t < end);
      return { shape: cue?.[2] ?? "X", level, duration: cue ? cue[1] - cue[0] : 0.12 };
    };
  }
  function driveMouth(mouth, target, cue) {
    const { shape, level, duration } = cue ?? { shape: null, level: 0, duration: 0 };
    const key = shape === "D" && level <= 0.55 && mouth.amp < 0.9 ? "C" : shape;
    mouth.setCueDur(duration);
    mouth.setViseme(key, level);
    target.mouthOpen = key ? mouth.openOf(key) * (0.55 + 0.45 * Math.min(1, Math.max(0, level))) : 0;
  }
  function idleFor(defaults, model, pack, name) {
    const authored = model.expr?.[name];
    return {
      sway: 1,
      lockGaze: false,
      ...defaults[name],
      ...authored && (authored.gazeX != null || authored.gazeY != null) && { lockGaze: true },
      ...model.tune?.idleByExpression?.[name],
      ...authored?.idle,
      ...pack.idleByExpression?.[name]
    };
  }

  // packages/k2d/merge.js
  function readPart(entry) {
    const buf = entry.bytes ?? entry;
    const P = parseK2D(buf);
    if (entry.pose) {
      const standing = entry.pose === "stand";
      P.meta.outfit = entry.outfit;
      P.meta.kind = standing ? "outfit" : "pose";
      P.meta.pose = entry.pose;
      for (const layer of P.meta.layers) {
        layer.pose = standing ? void 0 : entry.pose;
        layer.name = entry.pose + "_" + layer.name;
      }
    }
    return P;
  }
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
    const after = meta.outfitSlot && meta.outfitSlot.insertAfter || "torso_base";
    let at = meta.layers.findIndex((L) => L.name === after) + 1;
    if (at <= 0) at = meta.layers.length;
    const ins = [], behind = [], front = [], outfits = {}, poses = {};
    for (const entry of parts) {
      const buf = entry.bytes ?? entry;
      const P = readPart(entry);
      if (P.meta.kind === "pose")
        poses[P.meta.pose] = {
          hides: P.meta.hides || [],
          outfit: P.meta.outfit,
          label: P.meta.label,
          hand: P.meta.handAnchored || 0.56,
          headGain: P.meta.headGain || 1,
          headRoll: P.meta.headRoll || 0,
          headPitch: P.meta.headPitch || 0,
          headOffsetX: P.meta.headOffsetX || 0,
          headOffsetY: P.meta.headOffsetY || 0,
          posePitch: P.meta.posePitch || 0,
          poseYaw: P.meta.poseYaw || 0,
          poseGazeX: P.meta.poseGazeX || 0,
          poseGazeY: P.meta.poseGazeY || 0,
          order: P.meta.order || (P.meta.pose === "folded" ? 2 : 9),
          bytes: buf.byteLength
        };
      else
        outfits[P.meta.outfit] = {
          label: P.meta.label,
          hides: P.meta.hides || [],
          bytes: buf.byteLength
        };
      if (entry.pose === "stand" && P.meta.standHead && typeof P.meta.standHead === "object") {
        const head = {};
        for (const key of ["headRoll", "headPitch", "headOffsetX", "headOffsetY",
                           "posePitch", "poseYaw", "poseGazeX", "poseGazeY"]) {
          const value = P.meta.standHead[key];
          if (Number.isFinite(value)) head[key] = value;
        }
        outfits[P.meta.outfit].standHead = head;
      }
      for (const L of P.meta.layers) {
        const L2 = Object.assign({}, L, {
          off: L.off + off,
          outfit: P.meta.outfit
        });
        (L.slot === "behindNeck" ? behind : L.slot === "fg" ? front : ins).push(
          L2
        );
      }
      chunks.push(P.payload);
      off += P.payload.byteLength;
    }
    meta.layers.splice(at, 0, ...ins);
    let nk = meta.layers.findIndex((L) => L.name === "\u9996");
    if (nk < 0) nk = at;
    meta.layers.splice(nk, 0, ...behind);
    meta.layers.push(...front);
    meta.layers.forEach((L, i) => {
      L.id = i;
    });
    meta.outfits = outfits;
    meta.poses = poses;
    const js = new TextEncoder().encode(JSON.stringify(meta));
    const out = new Uint8Array(8 + js.byteLength + off);
    out.set([75, 50, 68, 49], 0);
    new DataView(out.buffer).setUint32(4, js.byteLength, true);
    out.set(js, 8);
    let p = 8 + js.byteLength;
    for (const c of chunks) {
      out.set(c, p);
      p += c.byteLength;
    }
    return out.buffer;
  }

  // packages/k2d/vendor/rig_player.js
  var defaultScale = 32 / 15;
  var rad = Math.PI / 180;
  var clamp = (t) => Math.max(0, Math.min(1, t));
  var smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  function sample(rows, t, eased = false) {
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < t) i++;
    const a = rows[i - 1], b = rows[i];
    const u = eased ? smooth(a[0], b[0], t) : clamp((t - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((x, j) => x + (b[j + 1] - x) * u);
  }
  function polygon(c, points) {
    c.moveTo(...points[0]);
    for (const p of points.slice(1)) c.lineTo(...p);
    c.closePath();
  }
  function bounds(points) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const x = Math.min(...xs) - 2, y = Math.min(...ys) - 2;
    return [x, y, Math.max(...xs) - x + 2, Math.max(...ys) - y + 2];
  }
  function cut(part, sources) {
    const [x, y, w, h] = part.rect || bounds(part.poly);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d");
    c.translate(-x, -y);
    if (part.poly) {
      c.beginPath();
      polygon(c, part.poly);
      c.clip();
    }
    if (part.clip) {
      c.beginPath();
      c.rect(...part.clip);
      c.clip();
    }
    sources[part.src](c, part.fg);
    const f = part.fill;
    if (f) {
      c.beginPath();
      for (const poly of f.polys) polygon(c, poly);
      c.clip();
      c.beginPath();
      c.rect(x, y, w, h);
      for (const rect of f.keep || []) c.rect(...rect);
      c.clip("evenodd");
      c.clearRect(x, y, w, h);
      const line = f.line ?? y;
      c.save();
      c.beginPath();
      c.rect(x, line, w, y + h - line);
      c.clip();
      sources[f.src](c);
      c.restore();
      if (f.slope) {
        const edge = ([a, b, k], v) => a + (v - b) * k;
        const [l, r] = f.limit;
        c.beginPath();
        polygon(c, [[edge(l, y), y], [edge(r, y), y], [edge(r, line), line], [edge(l, line), line]]);
        c.clip();
        c.translate(0, line);
        c.scale(1, -1 / f.slope);
        c.translate(0, -line);
        sources[f.src](c);
      }
    }
    if (part.shadow) {
      const [dy, alpha, blur] = part.shadow;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-atop";
      const g = c.createRadialGradient(
        part.bone[1] - x,
        part.bone[2] - y + dy,
        0,
        part.bone[1] - x,
        part.bone[2] - y + dy,
        blur * 10
      );
      g.addColorStop(0, "rgba(0,0,0," + alpha + ")");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    return { canvas, x, y, w, h };
  }
  function bind(part, L, ox, oy, scale) {
    let map;
    if (part.upper || part.bone) L.rigMap = (x, y, out) => {
      map(x / scale - ox, y / scale - oy, out);
      out[0] = (out[0] + ox) * scale;
      out[1] = (out[1] + oy) * scale;
    };
    return (phase, keys) => {
      L.opacity = (part.fade ? smooth(...part.fade, phase) : 1) * (part.out ? 1 - smooth(...part.out, phase) : 1);
      L.hidden = L.opacity <= 3e-3;
      if (L.hidden || !L.rigMap) return;
      const [index, px, py, a, b, len] = part.upper || part.bone;
      const [ex, ey, angle, length] = keys.slice(index * 4, index * 4 + 4);
      if (part.upper) {
        const arc = b * smooth(1, 8, phase);
        map = (x, y, o) => {
          const t = clamp((y - a) / (py - a));
          o[0] = x + (ex - px) * t ** 1.25 + arc * Math.sin(Math.PI * t);
          o[1] = y + (ey - py) * t;
        };
        return;
      }
      const [offset, turn, s, w] = part.adjust ? sample(part.adjust, phase, true) : [0, 0, 1, 1];
      const dist = b * length + offset;
      const tx = ex + Math.sin(angle * rad) * dist, ty = ey + Math.cos(angle * rad) * dist;
      const sa = Math.sin(a * rad), ca = Math.cos(a * rad);
      const st = Math.sin((angle + turn) * rad), ct = Math.cos((angle + turn) * rad);
      const stretch = s * (len ? length / len : 1);
      const warp = part.warp, curl = warp && smooth(warp[0], warp[1], phase);
      map = (x, y, o) => {
        if (curl) {
          const amount = curl * smooth(warp[2], warp[3], y);
          x += amount * warp[6] * smooth(warp[4], warp[5], x);
          y += amount * warp[7];
        }
        const u = ((x - px) * sa + (y - py) * ca) * stretch;
        const v = ((x - px) * ca - (y - py) * sa) * w;
        o[0] = tx + u * st + v * ct;
        o[1] = ty + u * ct - v * st;
      };
    };
  }
  function bindRig(d, coat) {
    const [ox, oy] = d.origin, scale = d.scale ?? defaultScale;
    const states = [d.fromState, d.toState];
    const sources = states.map((state, i) => {
      const layers2 = coat.filter((L) => (L.pose || "stand") === state);
      if (!layers2.length) throw Error("Missing rig state " + state);
      const [dx, dy] = d.offset?.[i] || [0, 0];
      return (c, fg) => {
        for (const L of layers2) if (L.slot === "fg" === !!fg)
          c.drawImage(L.img, L.x / scale - ox - dx, L.y / scale - oy - dy, L.w / scale, L.h / scale);
      };
    });
    const layers = [], updates = [];
    for (const part of d.parts) {
      const { canvas, x, y, w, h } = cut(part, sources);
      const L = {
        name: "rig_" + states.join("_") + "_" + layers.length,
        seq: true,
        hidden: true,
        neckFollow: true,
        path: "\u4E0A\u534A\u8EAB",
        blend: "normal",
        outfit: coat[0].outfit,
        slot: part.slot,
        x: (x + ox) * scale,
        y: (y + oy) * scale,
        w: w * scale,
        h: h * scale,
        img: canvas
      };
      updates.push(bind(part, L, ox, oy, scale));
      layers.push(L);
    }
    const last = d.keys.length - 1;
    const timeline = (d.phases || d.keys.map((_, i) => i)).map((p, i, arr) => [0.45 * i / (arr.length - 1) + 0.55 * p / last, p]);
    const curves = d.keys.map((row, i) => [i, ...row]);
    const backing = d.parts.findIndex(p => p.src === 0 && p.rect?.[2] >= 2000 && !p.poly && !p.fill && !p.upper && !p.bone);
    const cover = d.parts.findIndex(p => p.src === 1 && p.rect?.[2] >= 2000 && !p.poly && !p.fill && !p.upper && !p.bone);
    if (backing >= 0 && cover >= 0 && d.parts[backing].out?.[0] < d.parts[cover].fade?.[1]) {
      updates.push(phase => {
        const finished = d.finish && phase >= d.finish[1];
        if (!finished && layers[cover].opacity < 1) {
          layers[backing].opacity = 1;
          layers[backing].hidden = false;
        }
      });
    }
    return { from: d.fromState, to: d.toState, layers, updates, timeline, curves, finish: d.finish };
  }
  var defaultMotion = {
    duration: 0.25,
    ease: 1.25,
    dipEnd: 0.16,
    swayPeak: 0.4,
    settleStart: 0.628,
    dip: 2.45,
    overshoot: 0.94,
    damping: 2,
    reboundTurns: 0.75,
    counterSway: 1.32,
    shift: 1.55,
    rotation: 245e-5,
    roll: 1.1,
    nod: 0.61
  };
  function fitEndpoints(keys, start, end) {
    const last = keys.length - 1;
    return keys.map((row, i) => row.map((value, col) => {
      const side = ["right", "left"][Math.floor(col / 4)];
      if (!start.joints[side] || !end.joints[side]) return value;
      const delta = (state, index) => {
        const { elbow: [x, y], wrist: [u, v] } = state.joints[side];
        const point = [x, y, Math.atan2(u - x, v - y) * 180 / Math.PI, Math.hypot(u - x, v - y)];
        const diff = point[col % 4] - keys[index][col];
        return col % 4 === 2 ? diff - 360 * Math.round(diff / 360) : diff;
      };
      const t = i / last;
      return value + (1 - t) * delta(start, 0) + t * delta(end, last);
    }));
  }
  function composeRig(template, binding, frame, endpoints) {
    const { v, fromState, toState, tracks, phases } = template;
    const { rest: rest2, ...art } = binding;
    if (v !== 1 || tracks.length < 2 || !rest2.length) throw Error("Invalid motion template");
    const keys = tracks.map((row) => {
      if (row.length !== 4 * rest2.length) throw Error("Rig chain count mismatch");
      return rest2.flatMap(([x, y, angle, length, unit = length], i) => {
        const j = i * 4;
        return [x + row[j] * unit, y + row[j + 1] * unit, angle + row[j + 2], length * row[j + 3]];
      });
    });
    const data = { v, fromState, toState, ...art, keys };
    if (frame) {
      data.scale = frame.scale ?? frame.w / frame.sprite[0];
      data.origin = [frame.x / data.scale, frame.y / data.scale];
    }
    if (endpoints) data.keys = fitEndpoints(keys, ...endpoints);
    if (phases) data.phases = phases.map((p) => p * (keys.length - 1));
    return data;
  }

  // packages/k2d/vendor/split_player.js
  var smooth2 = (a, b, x) => {
    const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return u * u * (3 - 2 * u);
  };
  var sides = ["right", "left"];
  function rest(s) {
    return sides.map((side) => {
      const { elbow: [x, y], wrist: [u, v] } = s.joints[side];
      return [x, y, Math.atan2(u - x, v - y) * 180 / Math.PI, Math.hypot(u - x, v - y)];
    });
  }
  function loadSplit(file, t, states, extra = {}) {
    if (t.v !== 1 || t.split !== 1 || file !== t.fromState + "_" + t.toState + ".json") throw Error("Invalid split rig " + file);
    const A = states[t.fromState], B = states[t.toState], S = states.stand;
    if (A.state !== t.fromState || B.state !== t.toState || S.state !== "stand") throw Error("State mismatch " + file);
    const { partsA = A.parts, partsB = B.parts, ...overrides } = extra;
    const spec = { ...t, ...overrides };
    if (!(spec.motion?.duration > 0) || spec.params?.length !== t.tracks.length || !spec.params.every(Number.isFinite) || spec.layers?.length !== 2 || ![spec.finish, spec.foreBlend, spec.handBlend ?? B.handBlend].every((span) => Array.isArray(span) && span.length === 2 && span[0] < span[1]))
      throw Error("Invalid split timeline " + file);
    return [spec, { ...A, parts: partsA }, { ...B, parts: partsB }, S];
  }
  var bases = /* @__PURE__ */ new WeakMap();
  function installSplit([t, A, B, S], eng, coat, countTexture, applyAlpha, targets) {
    const origin = [-100, 140], data = composeRig(t, { rest: rest(A), origin }, t.authoredSplit ? undefined : eng.model.frame, t.authoredSplit ? undefined : [A, B]);
    const last = data.keys.length - 1;
    const rig = {
      from: A.state,
      to: B.state,
      motion: t.motion,
      timeline: [[0, 0], [1, last]],
      curves: data.keys.map((row, i) => [i, ...row])
    };
    const art = [A, B].map((s) => s.art === "stand" ? S : s);
    for (const s of [A, B]) if (s.art === "stand" && s.state !== "stand") targets[s.state] = { ...s.target };
    const install = (layers) => {
      const release = eng.installSequence(layers, coat[0]);
      const sizes = layers.map((l) => ({ w: l.img.width, h: l.img.height }));
      for (const l of layers) {
        countTexture(l);
        delete l.img;
      }
      return () => {
        release();
        for (const size of sizes) countTexture(size, -1);
      };
    };
    let base = bases.get(eng);
    const moving = art.some((s) => s !== S);
    if (moving && !base) {
      base = bindRig({ ...data, fromState: "stand", toState: S.fill.src, parts: [
        { src: 0, rect: [0, 150, 1152, 1898], fill: { ...S.fill, src: 1 } }
      ] }, coat);
      install(base.layers);
      bases.set(eng, base);
    }
    const pieces = [];
    if (moving) art.forEach((st, i) => {
      for (const p of st.parts) {
        const j = sides.indexOf(p.side), hand = p.kind === "hand", upper = p.kind === "upper";
        const [x, y, a, h] = rest(upper && p.art === "stand" ? S : st)[j];
        const [u, v] = st.joints[p.side].wrist;
        const spec = { src: 0, rect: p.rect, poly: p.poly, fg: p.fg, clip: p.clip };
        if (upper) spec.upper = [j, x, y, p.line ?? (j ? 610 : 506), 0];
        else spec.bone = hand ? [j, ...p.grip ?? [u, v, a], 1] : [j, x, y, a, 0, h];
        if (!upper && !hand) spec.shadow = st.shadow;
        const z = t.layers[i], front = hand && (z.frontUntil != null || z.frontFrom != null);
        for (const slot of front ? [void 0, "fg"] : [void 0]) {
          const r = bindRig({ ...data, fromState: p.art, toState: "stand", parts: [{ ...spec, slot }] }, coat);
          const layer = r.layers[0];
          layer.name = "split_" + rig.from + "_" + rig.to + "_" + pieces.length;
          pieces.push({ layer, update: r.updates[0], i, p, hand, front, slot, z, upper });
        }
      }
    });
    const orders = [];
    for (const z of t.layers) {
      const rank = (o) => (o.upper ? 0 : 10) + (o.p.side === z.top ? 3 : 0) + (o.hand ? 1 : 0);
      const order = [...pieces].sort((x, y) => rank(x) - rank(y));
      orders.push(order);
    }
    const dual = orders[0].some((o, i) => o !== orders[1][i]);
    if (dual) for (const o of pieces) o.alt = { ...o.layer, name: o.layer.name + "_alt" };
    if (moving) rig.release = install([...orders[0].map((o) => o.layer), ...dual ? orders[1].map((o) => o.alt) : []]);
    rig.updatePose = (phase, keys) => {
      const f = phase / last, k = Math.min(last - 1, Math.floor(phase)), u = t.params[k] + (t.params[k + 1] - t.params[k]) * (phase - k);
      const end = smooth2(...t.finish, f), start = 1 - smooth2(0.018, 0.065, f);
      applyAlpha(moving ? { [A.state]: start, [B.state]: end } : { stand: 1 }, A.state, B.state, u);
      if (!moving) return;
      base.updates[0](phase, keys);
      const alpha = 1 - Math.max(start, end);
      base.layers[0].opacity = Math.min(1, alpha * 2.5);
      base.layers[0].hidden = alpha < 3e-3;
      for (const { layer, alt, update, i, p, hand, front, slot, z, upper } of pieces) {
        update(phase, keys);
        const interval = hand ? p.handBlend ?? (t.handBlend ?? art[1].handBlend) : t.foreBlend;
        const blend = smooth2(...interval, f);
        const onTop = z.frontUntil != null ? f <= z.frontUntil : f >= z.frontFrom;
        layer.opacity = alpha * (i ? blend : 1 - blend);
        layer.hidden = layer.opacity < 3e-3 || front && !!slot !== onTop;
        if (alt && f >= t.swap) {
          alt.rigMap = layer.rigMap;
          alt.hidden = layer.hidden;
          alt.opacity = layer.opacity;
          layer.hidden = true;
        }
      }
    };
    return rig;
  }

  // packages/k2d/vendor/actions.js
  function upperMesh(points, frame) {
    if (!points) return null;
    frame ??= { x: 0, y: 0, scale: 1 };
    const scale = frame.scale || frame.w / frame.sprite[0];
    const point = ([x, y]) => [frame.x + x * scale, frame.y + y * scale];
    return {
      neck: point(points.neck),
      left: point(points.shoulderL),
      right: point(points.shoulderR),
      chest: point(points.chest),
      waist: frame.y + points.waistY * scale,
      width: points.shoulderWidth * scale,
      scale,
      amp: points.amp ?? 1
    };
  }
  function actionPlayer({ state, eng, clips: clips2, binding, palmOutfit, palm, applyAlpha, steady, buttons, onExpr }) {
    const defaultMesh = upperMesh(binding?.upperBody, eng.model.frame);
    const meshes = new Map(Object.entries(binding?.outfits || {}).map(([outfit, data]) => [outfit, upperMesh(data.upperBody, eng.model.frame)]));
    const currentMesh = () => meshes.get(state.outfit) ?? defaultMesh;
    const body = eng.head.body;
    let active2;
    const hasPalm = () => !!palm && state.outfit === palmOutfit;
    function available(clip) {
      return clip && clip.requires.every((key) => {
        if (key === "upperBody") return !!currentMesh();
        if (key !== "palmPose" || !hasPalm()) return false;
        return clip.mix !== "parts" || binding.wristLimit > 0 && binding.holdPhase > 0 && Number.isInteger(binding.palmChain);
      });
    }
    function refresh() {
      for (const b of buttons) {
        const name = b.dataset.act;
        b.disabled = !available(clips2.get(name)) || state.pose !== "stand" || !!state.tr;
        b.classList.toggle("on", active2?.name === name);
        b.title = name;
      }
    }
    function releaseExpr() {
      if (!active2.expr) return;
      active2.expr = null;
      onExpr(null);
    }
    function stop() {
      if (!active2) return;
      releaseExpr();
      if (active2.rig) steady();
      active2 = null;
      body.upper = null;
      refresh();
    }
    function play(name, { expr } = {}) {
      const clip = clips2.get(name);
      if (!available(clip) || state.pose !== "stand" || state.tr) return false;
      let rig;
      if (clip.requires.includes("palmPose")) {
        try {
          rig = palm();
        } catch {
          return false;
        }
      }
      stop();
      active2 = { name, clip, rig, t: 0 };
      if (clip.expr && expr !== false) {
        active2.expr = { ...clip.expr, name: expr ?? clip.expr.name };
        onExpr(active2.expr);
      }
      refresh();
      return true;
    }
    function step(dt) {
      if (!active2) return;
      const { clip, rig } = active2;
      const t = active2.t += dt;
      if (t >= clip.duration) return stop();
      if (active2.expr && t >= clip.duration - active2.expr.out) releaseExpr();
      const v = {};
      for (const [key, rows] of Object.entries(clip.curves)) v[key] = sample(rows, t, true)[0];
      if (clip.mix === "add") {
        const mesh = currentMesh();
        body.upper = { mesh, ...v };
        if (v.pitch != null) v.pitch *= mesh.amp;
        if (state.nodT >= 0 && clip.pitchDuringNod != null) v.pitch *= clip.pitchDuringNod;
      } else if (clip.mix === "endpoint") {
        eng.stepTransition({ from: "stand", to: "palm", astra: true, rig }, 0, v.arm, 1, null, applyAlpha);
      } else {
        const phase = binding.holdPhase * v.arm;
        const joints = sample(rig.curves, phase);
        const limit = binding.wristLimit;
        joints[4 * binding.palmChain + 2] += Math.max(-limit, Math.min(limit, v.wrist));
        applyAlpha({}, "stand", "stand", 0);
        for (const update of rig.updates) update(phase, joints);
      }
      return v;
    }
    for (const b of buttons) b.onclick = () => play(b.dataset.act);
    return { play, step, stop, refresh, hasPalm };
  }

  // packages/k2d/pose.js
  const CUT_PRE = 0.10, CUT_CORE = 0.12, CUT_POST = 0.12;
  const CUT_TOTAL = CUT_PRE + CUT_CORE + CUT_POST;
  function commercialCut(from, to, t, applyAlpha) {
    const d = to === "stand" ? -1 : 1;
    const tc = (t - CUT_PRE) / CUT_CORE;
    const mix = sstep(CUT_PRE, CUT_TOTAL, t);
    const alpha = { [from]: 1 - sstep(0.25, 0.8, tc), [to]: sstep(0, 0.5, tc) };
    applyAlpha(alpha, from, to, mix);
    const u = clamp2((t - CUT_PRE - CUT_CORE) / CUT_POST, 0, 1);
    const y = t < CUT_PRE ? -3.5 * Math.sin(t / CUT_PRE * Math.PI / 2)
      : tc < 1 ? -3.5 + 4.75 * sstep(0, 1, tc)
      : 1.25 * (1 - u) ** 2 * Math.cos(u * Math.PI * 1.5);
    const k = Math.sin(Math.PI * clamp2(t / CUT_TOTAL, 0, 1));
    return { mix, y, x: 2.2 * d * k * (1 - 0.3 * sstep(0.5, 1, t / CUT_TOTAL)),
      r: 0.0035 * d * k, nodDeg: 0.875 * k, rollDeg: 2.2 * d * k };
  }
  function poseDriver(engine, outfit, pack, canvas) {
    const { layers, poses, frame } = engine.model;
    const body = engine.head.body;
    const standHead = engine.model.outfits?.[outfit]?.standHead;
    const endpoint = (key) => key === "stand" ? standHead : poses[key];
    const coat = layers.filter((l) => !l.seq && !l.outfitAccessory && l.outfit === outfit).sort((a,b) => Number(a.slot === "behindNeck") - Number(b.slot === "behindNeck"));
    const mesh = upperMesh(
      pack.binding.outfits?.[outfit]?.upperBody ?? pack.binding.upperBody,
      frame
    );
    const targets = {};
    let headGain = 1, roll = 0, pitch = 0, transition, rig;
    function apply(alpha, from, to, mix) {
      const blend = (a, b) => a + (b - a) * mix;
      const target = (key) => blend(targets[from]?.[key] || 0, targets[to]?.[key] || 0);
      const prop = (key, fallback) => blend(endpoint(from)?.[key] ?? fallback, endpoint(to)?.[key] ?? fallback);
      roll = target("tilt");
      pitch = target("pitch") - prop("headPitch", 0) * 0.5;
      body.upper = target("liftPx") ? { mesh, liftPx: target("liftPx") } : null;
      body.poseRoll = prop("headRoll", 0) * Math.PI / 180;
      // Authored offsets use source sprite pixels, independent of preview zoom.
      const scale = frame.scale || frame.w / frame.sprite[0];
      body.headOffsetX = prop("headOffsetX", 0) * scale;
      body.headOffsetY = prop("headOffsetY", 0) * scale;
      body.posePitch = prop("posePitch", 0);
      body.poseYaw = prop("poseYaw", 0);
      body.poseGazeX = prop("poseGazeX", 0);
      body.poseGazeY = prop("poseGazeY", 0);
      // Calibrated standing art already carries a painted jaw edge.
      if (standHead) {
        body.standWeight = blend(from === "stand" ? 1 : 0, to === "stand" ? 1 : 0);
        // Registration moves the hair roots but must not excite the inertia solver.
        body.registration = {
          roll: (standHead.headRoll || 0) * Math.PI / 180 * body.standWeight,
          x: (standHead.headOffsetX || 0) * scale * body.standWeight,
          y: (standHead.headOffsetY || 0) * scale * body.standWeight
        };
      }
      // Follow the dominant artwork, including reversed cuts. Keep outfit visibility intact.
      const visible = (alpha[to] || 0) >= (alpha[from] || 0) ? to : from;
      body.poseHides = visible === "stand" ? undefined : poses[visible]?.hides;
      headGain = prop("headGain", 1);
      engine.user.body = prop("hand", 1);
      for (const layer of layers) {
        if (layer.seq) layer.hidden = true;
        else if (layer.outfit === outfit && !layer.outfitAccessory) {
          layer.opacity = alpha[layer.pose || "stand"] || 0;
          layer.hidden = layer.opacity <= 3e-3;
        }
      }
    }
    function setPose(to, animate = true) {
      if (to !== "stand" && !Object.hasOwn(poses, to))
        throw Error("K2D_BODY " + to);
      const from = current;
      if (animate && from !== to) {
        const { template: t, states, supplement } = pack;
        if (!t || ![from, to].every((k) => k === t.fromState || k === t.toState))
          throw Error("K2D_TEMPLATE " + from + " " + to);
        const file = t.fromState + "_" + t.toState + ".json";
        // Cuts share the episode 1 v23 curve and need no rig slices.
        rig ??= t.cut ? { from: t.fromState, to: t.toState, cut: true } : t.split ? installSplit(
          loadSplit(file, {...t, authoredSplit: pack.authoredSplit}, states, supplement),
          engine,
          coat,
          () => {
          },
          apply,
          targets
        ) : engine.installRig(
          composeRig(
            t,
            pack.binding[file],
            pack.authoredRig ? undefined : frame,
            // Dedicated bone adjustments already encode their endpoints.
            !pack.authoredRig && states?.[t.fromState]?.joints && states?.[t.toState]?.joints && !pack.binding[file].parts.some((p) => p.adjust || p.bone) ? [states[t.fromState], states[t.toState]] : void 0
          ),
          coat,
          () => {
          },
          t.motion
        );
        transition = { from, to, t: 0, astra: true, rig };
      } else {
        transition = void 0;
        apply({ [to]: 1 }, to, to, 1);
      }
      current = to;
    }
    let current = pack.from || pack.pose || "stand";
    setPose(current, false);
    return {
      dispose: () => rig?.release?.(),
      resumeCut(input) {
        // Retrace the same cut on interruption, without snapping to its target.
        if (!standHead || !transition?.rig.cut || !input.template?.cut || input.from !== current) return false;
        const { from, to } = transition;
        if (input.pose !== (current === from ? to : from)) return false;
        current = input.pose;
        transition.reverse = current === from;
        return true;
      },
      setPose,
      step(dt) {
        let motion;
        if (transition) {
          const duration = rig.cut ? CUT_TOTAL : rig.motion.duration;
          const reverse = transition.reverse;
          if (reverse) transition.t = Math.max(0, transition.t - dt);
          motion = engine.stepTransition(
            transition,
            dt,
            reverse ? transition.t : null,
            duration,
            null,
            apply
          );
          if (reverse ? transition.t <= 0 : transition.t >= duration) setPose(current, false);
        }
        const unit = 2 * engine.VIEW.half / Math.max(1, canvas.clientHeight);
        body.xfY = (motion?.y || 0) * unit;
        body.xfX = (motion?.x || 0) * unit;
        body.xfR = motion?.r || 0;
        return {
          headGain,
          gazeX: body.poseGazeX,
          gazeY: body.poseGazeY,
          pitch: pitch - (motion?.nodDeg || 0),
          roll: roll + (motion?.rollDeg || 0)
        };
      }
    };
  }
  function bodyLayers(engine, outfit, decode) {
    const installed = /* @__PURE__ */ new Map();
    const anchor = engine.model.layers.find(
      (l) => l.outfit === outfit && !l.pose && l.slot !== "behindNeck"
    );
    function drop(key) {
      installed.get(key).release();
      installed.delete(key);
      delete engine.model.poses[key];
    }
    return {
      dispose() {
        for (const key of installed.keys()) drop(key);
      },
      async update(bodies, signal) {
        const ready = /* @__PURE__ */ new Map();
        try {
          for (const [pose, encoded] of Object.entries(bodies)) {
            if (pose === "stand" || installed.get(pose)?.encoded === encoded)
              continue;
            const { meta, payload } = readPart({
              pose,
              outfit,
              bytes: decode(encoded)
            });
            ready.set(pose, { meta, encoded });
            for (const layer of meta.layers) {
              layer.outfit = outfit;
              layer.hidden = true;
              const blob = new Blob(
                [payload.subarray(layer.off, layer.off + layer.len)],
                { type: layer.mime || "image/webp" }
              );
              layer.img = await createImageBitmap(
                blob,
                ...layer.sourceRect || []
              );
              if (signal?.aborted) return;
            }
          }
          if (signal?.aborted) return;
          for (const key of installed.keys())
            if (!bodies[key] || ready.has(key)) drop(key);
          for (const [pose, { meta, encoded }] of ready) {
            const remove = engine.installSequence(meta.layers, anchor);
            engine.model.poses[pose] = {
              ...meta,
              hides: meta.hides || [],
              hand: meta.handAnchored || 0.56
            };
            installed.set(pose, {
              encoded,
              release() {
                remove();
                for (const l of meta.layers) l.img.close();
              }
            });
            ready.delete(pose);
          }
        } finally {
          for (const { meta } of ready.values())
            for (const l of meta.layers) l.img?.close();
        }
      }
    };
  }

  // packages/k2d/vendor/k2d-webgl-renderer.js
  var VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
layout(location=1) in vec2 aUV;
uniform vec4 uView;
out vec2 vUV;
void main(){
  vec2 p = vec2((aPos.x - uView.x) * uView.z, -(aPos.y - uView.y) * uView.w);
  vUV = aUV;
  gl_Position = vec4(p, 0.0, 1.0);
}`;
  var FS = `#version 300 es
precision mediump float;
in vec2 vUV;
uniform sampler2D uTex, uNext;
uniform sampler2D uMask;
uniform bool uExcludeGlasses;
uniform vec4 uSel1, uSel2, uTintAlpha, uParams; // params: x=mode y=invFace z=screenSpaceTex w=frame mix
uniform vec2 uRes;
uniform vec4 uJoints[4]; // elbows then wrists, xy = UV, zw = displacement
vec3 armMotion(vec4 elbow, vec4 wrist, float t) {
  vec2 start = elbow.xy + t * elbow.zw;
  vec2 delta = wrist.zw - elbow.zw;
  vec2 axis = wrist.xy + t * wrist.zw - start;
  vec2 side = vec2(-axis.y, axis.x);
  vec2 p = vUV - start;
  vec2 local = vec2(dot(p, axis), dot(p, side)) / dot(axis, axis);
  float radius = length(p - axis * clamp(local.x, 0.0, 1.32));
  vec2 motion = elbow.zw + clamp(local.x, 0.0, 1.4) * delta
    + local.y * vec2(-delta.y, delta.x);
  return vec3(motion, 1.0 - smoothstep(.068, .127, radius));
}
out vec4 o;
void main(){
  vec2 scr = gl_FragCoord.xy / uRes;          // GL screen uv (y up) == mask texture uv
  float mode = uParams.x;
  float alpha = uTintAlpha.a;
  if (mode > 2.5) {                            // face outline ring (cheap 8-tap dilation of face mask)
    float yDown = 1.0 - scr.y;
    float jawBand = smoothstep(uSel1.z, uSel1.w, yDown);
    float c0 = texture(uMask, scr).r;
    float dx = uSel1.x, dy = uSel1.y, d2 = 0.70710678;
    float m = max(max(texture(uMask, scr + vec2(dx,0.)).r, texture(uMask, scr - vec2(dx,0.)).r),
                  max(texture(uMask, scr + vec2(0.,dy)).r, texture(uMask, scr - vec2(0.,dy)).r));
    m = max(m, max(max(texture(uMask, scr + vec2(dx*d2,dy*d2)).r, texture(uMask, scr + vec2(-dx*d2,dy*d2)).r),
                   max(texture(uMask, scr + vec2(dx*d2,-dy*d2)).r, texture(uMask, scr + vec2(-dx*d2,-dy*d2)).r)));
    float ring = smoothstep(0.08, 0.72, m) * (1.0 - smoothstep(0.32, 0.90, c0));
    float a = ring * jawBand * alpha;
    o = vec4(uTintAlpha.rgb * a, a);
    return;
  }
  vec4 c;
  if (uParams.w > 0.0) {
    float t = uParams.w;
    vec3 left = armMotion(uJoints[0], uJoints[2], t);
    vec3 right = armMotion(uJoints[1], uJoints[3], t);
    vec2 flow = mix(right.xy * right.z, left.xy, left.z);
    // Keep joints moving continuously. Shorten the dissolve where fingers change shape.
    float blend = smoothstep(.23, .77, t);
    c = mix(texture(uTex, vUV - t * flow), texture(uNext, vUV + (1.0 - t) * flow), blend);
  } else {
    c = texture(uTex, uParams.z > 0.5 ? scr : vUV);
  }
  c = vec4(c.rgb * uTintAlpha.rgb, c.a);
  if (mode > 1.5) { float a = c.a * alpha; o = vec4(a); return; }   // mask write
  float f = 1.0;
  float s1 = dot(uSel1, vec4(1.0)), s2 = dot(uSel2, vec4(1.0));
  if (s1 > 0.5 || s2 > 0.5 || uParams.y > 0.5 || uExcludeGlasses) {
    vec4 mk = texture(uMask, scr);
    if (s1 > 0.5) f *= dot(mk, uSel1);
    if (s2 > 0.5) f *= dot(mk, uSel2);
    if (uParams.y > 0.5) f *= (1.0 - mk.r);
    if (uExcludeGlasses) f *= (1.0 - mk.a);
  }
  c *= alpha * f;
  if (mode > 0.5) { o = vec4(vec3(1.0 - c.a) + c.rgb, 1.0); return; }  // multiply layer
  o = c;
}`;
  var NONE_MASK = [0, 0, 0, 0];
  var ONE_TINT = [1, 1, 1];
  async function createWebGLRenderer(canvas, opts = {}) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, preserveDrawingBuffer: !!opts.preserveDrawingBuffer });
    if (!gl) throw new Error("WebGL2 unavailable");
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const U = {};
    for (const n of ["uView", "uTex", "uNext", "uJoints", "uMask", "uSel1", "uSel2", "uTintAlpha", "uParams", "uRes", "uExcludeGlasses"]) U[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(U.uTex, 0);
    gl.uniform1i(U.uMask, 1);
    gl.uniform1i(U.uNext, 2);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    const stats = { drawCalls: 0, tris: 0, verts: 0, passes: 0, textures: 0, texBytes: 0, meshes: 0 };
    const tracked = { tex: [], buf: [], vao: [] };
    const tmpCanvas = document.createElement("canvas");
    const tctx = tmpCanvas.getContext("2d", { willReadFrequently: false });
    function uploadSource(tex, source, mip) {
      let src = source;
      if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
        tmpCanvas.width = source.width;
        tmpCanvas.height = source.height;
        tctx.clearRect(0, 0, source.width, source.height);
        tctx.drawImage(source, 0, 0);
        src = tmpCanvas;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    }
    function makeTexture(source, mipmap = true) {
      const w = Math.max(1, source.naturalWidth || source.width || 2);
      const h = Math.max(1, source.naturalHeight || source.height || 2);
      const tex = gl.createTexture();
      uploadSource(tex, source, mipmap);
      tracked.tex.push(tex);
      stats.textures++;
      stats.texBytes += w * h * 4 * (mipmap ? 4 / 3 : 1);
      return { tex, w, h, mip: mipmap };
    }
    function updateTexture(t, source) {
      uploadSource(t.tex, source, t.mip);
    }
    function makeMesh(pos, uv, idx) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      tracked.vao.push(vao);
      tracked.buf.push(posBuf, uvBuf, idxBuf);
      stats.meshes++;
      return { pos, uv, idx, vao, posBuf, uvBuf, idxBuf, count: idx.length, nv: pos.length >> 1 };
    }
    function gridMesh(L, cell, maxDiv = 0) {
      const effCell = maxDiv > 0 ? Math.max(cell, Math.ceil(Math.max(L.w, L.h) / maxDiv)) : cell;
      const nx = Math.max(2, Math.ceil(L.w / effCell));
      const ny = Math.max(2, Math.ceil(L.h / effCell));
      const n = (nx + 1) * (ny + 1);
      const rest2 = new Float32Array(n * 2), uv = new Float32Array(n * 2), idx = [];
      for (let j = 0, k = 0; j <= ny; j++) {
        for (let i = 0; i <= nx; i++, k++) {
          rest2[k * 2] = L.x + L.w * i / nx;
          rest2[k * 2 + 1] = L.y + L.h * j / ny;
          uv[k * 2] = i / nx;
          uv[k * 2 + 1] = j / ny;
          if (i < nx && j < ny) idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
        }
      }
      const m = makeMesh(new Float32Array(n * 2), uv, new Uint16Array(idx));
      m.rest = rest2;
      m.n = n;
      return m;
    }
    function stripMesh(maxVerts) {
      const m = makeMesh(new Float32Array(maxVerts * 2), new Float32Array(maxVerts * 2), new Uint16Array(maxVerts * 3));
      m.count = 0;
      return m;
    }
    function uploadPos(mesh) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos);
    }
    function stagePos(mesh, nFloats) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos, 0, nFloats || mesh.pos.length);
      return 0;
    }
    function uploadAll(mesh, nv, ni) {
      mesh.nv = nv;
      mesh.count = ni;
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos, 0, nv * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.uv, 0, nv * 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
      gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, mesh.idx, 0, ni);
    }
    const mk = (w, h, c) => {
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      c(cv.getContext("2d"));
      return cv;
    };
    const WHITE = makeTexture(mk(2, 2, (x) => {
      x.fillStyle = "#fff";
      x.fillRect(0, 0, 2, 2);
    }), false);
    const GLOSS_TEX = makeTexture(mk(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 3, 32, 32, 28);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.68, "rgba(255,255,255,0.95)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }), false);
    const fsQuad = makeMesh(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]));
    const outlineQuad = makeMesh(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]));
    const blackTex = makeTexture(mk(2, 2, (x) => {
    }), false);
    let rtW = 0, rtH = 0;
    const maskTex = gl.createTexture(), layerTex = gl.createTexture();
    const maskFbo = gl.createFramebuffer(), layerFbo = gl.createFramebuffer();
    function initRT(t, f, w, h) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    }
    function resizeTargets(w, h) {
      w = Math.max(2, w | 0);
      h = Math.max(2, h | 0);
      if (w === rtW && h === rtH) return;
      rtW = w;
      rtH = h;
      initRT(maskTex, maskFbo, w, h);
      initRT(layerTex, layerFbo, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const layerBind = { tex: layerTex, w: 0, h: 0 };
    let currentView = [0, 0, 1, 1];
    let inLayer = false, curBlend = "";
    const frame = { drawCalls: 0, tris: 0, verts: 0, passes: 0 };
    function setBlend(b) {
      if (b === curBlend) return;
      curBlend = b;
      if (b === "premul") {
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else if (b === "multiply") {
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE);
      } else if (b === "add") {
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE);
      } else if (b === "max") {
        gl.blendEquation(gl.MAX);
        gl.blendFunc(gl.ONE, gl.ONE);
      }
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, blackTex.tex);
    gl.activeTexture(gl.TEXTURE0);
    function issue(mesh, tex, view4, sel1, sel2, tint, alpha, mode, invFace, scrTex, next, mix, joints, excludeGlasses = false) {
      if (next && joints) {
        gl.uniform4fv(U.uJoints, joints);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, next.tex);
      }
      gl.uniform4fv(U.uView, view4);
      gl.uniform4fv(U.uSel1, sel1);
      gl.uniform4fv(U.uSel2, sel2);
      gl.uniform4f(U.uTintAlpha, tint[0], tint[1], tint[2], alpha);
      gl.uniform1i(U.uExcludeGlasses, excludeGlasses ? 1 : 0);
      gl.uniform4f(U.uParams, mode, invFace, scrTex ? 1 : 0, next && joints ? mix : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex.tex);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      frame.drawCalls++;
      frame.tris += mesh.count / 3;
      frame.verts += mesh.nv;
    }
    function bindMask(on) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, on ? maskTex : blackTex.tex);
    }
    function beginFrame(view4) {
      resizeTargets(canvas.width, canvas.height);
      currentView = view4;
      frame.drawCalls = frame.tris = frame.verts = 0;
      frame.passes = 1;
      gl.uniform2f(U.uRes, rtW, rtH);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, rtW, rtH);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      curBlend = "";
    }
    function beginMaskPass() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, maskFbo);
      gl.viewport(0, 0, rtW, rtH);
      gl.colorMask(true, true, true, true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      bindMask(false);
      setBlend("max");
      frame.passes++;
    }
    function drawMask(channel, mesh, tex, alpha) {
      if (!mesh || mesh.count <= 0 || alpha <= 3e-3) return;
      gl.colorMask(channel === 0, channel === 1, channel === 2, channel === 3);
      issue(mesh, tex, currentView, NONE_MASK, NONE_MASK, ONE_TINT, alpha, 2, 0, false);
    }
    function endMaskPass() {
      gl.colorMask(true, true, true, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, rtW, rtH);
      bindMask(true);
    }
    function drawMesh(mesh, tex, alpha, o = {}) {
      if (!mesh || mesh.count <= 0 || alpha <= 3e-3) return;
      const sel1 = inLayer ? NONE_MASK : o.sel1 || NONE_MASK;
      const sel2 = inLayer ? NONE_MASK : o.sel2 || NONE_MASK;
      const multiply = !!o.multiply;
      setBlend(inLayer ? "add" : multiply ? "multiply" : "premul");
      issue(mesh, tex, o.view || currentView, sel1, sel2, o.tint || ONE_TINT, alpha, multiply && !inLayer ? 1 : 0, !inLayer && o.excludeFace ? 1 : 0, !!o.scrTex, o.nextTex, o.frameMix, o.armFlow, !inLayer && o.excludeGlasses);
      if (api.wire && mesh !== fsQuad && !o.scrTex) wireList.push(mesh);
    }
    const wireList = [];
    function lineIdx(mesh) {
      if (mesh.lineBuf && mesh.lineFor === mesh.count) return mesh.lineBuf;
      const t = mesh.idx, n = mesh.count, a = new Uint16Array(n * 2);
      for (let i = 0, j = 0; i < n; i += 3) {
        a[j++] = t[i];
        a[j++] = t[i + 1];
        a[j++] = t[i + 1];
        a[j++] = t[i + 2];
        a[j++] = t[i + 2];
        a[j++] = t[i];
      }
      mesh.lineBuf = mesh.lineBuf || gl.createBuffer();
      mesh.lineFor = n;
      mesh.lineN = a.length;
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.lineBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
      return mesh.lineBuf;
    }
    function drawWire() {
      setBlend("premul");
      gl.uniform4fv(U.uView, currentView);
      gl.uniform4fv(U.uSel1, NONE_MASK);
      gl.uniform4fv(U.uSel2, NONE_MASK);
      gl.uniform4f(U.uTintAlpha, 0.45, 0.95, 1, 0.2);
      gl.uniform1i(U.uExcludeGlasses, 0);
      gl.uniform4f(U.uParams, 0, 0, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, WHITE.tex);
      for (const m of wireList) {
        const lb = lineIdx(m);
        gl.bindVertexArray(m.vao);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lb);
        gl.drawElements(gl.LINES, m.lineN, gl.UNSIGNED_SHORT, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idxBuf);
        gl.bindVertexArray(null);
      }
      wireList.length = 0;
    }
    function drawFaceOutline(ink, alpha, strokePx, j0, j1, ndcBox = null) {
      if (alpha <= 4e-3 || strokePx <= 0.1 || inLayer) return;
      let q = fsQuad;
      if (ndcBox) {
        const p = outlineQuad.pos;
        p[0] = ndcBox[0];
        p[1] = ndcBox[1];
        p[2] = ndcBox[2];
        p[3] = ndcBox[1];
        p[4] = ndcBox[0];
        p[5] = ndcBox[3];
        p[6] = ndcBox[2];
        p[7] = ndcBox[3];
        uploadPos(outlineQuad);
        q = outlineQuad;
      }
      setBlend("premul");
      issue(q, WHITE, [0, 0, 1, 1], [strokePx / rtW, strokePx / rtH, j0, j1], NONE_MASK, ink || [0.22, 0.18, 0.17], alpha, 3, 0, false);
    }
    function makeLayer(drawFn, sel1, sel2, alpha = 1) {
      if (alpha <= 3e-3) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, layerFbo);
      gl.viewport(0, 0, rtW, rtH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      frame.passes++;
      inLayer = true;
      drawFn();
      inLayer = false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, rtW, rtH);
      drawMesh(fsQuad, layerBind, alpha, { sel1, sel2, view: [0, 0, 1, 1], scrTex: true });
    }
    function endFrame() {
      if (api.wire && wireList.length) drawWire();
      else wireList.length = 0;
      gl.bindVertexArray(null);
      stats.drawCalls = frame.drawCalls;
      stats.tris = frame.tris;
      stats.verts = frame.verts;
      stats.passes = frame.passes;
    }
    function releasePart({ mesh, tex }) {
      const drop = (list, x) => list.splice(list.indexOf(x), 1);
      for (const b of [mesh.posBuf, mesh.uvBuf, mesh.idxBuf]) {
        gl.deleteBuffer(b);
        drop(tracked.buf, b);
      }
      gl.deleteVertexArray(mesh.vao);
      drop(tracked.vao, mesh.vao);
      gl.deleteTexture(tex.tex);
      drop(tracked.tex, tex.tex);
      stats.meshes--;
      stats.textures--;
      stats.texBytes -= tex.w * tex.h * 4 * (tex.mip ? 4 / 3 : 1);
    }
    function dispose() {
      for (const t of tracked.tex) gl.deleteTexture(t);
      for (const b of tracked.buf) gl.deleteBuffer(b);
      for (const v of tracked.vao) gl.deleteVertexArray(v);
      gl.deleteTexture(maskTex);
      gl.deleteTexture(layerTex);
      gl.deleteFramebuffer(maskFbo);
      gl.deleteFramebuffer(layerFbo);
      gl.deleteProgram(prog);
    }
    const api = {
      wire: false,
      gl,
      stats,
      adapterInfo: { vendor: "webgl2", architecture: "lite" },
      releasePart,
      WHITE,
      GLOSS_TEX,
      makeTexture,
      updateTexture,
      makeMesh,
      gridMesh,
      stripMesh,
      uploadPos,
      uploadAll,
      stagePos,
      beginFrame,
      beginMaskPass,
      drawMask,
      endMaskPass,
      drawMesh,
      drawFaceOutline,
      makeLayer,
      // relighting removed in the lite runtime:
      beginGbufPass: () => false,
      drawGbufMesh() {
      },
      endGbufPass() {
      },
      setRelightMaps() {
      },
      setRelightBg() {
      },
      hasRelightMaps: () => false,
      endFrame,
      resizeTargets,
      dispose
    };
    return api;
  }

  // packages/k2d/vendor/head3d_k2d.js
  var clamp2 = (v, a, b) => Math.min(b, Math.max(a, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var sstep = (a, b, v) => {
    const t = clamp2((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;
  var smoother = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  function createHead3D(model, layers, tune, q = new URLSearchParams()) {
    const FACE_ROWS = model.curves.face;
    const HX = FACE_ROWS.cx;
    const FACE_TOP = FACE_ROWS.y0;
    const FACE_H = FACE_ROWS.R.length;
    const CHIN_Y = FACE_TOP + FACE_H - 1;
    const R0 = Math.max(...FACE_ROWS.R);
    const S = FACE_H / 1056;
    const fy = (refY) => FACE_TOP + (refY - 111) / 1056 * FACE_H;
    const eyeMidY = model.curves.eyeR && model.curves.eyeL ? 0.5 * (model.curves.eyeR.iris[1] + model.curves.eyeL.iris[1]) : fy(778);
    const PY = eyeMidY + 0.04 * FACE_H;
    const CHIN_X = typeof FACE_ROWS.chinX === "number" ? FACE_ROWS.chinX : HX;
    const PIV = [CHIN_X, CHIN_Y - 0.025 * FACE_H];
    const BODY_PIVOT = typeof model.bodyPivotY === "number" ? model.bodyPivotY : 0;
    const BODY_BOTTOM = BODY_PIVOT || model.yMax || (model.size ? model.size[1] : CHIN_Y + 1.2 * FACE_H);
    const LEG_BAND = BODY_PIVOT ? Math.max(1, model.legBand || 420) : 0;
    const BODY_SPAN = Math.max(200 * S, BODY_BOTTOM - CHIN_Y);
    const EDGE_BAND = 44 * S;
    const initCr = Math.cos((model.headRestRoll || 0) * DEG);
    const initSr = Math.sin((model.headRestRoll || 0) * DEG);
    const pose = {
      sinY: 0,
      cosY: 1,
      sinP: 0,
      cosP: 1,
      sr: initSr,
      cr: initCr,
      clumpC1: initCr,
      clumpS1: initSr,
      hairC1: initCr,
      hairS1: initSr,
      neckCr: 1,
      neckSr: 0,
      ox: 0,
      oy: 0,
      down: 0,
      tiltT: 0,
      restRoll: (model.headRestRoll || 0) * DEG,
      headRollDelta: 0,
      anchorDx: 0,
      anchorDy: 0
    };
    const body = {
      breath: 0,
      sway: 0,
      roll: 0,
      cr: 1,
      sr: 0,
      act: 0,
      tw: 0,
      sh: 0,
      sv: 0,
      sx: null,
      rv: 0,
      rx: null,
      tv: 0,
      hb: 0,
      bounceY: 0,
      bounceV: 0,
      hemPhi: 0,
      hemW: 0
    };
    const knots = (pts) => (y) => {
      if (y <= pts[0][0]) return pts[0][1];
      for (let i = 1; i < pts.length; i++) {
        if (y <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], sstep(pts[i - 1][0], pts[i][0], y));
      }
      return pts[pts.length - 1][1];
    };
    const MP = model.pitch || {};
    const PITCH = {
      top: q.has("pTop") ? +q.get("pTop") : typeof MP.top === "number" ? MP.top : 0,
      upK: q.has("pUpK") ? +q.get("pUpK") : typeof MP.upK === "number" ? MP.upK : 1.3,
      downK: q.has("pDownK") ? +q.get("pDownK") : typeof MP.downK === "number" ? MP.downK : 1.35,
      chinUp: q.has("pChin") ? +q.get("pChin") : typeof MP.chinUp === "number" ? MP.chinUp : 0.35,
      jawUpZ: typeof MP.jawUpZ === "number" ? MP.jawUpZ : -0.75,
      cheekUpZ: typeof MP.cheekUpZ === "number" ? MP.cheekUpZ : -0.6
    };
    const FD = {
      a: q.has("fdA") ? +q.get("fdA") : 0.5,
      b: q.has("fdB") ? +q.get("fdB") : 0.72,
      k: q.has("fdK") ? +q.get("fdK") : 0.8,
      g: q.has("fdG") ? +q.get("fdG") : 0.14,
      s: q.has("fdS") ? +q.get("fdS") : 0.25
    };
    const TILT_K = q.has("tiltK") ? +q.get("tiltK") : 0.6;
    const TILT_Y0 = CHIN_Y;
    let z0pFn = null;
    const sampleRow = (arr, y) => {
      const f = clamp2(y - FACE_ROWS.y0, 0, arr.length - 1);
      const i = Math.min(Math.floor(f), arr.length - 2);
      return Math.max(lerp(arr[i], arr[i + 1], f - i) - EDGE_BAND, 6 * S);
    };
    const hasAsymR = Array.isArray(FACE_ROWS.RL) && Array.isArray(FACE_ROWS.RR);
    const y880 = fy(880), y1167 = CHIN_Y, y600 = fy(600), y760 = fy(760), y980 = fy(980), y1120 = fy(1120), y960 = fy(960);
    const SKIN = {
      R: (y) => sampleRow(FACE_ROWS.R, y),
      RL: hasAsymR ? (y) => sampleRow(FACE_ROWS.RL, y) : null,
      RR: hasAsymR ? (y) => sampleRow(FACE_ROWS.RR, y) : null,
      R_side: hasAsymR ? (y, dx) => lerp(sampleRow(FACE_ROWS.RL, y), sampleRow(FACE_ROWS.RR, y), sstep(-0.35 * R0, 0.35 * R0, dx)) : null,
      Zc: knots([
        [FACE_TOP, 0],
        [fy(300), 0.8 * R0],
        [fy(582), 1.02 * R0],
        [fy(820), 0.98 * R0],
        [fy(945), 1.15 * R0],
        [fy(1020), 1 * R0],
        [CHIN_Y, 0.8 * R0]
      ]),
      Z0: (y) => 0.8 * R0 * Math.pow(clamp2((y - y880) / Math.max(1, y1167 - y880), 0, 1), 1.3),
      Z0P: (y) => (z0pFn || (z0pFn = knots([
        [fy(586), 0],
        [fy(745), PITCH.cheekUpZ * R0],
        [fy(871), PITCH.jawUpZ * R0],
        [fy(1019), 0],
        [CHIN_Y, PITCH.chinUp * R0]
      ])))(y),
      Z0D: knots([[fy(745), 0], [y880, 0.1 * R0], [y980, 0.85 * R0], [CHIN_Y, 0.95 * R0]]),
      Z0D2: knots([[y600, 0], [fy(745), FD.a * R0], [y880, FD.b * R0], [y980, 0.85 * R0], [CHIN_Y, 0.95 * R0]]),
      crown: true,
      band: EDGE_BAND,
      k: 1,
      bulge: (y) => (typeof model.cheekBulge === "number" ? model.cheekBulge : 1) * (0.17 + 0.1 * Math.exp(-(((y - y960) / (170 * S)) ** 2)))
    };
    const SHADE = Object.assign({}, SKIN, { Z0P: (y) => 0.85 * SKIN.Zc(y), Z0D: null });
    const crown = (r) => (y) => {
      const y300 = fy(300), span = 262 * S;
      return y < y300 ? r * Math.sqrt(Math.max(0.04, 1 - ((y300 - y) / span) ** 2)) : r;
    };
    const zero = () => 0;
    const shell = (rMul, zc, k) => ({
      R: crown(rMul * R0),
      Zc: (y) => zc * R0 * sstep(fy(40), fy(420), y),
      Z0: zero,
      band: 0,
      k,
      bulge: () => 0.1
    });
    const HAT_L = (() => {
      const a = layers.filter((L) => L.path === "\u982D/\u5E3D\u5B50");
      if (!Array.isArray(model.hatParts) || a.length < 2) return a[0];
      const b = a.filter((L) => L.name === "\u5E3D\u5B50" || model.hatParts.includes(L.name));
      if (b.length < 2) return a[0];
      const y0 = Math.min(...b.map((L) => L.y)), y1 = Math.max(...b.map((L) => L.y + L.h));
      return { y: y0, h: y1 - y0 };
    })();
    const HD = (() => {
      const d = q.has("hatDome") ? +q.get("hatDome") ? {} : null : model.hatDome === true ? {} : model.hatDome || null;
      if (!d || !HAT_L) return null;
      const num = (k, def) => q.has("hd_" + k) ? +q.get("hd_" + k) : typeof d[k] === "number" ? d[k] : def;
      const o = {
        top: num("top", 0.12),
        brim: num("brim", 1),
        upTop: num("upTop", 0.6),
        upBrim: num("upBrim", 0.95),
        yawTop: num("yawTop", 0.3),
        yawBrim: num("yawBrim", 0.78),
        p: num("p", 1.8)
      };
      o.y0 = HAT_L.y;
      o.h = Math.max(1, HAT_L.h * num("at", 0.75));
      o.f = (y) => 1 - Math.pow(1 - clamp2((y - o.y0) / o.h, 0, 1), o.p);
      return o;
    })();
    const y40 = fy(40), y620 = fy(620);
    const backZ = Array.isArray(model.backShellZ) ? model.backShellZ : [-0.22, -0.46];
    const SHELL = {
      bangs: shell(1.091, 1.1, 1),
      side: shell(1.26, 1.1, 0.2),
      cap: shell(1.26, -0.1, 1),
      back1: shell(1.26, -0.3, 1),
      back2: shell(1.26, -0.5, 1),
      bun: shell(1.26, -0.25, 1),
      clumpFront: { R: () => 1.587 * R0, Zc: (y) => lerp(0.55, 0.9, sstep(y40, y620, y)) * R0, Z0: zero, band: 0, k: 1, bulge: () => 0.08 },
      clumpBack: { R: () => 1.686 * R0, Zc: (y) => lerp(backZ[0], backZ[1], sstep(y40, y620, y)) * R0, Z0: zero, band: 0, k: 1, bulge: () => 0.08 },
      accessory: { R: () => 1.62 * R0, Zc: (y) => lerp(0.7, 1.05, sstep(y40, y620, y)) * R0, Z0: zero, band: 0, k: 1, bulge: () => 0.08 },
      hat: HD ? {
        R: () => 2.38 * R0,
        Zc: (y) => lerp(HD.yawTop, HD.yawBrim, HD.f(y)) * R0,
        Z0: zero,
        band: 0,
        k: 1,
        bulge: () => 0.05,
        ZP: (y) => {
          const f = HD.f(y);
          return lerp(lerp(HD.top, HD.brim, f), lerp(HD.upTop, HD.upBrim, f), sstep(-0.07, 0.07, pose.sinP)) * R0;
        }
      } : { R: () => 2.38 * R0, Zc: () => 0.5 * R0, Z0: zero, band: 0, k: 1, bulge: () => 0.05 }
    };
    function pitchY(y, z1) {
      if (pose.down > 0 && z1 < 0) z1 = 0;
      const topDrop = pose.down * PITCH.top * FACE_H * (1 - sstep(FACE_TOP, FACE_TOP + 0.3 * FACE_H, y));
      return PY + (y - PY) * pose.cosP - z1 * pose.sinP + topDrop;
    }
    const isTrue3D = model.head3dMode === "true3d";
    const yMid3D = eyeMidY + 0.08 * FACE_H;
    const fLens = 8.8 * R0;
    const zMaxFace = 0.62 * R0;
    const tmp3D = [0, 0, 0];
    function faceDepth3D(x, y) {
      const dx = x - HX;
      const Rskull = 1.22 * (R0 + EDGE_BAND);
      const u = clamp2(dx / Math.max(Rskull, 8 * S), -1, 1);
      const v = clamp2((y - yMid3D) / Math.max(1, 0.78 * FACE_H), -1, 1);
      const horiz = Math.cos(Math.PI * 0.5 * u);
      const vert = 0.72 + 0.28 * Math.cos(Math.PI * 0.5 * v);
      return zMaxFace * tune.depth * horiz * vert;
    }
    function project3DPoint(x, y, z0, out) {
      const x0 = x - HX;
      const y0 = y - PY;
      const x1 = x0 * pose.cosY + z0 * pose.sinY;
      const z1 = -x0 * pose.sinY + z0 * pose.cosY;
      const y2 = y0 * pose.cosP - z1 * pose.sinP;
      const z2 = y0 * pose.sinP + z1 * pose.cosP;
      const persp = fLens / Math.max(fLens * 0.4, fLens - (z2 - z0));
      out[0] = HX + x1 * persp - pose.anchorDx;
      out[1] = PY + y2 * persp - pose.anchorDy;
    }
    function surfMap(Sh, x, y, out) {
      if (isTrue3D) {
        let z02;
        let px = x;
        let py = y;
        if (Sh === SKIN || Sh === SHADE) {
          z02 = faceDepth3D(x, y);
        } else if (Sh === SHELL.clumpBack || Sh === SHELL.back1 || Sh === SHELL.back2 || Sh === SHELL.cap || Sh === SHELL.bun) {
          const dx2 = x - HX;
          const u2 = clamp2(dx2 / (1.85 * R0), -1, 1);
          const skullW = 1 - sstep(CHIN_Y - 0.14 * FACE_H, CHIN_Y + 0.48 * FACE_H, y);
          const crownW = 1 - sstep(FACE_TOP - 0.18 * FACE_H, eyeMidY, y);
          const zSkull = -0.44 * R0 * tune.depth * (0.42 + 0.58 * Math.cos(Math.PI * 0.5 * u2));
          const zDrape = -0.24 * R0 * tune.depth * (0.45 + 0.55 * Math.cos(Math.PI * 0.5 * u2));
          z02 = lerp(zDrape, zSkull, skullW);
          if (pose.down > 1e-3 && crownW > 1e-3) {
            const dLift = crownW * pose.down * tune.depth;
            py -= 0.075 * R0 * dLift;
            px = HX + dx2 * (1 + 0.024 * dLift);
          }
        } else {
          const dx2 = x - HX;
          const absDx = Math.abs(dx2);
          const fz = faceDepth3D(x, y);
          const u2 = clamp2(dx2 / (1.68 * R0), -1, 1);
          const v = clamp2((y - yMid3D) / Math.max(1, 0.78 * FACE_H), -1, 1);
          const headVertW = 1 - sstep(CHIN_Y - 0.04 * FACE_H, CHIN_Y + 0.56 * FACE_H, y);
          const bangsReliefW = sstep(FACE_TOP - 0.16 * FACE_H, eyeMidY, y);
          const topCrownW = 1 - sstep(FACE_TOP - 0.22 * FACE_H, FACE_TOP + 0.22 * FACE_H, y);
          const outerZHead = (0.1 + 0.34 * Math.cos(Math.PI * 0.5 * u2) * (0.45 + 0.55 * Math.cos(Math.PI * 0.5 * v))) * R0 * tune.depth;
          const outerZDrape = (0.16 + 0.18 * Math.cos(Math.PI * 0.5 * u2)) * R0 * tune.depth;
          const outerZ = lerp(outerZDrape, outerZHead, headVertW);
          const innerW = 1 - sstep(0.72 * R0, 1.34 * R0, absDx);
          const frontFaceZ = fz + lerp(-0.18, 0.13, bangsReliefW) * R0 * tune.depth;
          z02 = lerp(outerZ, frontFaceZ, innerW);
          const sideFrac = sstep(0.48 * R0, 1.12 * R0, absDx);
          let farAmt = 0;
          if (sideFrac > 1e-3 && Math.abs(pose.sinY) > 1e-4) {
            const prod = dx2 * pose.sinY / Math.max(R0, 1);
            if (prod > 0) {
              farAmt = clamp2(prod, 0, 1) * sideFrac * headVertW;
              px -= Math.sign(dx2) * 0.095 * R0 * farAmt;
              z02 -= 0.12 * R0 * tune.depth * farAmt;
            } else {
              const nearAmt = clamp2(-prod, 0, 1) * sideFrac;
              z02 += 0.1 * R0 * tune.depth * nearAmt * lerp(0.55, 1, headVertW);
            }
          }
          if (Sh === SHELL.accessory) {
            z02 += 0.068 * R0 * tune.depth * (1 - 0.85 * farAmt);
          }
          if (pose.down > 1e-3 && topCrownW > 1e-3) {
            const dLift = topCrownW * pose.down * tune.depth;
            py -= 0.065 * R0 * dLift;
            z02 -= 0.24 * R0 * dLift;
          }
        }
        project3DPoint(px, py, z02, out);
        return;
      }
      const dx = x - HX;
      const R = Sh.R_side ? Sh.R_side(y, dx) : Sh.R(y);
      const u = clamp2(dx / R, -1, 1), over = dx - u * R;
      const sY = pose.sinY, as = Math.abs(sY), sg = sY < 0 ? -1 : 1, us = u * sg;
      const z0 = Sh.Z0(y) * Sh.k * tune.depth;
      let A = (Sh.Zc(y) - Sh.Z0(y)) * Sh.k * tune.depth;
      const lim = Math.min(0.8 * R / (1.5 * Math.max(as, 1e-4)), 1.2 * R);
      if (A > lim) A = lim;
      else if (A < -lim) A = -lim;
      const bell = 1 - Math.pow(Math.abs(u), 1.5);
      const z = z0 + A * bell;
      const near = Math.pow((1 - us) / 2, 1.5), far = ((1 + us) / 2) ** 2;
      let zP = z, fdG = 0;
      if (Sh.Z0P) {
        let e = pose.down > 0 && Sh.Z0D ? Sh.Z0D(y) : Sh.Z0P(y);
        if (tune.faceDown > 0 && pose.down > 0 && Sh.Z0D && Sh.Z0D2) {
          const fw = sstep(y600, y760, y) * (1 - sstep(y980, y1120, y)) * far;
          const asF = 0.5 * Math.tanh(as / FD.s) / Math.tanh(0.5 / FD.s);
          e = lerp(e, Sh.Z0D2(y), Math.min(tune.faceDown, 1)) + tune.faceDown * FD.k * R0 * asF * fw;
          fdG = tune.faceDown * FD.g * -pose.sinP * fw * asF;
        }
        e *= tune.depth;
        const Ap = clamp2(Sh.Zc(y) * tune.depth - e, -1.2 * R, Math.max(1.2 * R, A));
        zP = e + Ap * bell;
      }
      if (Sh.ZP) zP = Sh.ZP(y) * Sh.k * tune.depth * bell;
      const topW = Sh.crown ? 1 - sstep(FACE_TOP + 0.06 * FACE_H, FACE_TOP + 0.41 * FACE_H, y) : 0;
      const crownX = sg * as * R0 * topW * 0.2;
      out[0] = HX + u * R + over + z * sY + sg * (R + Sh.band) * ((1 - pose.cosY) * near + Sh.bulge(y) * as * far * (1 - topW) + fdG * (1 - topW)) + crownX + pose.tiltT * (y - TILT_Y0);
      out[1] = pitchY(y, zP * pose.cosY);
    }
    function rotMap(x, y, z, out) {
      const dx = x - HX;
      out[0] = HX + dx * pose.cosY + z * pose.sinY + pose.tiltT * (y - TILT_Y0);
      out[1] = pitchY(y, z * pose.cosY * (pose.sinP > 0 ? PITCH.upK : PITCH.downK));
    }
    function headPose(out) {
      const rx = out[0] - PIV[0], ry = out[1] - PIV[1];
      out[0] = PIV[0] + rx * pose.cr - ry * pose.sr + pose.ox;
      out[1] = PIV[1] + rx * pose.sr + ry * pose.cr + pose.oy;
    }
    const waistY = model.waistY || CHIN_Y + 0.45 * BODY_SPAN;
    function bodyT(x, y, out) {
      const k = clamp2((BODY_BOTTOM - y) / Math.max(1, BODY_SPAN), 0, 1.3);
      const dx = x - HX, dy = y - BODY_BOTTOM;
      let cr = body.cr, sr = body.sr;
      if (LEG_BAND && dy > 0) {
        const a = body.roll * (1 - sstep(0, LEG_BAND, dy));
        cr = Math.cos(a);
        sr = Math.sin(a);
      }
      const sx = body.sway * 0.18 * S * Math.min(k, 1) + (body.xfX || 0) * Math.min(k, 1);
      const bounceLift = body.bounceY * Math.min(k, 1) + (body.xfY || 0) * Math.min(k, 1);
      const upper = body.upper;
      const breath = body.breath * (1 - (upper?.idleDamp || 0));
      const breathLift = breath * 6 * S * k;
      out[0] = HX + dx * cr - dy * sr + sx + dx * 3e-3 * breath * k;
      out[1] = BODY_BOTTOM + dx * sr + dy * cr - breathLift - body.act * S * Math.min(k, 1) - bounceLift - body.sh * S * Math.min(Math.abs(dx) / (600 * S), 1) * Math.min(k, 1) * 0.5;
      if (upper && y < upper.mesh.waist) {
        const { neck, left, right, chest, waist, width } = upper.mesh;
        const shoulder = x < neck[0] ? left : right;
        const outer = sstep(width * 0.09, Math.abs(shoulder[0] - neck[0]), Math.abs(x - neck[0]));
        const band = sstep(neck[1] - width * 0.16, shoulder[1], y);
        const fade = 1 - sstep(chest[1], waist, y);
        const torso = fade * sstep(neck[1] - width * 0.08, chest[1], y);
        const { scale, amp } = upper.mesh;
        if (upper.liftPx) {
          const reach = Math.abs(shoulder[0] - neck[0]);
          const sleeve = sstep(0.22 * reach, 0.84 * reach, Math.abs(x - neck[0])) * sstep(neck[1] - 0.2 * width, shoulder[1] - 0.06 * width, y) * (1 - sstep(chest[1] + 0.06 * width, waist, y));
          const lift = upper.liftPx * scale * amp * sleeve;
          out[1] -= lift;
          out[0] += (x < neck[0] ? 1 : -1) * 0.14 * lift;
        }
        out[1] -= amp * width * ((upper.shoulder || 0) * outer * band * fade + (upper.chest || 0) * torso);
        out[0] += (x - chest[0]) * (upper.expand || 0) * torso * amp;
      }
    }
    function dressHemT(x, y, out) {
      bodyT(x, y, out);
      const hemT = clamp2((y - waistY) / Math.max(1, BODY_BOTTOM - waistY), 0, 1);
      if (hemT > 1e-3) {
        const w2 = hemT * hemT;
        const sideU = clamp2((x - HX) / Math.max(1, 1.6 * R0), -1.5, 1.5);
        out[0] += body.hemPhi * (BODY_BOTTOM - waistY) * 0.14 * w2;
        out[1] += Math.abs(body.hemPhi) * (BODY_BOTTOM - waistY) * 0.018 * w2 * Math.abs(sideU);
      }
    }
    const FIT_Z = 0.75 * R0;
    const MOUTH_ROUND = (q.has("mRound") ? +q.get("mRound") : 0.75) * R0;
    const EYE_XZ = (q.has("eyeXz") ? +q.get("eyeXz") : 0.154) * R0;
    const MOUTH_LEAD_FIT = q.has("mLead") ? +q.get("mLead") : 0.077;
    function makeGroup(ax, ay, z, zx, zPitch, opt) {
      if (isTrue3D) {
        const zRel = typeof z === "number" ? clamp2(z / Math.max(R0, 1), 0.3, 1.3) : 1;
        const g2 = { ax, ay, p: [0, 0], J: [1, 0, 0, 1], sx: 1, sy: 1 };
        const p0 = [0, 0], px1 = [0, 0], py1 = [0, 0];
        const eps = 6 * S;
        const sampleZ = (x, y) => {
          const base = faceDepth3D(x, y);
          const extra = opt && opt.isNose ? 0.18 * R0 * tune.depth : 0.03 * R0 * tune.depth * clamp2(zRel - 0.65, -0.2, 0.35);
          return base + extra;
        };
        g2.update = () => {
          const zc = sampleZ(ax, ay);
          project3DPoint(ax, ay, zc, p0);
          project3DPoint(ax + eps, ay, sampleZ(ax + eps, ay), px1);
          project3DPoint(ax, ay + eps, sampleZ(ax, ay + eps), py1);
          g2.p[0] = p0[0];
          g2.p[1] = p0[1];
          const j00 = (px1[0] - p0[0]) / eps;
          const j10 = (px1[1] - p0[1]) / eps;
          const j01 = (py1[0] - p0[0]) / eps;
          const j11 = (py1[1] - p0[1]) / eps;
          g2.J[0] = clamp2(j00, 0.55, 1.25);
          g2.J[1] = j01 * 0.45;
          g2.J[2] = j10 * 0.45;
          g2.J[3] = clamp2(j11, 0.65, 1.2);
          g2.sx = g2.J[0];
          g2.sy = g2.J[3];
        };
        g2.apply = (x, y, out) => {
          const lx = x - ax, ly = y - ay;
          out[0] = g2.p[0] + g2.J[0] * lx + g2.J[1] * ly;
          out[1] = g2.p[1] + g2.J[2] * lx + g2.J[3] * ly;
          headPose(out);
        };
        return g2;
      }
      const g = {
        ax,
        ay,
        p: [0, 0],
        sx: 1,
        sy: 1,
        sh: 0,
        A: 0,
        Q: 0,
        qk: 0,
        ql: 0,
        mb: 0,
        aw: opt && opt.aw || 1,
        px: opt && typeof opt.px === "number" ? opt.px : ax
      };
      const side = ax < HX - 20 * S ? -1 : ax > HX + 20 * S ? 1 : 0;
      g.update = () => {
        if (typeof z === "number") {
          rotMap(ax, ay, z * tune.depth, g.p);
          if (opt && opt.lead) {
            g.p[0] += z * tune.depth * (typeof opt.leadFit === "number" ? lerp(opt.lead, opt.leadFit, clamp2(tune.mouthFit, 0, 1)) : opt.lead) * tune.solid * pose.sinY;
          }
          if (opt && opt.xz && tune.eyeFit > 0) g.p[0] += opt.xz * tune.eyeFit * tune.depth * pose.sinY;
        } else {
          surfMap(z, ax, ay, g.p);
        }
        if (zPitch) g.p[1] = pitchY(ay, zPitch * tune.depth * pose.cosY * (pose.sinP > 0 ? 1 : PITCH.downK));
        if (opt && opt.fit && tune.faceFit > 0) {
          g.p[1] = lerp(g.p[1], pitchY(ay, opt.fit[pose.sinP > 0 ? 0 : 1] * tune.depth * pose.cosY * (pose.sinP > 0 ? 1 : PITCH.downK)), Math.min(tune.faceFit, 1));
        }
        g.sx = Math.max(0.35, pose.cosY - zx * side * pose.sinY);
        g.sy = pose.cosP;
        if (opt && opt.mouthPitch) {
          const ms = Math.max(0.5, 1 - tune.mouthDownSize * Math.max(0, -pose.sinP));
          g.sx *= ms;
          g.sy *= ms;
          g.mb = tune.mouthPitchBend * pose.sinP * opt.mouthPitch;
        }
        g.sh = 0.25 * pose.sinY * pose.sinP;
        g.A = opt && opt.asym ? clamp2(opt.asym * tune.solid * pose.sinY, -0.7 * g.sx, 0.7 * g.sx) : 0;
        if (opt && typeof opt.pxR === "number") g.px = pose.sinY > 0 ? opt.pxR : opt.px;
        g.qk = opt && opt.round ? clamp2(tune.mouthFit, 0, 1) : 0;
        g.Q = g.qk > 0 ? tune.solid * pose.sinY / (2 * opt.round) : 0;
        g.ql = 0.3 * g.sx / Math.max(Math.abs(g.Q), 1e-9);
      };
      g.apply = (x, y, out) => {
        const lx = x - ax, ly = y - ay;
        let bx = 0;
        if (g.A) {
          const la = x - g.px;
          bx = g.A * la * la / Math.sqrt(la * la + g.aw * g.aw);
        }
        if (g.qk > 0) {
          const la = Math.abs(x - g.px), l2 = Math.min(la, g.ql);
          bx = lerp(bx, g.Q * l2 * (2 * la - l2), g.qk);
        }
        out[0] = g.p[0] + g.sx * lx - bx + pose.tiltT * ly;
        out[1] = g.p[1] + g.sh * lx + g.sy * ly;
        if (g.mb) {
          const u = lx / opt.mouthPitch;
          out[1] += g.mb * u * u;
        }
        headPose(out);
      };
      return g;
    }
    const tmpEar = [0, 0];
    function earDeform(x, y, out) {
      if (isTrue3D) {
        const sgn2 = x < HX ? -1 : 1;
        const Rf2 = (sgn2 < 0 && SKIN.RL ? SKIN.RL(y) : sgn2 > 0 && SKIN.RR ? SKIN.RR(y) : SKIN.R(y)) + EDGE_BAND;
        const xe2 = HX + sgn2 * Rf2;
        const pinnaT = clamp2((Math.abs(x - HX) - Rf2) / Math.max(24 * S, 0.42 * R0), 0, 1);
        const tuck = sstep(0, 0.34, sgn2 * pose.sinY);
        const expose = sstep(0, 0.34, -sgn2 * pose.sinY);
        let px = x;
        if (tuck > 1e-3 && pinnaT > 1e-3) {
          px = lerp(x, xe2 + (x - xe2) * 0.62, tuck * pinnaT);
        } else if (expose > 1e-3 && pinnaT > 1e-3) {
          px = x + sgn2 * 0.055 * R0 * expose * pinnaT;
        }
        const pitchBack = 0.1 * R0 * tune.depth * Math.abs(pose.sinP) * (0.35 + 0.65 * pinnaT);
        const zEar = faceDepth3D(xe2, y) - (0.16 * tuck + 0.22 * tuck * pinnaT + 0.08 * expose * pinnaT) * R0 * tune.depth - pitchBack;
        project3DPoint(px, y, zEar, out);
        headPose(out);
        return;
      }
      const sgn = x < HX ? -1 : 1;
      const Rf = (sgn < 0 && SKIN.RL ? SKIN.RL(y) : sgn > 0 && SKIN.RR ? SKIN.RR(y) : SKIN.R(y)) + EDGE_BAND;
      const xe = HX + sgn * Rf;
      surfMap(SKIN, xe, y, tmpEar);
      const tl = pose.tiltT * (y - TILT_Y0);
      const D = tmpEar[0] - xe - tl, as = Math.abs(pose.sinY);
      if (sgn * pose.sinY > 0) out[0] = x + D - sgn * 150 * S * clamp2(as / 0.42, 0, 1) + tl;
      else out[0] = x + D * lerp(1, 0.25, clamp2((Math.abs(x - HX) - Rf) / (80 * S), 0, 1)) + tl;
      out[1] = pitchY(y, -0.79 * R0 * pose.cosY);
      headPose(out);
    }
    const tmpPose = [0, 0];
    const hairPoseY0 = CHIN_Y - 0.11 * FACE_H, hairPoseY1 = CHIN_Y + 0.41 * FACE_H;
    const clumpPoseY0 = CHIN_Y + 0.09 * FACE_H, clumpPoseY1 = CHIN_Y + 0.55 * FACE_H;
    function hairPose(x, y, out) {
      const h = sstep(hairPoseY0, hairPoseY1, y) * 0.8;
      let ca, sa;
      if (y <= hairPoseY0 || Math.abs(pose.headRollDelta) < 1e-4) {
        ca = pose.cr;
        sa = pose.sr;
      } else if (y >= hairPoseY1) {
        ca = pose.hairC1;
        sa = pose.hairS1;
      } else {
        const a = pose.restRoll + pose.headRollDelta * (1 - h) + body.roll;
        ca = Math.cos(a);
        sa = Math.sin(a);
      }
      const rx = out[0] - PIV[0], ry = out[1] - PIV[1];
      bodyT(x, y, tmpPose);
      out[0] = PIV[0] + rx * ca - ry * sa + lerp(pose.ox, tmpPose[0] - x, h);
      out[1] = PIV[1] + rx * sa + ry * ca + lerp(pose.oy, tmpPose[1] - y, h);
    }
    function clumpPose(x, y, out) {
      const h = sstep(clumpPoseY0, clumpPoseY1, y) * 0.7;
      let ca, sa;
      if (y <= clumpPoseY0 || Math.abs(pose.headRollDelta) < 1e-4) {
        ca = pose.cr;
        sa = pose.sr;
      } else if (y >= clumpPoseY1) {
        ca = pose.clumpC1;
        sa = pose.clumpS1;
      } else {
        const a = pose.restRoll + pose.headRollDelta * (1 - h) + body.roll;
        ca = Math.cos(a);
        sa = Math.sin(a);
      }
      const rx = out[0] - PIV[0], ry = out[1] - PIV[1];
      bodyT(x, y, tmpPose);
      out[0] = PIV[0] + rx * ca - ry * sa + lerp(pose.ox, tmpPose[0] - x, h);
      out[1] = PIV[1] + rx * sa + ry * ca + lerp(pose.oy, tmpPose[1] - y, h);
    }
    const SAFE_N = 36;
    const safeEnv = new Float32Array(SAFE_N).fill(1);
    let safeEnvReport = null;
    const lastClamp = { rawYaw: 0, rawPitch: 0, safeYaw: 0, safePitch: 0, effYawDeg: 0, effPitchDeg: 0, clamped: false };
    function evaluatePoseInvariants(yawDeg, pitchDeg) {
      const yaw = yawDeg / 30 * tune.yawMax * DEG;
      const pitch = pitchDeg / 25 * (pitchDeg > 0 ? tune.upMax : tune.downMax) * DEG;
      const saved = {
        sinY: pose.sinY,
        cosY: pose.cosY,
        sinP: pose.sinP,
        cosP: pose.cosP,
        tiltT: pose.tiltT,
        down: pose.down,
        anchorDx: pose.anchorDx,
        anchorDy: pose.anchorDy
      };
      pose.sinY = Math.sin(yaw);
      pose.cosY = Math.cos(yaw);
      pose.sinP = Math.sin(pitch);
      pose.cosP = Math.cos(pitch);
      pose.tiltT = tune.headTilt * TILT_K * pose.sinP * pose.sinY;
      pose.down = clamp2(-pitchDeg / 25 * tune.downMax / 31, 0, 1);
      pose.anchorDx = 0;
      pose.anchorDy = 0;
      if (isTrue3D) {
        const zN = faceDepth3D(PIV[0], PIV[1]) * 0.45;
        project3DPoint(PIV[0], PIV[1], zN, tmpPose);
        pose.anchorDx = (tmpPose[0] - PIV[0]) * 0.42;
        pose.anchorDy = (tmpPose[1] - PIV[1]) * 0.42;
      }
      const pA = [0, 0], pB = [0, 0], pMid = [0, 0];
      const mapSkin = (x, y, o) => surfMap(SKIN, x, y, o);
      const mapFeat = (x, y, zMul, o, isNose = false) => {
        if (isTrue3D) {
          const z = faceDepth3D(x, y) + (isNose ? 0.18 * R0 * tune.depth : 0.02 * R0 * tune.depth);
          project3DPoint(x, y, z, o);
        } else {
          rotMap(x, y, zMul * R0 * tune.depth, o);
        }
      };
      const eR = model.curves.eyeR, eL = model.curves.eyeL, mC = model.curves.mouth;
      const eyeY = 0.5 * (eR.iris[1] + eL.iris[1]);
      const rlEye = (SKIN.RL ? SKIN.RL(eyeY) : SKIN.R(eyeY)) + EDGE_BAND;
      const rrEye = (SKIN.RR ? SKIN.RR(eyeY) : SKIN.R(eyeY)) + EDGE_BAND;
      const restMarginL = eR.xa - (HX - rlEye);
      const restMarginR = HX + rrEye - eL.xb;
      const restEyeRW = Math.max(1, eR.xb - eR.xa);
      const restEyeLW = Math.max(1, eL.xb - eL.xa);
      mapSkin(HX - rlEye, eyeY, pA);
      mapSkin(HX + rrEye, eyeY, pB);
      mapSkin(HX, eyeY, pMid);
      const eyeROut = [0, 0], eyeLOut = [0, 0], eyeRIn = [0, 0], eyeLIn = [0, 0];
      const mapEyeCorner = (ec, side, xCorner, out) => {
        const ax = ec.iris[0], ay = ec.iris[1];
        if (isTrue3D) {
          const zc = faceDepth3D(ax, ay) + 0.03 * R0 * tune.depth * 0.25;
          const p02 = [0, 0], px1 = [0, 0];
          const h = 6 * S;
          project3DPoint(ax, ay, zc, p02);
          project3DPoint(ax + h, ay, faceDepth3D(ax + h, ay) + 0.03 * R0 * tune.depth * 0.25, px1);
          const j00 = clamp2((px1[0] - p02[0]) / h, 0.55, 1.25);
          const j10 = (px1[1] - p02[1]) / h * 0.45;
          out[0] = p02[0] + j00 * (xCorner - ax);
          out[1] = p02[1] + j10 * (xCorner - ax);
        } else {
          const p02 = [0, 0];
          rotMap(ax, ay, 0.9 * R0 * tune.depth, p02);
          if (tune.eyeFit > 0) p02[0] += EYE_XZ * tune.eyeFit * tune.depth * pose.sinY;
          const sx = Math.max(0.35, pose.cosY - 0.5 * side * pose.sinY);
          out[0] = p02[0] + sx * (xCorner - ax);
          out[1] = p02[1] + 0.25 * pose.sinY * pose.sinP * (xCorner - ax);
        }
      };
      mapEyeCorner(eR, -1, eR.xa, eyeROut);
      mapEyeCorner(eR, -1, eR.xb, eyeRIn);
      mapEyeCorner(eL, 1, eL.xa, eyeLIn);
      mapEyeCorner(eL, 1, eL.xb, eyeLOut);
      const irisR = [0, 0], irisL = [0, 0];
      mapEyeCorner(eR, -1, eR.iris[0], irisR);
      mapEyeCorner(eL, 1, eL.iris[0], irisL);
      const curMarginL = eyeROut[0] - pA[0];
      const curMarginR = pB[0] - eyeLOut[0];
      const eyeRW = (eyeRIn[0] - eyeROut[0]) / restEyeRW;
      const eyeLW = (eyeLOut[0] - eyeLIn[0]) / restEyeLW;
      const eyeWMinRatio = Math.min(eyeRW, eyeLW);
      const eyeWMaxRatio = Math.max(eyeRW, eyeLW);
      const eyeMarginOk = isTrue3D ? curMarginL >= Math.max(restMarginL * 0.56, 0.04 * R0) && curMarginR >= Math.max(restMarginR * 0.56, 0.04 * R0) && eyeWMinRatio >= 0.76 && eyeWMaxRatio <= 1.15 : irisR[0] - pA[0] >= 0.14 * R0 && pB[0] - irisL[0] >= 0.14 * R0 && eyeWMinRatio >= 0.52;
      const noseX = model.noseSpec && typeof model.noseSpec.ax === "number" ? model.noseSpec.ax : HX;
      const noseY = eyeY + 0.14 * FACE_H;
      const mouthX = mC ? 0.5 * (mC.xa + mC.xb) : HX;
      const mouthY = mC ? 0.5 * (mC.Y[0] + mC.Y[mC.Y.length - 1]) : eyeY + 0.28 * FACE_H;
      const pNose = [0, 0], pMouth = [0, 0], pMouthL = [0, 0], pMouthR = [0, 0], pChin = [0, 0], pJawL = [0, 0], pJawR = [0, 0];
      mapFeat(noseX, noseY, 1, pNose, true);
      mapFeat(mouthX, mouthY, 0.9, pMouth);
      mapFeat(mC ? mC.xa : HX - 0.18 * R0, mouthY, 0.9, pMouthL);
      mapFeat(mC ? mC.xb : HX + 0.18 * R0, mouthY, 0.9, pMouthR);
      mapSkin(CHIN_X, CHIN_Y, pChin);
      const jawY = lerp(mouthY, CHIN_Y, 0.35);
      const rlMouth = (SKIN.RL ? SKIN.RL(mouthY) : SKIN.R(mouthY)) + EDGE_BAND;
      const rrMouth = (SKIN.RR ? SKIN.RR(mouthY) : SKIN.R(mouthY)) + EDGE_BAND;
      const pCheekML = [0, 0], pCheekMR = [0, 0];
      mapSkin(HX - rlMouth, mouthY, pCheekML);
      mapSkin(HX + rrMouth, mouthY, pCheekMR);
      const rlJaw = (SKIN.RL ? SKIN.RL(jawY) : SKIN.R(jawY)) + EDGE_BAND;
      const rrJaw = (SKIN.RR ? SKIN.RR(jawY) : SKIN.R(jawY)) + EDGE_BAND;
      mapSkin(HX - rlJaw, jawY, pJawL);
      mapSkin(HX + rrJaw, jawY, pJawR);
      const noseOk = pNose[0] > pA[0] + 0.2 * R0 && pNose[0] < pB[0] - 0.2 * R0 && pNose[0] > eyeROut[0] + 0.06 * R0 && pNose[0] < eyeLOut[0] - 0.06 * R0;
      const restEyeMouth = Math.max(1, mouthY - eyeY);
      const restMouthChin = Math.max(1, CHIN_Y - mouthY);
      const curEyeY = 0.5 * (eyeRIn[1] + eyeLIn[1]);
      const eyeMouthRatio = (pMouth[1] - curEyeY) / restEyeMouth;
      const mouthChinRatio = (pChin[1] - pMouth[1]) / restMouthChin;
      const spacingOk = eyeMouthRatio >= 0.78 && eyeMouthRatio <= 1.22 && mouthChinRatio >= 0.72;
      const restChinDrop = Math.max(1, CHIN_Y - jawY);
      const curChinDrop = pChin[1] - Math.max(pJawL[1], pJawR[1]);
      const restJawW = rlJaw + rrJaw;
      const restFaceH = Math.max(1, CHIN_Y - eyeY);
      const curJawW = pJawR[0] - pJawL[0];
      const curFaceH = Math.max(1, pChin[1] - curEyeY);
      const aspectRatio = curJawW / curFaceH / (restJawW / restFaceH);
      const restMcAng = Math.atan2(CHIN_X - mouthX, Math.max(1, CHIN_Y - mouthY));
      const curMcAng = Math.atan2(pChin[0] - pMouth[0], Math.max(1, pChin[1] - pMouth[1]));
      const chinSkewDeg = Math.abs(curMcAng - restMcAng) / DEG;
      const restMouthMarginL = (mC ? mC.xa : HX - 0.18 * R0) - (HX - rlMouth);
      const restMouthMarginR = HX + rrMouth - (mC ? mC.xb : HX + 0.18 * R0);
      const mouthMarginOk = !isTrue3D || pMouthL[0] - pCheekML[0] >= Math.max(restMouthMarginL * 0.66, 0.08 * R0) && pCheekMR[0] - pMouthR[0] >= Math.max(restMouthMarginR * 0.66, 0.08 * R0);
      const restChinPos = (CHIN_X - (HX - rlJaw)) / Math.max(1, restJawW);
      const curChinPos = (pChin[0] - pJawL[0]) / Math.max(1, curJawW);
      const chinAlignOk = !isTrue3D || chinSkewDeg <= 5.2 && Math.abs(curChinPos - restChinPos) <= 0.08 && mouthMarginOk;
      const chinOk = curChinDrop / restChinDrop >= (isTrue3D ? 0.6 : 0.45) && aspectRatio >= 0.82 && aspectRatio <= (isTrue3D ? 1.16 : 1.22) && chinAlignOk;
      const restSym = rlEye / Math.max(rrEye, 1);
      const curSym = Math.max(1, pMid[0] - pA[0]) / Math.max(1, pB[0] - pMid[0]);
      const symRatio = curSym / Math.max(0.25, restSym);
      const symOk = isTrue3D ? curSym >= 0.48 && curSym <= 2.08 && symRatio >= 0.66 && symRatio <= 1.72 : curSym >= 0.34 && curSym <= 2.95 && symRatio >= 0.4 && symRatio <= 2.5;
      let minJac = 1e9, maxKappa = 1, maxSigma = 1, minSigma = 1e9;
      const eps = 6 * S;
      const p0 = [0, 0], px = [0, 0], py = [0, 0];
      for (let iy = 0; iy < 6; iy++) {
        const y = lerp(FACE_TOP + 0.22 * FACE_H, CHIN_Y - 0.08 * FACE_H, iy / 5);
        const rL = SKIN.RL ? SKIN.RL(y) : SKIN.R(y);
        const rR = SKIN.RR ? SKIN.RR(y) : SKIN.R(y);
        for (let ix = 0; ix < 7; ix++) {
          const u = -0.88 + 1.76 * (ix / 6);
          const x = HX + u * (u < 0 ? rL : rR);
          mapSkin(x, y, p0);
          mapSkin(x + eps, y, px);
          mapSkin(x, y + eps, py);
          const j00 = (px[0] - p0[0]) / eps, j10 = (px[1] - p0[1]) / eps;
          const j01 = (py[0] - p0[0]) / eps, j11 = (py[1] - p0[1]) / eps;
          const det = j00 * j11 - j01 * j10;
          if (det < minJac) minJac = det;
          const frob2 = j00 * j00 + j01 * j01 + j10 * j10 + j11 * j11;
          const sPlus = Math.sqrt(Math.max(0, frob2 + 2 * det));
          const sMinus = Math.sqrt(Math.max(0, frob2 - 2 * det));
          const sMax = 0.5 * (sPlus + sMinus);
          const sMin = Math.max(1e-4, 0.5 * (sPlus - sMinus));
          if (sMax > maxSigma) maxSigma = sMax;
          if (sMin < minSigma) minSigma = sMin;
          if (Math.abs(u) <= 0.62) {
            const kappa = sMax / sMin;
            if (kappa > maxKappa) maxKappa = kappa;
          }
        }
      }
      const minJacLim = isTrue3D ? 0.62 : 0.34;
      const maxKappaLim = isTrue3D ? 1.38 : 1.95;
      const jacOk = isTrue3D ? minJac >= minJacLim && maxKappa <= maxKappaLim && maxSigma <= 1.19 && minSigma >= 0.72 : minJac >= minJacLim && maxKappa <= maxKappaLim;
      const baseYawEst = Math.atan2(rlEye - rrEye, rlEye + rrEye) / DEG * 1.45;
      const dYaw = yaw / DEG;
      const effYaw = baseYawEst + dYaw;
      const effPitch = pitch / DEG;
      const pitchBudget = effPitch < 0 ? 19.5 : 13.5;
      const budgetOk = !isTrue3D || Math.hypot(effYaw / 26.5, effPitch / pitchBudget) <= 1 && Math.hypot(dYaw / 17.5, effPitch / pitchBudget) <= 1;
      Object.assign(pose, saved);
      return {
        ok: eyeMarginOk && noseOk && spacingOk && chinOk && symOk && jacOk && budgetOk,
        eyeMarginOk,
        noseOk,
        spacingOk,
        chinOk,
        chinAlignOk,
        symOk,
        jacOk,
        budgetOk,
        minJac: +minJac.toFixed(3),
        maxKappa: +maxKappa.toFixed(3),
        maxSigma: +maxSigma.toFixed(3),
        minSigma: +minSigma.toFixed(3),
        eyeWMax: +eyeWMaxRatio.toFixed(3),
        aspectRatio: +aspectRatio.toFixed(3),
        chinSkewDeg: +chinSkewDeg.toFixed(2),
        curSym: +curSym.toFixed(3),
        symRatio: +symRatio.toFixed(3),
        baseYawEst: +baseYawEst.toFixed(1)
      };
    }
    function solveSafeEnvelope() {
      if (model.autoSafeEnvelope === false) {
        safeEnv.fill(1);
        safeEnvReport = { enabled: false };
        return;
      }
      const raw = new Float32Array(SAFE_N);
      for (let i = 0; i < SAFE_N; i++) {
        const ang = i / SAFE_N * TAU;
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const rBox = Math.min(1 / Math.max(Math.abs(dx), 1e-4), 1 / Math.max(Math.abs(dy), 1e-4));
        let lo = 0, hi = rBox;
        for (let it = 0; it < 13; it++) {
          const mid = 0.5 * (lo + hi);
          const res = evaluatePoseInvariants(dx * mid * 30, dy * mid * 25);
          if (res.ok) lo = mid;
          else hi = mid;
        }
        raw[i] = clamp2(lo * 0.95, 0.2, rBox);
      }
      for (let i = 0; i < SAFE_N; i++) {
        const a = raw[(i - 2 + SAFE_N) % SAFE_N];
        const b = raw[(i - 1 + SAFE_N) % SAFE_N];
        const c = raw[i];
        const d = raw[(i + 1) % SAFE_N];
        const e = raw[(i + 2) % SAFE_N];
        safeEnv[i] = Math.min(c, 0.12 * a + 0.22 * b + 0.32 * c + 0.22 * d + 0.12 * e);
      }
      const at = (angDeg) => {
        const f = (angDeg % 360 + 360) % 360 / 360 * SAFE_N;
        const i0 = Math.floor(f) % SAFE_N, i1 = (i0 + 1) % SAFE_N;
        return lerp(safeEnv[i0], safeEnv[i1], f - Math.floor(f));
      };
      const diagR = Math.SQRT1_2;
      const probe0 = evaluatePoseInvariants(0, 0);
      safeEnvReport = {
        enabled: true,
        mode: isTrue3D ? "true3d" : "surfMap",
        detectedBaseYawDeg: probe0.baseYawEst,
        cardinalDeg: {
          left: +(-at(180) * tune.yawMax).toFixed(1),
          right: +(at(0) * tune.yawMax).toFixed(1),
          up: +(at(90) * tune.upMax).toFixed(1),
          down: +(-at(270) * tune.downMax).toFixed(1)
        },
        cornersDeg: {
          UL: [+(-at(135) * diagR * tune.yawMax).toFixed(1), +(at(135) * diagR * tune.upMax).toFixed(1)],
          UR: [+(at(45) * diagR * tune.yawMax).toFixed(1), +(at(45) * diagR * tune.upMax).toFixed(1)],
          DL: [+(-at(225) * diagR * tune.yawMax).toFixed(1), +(-at(225) * diagR * tune.downMax).toFixed(1)],
          DR: [+(at(315) * diagR * tune.yawMax).toFixed(1), +(-at(315) * diagR * tune.downMax).toFixed(1)]
        },
        polar: Array.from(safeEnv, (v) => +v.toFixed(3))
      };
    }
    function clampPoseToSafeEnvelope(yawDeg, pitchDeg) {
      if (model.autoSafeEnvelope === false) return [yawDeg, pitchDeg];
      const nx = yawDeg / 30, ny = pitchDeg / 25;
      const r = Math.hypot(nx, ny);
      if (r < 1e-4) return [yawDeg, pitchDeg];
      const ang = (Math.atan2(ny, nx) % TAU + TAU) % TAU;
      const f = ang / TAU * SAFE_N;
      const i0 = Math.floor(f) % SAFE_N, i1 = (i0 + 1) % SAFE_N;
      const rMax = lerp(safeEnv[i0], safeEnv[i1], f - Math.floor(f));
      const knee = rMax * 0.78;
      const rSafe = r <= knee ? r : knee + (rMax - knee) * Math.tanh((r - knee) / Math.max(0.05, rMax - knee));
      const sc = rSafe / r;
      return [yawDeg * sc, pitchDeg * sc];
    }
    solveSafeEnvelope();
    // Preserve the authored rest angle. Ease only further travel toward that side.
    function withPoseAngle(dynamic, degrees, limit) {
      if (!degrees) return dynamic;
      const base = degrees * DEG;
      if (base * dynamic <= 0) return base + dynamic;
      const room = Math.max(3, limit - Math.abs(degrees)) * DEG;
      return base + room * Math.tanh(dynamic / room);
    }
    function updateHeadPose(yawDeg, pitchDeg, rollDeg, idle, timeMs, dt, F, userBody) {
      const [safeYawDeg, safePitchDeg] = clampPoseToSafeEnvelope(yawDeg, pitchDeg);
      const bm = tune.bodyMove * userBody;
      const bm1 = Math.min(bm, 1);
      const bp = timeMs * 18e-4;
      const breath = idle ? typeof F._actingBreath === "number" ? F._actingBreath : Math.sin(bp + 0.45 * bm1 * Math.sin(bp)) : 0;
      body.breath = (breath * 0.5 + 0.5) * (1 + 0.25 * bm1) * userBody;
      body.sh = idle ? (breath * 0.5 + 0.5) * 3.2 * bm : 0;
      body.hb = idle ? Math.sin(bp - 0.5 * bm1 + 0.45 * bm1 * Math.sin(bp - 0.5 * bm1)) * userBody : 0;
      const swayT = F.bodyX * 46 + safeYawDeg * 0.55 + (idle ? Math.sin(timeMs * 7e-4) * 4 * userBody : 0);
      const rollT = F.roll * DEG * 0.12 + F.bodyX * 0.02;
      const twT = Math.sin(safeYawDeg / 30 * tune.yawMax * DEG) * 0.1 * bm;
      if (body.sx === null || bm <= 0) {
        body.sx = swayT;
        body.rx = rollT;
        body.tw = twT;
        body.sv = body.rv = body.tv = 0;
      } else if (dt > 1e-5) {
        const om = TAU * 1.5, d = 0.62;
        const nS = Math.max(1, Math.ceil(dt / (1 / 240))), hS = dt / nS;
        for (let i = 0; i < nS; i++) {
          body.sv += (om * om * (swayT - body.sx) - 2 * d * om * body.sv) * hS;
          body.sx += body.sv * hS;
          body.rv += (om * om * (rollT - body.rx) - 2 * d * om * body.rv) * hS;
          body.rx += body.rv * hS;
          body.tv += (om * om * (twT - body.tw) - 2 * d * om * body.tv) * hS;
          body.tw += body.tv * hS;
        }
      }
      body.sway = lerp(swayT, body.sx, bm1);
      body.roll = lerp(rollT, body.rx, bm1) + (body.xfR || 0);
      body.cr = Math.cos(body.roll);
      body.sr = Math.sin(body.roll);
      const yawMaxSide = safeYawDeg < 0 ? typeof tune.yawLeftMax === "number" ? tune.yawLeftMax : tune.yawMax : typeof tune.yawRightMax === "number" ? tune.yawRightMax : tune.yawMax;
      const yaw = withPoseAngle(safeYawDeg / 30 * yawMaxSide * DEG, body.poseYaw, 32);
      const pitch = withPoseAngle(safePitchDeg / 25 * (safePitchDeg > 0 ? tune.upMax : tune.downMax) * DEG, body.posePitch, 27);
      lastClamp.rawYaw = +(yawDeg / 30 * tune.yawMax).toFixed(1);
      lastClamp.rawPitch = +(pitchDeg / 25 * (pitchDeg > 0 ? tune.upMax : tune.downMax)).toFixed(1);
      lastClamp.safeYaw = +safeYawDeg.toFixed(1);
      lastClamp.safePitch = +safePitchDeg.toFixed(1);
      lastClamp.effYawDeg = +(yaw / DEG).toFixed(1);
      lastClamp.effPitchDeg = +(pitch / DEG).toFixed(1);
      lastClamp.clamped = Math.hypot(yawDeg - safeYawDeg, pitchDeg - safePitchDeg) > 0.6;
      const yawScale = Math.abs(yawDeg) > 1e-3 ? Math.abs(safeYawDeg / yawDeg) : 1;
      let headRollDelta = rollDeg * clamp2(yawScale, 0.45, 1) / 25 * tune.rollMax * DEG;
      if (Math.abs(pose.restRoll) > 0.02 && headRollDelta * pose.restRoll > 0) {
        const maxSameRoll = Math.max(0.02, 10.5 * DEG - Math.abs(pose.restRoll));
        const sgn = headRollDelta < 0 ? -1 : 1;
        headRollDelta = sgn * maxSameRoll * Math.tanh(Math.abs(headRollDelta) / Math.max(0.03, maxSameRoll));
      }
      const poseRoll = body.poseRoll || 0;
      const userRoll = headRollDelta;
      headRollDelta += poseRoll;
      const roll = pose.restRoll + headRollDelta + body.roll;
      pose.headRollDelta = headRollDelta;
      pose.sinY = Math.sin(yaw);
      pose.cosY = Math.cos(yaw);
      pose.sinP = Math.sin(pitch);
      pose.cosP = Math.cos(pitch);
      pose.tiltT = tune.headTilt * TILT_K * pose.sinP * pose.sinY;
      pose.sr = Math.sin(roll);
      pose.cr = Math.cos(roll);
      const clumpRoll1 = pose.restRoll + userRoll * 0.3 + poseRoll * 0.9 + body.roll;
      pose.clumpC1 = Math.cos(clumpRoll1);
      pose.clumpS1 = Math.sin(clumpRoll1);
      const hairRoll1 = pose.restRoll + userRoll * 0.2 + poseRoll * 0.85 + body.roll;
      pose.hairC1 = Math.cos(hairRoll1);
      pose.hairS1 = Math.sin(hairRoll1);
      const neckRoll = userRoll + poseRoll * 0.85 + body.roll;
      pose.neckCr = Math.cos(neckRoll);
      pose.neckSr = Math.sin(neckRoll);
      pose.down = body.posePitch ? clamp2(-pitch / DEG / 31, 0, 1) : clamp2(-safePitchDeg / 25 * tune.downMax / 31, 0, 1);
      pose.anchorDx = 0;
      pose.anchorDy = 0;
      if (isTrue3D) {
        const zNeck = faceDepth3D(PIV[0], PIV[1]) * 0.45;
        project3DPoint(PIV[0], PIV[1], zNeck, tmpPose);
        pose.anchorDx = (tmpPose[0] - PIV[0]) * 0.42;
        pose.anchorDy = (tmpPose[1] - PIV[1]) * 0.42;
      }
      bodyT(PIV[0], PIV[1], tmpPose);
      pose.ox = tmpPose[0] - PIV[0] + (body.headOffsetX || 0);
      pose.oy = tmpPose[1] - PIV[1] + (body.headOffsetY || 0) + (idle ? body.hb * 1.5 * S : 0);
    }
    function reset() {
      pose.sinY = 0;
      pose.cosY = 1;
      pose.sinP = 0;
      pose.cosP = 1;
      pose.sr = Math.sin(pose.restRoll);
      pose.cr = Math.cos(pose.restRoll);
      pose.clumpC1 = pose.cr;
      pose.clumpS1 = pose.sr;
      pose.hairC1 = pose.cr;
      pose.hairS1 = pose.sr;
      pose.neckCr = 1;
      pose.neckSr = 0;
      pose.ox = 0;
      pose.oy = 0;
      pose.down = 0;
      pose.tiltT = 0;
      pose.headRollDelta = 0;
      pose.anchorDx = 0;
      pose.anchorDy = 0;
      body.breath = 0;
      body.sway = 0;
      body.roll = 0;
      body.cr = 1;
      body.sr = 0;
      body.act = 0;
      body.tw = 0;
      body.sh = 0;
      body.sv = 0;
      body.sx = null;
      body.rv = 0;
      body.rx = null;
      body.tv = 0;
      body.hb = 0;
      body.bounceY = 0;
      body.bounceV = 0;
      body.hemPhi = 0;
      body.hemW = 0;
    }
    return {
      HX,
      PY,
      FACE_TOP,
      FACE_H,
      CHIN_Y,
      R0,
      S,
      PIV,
      BODY_BOTTOM,
      EDGE_BAND,
      TILT_Y0,
      isTrue3D,
      FIT_Z,
      MOUTH_ROUND,
      EYE_XZ,
      MOUTH_LEAD_FIT,
      fy,
      SKIN,
      SHADE,
      SHELL,
      pose,
      body,
      surfMap,
      pitchY,
      rotMap,
      headPose,
      bodyT,
      dressHemT,
      makeGroup,
      earDeform,
      hairPose,
      clumpPose,
      updateHeadPose,
      reset,
      solveSafeEnvelope,
      clampPoseToSafeEnvelope,
      evaluatePoseInvariants,
      getSafeEnvelope: () => safeEnvReport,
      getLastClamp: () => lastClamp
    };
  }

  // packages/k2d/vendor/hair_inertia_k2d.js
  var FIXED_DT = 1 / 240;
  function puruXY(dt, out) {
    out[0] = out[1] = 0;
    if (dt < 0 || dt > 0.95) return;
    const ANT = 0.04, SWELL = 0.082;
    if (dt < ANT) {
      out[0] = out[1] = -smoother(dt / ANT) * 0.16;
      return;
    }
    if (dt < ANT + SWELL) {
      const e = smoother((dt - ANT) / SWELL);
      out[0] = lerp(-0.16, 0.22, e);
      out[1] = lerp(-0.16, 0.42, e);
      return;
    }
    const bt = dt - (ANT + SWELL), decay = Math.exp(-bt * 4.2);
    out[0] = decay * (Math.cos(TAU * bt * 4) * 0.78 + Math.sin(TAU * bt * 6.9 + 0.25) * 0.22) * 0.21;
    out[1] = decay * (Math.cos(TAU * bt * 5 + 0.08) * 0.8 + Math.sin(TAU * bt * 8.3 + 0.65) * 0.2) * 0.39;
  }
  function createHairInertiaPhysics(model, byName, head, tune, eyeTune, user, q = new URLSearchParams()) {
    const { HX, R0, S, CHIN_Y, FACE_H, TILT_Y0, isTrue3D, SKIN, SHELL, pose, body, surfMap, pitchY, headPose, bodyT, clumpPose, hairPose } = head;
    const SWAY = {
      bangs: { k: 215, c: 13, gain: 0.54, grav: 0.1, z: 1, turn: 0.92, drag: 0.34 },
      side: { k: 132, c: 9.2, gain: 0.88, grav: 0.25, z: 0.75, turn: 1.24, drag: 0.68 },
      back: { k: 116, c: 8.4, gain: 1.02, grav: 0.32, z: -0.82, turn: 1.32, drag: 0.78 },
      tail: { k: 96, c: 7.4, gain: 1.15, grav: 0.38, z: -0.9, turn: 1.38, drag: 0.86 },
      ahoge: { k: 155, c: 6.4, gain: 1.32, grav: 0.14, z: 0.5, turn: 1.1, drag: 0.55 },
      ribbon: { k: 124, c: 9.2, gain: 0.74, grav: 0.22, z: -0.6, turn: 1.05, drag: 0.55 }
    };
    const CLUMP_SWAY = {
      bangs: { k: 215, c: 12.6, gain: 0.56, grav: 0.1, z: 0.9, turn: 0.95, drag: 0.34, seed: 1.1 },
      side: { k: 132, c: 9.2, gain: 0.9, grav: 0.24, z: 0.72, turn: 1.24, drag: 0.66, seed: 2.7 },
      back: { k: 116, c: 8.4, gain: 1.02, grav: 0.3, z: -0.82, turn: 1.32, drag: 0.76, seed: 4.3 }
    };
    for (const k in SWAY) {
      Object.assign(SWAY[k], {
        phi: 0,
        w: 0,
        phi2: 0,
        w2: 0,
        q1: 0,
        w1: 0,
        q2: 0,
        w2c: 0,
        q3: 0,
        w3: 0,
        by: 0,
        wy: 0,
        by2: 0,
        wy2: 0,
        yv: 0,
        ys: 0,
        seed: 1.7 + Object.keys(SWAY).indexOf(k) * 1.9,
        lenScale: 1,
        lenPx: 760 * S,
        longW: 0.5
      });
    }
    const SWAY_INST = [];
    const swayByLayer = {};
    const CLUMP_DEF = {};
    const clumpResetters = [];
    function swayInst(grp, clump = false, lenPx = 0, groupId = null) {
      const g = clump && CLUMP_SWAY[grp] || SWAY[grp];
      const i = SWAY_INST.length;
      const faceRef = Math.max(FACE_H, 100);
      const refFace = grp === "bangs" ? 0.95 : grp === "side" ? 1.45 : 2.15;
      const effLen = lenPx > 1 ? lenPx : refFace * faceRef;
      const lenFace = effLen / faceRef;
      const lenScale = clamp2(Math.sqrt(refFace / Math.max(0.35, lenFace)), 0.62, 1.28);
      const longW = sstep(0.95, 2.35, lenFace);
      const s = {
        g,
        grp,
        clump,
        lenScale,
        lenPx: effLen,
        lenFace,
        longW,
        groupId,
        phi: 0,
        w: 0,
        phi2: 0,
        w2: 0,
        q1: 0,
        w1: 0,
        q2: 0,
        w2c: 0,
        q3: 0,
        w3: 0,
        by: 0,
        wy: 0,
        by2: 0,
        wy2: 0,
        yv: 0,
        ys: 0,
        vk: Math.sin(i * 2.4 + 0.5),
        vc: Math.sin(i * 4.1 + 1.1),
        vg: Math.sin(i * 1.3 + 2),
        ds: i * 1.9,
        maxPeakDeg: 0
      };
      SWAY_INST.push(s);
      return s;
    }
    const PHYS_DEF = {
      jelly: { k: 120, c: 6, gain: 1, grav: 0, tip: 1.6, squash: 1, pulse: 0, max: 0.35 },
      cloth: { k: 96, c: 6.2, gain: 1.15, grav: 0.32, tip: 1.7, squash: 1, pulse: 0, max: 0.58 },
      pendulum: { k: 72, c: 5.2, gain: 0.72, grav: 1, tip: 1.18, squash: 0, pulse: 0, max: 0.38 },
      rigid: { k: 160, c: 9, gain: 0.5, grav: 0, tip: 1, squash: 0, pulse: 0, max: 0.08 },
      sprout: { k: 90, c: 6.2, gain: 1.35, grav: 0.16, tip: 1.28, squash: 2.5, pulse: 0, max: 0.36 }
    };
    const PHYS = [];
    const PHYS_BY_ID = {};
    const PHYS_BY_LAYER = {};
    for (const spec of model.physics || []) {
      const base = byName[(spec.layers || [])[0]];
      if (!base || !PHYS_DEF[spec.type]) continue;
      const s = Object.assign({}, PHYS_DEF[spec.type], spec, { phi: 0, w: 0, phi2: 0, w2: 0, by: 0, wy: 0, seed: PHYS.length * 1.7, ug: 1 });
      if (s.type === "pendulum") {
        s.c = Math.max(s.c, 4.8);
        s.gain = Math.min(s.gain, 0.78);
        s.max = Math.min(s.max, 0.4);
        s.tip = Math.min(s.tip, 1.22);
      }
      const pv = spec.pivot || [0.5, 0];
      s.px = base.x + pv[0] * base.w;
      s.py = base.y + pv[1] * base.h;
      s.len = Math.max(8 * S, (typeof spec.len === "number" ? spec.len : 1 - pv[1]) * base.h);
      s.up = Math.max(8 * S, s.py - base.y);
      s.hw = Math.max(8 * S, base.w / 2);
      s.rad = Math.max(s.up, 0.9 * Math.max(s.px - base.x, base.x + base.w - s.px));
      PHYS.push(s);
      PHYS_BY_ID[s.id] = s;
      for (const n of spec.layers) PHYS_BY_LAYER[n] = s;
    }
    const forcedSway = q.has("sway") ? +q.get("sway") : null;
    const swaySpread = q.has("swaySpread") ? +q.get("swaySpread") : 0;
    const forcedPhys = q.has("physPhi") ? +q.get("physPhi") : null;
    const forcedPhysBy = q.has("physBy") ? +q.get("physBy") : 0;
    const forcedPuru = q.has("puruT") ? +q.get("puruT") : null;
    const HAIR_BEND = q.has("hairBend") ? +q.get("hairBend") : 1;
    const HAIR_WRAP = clamp2(q.has("hairWrap") ? +q.get("hairWrap") : typeof model.hairWrap === "number" ? model.hairWrap : 0, 0, 1);
    const HAIR_FLOW = clamp2(q.has("hairFlow") ? +q.get("hairFlow") : 1, 0, 2);
    function sampleFlow(flow, x, y, outF) {
      const gw = flow.w, gh = flow.h;
      const fx = clamp2((x - flow.x) / Math.max(1, flow.bw) * gw - 0.5, 0, gw - 1.001);
      const fy = clamp2((y - flow.y) / Math.max(1, flow.bh) * gh - 0.5, 0, gh - 1.001);
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = Math.min(gw - 1, x0 + 1), y1 = Math.min(gh - 1, y0 + 1);
      const ux = fx - x0, uy = fy - y0;
      const i00 = y0 * gw + x0, i10 = y0 * gw + x1, i01 = y1 * gw + x0, i11 = y1 * gw + x1;
      const tx = lerp(lerp(flow.tx[i00], flow.tx[i10], ux), lerp(flow.tx[i01], flow.tx[i11], ux), uy) * 0.01;
      const ty = lerp(lerp(flow.ty[i00], flow.ty[i10], ux), lerp(flow.ty[i01], flow.ty[i11], ux), uy) * 0.01;
      const nrm = Math.hypot(tx, ty) || 1;
      outF[0] = tx / nrm;
      outF[1] = ty / nrm;
      outF[2] = lerp(lerp(flow.k[i00], flow.k[i10], ux), lerp(flow.k[i01], flow.k[i11], ux), uy) * 0.01;
    }
    let accum = 0;
    let simTimeMs = 0;
    let windX = 0, windY = 0;
    let prevHx = null, prevHy = null, prevYawS = null, prevBx = null, prevBy = null;
    let frameKinPrev = null;
    let headVX = 0, headVY = 0, bodyVX = 0, bodyVY = 0;
    let physPulse = 0;
    let pendingKickX = 0, pendingKickY = 0;
    const puruTmp = [0, 0];
    function injectImpulse(kickX = 0, kickY = 0, bounceVel = 0) {
      pendingKickX += kickX;
      pendingKickY += kickY;
      if (bounceVel !== 0) {
        body.bounceV += bounceVel * S;
        body.hemW += bounceVel * 7e-4;
      }
    }
    function stepSub(h, state, kin) {
      simTimeMs += h * 1e3;
      const { eyes, eyeRest, idle, exprName, dragAccX = 0, dragAccY = 0 } = state;
      const inertia = typeof tune.inertia === "number" ? tune.inertia : 1;
      const swayGain = tune.sway * user.sway * inertia;
      const invS = 1 / Math.max(S, 1e-4);
      const hx = kin.hx;
      const hy = kin.hy;
      const yawS = kin.yawS;
      const vx = prevHx === null ? 0 : (hx - prevHx) / h;
      prevHx = hx;
      const dv = vx - headVX + dragAccX * h + pendingKickX;
      headVX = vx;
      const vy = prevHy === null ? 0 : (hy - prevHy) / h;
      prevHy = hy;
      const dvy = vy - headVY + dragAccY * h + pendingKickY;
      headVY = vy;
      const yawV = prevYawS === null ? 0 : (yawS - prevYawS) / h;
      prevYawS = yawS;
      pendingKickX = 0;
      pendingKickY = 0;
      body.bounceV += (-165 * body.bounceY - 11.5 * body.bounceV) * h;
      body.bounceY = clamp2(body.bounceY + body.bounceV * h, -52 * S, 64 * S);
      body.hemW += (-58 * body.hemPhi - 3.6 * body.hemW - dv * 11e-4 * inertia) * h;
      body.hemPhi = clamp2(body.hemPhi + body.hemW * h, -0.55, 0.55);
      const roll = kin.roll;
      const ts = simTimeMs / 1e3;
      const follow = 1 - Math.exp(-h * 38);
      const amt = swayGain / 1.5;
      let blinkKick = 0;
      for (const key of ["R", "L"]) {
        const e = eyes[key];
        if (!e) continue;
        const j = e.jig, late = key === "L";
        const op = Math.min(e.open, 1);
        if (op < 0.4 * eyeRest) j.armed = true;
        else if (j.armed && op >= 0.94 * eyeRest) {
          j.armed = false;
          j.t0 = ts + (late ? 0.026 : 0);
          blinkKick = 1;
        }
        if (forcedPuru !== null) {
          puruXY(forcedPuru, puruTmp);
          j.px = puruTmp[0];
          j.py = puruTmp[1];
          j.sh = 0;
        } else {
          puruXY(ts - j.t0, puruTmp);
          j.px += (puruTmp[0] * (late ? 0.96 : 1) - j.px) * follow;
          j.py += (puruTmp[1] * (late ? 0.96 : 1) - j.py) * follow;
          const idx = late ? 1 : 0;
          j.sh = idle ? Math.sin(TAU * (ts * 1.45 + idx * 0.17)) * 6e-3 + Math.sin(TAU * (ts * 2.35 + idx * 0.31)) * 3e-3 : 0;
        }
        if (forcedSway !== null) {
          j.jx = j.jy = 0;
          j.pgx = e.gx;
          j.pgy = e.gy;
        } else {
          j.vx += (-(e.gx - j.pgx) * 20 * 9 - dv * 4e-3) * amt;
          j.vy += (-(e.gy - j.pgy) * 13 * 9 - dvy * 4e-3) * amt;
          j.pgx = e.gx;
          j.pgy = e.gy;
          j.vx += (-260 * j.jx - 13 * j.vx) * h;
          j.jx += j.vx * h;
          j.vy += (-260 * j.jy - 13 * j.vy) * h;
          j.jy += j.vy * h;
          j.jx = clamp2(j.jx, -9, 9);
          j.jy = clamp2(j.jy, -7, 7);
        }
      }
      const bx = kin.bx, bvx = prevBx === null ? 0 : (bx - prevBx) / h;
      prevBx = bx;
      const dvB = bvx - bodyVX;
      bodyVX = bvx;
      const byy = kin.byy - body.bounceY * invS, bvy = prevBy === null ? 0 : (byy - prevBy) / h;
      prevBy = byy;
      const dvyB = bvy - bodyVY;
      bodyVY = bvy;
      physPulse = idle ? Math.sin(simTimeMs * 23e-4) : 0;
      for (const s of PHYS) {
        if (forcedPhys !== null || forcedSway !== null) {
          s.phi = s.phi2 = forcedPhys !== null ? forcedPhys : forcedSway;
          s.by = forcedPhysBy;
          continue;
        }
        const onBody = s.attach === "body";
        const rawA = onBody ? dvB : dv;
        const rawAy = onBody ? dvyB : dvy;
        const a = 3200 * Math.tanh(rawA / 3200);
        const ay = 2800 * Math.tanh(rawAy / 2800);
        const exA = s.expr ? (s.expr[exprName] || 0) * DEG : 0;
        const breezeOn = idle ? clamp2(Math.hypot(windX, windY) / 2.2, 0, 1) : 0;
        const physBreeze = (windX * 7e-3 + 0.012 * Math.sin(ts * 2.15 + s.seed)) * breezeOn * user.sway * (s.type === "rigid" ? 0 : 1);
        const rest2 = -(onBody ? body.roll : roll) * s.grav * (s.type === "pendulum" || s.type === "sprout" ? -1 : 1) + 4e-3 * Math.sin(simTimeMs * 13e-4 + s.seed) * (idle ? 1 : 0) + physBreeze + exA;
        const sg = s.gain * user.sway * s.ug * inertia;
        s.w -= a * sg / (s.type === "pendulum" ? 920 : 520);
        if (s.twitch && idle) {
          const tw = s.twitch, ev = tw.every || [4, 9];
          const rnd = (i) => {
            const v = Math.sin((s.seed + 1) * 12.9898 + i * 78.233) * 43758.5453;
            return v - Math.floor(v);
          };
          if (s.twT === void 0) {
            s.twI = 0;
            s.twL = 0;
            s.twT = ev[0] + (ev[1] - ev[0]) * rnd(0);
          }
          s.twT -= h;
          if (s.twT <= 0) {
            s.w += tw.kick;
            s.w2 += tw.kick * 1.3;
            if (++s.twL < (tw.n || 1)) s.twT = tw.gap || 0.13;
            else {
              s.twL = 0;
              s.twT = ev[0] + (ev[1] - ev[0]) * rnd(++s.twI);
            }
          }
        }
        s.wy -= ay * sg / 1050 + Math.abs(a) * sg / 8500;
        const sprout = s.type === "sprout";
        s.w += (-s.k * (s.phi - rest2) - s.c * s.w) * h;
        s.phi += s.w * h;
        if (sprout) {
          s.w2 += (-s.k * 1.8 * (s.phi2 - (rest2 + (s.phi - rest2) * s.tip)) - s.c * 1.3 * s.w2) * h;
          s.phi2 += s.w2 * h;
          s.wy += (-s.k * 1.3 * s.by - s.c * 1.2 * s.wy) * h;
        } else {
          s.w2 += (-s.k * 0.55 * (s.phi2 - (rest2 + (s.phi - rest2) * s.tip)) - s.c * 0.42 * s.w2) * h;
          s.phi2 += s.w2 * h;
          s.wy += (-s.k * 1.3 * s.by - s.c * 0.48 * s.wy) * h;
        }
        s.by += s.wy * h;
        s.phi = clamp2(s.phi, exA - s.max, exA + s.max);
        const tipCap = s.type === "pendulum" ? s.max * 1.22 : s.max * 1.6;
        s.phi2 = clamp2(s.phi2, exA - tipCap, exA + tipCap);
        s.by = clamp2(s.by, -0.11, 0.11);
        if (s.stiff) {
          s.phi2 = s.phi;
          s.w2 = s.w;
        }
      }
      const oneSway = (s, g, K, C, G, seed) => {
        if (forcedSway !== null) {
          s.phi = s.q1 = s.q2 = s.q3 = s.phi2 = forcedSway;
          s.by = s.by2 = q.has("swayBy") ? +q.get("swayBy") : 0;
          return;
        }
        const refR0 = R0 * invS;
        const yv = yawV * (g.z * g.turn - 150 / Math.max(refR0, 1)) * tune.turn * user.sway * inertia;
        const dyv = yv - s.yv;
        s.yv = yv;
        s.ys += (yv - s.ys) * (1 - Math.exp(-h * 12));
        const flow = clamp2(s.ys * 24e-5 * g.drag * swayGain / 1.5, -0.2, 0.2);
        const breezeOn = idle ? clamp2(Math.hypot(windX, windY) / 2.2, 0, 1) : 0;
        const d2 = g.drag * g.drag;
        const idleWave = breezeOn * d2 * user.sway * (0.048 * Math.sin(ts * 2.15 + seed * 0.55) + 0.026 * Math.sin(ts * 1.28 + seed * 1.15 + 0.8));
        const rest2 = -roll * g.grav - flow + windX * 0.011 * g.drag * user.sway + idleWave + 6e-3 * Math.sin(simTimeMs * 11e-4 + seed) * breezeOn;
        const byRest = breezeOn * d2 * user.sway * (-windY * 48e-4 + 0.026 * Math.sin(ts * 2.15 + seed * 0.5 - 0.65));
        const impX = 4200 * Math.tanh((dv + dyv) / 4200);
        const impY = 3600 * Math.tanh(dvy / 3600);
        s.w -= impX * G * swayGain / 880;
        s.wy -= impY * G * swayGain / 1380;
        if (blinkKick && breezeOn > 0.01 && (s.grp === "bangs" || s.grp === "side")) {
          s.wy += 0.14 * breezeOn * user.sway;
        }
        const lw = s.longW ?? 0.5;
        s.w += (-K * (s.phi - rest2) - C * s.w) * h;
        s.phi += s.w * h;
        const k1 = K * lerp(0.96, 0.88, lw), c1 = C * lerp(0.92, 0.8, lw), m1 = lerp(1.05, 1.12, lw);
        const k2 = K * lerp(0.86, 0.68, lw), c2 = C * lerp(0.8, 0.64, lw), m2 = lerp(1.04, 1.1, lw);
        const k3 = K * lerp(0.76, 0.52, lw), c3 = C * lerp(0.7, 0.52, lw), m3 = lerp(1.03, 1.08, lw);
        const wv1 = breezeOn * d2 * user.sway * 0.02 * Math.sin(ts * 2.15 + seed * 0.55 - 0.75);
        const wv2 = breezeOn * d2 * user.sway * 0.026 * Math.sin(ts * 2.15 + seed * 0.55 - 1.5);
        const wv3 = breezeOn * d2 * user.sway * 0.032 * Math.sin(ts * 2.15 + seed * 0.55 - 2.25);
        s.w1 += (-k1 * (s.q1 - (s.phi * m1 + wv1)) - c1 * s.w1) * h;
        s.q1 += s.w1 * h;
        s.w2c += (-k2 * (s.q2 - (s.q1 * m2 + wv2)) - c2 * s.w2c) * h;
        s.q2 += s.w2c * h;
        s.w3 += (-k3 * (s.q3 - (s.q2 * m3 + wv3)) - c3 * s.w3) * h;
        s.q3 += s.w3 * h;
        s.wy += (-K * 1.15 * (s.by - byRest) - C * 0.54 * s.wy) * h;
        s.by += s.wy * h;
        s.wy2 += (-K * 0.76 * (s.by2 - s.by * 1.15) - C * 0.44 * s.wy2) * h;
        s.by2 += s.wy2 * h;
        s.phi = clamp2(s.phi, -0.34, 0.34);
        s.q1 = clamp2(s.q1, -0.44, 0.44);
        s.q2 = clamp2(s.q2, -0.54, 0.54);
        s.q3 = clamp2(s.q3, -0.62, 0.62);
        s.phi2 = s.q3;
        s.w2 = s.w3;
        s.by = clamp2(s.by, -0.12, 0.12);
        s.by2 = clamp2(s.by2, -0.15, 0.15);
      };
      for (const key in SWAY) {
        const s = SWAY[key];
        oneSway(s, s, s.k, s.c, s.gain, s.seed);
      }
      const sv = tune.strand;
      const dampScale = clamp2(1 / Math.sqrt(Math.max(0.5, inertia)), 0.78, 1.3);
      for (const s of SWAY_INST) {
        const g = s.g, v = s.field ? sv * 0.35 : sv * 0.65;
        const longSide = s.grp === "side" ? s.longW : 0;
        const baseK = lerp(g.k, 114, longSide * 0.75);
        const baseC = lerp(g.c, 8, longSide * 0.75);
        const baseG = lerp(g.gain, 1.04, longSide * 0.75);
        const K = baseK * s.lenScale * (1 + 0.09 * s.vk * v);
        const C = baseC * dampScale * (1 + 0.08 * s.vc * v);
        const G = baseG * (1 + 0.09 * s.vg * v);
        oneSway(s, g, K, C, G, g.seed + s.ds * sv);
      }
      const byGrp = {};
      for (const s of SWAY_INST) {
        if (!s.groupId) continue;
        (byGrp[s.groupId] || (byGrp[s.groupId] = [])).push(s);
      }
      const p0 = 1 - Math.exp(-h * 18);
      const p1 = 1 - Math.exp(-h * 11);
      const p2 = 1 - Math.exp(-h * 6);
      const p3 = 1 - Math.exp(-h * 3.5);
      for (const grpKey in byGrp) {
        const arr = byGrp[grpKey];
        const n = arr.length;
        if (n < 2) continue;
        for (let i = 0; i < n; i++) {
          const si = arr[i];
          let sw = 0, m0 = 0, m1 = 0, m2 = 0, m3 = 0, mby = 0;
          for (let j = 0; j < n; j++) {
            const sj = arr[j];
            const relL = (si.lenPx - sj.lenPx) / Math.max(1, 0.35 * Math.max(si.lenPx, sj.lenPx));
            const w = Math.exp(-relL * relL);
            sw += w;
            m0 += w * sj.phi;
            m1 += w * sj.q1;
            m2 += w * sj.q2;
            m3 += w * sj.q3;
            mby += w * sj.by;
          }
          const inv = 1 / sw;
          si.phi += (m0 * inv - si.phi) * p0 * 0.72;
          si.q1 += (m1 * inv - si.q1) * p1 * 0.46;
          si.q2 += (m2 * inv - si.q2) * p2 * 0.26;
          si.q3 += (m3 * inv - si.q3) * p3 * 0.14;
          si.phi2 = si.q3;
          si.by += (mby * inv - si.by) * p1 * 0.48;
        }
      }
    }
    function sampleKin() {
      const invS = 1 / Math.max(S, 1e-4);
      const reg = body.registration;
      const roll = pose.headRollDelta + body.roll - (reg?.roll || 0);
      const srDyn = Math.sin(roll);
      return {
        hx: (pose.sinY * 150 * S + (pose.ox - (reg?.x || 0)) - srDyn * 420 * S) * invS,
        hy: (pose.oy - (reg?.y || 0) + pose.sinP * 260 * S + Math.abs(srDyn) * 60 * S) * invS,
        yawS: pose.sinY * (R0 * invS),
        bx: body.sway,
        byy: -body.breath * 7,
        roll
      };
    }
    function step(dt, state) {
      if (dt <= 0) return;
      const curK = sampleKin();
      const prevK = frameKinPrev || curK;
      accum += Math.min(dt, 0.1);
      const nSub = Math.floor((accum + 1e-9) / FIXED_DT);
      if (nSub <= 0) {
        frameKinPrev = curK;
        return;
      }
      const kin = { hx: 0, hy: 0, yawS: 0, bx: 0, byy: 0, roll: 0 };
      for (let i = 1; i <= nSub; i++) {
        const f = i / nSub;
        kin.hx = lerp(prevK.hx, curK.hx, f);
        kin.hy = lerp(prevK.hy, curK.hy, f);
        kin.yawS = lerp(prevK.yawS, curK.yawS, f);
        kin.bx = lerp(prevK.bx, curK.bx, f);
        kin.byy = lerp(prevK.byy, curK.byy, f);
        kin.roll = lerp(prevK.roll, curK.roll, f);
        stepSub(FIXED_DT, state, kin);
        accum -= FIXED_DT;
      }
      frameKinPrev = curK;
    }
    const CL_N = 24;
    function makeStrandCurve(st) {
      const back = st.g === "back";
      const rx = st.root[0], ry = st.root[1];
      const tx = st.tip[0], ty = st.tip[1];
      const dx0 = tx - rx, dy0 = ty - ry;
      const len = Math.max(40 * S, Math.hypot(dx0, dy0));
      const ux = dx0 / len, uy = dy0 / len, wx = uy, wy = -ux;
      const grp = SWAY[st.g] ? st.g : "bangs";
      const s = st.shared ? SWAY[grp] : swayInst(grp, true, len, st.groupId || null);
      const u = clamp2((tx - HX) / (1.15 * R0), -1, 1);
      const longW = s.longW ?? sstep(0.95, 2.35, len / Math.max(FACE_H, 100));
      const t0 = back ? 0.07 : lerp(0.18, 0.1, longW);
      const ph = SWAY_INST.length * 1.3;
      const span = len * 1.35, stepLen = span / CL_N;
      const AMAX_BASE = st.g === "bangs" ? 0.24 : st.g === "side" ? lerp(0.32, 0.46, longW) : lerp(0.36, 0.48, longW);
      const IN_MAX = 0.095;
      const sgIn = st.g === "side" ? u < 0 ? -1 : 1 : 0;
      const tab = new Float32Array((CL_N + 1) * 5);
      const bW0 = new Float32Array(CL_N + 1);
      const bW1 = new Float32Array(CL_N + 1);
      const bW2 = new Float32Array(CL_N + 1);
      const bW3 = new Float32Array(CL_N + 1);
      const ttSq = new Float32Array(CL_N + 1);
      const faceGuard = new Float32Array(CL_N + 1);
      const aMaxArr = new Float32Array(CL_N + 1);
      for (let i = 1; i <= CL_N; i++) {
        const arc = i * stepLen;
        const tt = clamp2((arc / len - t0) / (1 - t0), 0, 1.25);
        const sp = clamp2(tt, 0, 1.12) * 5;
        const seg = Math.min(5, sp | 0);
        const f = sp - seg;
        const omf = 1 - f;
        const bs = [
          omf * omf * omf / 6,
          (3 * f * f * f - 6 * f * f + 4) / 6,
          (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6,
          f * f * f / 6
        ];
        let w0 = 0, w1 = 0, w2 = 0, w3 = 0;
        for (let k = 0; k < 4; k++) {
          const ci = seg + k;
          if (ci === 3) w0 += bs[k];
          else if (ci === 4) w1 += bs[k];
          else if (ci === 5) w2 += bs[k];
          else if (ci >= 6) w3 += bs[k];
        }
        bW0[i] = w0;
        bW1[i] = w1;
        bW2[i] = w2;
        bW3[i] = w3;
        ttSq[i] = tt * tt;
        const sampleY = ry + uy * arc;
        faceGuard[i] = sgIn ? 1 - sstep(CHIN_Y + 0.06 * FACE_H, CHIN_Y + 0.42 * FACE_H, sampleY) : 0;
        aMaxArr[i] = lerp(AMAX_BASE * 0.72, AMAX_BASE, sstep(0.15, 0.75, tt));
      }
      const nCap = Math.max(1, 110 * S);
      let lastTipDeg = 0;
      const update = (frameT, idle) => {
        const f = tune.fluff;
        const sp = forcedSway !== null ? 1 + swaySpread * (s.vk || 0) : 1;
        const lag = 0.016 * u * (1 + 0.35 * f);
        const wind = forcedSway !== null ? 0 : f * (idle ? 1 : 0.35) * 8e-3 * Math.sin(frameT * 125e-5 + u * 2.2 + ph);
        const q0 = (s.phi - s.w * lag) * sp + wind;
        const q1 = (s.q1 - s.w1 * lag * 1.15) * sp + wind * 1.15;
        const q2 = (s.q2 - s.w2c * lag * 1.3) * sp + wind * 1.3;
        const q3 = (s.q3 - s.w3 * lag * 1.45) * sp + wind * 1.45;
        const bloom = s.by2 * u * 1.05;
        const vStretch = clamp2(s.by * 0.24, -0.042, 0.042);
        let X = 0, Y = 0, a0 = 0;
        tab[0] = 0;
        tab[1] = 0;
        tab[2] = 0;
        tab[3] = 1;
        tab[4] = 0;
        for (let i = 1; i <= CL_N; i++) {
          let a = HAIR_BEND * (bW0[i] * q0 + bW1[i] * q1 + bW2[i] * q2 + bW3[i] * q3 + bloom * ttSq[i]);
          const amax = aMaxArr[i];
          a = amax * Math.tanh(a / amax);
          if (sgIn && faceGuard[i] > 1e-3 && a * sgIn < 0) {
            const clamped = -sgIn * IN_MAX * Math.tanh(-a * sgIn / IN_MAX);
            a = lerp(a, clamped, faceGuard[i]);
          }
          const am = (a + a0) * 0.5;
          const ds = stepLen * (1 + vStretch * Math.min(ttSq[i], 1));
          X += Math.cos(am) * ds;
          Y += Math.sin(am) * ds;
          a0 = a;
          const j = i * 5;
          tab[j] = X;
          tab[j + 1] = Y;
          tab[j + 2] = a;
          tab[j + 3] = Math.cos(a);
          tab[j + 4] = Math.sin(a);
        }
        lastTipDeg = Math.abs(tab[CL_N * 5 + 2]) / DEG;
        if (lastTipDeg > s.maxPeakDeg) s.maxPeakDeg = lastTipDeg;
      };
      const disp = (x, y, outD) => {
        const a = (x - rx) * ux + (y - ry) * uy;
        if (a <= 0) {
          outD[0] = 0;
          outD[1] = 0;
          return;
        }
        const n = (x - rx) * wx + (y - ry) * wy;
        const fi = Math.min(a / stepLen, CL_N - 1e-3), i = fi | 0, fr = fi - i, j = i * 5;
        const c = tab[j + 3] + (tab[j + 8] - tab[j + 3]) * fr;
        const sn = tab[j + 4] + (tab[j + 9] - tab[j + 4]) * fr;
        const ex = a - Math.min(a, span);
        const nSoft58 = nCap * Math.tanh(n / nCap) * 0.58;
        const X = tab[j] + (tab[j + 5] - tab[j]) * fr + ex * c - nSoft58 * sn;
        const Y = tab[j + 1] + (tab[j + 6] - tab[j + 1]) * fr + ex * sn + n + nSoft58 * (c - 1);
        outD[0] = rx + ux * X + wx * Y - x;
        outD[1] = ry + uy * X + wy * Y - y;
      };
      return { rx, ry, tx, ty, ux, uy, wx, wy, span, stepLen, nCap, tab, len, s, update, disp, getTipDeg: () => lastTipDeg };
    }
    function clumpPart(L, k, getFrameT) {
      const back = k.g === "back";
      const Sh = back ? SHELL.clumpBack : SHELL.clumpFront;
      const wcx = L.x + L.w / 2 - HX;
      const wz = -0.5 * R0 * Math.sqrt(Math.max(0, 1 - (wcx / (1.75 * R0)) ** 2));
      const wrap = back && !k.shared && !isTrue3D ? HAIR_WRAP : 0;
      const tmpD = [0, 0];
      if (k.field && Array.isArray(k.strands) && k.strands.length) {
        const strands = k.strands.map((st) => makeStrandCurve(st));
        swayByLayer[L.name] = strands[Math.floor(strands.length / 2)].s;
        const rxs = strands.map((st) => st.rx).sort((a, b) => a - b);
        let avgSp = Math.max(80 * S, L.w / Math.max(1, strands.length));
        if (rxs.length >= 2) {
          let sumSp = 0;
          for (let i = 1; i < rxs.length; i++) sumSp += rxs[i] - rxs[i - 1];
          avgSp = Math.max(54 * S, sumSp / (rxs.length - 1));
        }
        const sigmaX = Math.max(88 * S, avgSp * 1.48);
        const sigmaY = 180 * S;
        const flow = k.flow && k.flow.w > 1 && Array.isArray(k.flow.tx) ? k.flow : null;
        const topRootY = Math.min(...strands.map((st) => st.ry));
        const avgLen = strands.reduce((acc, st) => acc + st.len, 0) / strands.length;
        const tmpF = [0, 1, 0];
        const tmpOut = [0, 0];
        let stamp2 = -1;
        let meshCache = null;
        clumpResetters.push(() => {
          stamp2 = -1;
        });
        const ensureCache = (mesh) => {
          if (meshCache && meshCache.n === mesh.n) return meshCache;
          const nv = mesh.n, M = strands.length, rest2 = mesh.rest;
          const vW = new Float32Array(nv * M);
          const vJ = new Int32Array(nv * M);
          const vFr = new Float32Array(nv * M);
          const vEx = new Float32Array(nv * M);
          const vN = new Float32Array(nv * M);
          const vNS58 = new Float32Array(nv * M);
          const vFlow = flow ? new Float32Array(nv * 6) : null;
          const lenDen = Math.max(60 * S, avgLen);
          const arcDen = Math.max(90 * S, avgLen * 0.45);
          for (let vi = 0; vi < nv; vi++) {
            const x = rest2[vi * 2], y = rest2[vi * 2 + 1];
            let sumW = 0;
            const base = vi * M;
            for (let i = 0; i < M; i++) {
              const st = strands[i];
              const fracY = clamp2((y - st.ry) / Math.max(1, st.ty - st.ry), 0, 1);
              const cx = lerp(st.rx, st.tx, fracY);
              const dx = (x - cx) / sigmaX;
              const overY = Math.max(0, y - (st.ty + 48 * S)) / sigmaY;
              const w = Math.exp(-(dx * dx + overY * overY)) + 1e-6;
              vW[base + i] = w;
              sumW += w;
              const a = (x - st.rx) * st.ux + (y - st.ry) * st.uy;
              if (a <= 0) {
                vJ[base + i] = -1;
              } else {
                const n = (x - st.rx) * st.wx + (y - st.ry) * st.wy;
                const fi = Math.min(a / st.stepLen, CL_N - 1e-3);
                const idx = fi | 0;
                vJ[base + i] = idx * 5;
                vFr[base + i] = fi - idx;
                vEx[base + i] = a - Math.min(a, st.span);
                vN[base + i] = n;
                vNS58[base + i] = st.nCap * Math.tanh(n / st.nCap) * 0.58;
              }
            }
            const invSum = 1 / sumW;
            for (let i = 0; i < M; i++) vW[base + i] *= invSum;
            if (vFlow) {
              const rootFade = sstep(0.08, 0.34, clamp2((y - topRootY) / lenDen, 0, 1));
              const fb = vi * 6;
              if (rootFade > 1e-3) {
                sampleFlow(flow, x, y, tmpF);
                vFlow[fb] = tmpF[0];
                vFlow[fb + 1] = tmpF[1];
                vFlow[fb + 2] = tmpF[2];
                vFlow[fb + 3] = rootFade;
                vFlow[fb + 4] = (y - topRootY) / arcDen * Math.PI;
                vFlow[fb + 5] = x < HX ? -1 : 1;
              } else {
                vFlow[fb + 3] = 0;
              }
            }
          }
          meshCache = { n: nv, M, vW, vJ, vFr, vEx, vN, vNS58, vFlow };
          return meshCache;
        };
        const part2 = {
          cell: Math.max(12, Math.round(22 * S)),
          maxDiv: 40,
          clump: strands[0].s,
          getTipDeg: () => Math.max(...strands.map((st) => st.getTipDeg())),
          deformMesh: (mesh) => {
            const stF = getFrameT();
            if (stamp2 !== stF.time) {
              stamp2 = stF.time;
              for (let i = 0; i < strands.length; i++) strands[i].update(stF.time, stF.idle);
            }
            const cache = ensureCache(mesh);
            const { n: nv, M, vW, vJ, vFr, vEx, vN, vNS58, vFlow } = cache;
            const rest2 = mesh.rest, dst = mesh.pos;
            const useFlow = vFlow !== null && HAIR_FLOW > 1e-3;
            const flowBlendBase = 0.36 * Math.min(HAIR_FLOW, 1.4);
            const zWrap = wrap > 0 ? wz * tune.depth : 0;
            const wrapCosY = pose.cosY, wrapSinY = pose.sinY, wrapTilt = pose.tiltT;
            for (let vi = 0; vi < nv; vi++) {
              const x = rest2[vi * 2], y = rest2[vi * 2 + 1];
              const base = vi * M;
              let dx0 = 0, dy0 = 0, avgPhi = 0, avgQ1 = 0, avgQ2 = 0, avgPhi2 = 0, avgW = 0;
              for (let i = 0; i < M; i++) {
                const w = vW[base + i];
                const st = strands[i];
                const j = vJ[base + i];
                if (j >= 0) {
                  const tab = st.tab;
                  const fr = vFr[base + i];
                  const c = tab[j + 3] + (tab[j + 8] - tab[j + 3]) * fr;
                  const sn = tab[j + 4] + (tab[j + 9] - tab[j + 4]) * fr;
                  const ex = vEx[base + i];
                  const ns58 = vNS58[base + i];
                  const X = tab[j] + (tab[j + 5] - tab[j]) * fr + ex * c - ns58 * sn;
                  const Y = tab[j + 1] + (tab[j + 6] - tab[j + 1]) * fr + ex * sn + vN[base + i] + ns58 * (c - 1);
                  dx0 += w * (st.rx + st.ux * X + st.wx * Y - x);
                  dy0 += w * (st.ry + st.uy * X + st.wy * Y - y);
                }
                if (useFlow) {
                  avgPhi += w * st.s.phi;
                  avgQ1 += w * st.s.q1;
                  avgQ2 += w * st.s.q2;
                  avgPhi2 += w * st.s.phi2;
                  avgW += w * st.s.w;
                }
              }
              if (useFlow) {
                const fb = vi * 6;
                const rootFade = vFlow[fb + 3];
                if (rootFade > 1e-3) {
                  const ftx = vFlow[fb], fty = vFlow[fb + 1], fkap = vFlow[fb + 2];
                  const fnx = -fty, fny = ftx;
                  const mag = Math.hypot(dx0, dy0);
                  if (mag > 0.05) {
                    const sgnN = dx0 * fnx + dy0 * fny >= 0 ? 1 : -1;
                    const blendN = flowBlendBase * rootFade;
                    dx0 += (sgnN * mag * fnx - dx0) * blendN;
                    dy0 += (sgnN * mag * fny - dy0) * blendN;
                  }
                  const curlDrive = clamp2((avgPhi2 * 0.9 + avgW * 0.036) * fkap, -0.55, 0.55) * rootFade * HAIR_FLOW;
                  if (Math.abs(curlDrive) > 1e-4) {
                    const absC = Math.abs(curlDrive);
                    dx0 += ftx * curlDrive * 42 * S + fnx * absC * 15 * S * vFlow[fb + 5];
                    dy0 += fty * curlDrive * 42 * S + fny * absC * 11 * S;
                  }
                  const waveFlex = clamp2((avgQ2 - avgPhi) * 0.75 + (avgPhi2 - avgQ1) * 0.55, -0.65, 0.65);
                  const rip = Math.sin(vFlow[fb + 4] - avgPhi * 4.2) * fkap * waveFlex * 28 * S * rootFade * HAIR_FLOW;
                  dx0 += fnx * rip;
                  dy0 += fny * rip * 0.55;
                }
              }
              const sx = x + dx0, sy = y + dy0;
              surfMap(Sh, sx, sy, tmpOut);
              if (wrap > 0) {
                tmpOut[0] = lerp(tmpOut[0], sx + wcx * (wrapCosY - 1) + zWrap * wrapSinY + wrapTilt * (sy - TILT_Y0), wrap);
                tmpOut[1] = lerp(tmpOut[1], pitchY(sy, zWrap * wrapCosY), wrap);
              }
              clumpPose(sx, sy, tmpOut);
              dst[vi * 2] = tmpOut[0];
              dst[vi * 2 + 1] = tmpOut[1];
            }
          },
          deform: (x, y, out) => {
            const stF = getFrameT();
            if (stamp2 !== stF.time) {
              stamp2 = stF.time;
              for (let i = 0; i < strands.length; i++) strands[i].update(stF.time, stF.idle);
            }
            let sumW = 0, accX = 0, accY = 0, accPhi = 0, accQ1 = 0, accQ2 = 0, accPhi2 = 0, accW = 0;
            for (let i = 0; i < strands.length; i++) {
              const st = strands[i];
              const fracY = clamp2((y - st.ry) / Math.max(1, st.ty - st.ry), 0, 1);
              const cx = lerp(st.rx, st.tx, fracY);
              const dx = (x - cx) / sigmaX;
              const overY = Math.max(0, y - (st.ty + 48 * S)) / sigmaY;
              const w = Math.exp(-(dx * dx + overY * overY)) + 1e-6;
              st.disp(x, y, tmpD);
              sumW += w;
              accX += w * tmpD[0];
              accY += w * tmpD[1];
              accPhi += w * st.s.phi;
              accQ1 += w * st.s.q1;
              accQ2 += w * st.s.q2;
              accPhi2 += w * st.s.phi2;
              accW += w * st.s.w;
            }
            let dx0 = accX / sumW;
            let dy0 = accY / sumW;
            if (flow && HAIR_FLOW > 1e-3) {
              const rootFade = sstep(0.08, 0.34, clamp2((y - topRootY) / Math.max(60 * S, avgLen), 0, 1));
              if (rootFade > 1e-3) {
                sampleFlow(flow, x, y, tmpF);
                const ftx = tmpF[0], fty = tmpF[1], fkap = tmpF[2];
                const fnx = -fty, fny = ftx;
                const avgPhi = accPhi / sumW;
                const avgQ1 = accQ1 / sumW;
                const avgQ2 = accQ2 / sumW;
                const avgPhi2 = accPhi2 / sumW;
                const avgW = accW / sumW;
                const mag = Math.hypot(dx0, dy0);
                if (mag > 0.05) {
                  const dotN = dx0 * fnx + dy0 * fny;
                  const sgnN = dotN >= 0 ? 1 : -1;
                  const blendN = 0.36 * rootFade * Math.min(HAIR_FLOW, 1.4);
                  dx0 = lerp(dx0, sgnN * mag * fnx, blendN);
                  dy0 = lerp(dy0, sgnN * mag * fny, blendN);
                }
                const curlDrive = clamp2((avgPhi2 * 0.9 + avgW * 0.036) * fkap, -0.55, 0.55) * rootFade * HAIR_FLOW;
                if (Math.abs(curlDrive) > 1e-4) {
                  const sideS = x < HX ? -1 : 1;
                  dx0 += ftx * curlDrive * 42 * S + fnx * Math.abs(curlDrive) * 15 * S * sideS;
                  dy0 += fty * curlDrive * 42 * S + fny * Math.abs(curlDrive) * 11 * S;
                }
                const arcP = (y - topRootY) / Math.max(90 * S, avgLen * 0.45) * Math.PI;
                const waveFlex = clamp2((avgQ2 - avgPhi) * 0.75 + (avgPhi2 - avgQ1) * 0.55, -0.65, 0.65);
                const rip = Math.sin(arcP - avgPhi * 4.2) * fkap * waveFlex * 28 * S * rootFade * HAIR_FLOW;
                dx0 += fnx * rip;
                dy0 += fny * rip * 0.55;
              }
            }
            const sx = x + dx0;
            const sy = y + dy0;
            surfMap(Sh, sx, sy, out);
            if (wrap > 0) {
              const z = wz * tune.depth;
              out[0] = lerp(out[0], sx + wcx * (pose.cosY - 1) + z * pose.sinY + pose.tiltT * (sy - TILT_Y0), wrap);
              out[1] = lerp(out[1], pitchY(sy, z * pose.cosY), wrap);
            }
            clumpPose(sx, sy, out);
          }
        };
        CLUMP_DEF[L.name] = part2.deform;
        return part2;
      }
      const sc = makeStrandCurve(k);
      swayByLayer[L.name] = sc.s;
      let stamp = -1;
      clumpResetters.push(() => {
        stamp = -1;
      });
      const part = {
        cell: Math.max(12, Math.round(24 * S)),
        maxDiv: 32,
        clump: sc.s,
        getTipDeg: () => sc.getTipDeg(),
        deform: (x, y, out) => {
          const st = getFrameT();
          if (stamp !== st.time) {
            stamp = st.time;
            sc.update(st.time, st.idle);
          }
          sc.disp(x, y, tmpD);
          const sx = x + tmpD[0], sy = y + tmpD[1];
          surfMap(Sh, sx, sy, out);
          if (wrap > 0) {
            const z = wz * tune.depth;
            out[0] = lerp(out[0], sx + wcx * (pose.cosY - 1) + z * pose.sinY + pose.tiltT * (sy - TILT_Y0), wrap);
            out[1] = lerp(out[1], pitchY(sy, z * pose.cosY), wrap);
          }
          clumpPose(sx, sy, out);
        }
      };
      CLUMP_DEF[L.name] = part.deform;
      return part;
    }
    function hairPart(L, grp, Sh, root, len, amp = 1) {
      let s = !SWAY[grp] ? null : grp === "bangs" ? swayByLayer["#bangs"] || (swayByLayer["#bangs"] = swayInst(grp)) : swayInst(grp, false, Math.abs(len));
      if (s && L.w > 900 * S && (grp === "back" || grp === "tail")) {
        const a = s, b = swayInst(grp, false, Math.abs(len)), m = { phi: 0, w: 0, phi2: 0, w2: 0, by: 0 };
        s = { at(x) {
          const t = sstep(HX - 300 * S, HX + 300 * S, x);
          for (const k in m) m[k] = lerp(a[k], b[k], t);
          return m;
        } };
      }
      if (s) swayByLayer[L.name] = s;
      const cxL = (L.x + L.w / 2 - HX) / R0;
      const lagL = 0.035 * Math.sin(cxL * 2.3 + L.y * 4e-3 / S) + 0.02 * cxL;
      const ampL = 1 + 0.18 * Math.sin(cxL * 3.1 + 1.3);
      return {
        cell: Math.max(16, Math.round(40 * S)),
        maxDiv: 28,
        deform: (x, y, out) => {
          const t = clamp2((y - root) / Math.max(1, Math.abs(len)), 0, 1);
          let sx = x;
          const sc = s && s.at ? s.at(x) : s;
          if (sc) {
            const phiE = (sc.phi - sc.w * lagL) * ampL;
            const phi2E = (sc.phi2 - sc.w2 * lagL * 1.5) * ampL + (sc.phi2 - 1.7 * sc.phi) * 0.25 * t;
            sx = x + amp * Math.abs(len) * (phiE * 0.7 * Math.pow(t, 1.6) + phi2E * 0.5 * t * t * t);
          }
          surfMap(Sh, sx, y, out);
          hairPose(sx, y, out);
          if (sc) out[1] += amp * Math.abs(len) * sc.by * Math.pow(t, 1.3);
        }
      };
    }
    function physShift(s, x, y, out) {
      if (s.type === "rigid") {
        const c = Math.cos(s.phi), sn = Math.sin(s.phi), dx = x - s.px, dy = y - s.py;
        out[0] = s.px + dx * c - dy * sn;
        out[1] = s.py + dx * sn + dy * c;
        return;
      }
      if (s.type === "pendulum") {
        const d = y - s.py, l = x - s.px;
        if (d <= 0) {
          out[0] = x;
          out[1] = y;
          return;
        }
        const dd = Math.min(d, s.len), kap = (s.phi2 - s.phi) / s.len, a = s.phi + kap * dd;
        let X, Y;
        if (Math.abs(kap * dd) < 1e-4) {
          X = dd * Math.sin(s.phi);
          Y = dd * Math.cos(s.phi);
        } else {
          X = (Math.cos(s.phi) - Math.cos(a)) / kap;
          Y = (Math.sin(a) - Math.sin(s.phi)) / kap;
        }
        const ex = d - dd, ca = Math.cos(a), sa = Math.sin(a);
        out[0] = s.px + X + ex * sa + l * ca;
        out[1] = s.py + Y + ex * ca - l * sa;
        return;
      }
      if (s.type === "sprout") {
        const dx = x - s.px, dy = y - s.py;
        const qv = 0.07 * Math.tanh(s.by * s.squash / 0.07);
        const a = s.phi + (s.phi2 - s.phi) * Math.min(Math.hypot(dx, dy) / s.rad, 1);
        const ca = Math.cos(a), sa = Math.sin(a);
        const X = dx * (1 - 0.5 * qv), Y = dy * (1 + qv);
        out[0] = s.px + X * ca - Y * sa;
        out[1] = s.py + X * sa + Y * ca;
        return;
      }
      if (s.type === "cloth") {
        const t = clamp2((y - s.py) / s.len, 0, 1);
        out[0] = x + s.len * (s.phi * 0.7 * Math.pow(t, 1.6) + s.phi2 * 0.5 * t * t * t);
        out[1] = y + s.len * s.by * s.squash * Math.pow(t, 1.3);
        return;
      }
      const sq = s.by * s.squash - 0.01 * s.pulse * physPulse, u = (x - s.px) / s.hw;
      const baseScale = 1 - 0.2 * sq + 0.012 * s.pulse * physPulse;
      if (y <= s.py) {
        const t = Math.min((s.py - y) / s.up, 1.2);
        out[0] = s.px + (x - s.px) * (baseScale - 0.25 * sq * t - 0.012 * s.pulse * physPulse * t) + s.up * (s.phi * 0.35 * Math.pow(t, 1.6) + (s.phi2 - s.phi * s.tip) * 0.1 * Math.sin(Math.PI * Math.min(t, 1)));
        out[1] = s.py - (s.py - y) * (1 + sq * 0.85);
      } else {
        const r = Math.min((y - s.py) / s.len, 1), r2 = r * r;
        out[0] = s.px + (x - s.px) * baseScale + s.len * (s.phi2 * 0.65 * r2) + s.hw * u * (0.04 * r2) * s.pulse * physPulse;
        out[1] = y + s.len * (s.by * s.squash * 1.1 + 0.018 * s.pulse * physPulse) * r2 * (0.6 + 0.4 * u * u);
      }
    }
    const tmpP = [0, 0];
    function physPart(L, s, makeFrame, pinFrame, pinGroup) {
      const chain = [s];
      for (let p = PHYS_BY_ID[s.parent]; p && chain.length < 4; p = PHYS_BY_ID[p.parent]) chain.push(p);
      const att = s.attach || "hat";
      let fo = null;
      for (const c of chain) if (c.frame) fo = c;
      const fr = fo ? fo.frameObj || (fo.frameObj = fo.frame.pin && pinFrame(fo.frame.pin) || makeFrame(fo.frame, fo.px, fo.py, fo.type === "sprout")) : null;
      const hang = !!(s.hang && fr);
      return {
        cell: s.cell || Math.max(8, Math.round((s.type === "pendulum" || s.type === "sprout" ? 14 : s.type === "cloth" ? 24 : 40) * S)),
        phys: s,
        deform: (x, y, out) => {
          if (hang) {
            physShift(s, x, y, tmpP);
            const lx = tmpP[0] - s.px, ly = tmpP[1] - s.py;
            let qx = s.px, qy = s.py;
            for (let i = 1; i < chain.length; i++) {
              physShift(chain[i], qx, qy, tmpP);
              qx = tmpP[0];
              qy = tmpP[1];
            }
            fr.apply(qx, qy, out);
            const a = Math.atan2(pose.sr, pose.cr), ca = Math.cos(a), sa = Math.sin(a);
            out[0] += lx * ca - ly * sa;
            out[1] += lx * sa + ly * ca;
            return;
          }
          tmpP[0] = x;
          tmpP[1] = y;
          for (const c of chain) physShift(c, tmpP[0], tmpP[1], tmpP);
          const sx = tmpP[0], sy = tmpP[1];
          if (fr) fr.apply(sx, sy, out);
          else if (att === "body") bodyT(sx, sy, out);
          else if (att === "skin") {
            surfMap(SKIN, sx, sy, out);
            headPose(out);
          } else if (att === "pin") pinGroup.apply(sx, sy, out);
          else {
            surfMap(SHELL.hat, sx, sy, out);
            hairPose(sx, sy, out);
          }
        }
      };
    }
    function getTelemetry() {
      let maxCurDeg = 0, maxTipPhi2Deg = 0, maxPeakDeg = 0;
      const byGroup = { bangs: 0, side: 0, back: 0 };
      for (const s of SWAY_INST) {
        const a1 = Math.abs(s.phi) / DEG;
        const a2 = Math.abs(s.phi2) / DEG;
        if (a1 > maxCurDeg) maxCurDeg = a1;
        if (a2 > maxTipPhi2Deg) maxTipPhi2Deg = a2;
        if (s.maxPeakDeg > maxPeakDeg) maxPeakDeg = s.maxPeakDeg;
        if (s.grp in byGroup && a2 > byGroup[s.grp]) byGroup[s.grp] = a2;
      }
      return {
        clumpCount: SWAY_INST.length,
        maxPhiDeg: +maxCurDeg.toFixed(2),
        maxPhi2Deg: +maxTipPhi2Deg.toFixed(2),
        maxPeakTipDeg: +maxPeakDeg.toFixed(2),
        byGroup: {
          bangs: +byGroup.bangs.toFixed(2),
          side: +byGroup.side.toFixed(2),
          back: +byGroup.back.toFixed(2)
        },
        bounceY: +(body.bounceY / Math.max(S, 1e-4)).toFixed(2),
        hemDeg: +(body.hemPhi / DEG).toFixed(2)
      };
    }
    function resetPeaks() {
      for (const s of SWAY_INST) s.maxPeakDeg = 0;
    }
    function reset(eyes = null) {
      accum = 0;
      simTimeMs = 0;
      windX = 0;
      windY = 0;
      prevHx = prevHy = prevYawS = prevBx = prevBy = null;
      frameKinPrev = null;
      headVX = headVY = bodyVX = bodyVY = 0;
      physPulse = 0;
      pendingKickX = pendingKickY = 0;
      for (const k in SWAY) {
        const s = SWAY[k];
        s.phi = s.w = s.phi2 = s.w2 = s.q1 = s.w1 = s.q2 = s.w2c = s.q3 = s.w3 = s.by = s.wy = s.by2 = s.wy2 = s.yv = s.ys = 0;
      }
      for (const s of SWAY_INST) {
        s.phi = s.w = s.phi2 = s.w2 = s.q1 = s.w1 = s.q2 = s.w2c = s.q3 = s.w3 = s.by = s.wy = s.by2 = s.wy2 = s.yv = s.ys = 0;
        s.maxPeakDeg = 0;
      }
      for (const s of PHYS) {
        s.phi = s.w = s.phi2 = s.w2 = s.by = s.wy = 0;
        delete s.twT;
        delete s.twI;
        delete s.twL;
      }
      for (const fn of clumpResetters) fn();
      if (eyes) {
        for (const key of ["R", "L"]) {
          const e = eyes[key];
          if (!e) continue;
          e.open = 1;
          e.smile = 0;
          e.gx = 0;
          e.gy = 0;
          if (!e.jig) continue;
          const j = e.jig;
          j.jx = j.jy = j.vx = j.vy = j.pgx = j.pgy = j.px = j.py = j.sh = 0;
          j.armed = false;
          j.t0 = -9;
        }
      }
    }
    return {
      SWAY,
      SWAY_INST,
      swayByLayer,
      CLUMP_DEF,
      PHYS,
      PHYS_BY_LAYER,
      swayInst,
      clumpPart,
      hairPart,
      physPart,
      step,
      injectImpulse,
      getTelemetry,
      resetPeaks,
      reset,
      setWind: (vx, vy) => {
        windX = vx || 0;
        windY = vy || 0;
      }
    };
  }

  // packages/k2d/vendor/limb_physics_k2d.js
  var LIMB_FIXED_DT = 1 / 240;
  function createLimbPhysics(model, layers, byName, head, user) {
    const { HX, R0, S, CHIN_Y, FACE_H, BODY_BOTTOM, body, bodyT, dressHemT } = head;
    const BODY_SPAN = Math.max(200 * S, BODY_BOTTOM - CHIN_Y);
    const waistY = model.limbs && model.limbs.legs && model.limbs.legs.waistY || model.waistY || CHIN_Y + 0.45 * BODY_SPAN;
    const limbDrive = {
      active: false,
      breathRaw: 0.5,
      dragNormX: 0,
      velYaw: 0,
      bodyX: 0,
      bodyZ: 0,
      headTilt: 0,
      mouthOpen: 0,
      handLX: 0,
      handLY: 0,
      handRX: 0,
      handRY: 0,
      isJelly: false,
      jellySqVel: 0,
      jellyBend: 0,
      tapW: 0,
      patW: 0,
      tapSide: 1,
      outYaw: 0
    };
    const layerIndexByName = {};
    for (let i = 0; i < layers.length; i++) layerIndexByName[layers[i].name] = i;
    const twL = byName["\u4E0A\u8863"] || layers.find((L) => L.bustTarget || L.path === "\u4E0A\u534A\u8EAB" && L.name !== "\u9996");
    const rawArms = model.limbs && Array.isArray(model.limbs.arms) ? model.limbs.arms : [];
    const arms = rawArms.map((sp) => {
      const shX = sp.sh[0], shY = sp.sh[1];
      const elX = sp.el[0], elY = sp.el[1];
      const tipX = sp.tip[0], tipY = sp.tip[1];
      const d1x = elX - shX, d1y = elY - shY;
      const L1 = Math.max(20 * S, Math.hypot(d1x, d1y));
      const u1x = d1x / L1, u1y = d1y / L1;
      const d2x = tipX - elX, d2y = tipY - elY;
      const L2 = Math.max(20 * S, Math.hypot(d2x, d2y));
      const u2x = d2x / L2, u2y = d2y / L2;
      const dax = tipX - shX, day = tipY - shY;
      const Ltot = Math.max(36 * S, Math.hypot(dax, day));
      const uax = dax / Ltot, uay = day / Ltot;
      const side = sp.side < 0 ? -1 : 1;
      let handAnchored = !!sp.handAnchored;
      if (sp.handAnchored === void 0 && twL) {
        const out1 = side * d1x / L1;
        const in2 = side * d2x / L2;
        const tipInTorso = tipX >= twL.x - 40 && tipX <= twL.x + twL.w + 40 && tipY >= twL.y && tipY <= twL.y + twL.h + 120;
        handAnchored = tipInTorso && (out1 > 0.18 && in2 < -0.22 || in2 < -0.35);
      }
      const sleeveExitS = sp.sleeveExit && typeof sp.sleeveExit.s === "number" ? clamp2(sp.sleeveExit.s, 0, 0.85) : 0;
      const pivX = sp.sleeveExit && Array.isArray(sp.sleeveExit.pt) ? sp.sleeveExit.pt[0] : shX;
      const pivY = sp.sleeveExit && Array.isArray(sp.sleeveExit.pt) ? sp.sleeveExit.pt[1] : shY;
      const remLen = Math.max(40 * S, Ltot - sleeveExitS * L1);
      const wrX = Array.isArray(sp.wr) && sp.wr.length >= 2 ? sp.wr[0] : lerp(elX, tipX, 0.72);
      const wrY = Array.isArray(sp.wr) && sp.wr.length >= 2 ? sp.wr[1] : lerp(elY, tipY, 0.72);
      const wrProj1 = ((wrX - shX) * u1x + (wrY - shY) * u1y) / L1;
      const wrProjAll = ((wrX - shX) * uax + (wrY - shY) * uay) / Ltot;
      let elOutX, elOutY;
      if (Array.isArray(sp.elOut) && sp.elOut.length >= 2) {
        elOutX = sp.elOut[0];
        elOutY = sp.elOut[1];
      } else {
        const projChord = (elX - shX) * uax + (elY - shY) * uay;
        const bx = elX - shX - projChord * uax;
        const by = elY - shY - projChord * uay;
        const bLen = Math.hypot(bx, by);
        if (bLen > 12 * S) {
          elOutX = bx / bLen;
          elOutY = by / bLen;
          if (side * elOutX < 0) {
            elOutX = -elOutX;
            elOutY = -elOutY;
          }
        } else {
          elOutX = side * 0.92;
          elOutY = 0.39;
        }
      }
      const refL1 = 480 * S;
      const lenScale1 = clamp2(Math.sqrt(refL1 / Math.max(120 * S, L1)), 0.8, 1.24);
      const lenScale2 = clamp2(Math.sqrt(refL1 / Math.max(120 * S, L2)), 0.8, 1.24);
      const evalBaseW1 = (px, py) => {
        if (sleeveExitS > 0) {
          const sPiv = ((px - pivX) * u1x + (py - pivY) * u1y) / remLen;
          return smoother(clamp2(sPiv / 0.28, 0, 1));
        }
        const pAll = ((px - shX) * uax + (py - shY) * uay) / Ltot;
        return smoother(clamp2((pAll - 0.05) / 0.25, 0, 1));
      };
      const elW1 = evalBaseW1(elX, elY);
      const wrW1 = evalBaseW1(wrX, wrY);
      const wrW2 = smoother(clamp2((wrProj1 - 0.72) / 0.5, 0, 1));
      let minArmLayerIdx = 1e9;
      let armMinX = 1e9, armMaxX = -1e9, armMinY = 1e9, armMaxY = -1e9;
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        if (L.limbSide === side) {
          if (i < minArmLayerIdx) minArmLayerIdx = i;
          if (L.x < armMinX) armMinX = L.x;
          if (L.x + L.w > armMaxX) armMaxX = L.x + L.w;
          if (L.y < armMinY) armMinY = L.y;
          if (L.y + L.h > armMaxY) armMaxY = L.y + L.h;
        }
      }
      return {
        side,
        layer: sp.layer || (side < 0 ? "\u8155R" : "\u8155L"),
        shX,
        shY,
        elX,
        elY,
        wrX,
        wrY,
        tipX,
        tipY,
        L1,
        u1x,
        u1y,
        L2,
        u2x,
        u2y,
        Ltot,
        uax,
        uay,
        elOutX,
        elOutY,
        poseGain: typeof sp.poseGain === "number" ? sp.poseGain : handAnchored ? 0.56 : 1,
        handAnchored,
        sleeveExitS,
        pivX,
        pivY,
        remLen,
        lenScale1,
        lenScale2,
        elW1,
        wrW1,
        wrW2,
        wrProj1,
        wrProjAll,
        minArmLayerIdx,
        armBox: armMinX < armMaxX ? [armMinX, armMinY, armMaxX, armMaxY] : null,
        theta1: 0,
        omega1: 0,
        prevOmega1: 0,
        theta2: 0,
        omega2: 0,
        prevOmega2: 0,
        theta3: 0,
        omega3: 0,
        liftY: 0,
        liftVy: 0,
        cuffDropY: 0,
        c1: 1,
        s1: 0,
        c2: 1,
        s2: 0,
        c3: 1,
        s3: 0,
        rotElX: elX,
        rotElY: elY,
        rotWrX: wrX,
        rotWrY: wrY,
        lastWristDx: 0,
        lastWristDy: 0
      };
    });
    const bySide = {};
    for (const a of arms) bySide[a.side] = a;
    const wideSleeves = [];
    const wideSleeveByLayer = {};
    for (let i = 0; i < layers.length; i++) {
      const L = layers[i];
      if (L.hidden || L.path !== "\u4E0A\u534A\u8EAB" || typeof L.limbSide === "number" || L.bustTarget || L.name === "\u9996") continue;
      if (L.h < 3.6 * R0) continue;
      const leftExt = HX - L.x;
      const rightExt = L.x + L.w - HX;
      if (leftExt > 2.2 * R0 && rightExt > 2.2 * R0) continue;
      const side = rightExt > leftExt ? 1 : -1;
      if (bySide[side]) continue;
      const farExt = side < 0 ? leftExt : rightExt;
      if (farExt < 2.6 * R0) continue;
      const ws = {
        name: L.name,
        side,
        x0: L.x,
        y0: L.y,
        w: L.w,
        h: L.h,
        pivX: HX + side * 2.05 * R0,
        pivY: L.y + 0.16 * L.h,
        lapelInner: 1.92 * R0,
        lapelOuter: 2.95 * R0,
        phi1: 0,
        w1: 0,
        prevW1: 0,
        phi2: 0,
        w2: 0,
        liftY: 0,
        liftVy: 0
      };
      wideSleeves.push(ws);
      wideSleeveByLayer[L.name] = ws;
    }
    const tailSpanRef = Math.max(80 * S, BODY_BOTTOM - waistY);
    const topwearSeamMeta = {};
    for (let i = 0; i < layers.length; i++) {
      const L = layers[i];
      if (L.hidden || L.path !== "\u4E0A\u534A\u8EAB" || typeof L.limbSide === "number" || L.name === "\u9996") continue;
      const belowWaist = L.y + L.h - waistY;
      const hasLongTail = belowWaist > 0.36 * tailSpanRef;
      const placketSides = [];
      for (const a of arms) {
        if (a.handAnchored || a.sleeveExitS > 0 || !a.armBox) continue;
        if (i <= a.minArmLayerIdx) continue;
        const ab = a.armBox;
        const ox0 = Math.max(L.x, ab[0]), oy0 = Math.max(L.y, ab[1]);
        const ox1 = Math.min(L.x + L.w, ab[2]), oy1 = Math.min(L.y + L.h, ab[3]);
        if (ox1 > ox0 + 16 * S && oy1 > oy0 + 140 * S && L.y + L.h > a.elY + 0.25 * a.L2) {
          placketSides.push(a.side);
        }
      }
      if (hasLongTail || placketSides.length > 0) {
        topwearSeamMeta[L.name] = {
          hasLongTail,
          placketSides,
          placketTopY: Math.max(CHIN_Y + 0.8 * FACE_H, waistY - 0.14 * BODY_SPAN),
          tailBottomY: L.y + L.h
        };
      }
    }
    const legs = {
      theta: 0,
      omega: 0,
      prevOmega: 0,
      hemTheta: 0,
      hemOmega: 0,
      c: 1,
      s: 0,
      spread: 0,
      weightY: 0,
      weightVy: 0,
      waistY
    };
    let prevYawForLimbs = 0;
    let prevBodySv = 0;
    let prevBodyRv = 0;
    let prevBodyBounceV = 0;
    let filtAccX = 0, filtAccR = 0, filtAccY = 0;
    let prevDrv = null;
    let accum = 0;
    function applyUnilateralWall(theta, omega, side, wNat, wallStart, hardCap) {
      const inward = -side * theta;
      const inVel = -side * omega;
      let extraAcc = 0;
      if (inward > wallStart) {
        extraAcc += -side * (-4.8 * wNat * wNat * (inward - wallStart));
        if (inVel > 0) extraAcc += -side * (-2.8 * wNat * inVel);
      }
      return { extraAcc, hardCap };
    }
    function stepSub(h, t, drv) {
      const {
        kOn,
        cs,
        breathRaw,
        dragNormX,
        velYaw,
        bodyX,
        bodyZ,
        headTilt,
        mouthOpen,
        handLX,
        handLY,
        handRX,
        handRY,
        isJelly,
        jAmp,
        jSqNorm,
        jellyBend,
        tapW,
        patW,
        tapSide,
        outYaw,
        bodyAccX,
        bodyAccR,
        bodyAccY
      } = drv;
      for (let i = 0; i < arms.length; i++) {
        const a = arms[i];
        const side = a.side;
        const phase = side < 0 ? 0 : 2.15;
        const breathPhase2 = breathRaw - 0.5;
        const breathFloat = side * (0.038 * breathPhase2 + 0.024 * Math.sin(t * 0.52 + phase) + 0.015 * Math.sin(t * 0.89 + phase * 1.7 + 0.55) + 9e-3 * Math.cos(t * 0.31 + (side < 0 ? 0.2 : 2.8)));
        const hX = side < 0 ? handRX : handLX;
        const hY = side < 0 ? handRY : handLY;
        const speakDrive = hX * 0.088 + side * mouthOpen * (0.044 * Math.sin(t * 1.62 + phase) + 0.022 * Math.cos(t * 2.45 + phase));
        const gravPendulum = -body.roll * (a.handAnchored ? 0.22 : 0.44);
        const shoulderInert = -clamp2(bodyAccX * 18e-5, -0.055, 0.055) - clamp2(bodyAccR * 0.012, -0.032, 0.032);
        const turnCounter = -bodyZ * 0.0102 - bodyX * 52e-4 - outYaw * 23e-4 - headTilt * 3e-3 - velYaw * 17e-4;
        const dragTrail = -dragNormX * 0.118;
        const isTappedSide = side * tapSide > 0 ? 1 : 0.45;
        const gestureArm1 = tapW * (side * 0.064 * isTappedSide) + patW * (-side * 0.044);
        const jellyFlare = isJelly ? side * jSqNorm * 0.072 - jellyBend * 0.5 : side * jSqNorm * 0.038;
        const rawT1 = kOn * a.poseGain * ((breathFloat + speakDrive + turnCounter + dragTrail + gestureArm1 + gravPendulum + shoulderInert) * jAmp + jellyFlare);
        const max1 = isJelly ? 0.128 : 0.092;
        const max1Eff = !a.handAnchored && -side * rawT1 > 0 ? Math.min(max1, 0.012) : max1;
        const tgt1 = max1Eff * Math.tanh(rawT1 / max1Eff);
        a.prevOmega1 = a.omega1;
        const w1 = (isJelly ? 9.6 : 9) * a.lenScale1;
        const z1 = isJelly ? 0.5 : 0.64;
        let acc1 = w1 * w1 * (tgt1 - a.theta1) - 2 * z1 * w1 * a.omega1;
        if (!a.handAnchored) {
          acc1 += applyUnilateralWall(a.theta1, a.omega1, side, w1, 5e-3, 0.018).extraAcc;
        }
        a.omega1 += acc1 * h;
        a.theta1 += a.omega1 * h;
        if (!a.handAnchored && -side * a.theta1 > 0.018) {
          a.theta1 = -side * 0.018;
          if (-side * a.omega1 > 0) a.omega1 = 0;
        }
        const lag2 = -Math.tanh(a.omega1 * 0.06) * (isJelly ? 0.022 : 0.014);
        const breathElbow = side * (0.024 * Math.sin(t * 0.52 - 0.65 + phase) + 0.026 * breathPhase2 + 0.015 * Math.cos(t * 1.12 + phase * 1.35));
        const gestureArm2 = tapW * (side * 0.078 * isTappedSide) + patW * (-side * 0.052);
        const anchBoost = a.handAnchored ? 1.5 : 1;
        const rawT2 = kOn * a.poseGain * anchBoost * (a.theta1 * 0.8 + lag2 + gestureArm2 + breathElbow + side * (hY * 0.092 + mouthOpen * 0.044 * Math.cos(t * 1.72 + phase) + (isJelly ? jSqNorm * 0.055 : 0)));
        const max2 = isJelly ? 0.175 : 0.13;
        const max2Eff = !a.handAnchored && -side * rawT2 > 0 ? Math.min(max2, 0.014) : max2;
        const tgt2 = max2Eff * Math.tanh(rawT2 / max2Eff);
        a.prevOmega2 = a.omega2;
        const w2 = (isJelly ? 8.8 : 8.2) * a.lenScale2;
        const z2 = isJelly ? 0.44 : 0.54;
        let acc2 = w2 * w2 * (tgt2 - a.theta2) - 2 * z2 * w2 * a.omega2;
        if (!a.handAnchored) {
          acc2 += applyUnilateralWall(a.theta2, a.omega2, side, w2, 6e-3, 0.022).extraAcc;
        }
        a.omega2 += acc2 * h;
        a.theta2 += a.omega2 * h;
        if (!a.handAnchored && -side * a.theta2 > 0.022) {
          a.theta2 = -side * 0.022;
          if (-side * a.omega2 > 0) a.omega2 = 0;
        }
        const lag3 = -Math.tanh(a.omega2 * 0.06) * (isJelly ? 0.018 : 0.012);
        const breathWrist = side * (0.02 * Math.sin(t * 0.52 - 1.25 + phase) + 0.012 * Math.cos(t * 1.28 + phase) + mouthOpen * 0.026 * Math.sin(t * 2.1 + phase));
        const rawT3 = kOn * a.poseGain * (a.theta2 * 0.76 + lag3 + breathWrist);
        const max3 = isJelly ? 0.105 : 0.076;
        const max3Eff = !a.handAnchored && -side * rawT3 > 0 ? Math.min(max3, 0.012) : max3;
        const tgt3 = max3Eff * Math.tanh(rawT3 / max3Eff);
        const w3 = isJelly ? 8 : 7.4;
        const z3 = isJelly ? 0.42 : 0.5;
        let acc3 = w3 * w3 * (tgt3 - a.theta3) - 2 * z3 * w3 * a.omega3;
        if (!a.handAnchored) {
          acc3 += applyUnilateralWall(a.theta3, a.omega3, side, w3, 5e-3, 0.016).extraAcc;
        }
        a.omega3 += acc3 * h;
        a.theta3 += a.omega3 * h;
        if (!a.handAnchored && -side * a.theta3 > 0.016) {
          a.theta3 = -side * 0.016;
          if (-side * a.omega3 > 0) a.omega3 = 0;
        }
        const tgtLiftY = kOn * a.poseGain * (-6.4 * cs * breathPhase2 - hY * 7.2 * cs + 3.2 * cs * Math.sin(t * 0.52 - 0.35 + phase) - tapW * 5.6 * cs * isTappedSide - patW * 3.2 * cs - clamp2(bodyAccY * 8e-3, -6 * cs, 6 * cs) - (isJelly ? jSqNorm * 8.2 * cs : jSqNorm * 4 * cs));
        const wLift = 5.4, zLift = 0.66;
        a.liftVy += (wLift * wLift * (tgtLiftY - a.liftY) - 2 * zLift * wLift * a.liftVy) * h;
        a.liftY = clamp2(a.liftY + a.liftVy * h, -14 * cs, 14 * cs);
        a.cuffDropY = kOn * a.poseGain * (2.6 * cs * Math.sin(t * 0.52 - 1.1 + phase) - a.liftVy * 0.055);
      }
      for (let i = 0; i < wideSleeves.length; i++) {
        const ws = wideSleeves[i];
        const side = ws.side;
        const phase = side < 0 ? 0.35 : 2.5;
        const breathPhase2 = breathRaw - 0.5;
        const rawP1 = kOn * (side * (0.034 * breathPhase2 + 0.026 * Math.sin(t * 0.5 + phase) + 0.015 * Math.sin(t * 0.88 + phase)) - dragNormX * 0.115 - bodyZ * 0.0102 - outYaw * 24e-4 - clamp2(bodyAccX * 22e-5, -0.054, 0.054) - body.roll * 0.42) * jAmp;
        const maxP1 = isJelly ? 0.098 : 0.078;
        const maxP1Eff = -side * rawP1 > 0 ? Math.min(maxP1, 0.016) : maxP1;
        const tgtP1 = maxP1Eff * Math.tanh(rawP1 / maxP1Eff);
        ws.prevW1 = ws.w1;
        const wS1 = isJelly ? 8 : 7.4, zS1 = isJelly ? 0.46 : 0.54;
        ws.w1 += (wS1 * wS1 * (tgtP1 - ws.phi1) - 2 * zS1 * wS1 * ws.w1) * h;
        ws.phi1 = clamp2(ws.phi1 + ws.w1 * h, -maxP1, maxP1);
        if (-side * ws.phi1 > 0.022) {
          ws.phi1 = -side * 0.022;
          if (-side * ws.w1 > 0) ws.w1 = 0;
        }
        const lagS2 = -Math.tanh(ws.w1 * 0.07) * 0.018;
        const rawP2 = kOn * (ws.phi1 * 0.86 + lagS2 + side * (0.026 * Math.sin(t * 0.5 - 0.95 + phase) + 0.016 * Math.cos(t * 1.15 + phase)));
        const maxP2 = isJelly ? 0.118 : 0.092;
        const tgtP2 = maxP2 * Math.tanh(rawP2 / maxP2);
        const wS2 = isJelly ? 7 : 6.4, zS2 = isJelly ? 0.42 : 0.5;
        ws.w2 += (wS2 * wS2 * (tgtP2 - ws.phi2) - 2 * zS2 * wS2 * ws.w2) * h;
        ws.phi2 = clamp2(ws.phi2 + ws.w2 * h, -maxP2, maxP2);
        const tgtL = kOn * (-6.8 * cs * breathPhase2 + 3.4 * cs * Math.sin(t * 0.5 - 0.4 + phase) - jSqNorm * 6 * cs);
        ws.liftVy += (24 * (tgtL - ws.liftY) - 6.4 * ws.liftVy) * h;
        ws.liftY = clamp2(ws.liftY + ws.liftVy * h, -13 * cs, 13 * cs);
      }
      const lg = legs;
      const breathPhase = breathRaw - 0.5;
      const rawHip = kOn * (0.02 * Math.sin(t * 0.43 + 0.4) + bodyX * 62e-4 + bodyZ * 56e-4 + outYaw * 105e-5 - dragNormX * 0.072 - clamp2(bodyAccX * 14e-5, -0.036, 0.036) + (isJelly ? jellyBend * 0.28 : 0));
      const maxHip = isJelly ? 0.072 : 0.056;
      const tgtHip = maxHip * Math.tanh(rawHip / maxHip);
      lg.prevOmega = lg.omega;
      const wHip = isJelly ? 8.6 : 8, zHip = isJelly ? 0.5 : 0.66;
      lg.omega += (wHip * wHip * (tgtHip - lg.theta) - 2 * zHip * wHip * lg.omega) * h;
      lg.theta += lg.omega * h;
      const lagHem = -Math.tanh(lg.omega * 0.07) * (isJelly ? 0.02 : 0.014);
      const rawHem = kOn * (lg.theta * 0.94 + lagHem + 0.018 * Math.sin(t * 0.43 - 0.78));
      const maxHem = isJelly ? 0.105 : 0.082;
      const tgtHem = maxHem * Math.tanh(rawHem / maxHem);
      const wHem = isJelly ? 7.4 : 6.8, zHem = isJelly ? 0.44 : 0.52;
      lg.hemOmega += (wHem * wHem * (tgtHem - lg.hemTheta) - 2 * zHem * wHem * lg.hemOmega) * h;
      lg.hemTheta += lg.hemOmega * h;
      lg.spread = kOn * (0.01 * breathPhase + 7e-3 * Math.sin(t * 0.52 + 1) + Math.abs(lg.hemTheta) * 0.22 + (isJelly ? Math.abs(jSqNorm) * 0.02 : Math.abs(jSqNorm) * 9e-3));
      const tgtWeightY = kOn * (3 * cs * Math.sin(t * 0.43 + 0.4) + bodyZ * 0.42 * cs + bodyX * 0.22 * cs);
      lg.weightVy += (22 * (tgtWeightY - lg.weightY) - 6.6 * lg.weightVy) * h;
      lg.weightY = clamp2(lg.weightY + lg.weightVy * h, -10 * cs, 10 * cs);
    }
    function step(dt, timeMs, state) {
      const totalDt = Math.min(Math.max(dt, 0), 0.12);
      const { F, idle, dragAccX } = state;
      const active2 = user.body > 0.01 && (idle || limbDrive.active);
      const kOn = active2 ? user.body : 0;
      const cs = S;
      const extOn = limbDrive.active;
      const breathRaw = extOn ? limbDrive.breathRaw : 0.5 + 0.5 * body.breath;
      const dragNormX = extOn ? limbDrive.dragNormX : clamp2(dragAccX / 12e3, -1, 1);
      const velYaw = extOn ? limbDrive.velYaw : totalDt > 1e-4 ? clamp2((F.yaw - prevYawForLimbs) / totalDt, -180, 180) : 0;
      prevYawForLimbs = F.yaw;
      const rawAccX = totalDt > 1e-4 ? clamp2((body.sv - prevBodySv) / totalDt, -900, 900) : 0;
      const rawAccR = totalDt > 1e-4 ? clamp2((body.rv - prevBodyRv) / totalDt, -24, 24) : 0;
      const rawAccY = totalDt > 1e-4 ? clamp2((body.bounceV - prevBodyBounceV) / totalDt, -1200, 1200) : 0;
      const aAcc = totalDt > 1e-5 ? 1 - Math.exp(-totalDt * 22) : 1;
      filtAccX += (rawAccX - filtAccX) * aAcc;
      filtAccR += (rawAccR - filtAccR) * aAcc;
      filtAccY += (rawAccY - filtAccY) * aAcc;
      prevBodySv = body.sv;
      prevBodyRv = body.rv;
      prevBodyBounceV = body.bounceV;
      const drv = {
        kOn,
        cs,
        breathRaw,
        dragNormX,
        velYaw,
        bodyX: extOn ? limbDrive.bodyX : F.bodyX * 10,
        bodyZ: extOn ? limbDrive.bodyZ : F.roll * 0.35,
        headTilt: extOn ? limbDrive.headTilt : F.roll * 0.5,
        mouthOpen: extOn ? limbDrive.mouthOpen : clamp2(F.mouthOpen, 0, 1),
        handLX: extOn ? limbDrive.handLX : 0,
        handLY: extOn ? limbDrive.handLY : 0,
        handRX: extOn ? limbDrive.handRX : 0,
        handRY: extOn ? limbDrive.handRY : 0,
        isJelly: extOn ? limbDrive.isJelly : false,
        jAmp: extOn && limbDrive.isJelly ? 1.3 : 1,
        jSqNorm: extOn && limbDrive.isJelly ? clamp2(limbDrive.jellySqVel * 4.2, -1, 1) : clamp2(body.bounceY / Math.max(12 * S, 1), -1, 1) * 0.65,
        jellyBend: extOn ? limbDrive.jellyBend : 0,
        tapW: extOn ? limbDrive.tapW : 0,
        patW: extOn ? limbDrive.patW : 0,
        tapSide: extOn ? limbDrive.tapSide : 1,
        outYaw: extOn ? limbDrive.outYaw : F.yaw,
        bodyAccX: filtAccX,
        bodyAccR: filtAccR,
        bodyAccY: filtAccY
      };
      if (totalDt > 1e-6) {
        const pD = prevDrv || drv;
        accum += totalDt;
        const nSub = Math.floor((accum + 1e-9) / LIMB_FIXED_DT);
        const tEnd = timeMs * 1e-3;
        const subDrv = Object.assign({}, drv);
        for (let sub = 0; sub < nSub; sub++) {
          const f = nSub > 1 ? (sub + 1) / nSub : 1;
          subDrv.breathRaw = lerp(pD.breathRaw, drv.breathRaw, f);
          subDrv.dragNormX = lerp(pD.dragNormX, drv.dragNormX, f);
          subDrv.velYaw = lerp(pD.velYaw, drv.velYaw, f);
          subDrv.bodyX = lerp(pD.bodyX, drv.bodyX, f);
          subDrv.bodyZ = lerp(pD.bodyZ, drv.bodyZ, f);
          subDrv.headTilt = lerp(pD.headTilt, drv.headTilt, f);
          subDrv.outYaw = lerp(pD.outYaw, drv.outYaw, f);
          subDrv.bodyAccX = lerp(pD.bodyAccX, drv.bodyAccX, f);
          subDrv.bodyAccR = lerp(pD.bodyAccR, drv.bodyAccR, f);
          subDrv.bodyAccY = lerp(pD.bodyAccY, drv.bodyAccY, f);
          const t = tEnd - (nSub - 1 - sub) * LIMB_FIXED_DT;
          stepSub(LIMB_FIXED_DT, t, subDrv);
          accum -= LIMB_FIXED_DT;
        }
        prevDrv = drv;
      }
      for (let i = 0; i < arms.length; i++) {
        const a = arms[i];
        a.c1 = Math.cos(a.theta1);
        a.s1 = Math.sin(a.theta1);
        const th12 = a.theta1 + a.theta2;
        a.c2 = Math.cos(th12);
        a.s2 = Math.sin(th12);
        const th123 = th12 + a.theta3;
        a.c3 = Math.cos(th123);
        a.s3 = Math.sin(th123);
        const ec1 = Math.cos(a.theta1 * a.elW1), es1 = Math.sin(a.theta1 * a.elW1);
        const elDx = a.elX - a.pivX, elDy = a.elY - a.pivY;
        a.rotElX = a.pivX + (elDx * ec1 + elDy * es1);
        a.rotElY = a.pivY + (-elDx * es1 + elDy * ec1);
        const wc1 = Math.cos(a.theta1 * a.wrW1), ws1 = Math.sin(a.theta1 * a.wrW1);
        const wrDx1 = a.wrX - a.pivX, wrDy1 = a.wrY - a.pivY;
        const wx1 = a.pivX + (wrDx1 * wc1 + wrDy1 * ws1);
        const wy1 = a.pivY + (-wrDx1 * ws1 + wrDy1 * wc1);
        const wc2 = Math.cos(a.theta2 * a.wrW2), ws2 = Math.sin(a.theta2 * a.wrW2);
        const wrDx2 = wx1 - a.rotElX, wrDy2 = wy1 - a.rotElY;
        a.rotWrX = a.rotElX + (wrDx2 * wc2 + wrDy2 * ws2);
        a.rotWrY = a.rotElY + (-wrDx2 * ws2 + wrDy2 * wc2);
      }
      legs.c = Math.cos(legs.theta);
      legs.s = Math.sin(legs.theta);
    }
    function armLocalPoint(a, x, y, out) {
      const th1 = a.theta1, th2 = a.theta2, th3 = a.theta3, ly = a.liftY;
      if (Math.abs(th1) < 1e-5 && Math.abs(th2) < 1e-5 && Math.abs(th3) < 1e-5 && Math.abs(ly) < 1e-4) {
        out[0] = x;
        out[1] = y;
        return;
      }
      const ox = x - a.shX, oy = y - a.shY;
      if (a.handAnchored) {
        const rawP1 = (ox * a.u1x + oy * a.u1y) / a.L1;
        const p1 = clamp2(rawP1, 0, 1);
        const d1 = Math.hypot(x - (a.shX + p1 * a.L1 * a.u1x), y - (a.shY + p1 * a.L1 * a.u1y));
        const ex = x - a.elX, ey = y - a.elY;
        const p2 = clamp2((ex * a.u2x + ey * a.u2y) / a.L2, 0, 1);
        const d2 = Math.hypot(x - (a.elX + p2 * a.L2 * a.u2x), y - (a.elY + p2 * a.L2 * a.u2y));
        const fB = smoother(clamp2((d1 - d2 + 22 * S) / (44 * S), 0, 1));
        const sArc = fB < 0.5 && rawP1 < 0 ? 0 : lerp(p1 * 0.5, 0.5 + p2 * 0.5, fB);
        const rootStart = Math.max(0.05, a.sleeveExitS * 0.5);
        const rootSpan = Math.max(0.1, Math.min(0.22, 0.5 - rootStart));
        const rootW = smoother(clamp2((sArc - rootStart) / rootSpan, 0, 1));
        const endW = 1 - 0.95 * smoother(clamp2((sArc - 0.56) / 0.38, 0, 1));
        const bellW = rootW * endW;
        if (bellW <= 1e-4) {
          out[0] = x;
          out[1] = y;
          return;
        }
        const ang12 = th1 * bellW;
        const c12 = Math.cos(ang12), s12 = Math.sin(ang12);
        const px2 = x - a.pivX, py2 = y - a.pivY;
        let tx2 = a.pivX + (px2 * c12 + py2 * s12);
        let ty2 = a.pivY + (-px2 * s12 + py2 * c12);
        const elbowBell = rootW * (1 - smoother(clamp2((sArc - 0.5) / 0.4, 0, 1)));
        if (elbowBell > 1e-4) {
          const bowPx = (th2 * 0.85 + th1 * 0.28) * a.L1 * 0.38;
          tx2 += a.elOutX * bowPx * elbowBell;
          ty2 += a.elOutY * bowPx * elbowBell + ly * 0.85 * elbowBell;
        }
        out[0] = tx2;
        out[1] = ty2;
        return;
      }
      const proj1 = (ox * a.u1x + oy * a.u1y) / a.L1;
      let w1;
      if (a.sleeveExitS > 0) {
        if (proj1 <= a.sleeveExitS) {
          out[0] = x;
          out[1] = y;
          return;
        }
        const sFromPiv = ((x - a.pivX) * a.u1x + (y - a.pivY) * a.u1y) / a.remLen;
        w1 = smoother(clamp2(sFromPiv / 0.28, 0, 1));
      } else {
        const projAll = (ox * a.uax + oy * a.uay) / a.Ltot;
        const wAxial = smoother(clamp2((projAll - 0.05) / 0.25, 0, 1));
        const armpitZone = 1 - smoother(clamp2((proj1 - 0.1) / 0.46, 0, 1));
        let medialFade = 1;
        if (armpitZone > 1e-4) {
          const outDist = a.side * (ox * a.u1y - oy * a.u1x);
          if (outDist < 0) {
            const mPin = smoother(clamp2(-outDist / (0.28 * a.L1), 0, 1)) * armpitZone * 0.62;
            medialFade = 1 - mPin;
          }
        }
        w1 = wAxial * medialFade;
      }
      if (w1 <= 1e-4) {
        out[0] = x;
        out[1] = y;
        return;
      }
      const ang1 = th1 * w1;
      const c1 = Math.cos(ang1), s1 = Math.sin(ang1);
      const px = x - a.pivX, py = y - a.pivY;
      let tx = a.pivX + (px * c1 + py * s1);
      let ty = a.pivY + (-px * s1 + py * c1);
      const w2 = smoother(clamp2((proj1 - 0.72) / 0.5, 0, 1)) * w1;
      if (w2 > 1e-4 && Math.abs(th2) > 1e-5) {
        const ang2 = th2 * w2;
        const c2 = Math.cos(ang2), s2 = Math.sin(ang2);
        const ex = tx - a.rotElX, ey = ty - a.rotElY;
        tx = a.rotElX + (ex * c2 + ey * s2);
        ty = a.rotElY + (-ex * s2 + ey * c2);
      }
      const proj2 = ((x - a.elX) * a.u2x + (y - a.elY) * a.u2y) / a.L2;
      const w3 = smoother(clamp2((proj2 - 0.4) / 0.44, 0, 1)) * w1;
      if (w3 > 1e-4 && Math.abs(th3) > 1e-5) {
        const ang3 = th3 * w3;
        const c3 = Math.cos(ang3), s3 = Math.sin(ang3);
        const wx = tx - a.rotWrX, wy = ty - a.rotWrY;
        tx = a.rotWrX + (wx * c3 + wy * s3);
        ty = a.rotWrY + (-wx * s3 + wy * c3);
      }
      const liftProfile = 0.42 + 0.58 * smoother(clamp2(proj1 / 1.15, 0, 1));
      ty += ly * w1 * liftProfile + a.cuffDropY * w3;
      out[0] = tx;
      out[1] = ty;
    }
    const tmpArm = [0, 0];
    function armDeform(a, x, y, out) {
      armLocalPoint(a, x, y, tmpArm);
      bodyT(tmpArm[0], tmpArm[1], out);
    }
    function wideSleeveDeform(ws, x, y, out) {
      const latDist = ws.side * (x - HX);
      if (latDist <= ws.lapelInner) {
        bodyT(x, y, out);
        return;
      }
      const wLat = smoother(clamp2((latDist - ws.lapelInner) / Math.max(20 * S, ws.lapelOuter - ws.lapelInner), 0, 1));
      const wVert = smoother(clamp2((y - (ws.y0 + 0.12 * ws.h)) / Math.max(40 * S, 0.28 * ws.h), 0, 1));
      const wDrape = wLat * wVert;
      if (wDrape <= 1e-4) {
        bodyT(x, y, out);
        return;
      }
      const wLower = smoother(clamp2((y - (ws.y0 + 0.4 * ws.h)) / Math.max(40 * S, 0.46 * ws.h), 0, 1));
      const ang = (ws.phi1 + ws.phi2 * wLower) * wDrape;
      const c = Math.cos(ang), s = Math.sin(ang);
      const px = x - ws.pivX, py = y - ws.pivY;
      const ripple = (ws.phi2 - ws.phi1) * 34 * S * Math.sin((y - ws.pivY) / Math.max(80 * S, ws.h * 0.45) * Math.PI) * wLower * wDrape;
      const tx = ws.pivX + (px * c + py * s) + ripple;
      const ty = ws.pivY + (-px * s + py * c) + ws.liftY * wDrape;
      bodyT(tx, ty, out);
    }
    function evalLowerOffset(x, y, outDelta) {
      const lg = legs;
      const span = Math.max(1, BODY_BOTTOM - waistY);
      const sY = clamp2((y - waistY) / span, 0, 1);
      const wHip = smoother(clamp2((sY - 0.04) / 0.34, 0, 1));
      if (wHip <= 1e-4) {
        outDelta[0] = 0;
        outDelta[1] = 0;
        return;
      }
      const wHem = smoother(clamp2((sY - 0.22) / 0.62, 0, 1));
      const ang = lg.theta * wHip + lg.hemTheta * wHem;
      const c = Math.cos(ang), s = Math.sin(ang);
      const dx = x - HX;
      const dy = y - waistY;
      const flare = 1 + lg.spread * (0.45 * wHip + 0.55 * wHem);
      const rx = HX + (dx * c + dy * s) * flare;
      const sideSmooth = Math.tanh(dx / Math.max(40 * S, 0.72 * R0));
      const hemLift = Math.abs(lg.hemTheta) * span * 0.024 * wHem * sideSmooth * sideSmooth;
      const ry = waistY + (-dx * s + dy * c) + lg.weightY * sideSmooth * wHip * 0.36 - hemLift;
      outDelta[0] = rx - x;
      outDelta[1] = ry - y;
    }
    const tmpLow = [0, 0];
    function lowerLimbDeform(x, y, out) {
      dressHemT(x, y, out);
      evalLowerOffset(x, y, tmpLow);
      out[0] += tmpLow[0];
      out[1] += tmpLow[1];
    }
    const tmpPlack = [0, 0];
    function applyTopwearSeamFollow(layerName, x, y, out) {
      const meta = topwearSeamMeta[layerName];
      if (!meta) return;
      if (meta.hasLongTail && y > waistY) {
        evalLowerOffset(x, y, tmpLow);
        const sTail = smoother(clamp2((y - waistY) / Math.max(80 * S, 0.45 * tailSpanRef), 0, 1));
        out[0] += tmpLow[0] * 0.55 * sTail;
        out[1] += tmpLow[1] * 0.4 * sTail;
      }
      if (meta.placketSides.length > 0 && y > meta.placketTopY) {
        const vW = smoother(clamp2((y - meta.placketTopY) / Math.max(60 * S, 0.38 * tailSpanRef), 0, 1));
        if (vW > 1e-4) {
          for (let si = 0; si < meta.placketSides.length; si++) {
            const side = meta.placketSides[si];
            const a = bySide[side];
            if (!a) continue;
            const lat = side * (x - HX);
            if (lat <= 0.7 * R0) continue;
            const lW = smoother(clamp2((lat - 0.7 * R0) / (1.35 * R0), 0, 1));
            armLocalPoint(a, x, y, tmpPlack);
            const armDx = tmpPlack[0] - x;
            const armDy = tmpPlack[1] - y;
            if (side * armDx > 0) {
              const kFollow = 0.68 * vW * lW;
              out[0] += armDx * kFollow;
              out[1] += armDy * kFollow * 0.45;
            }
          }
        }
      }
    }
    function reset() {
      prevYawForLimbs = 0;
      prevBodySv = 0;
      prevBodyRv = 0;
      prevBodyBounceV = 0;
      filtAccX = filtAccR = filtAccY = 0;
      prevDrv = null;
      accum = 0;
      Object.assign(limbDrive, {
        active: false,
        breathRaw: 0.5,
        dragNormX: 0,
        velYaw: 0,
        bodyX: 0,
        bodyZ: 0,
        headTilt: 0,
        mouthOpen: 0,
        handLX: 0,
        handLY: 0,
        handRX: 0,
        handRY: 0,
        isJelly: false,
        jellySqVel: 0,
        jellyBend: 0,
        tapW: 0,
        patW: 0,
        tapSide: 1,
        outYaw: 0
      });
      for (const a of arms) {
        a.theta1 = a.omega1 = a.prevOmega1 = 0;
        a.theta2 = a.omega2 = a.prevOmega2 = 0;
        a.theta3 = a.omega3 = 0;
        a.liftY = a.liftVy = a.cuffDropY = 0;
        a.c1 = 1;
        a.s1 = 0;
        a.c2 = 1;
        a.s2 = 0;
        a.c3 = 1;
        a.s3 = 0;
        a.rotElX = a.elX;
        a.rotElY = a.elY;
        a.rotWrX = a.wrX;
        a.rotWrY = a.wrY;
        a.lastWristDx = a.lastWristDy = 0;
      }
      for (const ws of wideSleeves) {
        ws.phi1 = ws.w1 = ws.prevW1 = ws.phi2 = ws.w2 = ws.liftY = ws.liftVy = 0;
      }
      legs.theta = legs.omega = legs.prevOmega = legs.hemTheta = legs.hemOmega = 0;
      legs.spread = legs.weightY = legs.weightVy = 0;
      legs.c = 1;
      legs.s = 0;
    }
    return {
      arms,
      bySide,
      wideSleeves,
      wideSleeveByLayer,
      topwearSeamMeta,
      legs,
      waistY,
      limbDrive,
      step,
      armDeform,
      wideSleeveDeform,
      lowerLimbDeform,
      applyTopwearSeamFollow,
      reset
    };
  }

  // packages/k2d/vendor/acting_director.js
  function createActingDirector(opts = {}) {
    const enabled = opts.enabled !== false;
    let rngState = (opts.seed || 1337) >>> 0;
    function rand() {
      rngState = rngState * 1664525 + 1013904223 >>> 0;
      return rngState / 4294967296;
    }
    const rnd = (a, b) => a + rand() * (b - a);
    let saccNextMs = 1350;
    let saccTargetX = 0;
    let saccTargetY = 0;
    let saccX = 0;
    let saccY = 0;
    let pupilPulse = 0;
    let pupilVel = 0;
    let beatNextMs = 3600;
    let beat = null;
    let reaction = null;
    const out = {
      yaw: 0,
      pitch: 0,
      roll: 0,
      gazeX: 0,
      gazeY: 0,
      irisSize: 0,
      eyeMul: 1,
      eyeSmile: 0,
      eyeTilt: 0,
      browY: 0,
      browAngle: 0,
      cheek: 0,
      mouthForm: 0,
      mouthOpen: 0,
      breath: 0,
      blinkTrig: false,
      activeBeat: "calm",
      activeReaction: null
    };
    function breathWave(timeMs) {
      const u = (timeMs / 4200 % 1 + 1) % 1;
      if (u < 0.32) return smoother(u / 0.32) * 2 - 1;
      if (u < 0.42) return 1 - 0.04 * ((u - 0.32) / 0.1);
      if (u < 0.88) return lerp(0.96, -1, smoother((u - 0.42) / 0.46));
      return -1;
    }
    function startBeat(timeMs, kind = null) {
      const pick = kind || ["curious_tilt", "glance_return", "serene_sigh"][Math.floor(rand() * 3)];
      const dur = pick === "curious_tilt" ? 3200 : pick === "glance_return" ? 3400 : 3e3;
      const side = rand() < 0.5 ? -1 : 1;
      beat = { kind: pick, t0: timeMs, dur, side, blinked: false };
      beatNextMs = timeMs + dur + rnd(2400, 5200);
    }
    function triggerReaction(zone, timeMs, side = 1) {
      if (zone === "pat") {
        reaction = { kind: "pat", t0: timeMs, dur: 2200, side };
      } else if (zone === "cheek") {
        reaction = { kind: "cheek", t0: timeMs, dur: 2500, side: side || 1 };
      } else if (zone === "shoulder") {
        reaction = { kind: "shoulder", t0: timeMs, dur: 1700, side: side || 1 };
      } else if (zone === "curious_tilt" || zone === "glance_return" || zone === "serene_sigh") {
        startBeat(timeMs, zone);
      }
    }
    function step(dt, timeMs, ctx = {}) {
      out.yaw = 0;
      out.pitch = 0;
      out.roll = 0;
      out.gazeX = 0;
      out.gazeY = 0;
      out.irisSize = 0;
      out.eyeMul = 1;
      out.eyeSmile = 0;
      out.eyeTilt = 0;
      out.browY = 0;
      out.browAngle = 0;
      out.cheek = 0;
      out.mouthForm = 0;
      out.mouthOpen = 0;
      out.blinkTrig = false;
      out.activeBeat = "calm";
      out.activeReaction = null;
      const br = breathWave(timeMs);
      out.breath = br;
      if (!enabled) return out;
      const isIdle = ctx.idle !== false;
      const pointerActive = !!ctx.pointerActive;
      const speaking = !!ctx.speaking;
      const h = Math.min(Math.max(dt || 1 / 60, 0), 0.05);
      if (isIdle && !speaking) {
        out.pitch += br * 0.95;
        out.browY += Math.max(0, br) * 0.04;
      }
      if (isIdle && timeMs >= saccNextMs) {
        const mag = pointerActive ? 0.11 : 0.24;
        saccTargetX = rand() < 0.35 ? 0 : rnd(-mag, mag);
        saccTargetY = rand() < 0.45 ? 0 : rnd(-mag * 0.55, mag * 0.65);
        pupilVel += rnd(-0.45, 0.55);
        saccNextMs = timeMs + rnd(1400, 3600);
      }
      const kSacc = h > 1e-5 ? 1 - Math.exp(-h * 26) : 1;
      saccX += (saccTargetX - saccX) * kSacc;
      saccY += (saccTargetY - saccY) * kSacc;
      pupilVel += (-38 * pupilPulse - 7.5 * pupilVel) * h;
      pupilPulse = clamp2(pupilPulse + pupilVel * h, -0.14, 0.14);
      out.gazeX += saccX;
      out.gazeY += saccY;
      out.irisSize += pupilPulse;
      out.browY += clamp2(-saccY * 0.22, -0.06, 0.08);
      if (isIdle && !speaking && !pointerActive && !beat && !reaction && timeMs >= beatNextMs) {
        startBeat(timeMs);
      }
      if (beat) {
        const u = (timeMs - beat.t0) / beat.dur;
        if (u >= 1) {
          beat = null;
        } else {
          out.activeBeat = beat.kind;
          const env = Math.sin(Math.PI * clamp2(u, 0, 1));
          const softEnv = Math.pow(env, 0.72);
          if (beat.kind === "curious_tilt") {
            out.roll += beat.side * 6.2 * softEnv;
            out.yaw += beat.side * 4.5 * softEnv;
            out.pitch += 2.2 * softEnv;
            out.gazeX += -beat.side * 0.22 * softEnv;
            out.browY += 0.16 * softEnv;
            out.eyeSmile += 0.16 * softEnv;
            out.mouthForm += 0.22 * softEnv;
            out.irisSize += 0.05 * softEnv;
          } else if (beat.kind === "glance_return") {
            if (u < 0.56) {
              const gEnv = smoother(clamp2(u / 0.22, 0, 1)) * (1 - smoother(clamp2((u - 0.42) / 0.14, 0, 1)));
              out.yaw += beat.side * 6.8 * gEnv;
              out.pitch += -3.6 * gEnv;
              out.gazeX += beat.side * 0.46 * gEnv;
              out.gazeY += 0.24 * gEnv;
              out.browY += -0.08 * gEnv;
            } else {
              if (!beat.blinked) {
                beat.blinked = true;
                out.blinkTrig = true;
              }
              const rEnv = Math.sin(Math.PI * clamp2((u - 0.56) / 0.44, 0, 1));
              out.pitch += 1.6 * rEnv;
              out.irisSize += 0.09 * rEnv;
              out.browY += 0.18 * rEnv;
              out.eyeSmile += 0.18 * rEnv;
              out.mouthForm += 0.2 * rEnv;
            }
          } else if (beat.kind === "serene_sigh") {
            const inhale = smoother(clamp2(u / 0.35, 0, 1));
            const exhale = smoother(clamp2((u - 0.35) / 0.65, 0, 1));
            out.pitch += (2.8 * inhale - 4.4 * exhale) * (1 - 0.4 * exhale);
            out.eyeMul = lerp(1, 0.84, Math.sin(Math.PI * clamp2(u, 0, 1)));
            out.browY += 0.14 * inhale - 0.18 * exhale;
            out.mouthOpen += 0.1 * Math.sin(Math.PI * clamp2((u - 0.32) / 0.42, 0, 1));
          }
        }
      }
      if (reaction) {
        const u = (timeMs - reaction.t0) / reaction.dur;
        if (u >= 1) {
          reaction = null;
        } else {
          out.activeReaction = reaction.kind;
          const atk = smoother(clamp2(u / 0.16, 0, 1));
          const rel = 1 - smoother(clamp2((u - 0.62) / 0.38, 0, 1));
          const env = atk * rel;
          if (reaction.kind === "pat") {
            out.eyeSmile += 0.78 * env;
            out.eyeMul = lerp(out.eyeMul, 0.72, env);
            out.pitch += -4.5 * env;
            out.roll += reaction.side * 5.2 * env;
            out.mouthForm += 0.38 * env;
            out.cheek += 0.42 * env;
            out.browY += 0.12 * env;
          } else if (reaction.kind === "cheek") {
            const avert = smoother(clamp2(u / 0.18, 0, 1)) * (1 - smoother(clamp2((u - 0.58) / 0.28, 0, 1)));
            const peek = smoother(clamp2((u - 0.55) / 0.2, 0, 1)) * rel;
            out.cheek += 0.75 * env;
            out.yaw += -reaction.side * 10.5 * avert;
            out.roll += -reaction.side * 7.5 * env;
            out.gazeX += -reaction.side * 0.55 * avert + reaction.side * 0.28 * peek;
            out.gazeY += 0.16 * avert;
            out.eyeTilt += -0.25 * env;
            out.browY += 0.2 * avert;
            out.browAngle += -0.24 * env;
            out.mouthForm += -0.14 * avert + 0.18 * peek;
            out.irisSize += 0.08 * peek;
          } else if (reaction.kind === "shoulder") {
            const pop = Math.sin(Math.PI * clamp2(u / 0.45, 0, 1));
            out.yaw += reaction.side * 8.5 * env;
            out.pitch += 3.2 * pop;
            out.gazeX += reaction.side * 0.48 * env;
            out.browY += 0.28 * pop;
            out.irisSize += -0.1 * pop;
            out.mouthOpen += 0.16 * pop;
          }
        }
      }
      return out;
    }
    function reset() {
      rngState = (opts.seed || 1337) >>> 0;
      saccNextMs = 1350;
      saccTargetX = saccTargetY = saccX = saccY = 0;
      pupilPulse = pupilVel = 0;
      beatNextMs = 3600;
      beat = null;
      reaction = null;
    }
    return { step, triggerReaction, reset, getState: () => out };
  }

  // packages/k2d/vendor/keyshape_k2d.js
  function setupKeyShapes(env) {
    const { gpu, model, byName, eyes, S } = env;
    const out = [0, 0];
    const BASE = [["closed", 0], ["o20", 0.2], ["o50", 0.5], ["o70", 0.7], ["open", 1], ["wide", 1.2]];
    const ROWS = 8;
    function makeKeyEye(key) {
      const KE = model.keyEye && model.keyEye[key];
      if (!KE) return null;
      const e = eyes[key], n = e.n, xa = e.xa;
      const K = {};
      const stepX = Math.max(4, 9 * S);
      const mk = (nm, L, k, fAbove) => {
        const nx = Math.max(6, Math.ceil(L.w / stepX));
        const nv = (nx + 1) * ROWS;
        const rest2 = new Float32Array(nv * 2);
        const uv = new Float32Array(nv * 2);
        const col = new Int16Array(nx + 1);
        const idx = [];
        for (let i = 0; i <= nx; i++) {
          const x = L.x + L.w * i / nx;
          const j = clamp2(Math.round(x - xa), 0, n - 1);
          col[i] = j;
          const T2 = k.T[j], B2 = Math.max(k.B[j], T2 + 1), Lw2 = Math.max(k.L[j], B2);
          const top = Math.min(L.y, T2 - 1), bot = Math.max(L.y + L.h, Lw2 + 1);
          const ys = [top, T2, (T2 + B2) / 2, B2, B2 + (Lw2 - B2) / 3, B2 + 2 * (Lw2 - B2) / 3, Lw2, bot];
          for (let r = 0; r < ROWS; r++) {
            const v = i * ROWS + r;
            rest2[v * 2] = x;
            rest2[v * 2 + 1] = ys[r];
            uv[v * 2] = i / nx;
            uv[v * 2 + 1] = (ys[r] - L.y) / L.h;
            if (i < nx && r < ROWS - 1) idx.push(v, v + ROWS, v + 1, v + 1, v + ROWS, v + ROWS + 1);
          }
        }
        const mesh = gpu.makeMesh(new Float32Array(nv * 2), uv, new Uint16Array(idx));
        return { nm, L, k, nx, col, rest: rest2, mesh, tex: gpu.makeTexture(L.img), w: 0, fAbove, closed: !!k.closed };
      };
      const arr = (v) => Float32Array.from(v);
      for (const nm in KE) {
        const L = byName["\u76EE\u30AD\u30FC_" + nm + key];
        if (!L || !KE[nm].T) continue;
        const k = { T: arr(KE[nm].T), B: arr(KE[nm].B), L: arr(KE[nm].L), closed: KE[nm].closed };
        K[nm] = mk(nm, L, k, 1);
      }
      if (!K.open || !K.closed) return null;
      const under = byName["\u76EE\u30AD\u30FC_under" + key] ? mk("under", byName["\u76EE\u30AD\u30FC_under" + key], K.open.k, 0.4) : null;
      const corner = byName["\u76EE\u30AD\u30FC_corner" + key] ? mk("corner", byName["\u76EE\u30AD\u30FC_corner" + key], K.open.k, 1) : null;
      const ck = model.keyEyeCrease, cL = byName["\u76EE\u30AD\u30FC_crease" + key];
      const crease = cL && ck && K[ck] ? mk("crease", cL, K[ck].k, 0.4) : null;
      const has = (nm) => !!K[nm];
      const area = (nm) => {
        const k = K[nm].k;
        let s = 0;
        for (let i = Math.floor(n * 0.25); i < Math.ceil(n * 0.75); i++) s += Math.max(k.L[i] - k.B[i], 0);
        return s;
      };
      const base = BASE.filter(([nm]) => has(nm)).map(([nm, v]) => [nm, v]);
      {
        const a0 = area("open");
        const mid = base.filter(([nm]) => nm !== "closed" && nm !== "open" && nm !== "wide");
        const cal = mid.map(([nm]) => area(nm) / Math.max(a0, 1));
        if (a0 > 1 && cal.every((v, i) => v > 0.03 && v < 0.97 && (i === 0 || v > cal[i - 1] + 0.03))) {
          mid.forEach((entry, i) => {
            entry[1] = cal[i];
          });
        }
      }
      const T = new Float32Array(n), B = new Float32Array(n), Lw = new Float32Array(n);
      const ke = { K, under, corner, crease, T, B, Lw, apert: 1 };
      const add = (k, w) => {
        if (!w) return;
        for (let i = 0; i < n; i++) {
          T[i] += w * k.T[i];
          B[i] += w * k.B[i];
          Lw[i] += w * k.L[i];
        }
      };
      const baseW = (o, f, wt) => {
        let a = base[0], b = base[0], t = 0;
        if (o >= base[base.length - 1][1]) a = b = base[base.length - 1];
        else for (let i = 0; i < base.length - 1; i++) {
          if (o >= base[i][1] && o <= base[i + 1][1]) {
            a = base[i];
            b = base[i + 1];
            t = (o - a[1]) / (b[1] - a[1]);
            break;
          }
        }
        wt[a[0]] = (wt[a[0]] || 0) + f * (1 - t);
        wt[b[0]] = (wt[b[0]] || 0) + f * t;
      };
      const wG = {}, wI = {};
      const REST = clamp2(typeof model.keyEyeRest === "number" ? model.keyEyeRest : 1, 0.6, 1);
      const XF = (t) => sstep(0.38, 0.62, t);
      const pic = (nm) => (nm === "o20" || nm === "o50" || nm === "o70" || nm === "wide") && K.open ? "open" : nm;
      ke.update = (o, s, tilt, jito, shut) => {
        o = clamp2(o, 0, 1.2);
        s = has("smileClosed") && has("smileNarrow") ? clamp2(s, 0, 1) : 0;
        const o1 = Math.min(o, 1);
        if (REST < 1) o = o <= 1 ? o * REST : REST + (o - 1) * (1.2 - REST) / 0.2;
        const sad = has("sad") ? clamp2(-tilt, 0, 1) * o1 : 0;
        const gl_ = has("glare") ? clamp2(tilt, 0, 1) * o1 : 0;
        const jt = has("jito") ? clamp2(jito, 0, 1) * o1 : 0;
        const sh = has("shut") ? clamp2(shut, 0, 1) : 0;
        for (const k in wG) wG[k] = 0;
        baseW(o, 1 - s, wG);
        if (s > 0) {
          wG.smileClosed = (wG.smileClosed || 0) + s * (1 - o1);
          wG.smileNarrow = (wG.smileNarrow || 0) + s * o1;
        }
        if (sh > 0 && wG.closed) {
          wG.shut = (wG.shut || 0) + wG.closed * sh;
          wG.closed *= 1 - sh;
        }
        T.fill(0);
        B.fill(0);
        Lw.fill(0);
        for (const k in wG) if (wG[k]) add(K[k].k, wG[k]);
        const md = sad + gl_ + jt;
        if (md > 0) {
          add(K.open.k, -md);
          if (sad) add(K.sad.k, sad);
          if (gl_) add(K.glare.k, gl_);
          if (jt) add(K.jito.k, jt);
        }
        let ap = 0, ap0 = 0;
        const ko = K.open.k;
        const minBand = 2 * S;
        for (let i = 0; i < n; i++) {
          if (Lw[i] < B[i]) {
            const m = (Lw[i] + B[i]) / 2;
            Lw[i] = B[i] = m;
          }
          if (T[i] > B[i] - minBand) T[i] = B[i] - minBand;
          ap += Lw[i] - B[i];
          ap0 += ko.L[i] - ko.B[i];
          const hgt = Lw[i] - B[i];
          e.Ut[i] = B[i] - Math.min(4 * S, hgt);
          e.Lt[i] = Math.max(Lw[i] + Math.min(1.5 * S, hgt), e.Ut[i]);
        }
        ke.apert = ap / Math.max(ap0, 1);
        for (const k in wI) wI[k] = 0;
        {
          let a = base[0], b = base[0], t = 0;
          if (o >= base[base.length - 1][1]) a = b = base[base.length - 1];
          else for (let i = 0; i < base.length - 1; i++) {
            if (o >= base[i][1] && o <= base[i + 1][1]) {
              a = base[i];
              b = base[i + 1];
              t = (o - a[1]) / Math.max(b[1] - a[1], 1e-6);
              break;
            }
          }
          const pa = pic(a[0]), pb = pic(b[0]), x = pa === pb ? 0 : XF(t);
          wI[pa] = (wI[pa] || 0) + 1 - x;
          wI[pb] = (wI[pb] || 0) + x;
        }
        if (sh > 0 && wI.closed) {
          const x = XF(sh);
          wI.shut = (wI.shut || 0) + wI.closed * x;
          wI.closed *= 1 - x;
        }
        if (s > 0) {
          const x = XF(s), nr = XF(o1);
          if (x > 0) {
            for (const k in wI) wI[k] *= 1 - x;
            wI.smileNarrow = (wI.smileNarrow || 0) + x * nr;
            wI.smileClosed = (wI.smileClosed || 0) + x * (1 - nr);
          }
        }
        if (md > 0) {
          const x = XF(Math.min(md, 1));
          if (x > 0) {
            const p4 = (v) => v * v * v * v, qv = p4(sad) + p4(gl_) + p4(jt);
            for (const k in wI) wI[k] *= 1 - x;
            if (sad) wI.sad = (wI.sad || 0) + x * p4(sad) / qv;
            if (gl_) wI.glare = (wI.glare || 0) + x * p4(gl_) / qv;
            if (jt) wI.jito = (wI.jito || 0) + x * p4(jt) / qv;
          }
        }
        for (const nm in K) K[nm].w = wI[nm] || 0;
      };
      const place = (q, dy = 0) => {
        const m = q.mesh, d = m.pos, r = q.rest, k = q.k;
        for (let i = 0; i <= q.nx; i++) {
          const j = q.col[i], Tc = T[j], Bc = B[j];
          const flat = k.L[j] - k.B[j] < 2 * S, Lc = flat ? Bc : Lw[j];
          const x = e.lashX(r[i * ROWS * 2]);
          const v0 = i * ROWS;
          for (let rr = 0; rr < ROWS; rr++) {
            let y;
            switch (rr) {
              case 0:
                y = r[v0 * 2 + 1] + (Tc - k.T[j]) * q.fAbove;
                break;
              case 1:
                y = k.T[j] + (Tc - k.T[j]) * q.fAbove;
                break;
              case 2:
                y = (k.T[j] + (Tc - k.T[j]) * q.fAbove + Bc) / 2;
                break;
              case 3:
                y = Bc;
                break;
              case 4:
                y = Bc + (Lc - Bc) / 3;
                break;
              case 5:
                y = Bc + 2 * (Lc - Bc) / 3;
                break;
              case 6:
                y = Lc;
                break;
              default:
                y = r[(v0 + 7) * 2 + 1] + (Lc - Math.max(k.L[j], Math.max(k.B[j], k.T[j] + 1)));
            }
            e.group.apply(x, y + dy, out);
            d[(v0 + rr) * 2] = out[0];
            d[(v0 + rr) * 2 + 1] = out[1];
          }
        }
        gpu.uploadPos(m);
      };
      ke.drawUnder = (sel1, sel2) => {
        if (crease) {
          place(crease);
          gpu.drawMesh(crease.mesh, crease.tex, 1, { sel1, sel2 });
        }
        if (under) {
          place(under);
          gpu.drawMesh(under.mesh, under.tex, 1, { sel1, sel2 });
        }
        const ca = sstep(0.62, 0.92, ke.apert);
        if (corner && ca > 4e-3) {
          place(corner);
          gpu.drawMesh(corner.mesh, corner.tex, ca, { sel1, sel2 });
        }
      };
      ke.drawLash = (dy = 0) => {
        for (const nm in K) {
          const q = K[nm];
          if (q.w > 4e-3) {
            place(q, dy);
            gpu.drawMesh(q.mesh, q.tex, q.w);
          }
        }
      };
      return ke;
    }
    const NC = 24, MR = 7;
    const PADX = 9 * S, PADY = 7 * S, STROKE = 6 * S;
    const SHARP = typeof model.mouthKeySharp === "number" ? model.mouthKeySharp : 0;
    function makeKeyMouth(group) {
      const KM = model.keyMouth;
      if (!KM) return null;
      const K = {}, names = [];
      for (const nm in KM.keys) {
        const L = byName["\u53E3\u30AD\u30FC_" + nm], k = KM.keys[nm];
        if (!L) continue;
        const N2 = k.U.length, U = Float32Array.from(k.U), Lo = Float32Array.from(k.Lo);
        const cols = NC + 3, nv = cols * MR;
        const uv = new Float32Array(nv * 2), uu = new Float32Array(cols), idx = [];
        for (let c = 0; c < cols; c++) {
          const u = clamp2((c - 1) / NC, 0, 1), f = u * (N2 - 1), i0 = Math.min(Math.floor(f), N2 - 2), t = f - i0;
          const x = c === 0 ? k.xa - PADX : c === cols - 1 ? k.xb + PADX : k.xa + (k.xb - k.xa) * u;
          const Uy = lerp(U[i0], U[i0 + 1], t), Ly = Math.max(lerp(Lo[i0], Lo[i0 + 1], t), Uy + 1), sw = Math.min(STROKE, (Ly - Uy) / 2);
          const ys = [Uy - PADY, Uy, Uy + sw, (Uy + Ly) / 2, Ly - sw, Ly, Ly + PADY];
          uu[c] = c === 0 ? -1 : c === cols - 1 ? 2 : u;
          for (let r = 0; r < MR; r++) {
            const v = c * MR + r;
            uv[v * 2] = (x - L.x) / L.w;
            uv[v * 2 + 1] = (ys[r] - L.y) / L.h;
            if (c < cols - 1 && r < MR - 1) idx.push(v, v + MR, v + 1, v + 1, v + MR, v + MR + 1);
          }
        }
        K[nm] = { nm, L, xa: k.xa, xb: k.xb, U, Lo, N: N2, open: !!k.open, cols, uu, mesh: gpu.makeMesh(new Float32Array(nv * 2), uv, new Uint16Array(idx)), tex: gpu.makeTexture(L.img), wg: 0, wi: 0 };
        names.push(nm);
      }
      if (!K.closed) return null;
      const N = K.closed.N, cur = { xa: 0, xb: 0, U: new Float32Array(N), Lo: new Float32Array(N) };
      const W = {};
      for (const nm of names) W[nm] = nm === "closed" ? 1 : 0;
      const km = { K, names, W, cur, has: (nm) => !!K[nm], openAmt: 0, shapeMod: null };
      km.step = (target, dt, rate) => {
        let s = 0;
        for (const nm of names) s += Math.max(target[nm] || 0, 0);
        const k = dt > 1e-5 ? 1 - Math.exp(-dt * rate) : 1;
        let sw = 0;
        for (const nm of names) {
          const tg = s > 1e-4 ? Math.max(target[nm] || 0, 0) / s : nm === "closed" ? 1 : 0;
          W[nm] += (tg - W[nm]) * k;
          sw += W[nm];
        }
        for (const nm of names) W[nm] /= sw || 1;
      };
      km.update = () => {
        cur.xa = cur.xb = 0;
        cur.U.fill(0);
        cur.Lo.fill(0);
        let wo = 0, wl = 0;
        for (const nm of names) {
          const w = W[nm], q = K[nm];
          if (w < 1e-4) continue;
          cur.xa += w * q.xa;
          cur.xb += w * q.xb;
          for (let i = 0; i < N; i++) {
            cur.U[i] += w * q.U[i];
            cur.Lo[i] += w * q.Lo[i];
          }
          if (q.open) wo += w;
          else wl += w;
        }
        km.openAmt = wo;
        const SM = km.shapeMod;
        if (SM) {
          let sx = 0, sy = 0, dy = 0, ws = 0;
          for (const nm of names) {
            const w = W[nm];
            if (w < 1e-4) continue;
            const m = SM[nm];
            sx += w * (m ? m.width : 1);
            sy += w * (m ? m.open : 1);
            dy += w * (m ? m.y : 0);
            ws += w;
          }
          if (ws > 0) {
            sx /= ws;
            sy /= ws;
            dy /= ws;
          }
          if (Math.abs(sx - 1) > 1e-4 || Math.abs(sy - 1) > 1e-4 || Math.abs(dy) > 1e-4) {
            const c = (cur.xa + cur.xb) / 2, oy = dy * 0.12 * (cur.xb - cur.xa), KC = K.closed;
            cur.xa = c + (cur.xa - c) * sx;
            cur.xb = c + (cur.xb - c) * sx;
            for (let i = 0; i < N; i++) {
              const m = (KC.U[i] + KC.Lo[i]) / 2;
              cur.U[i] = m + (cur.U[i] - m) * sy + oy;
              cur.Lo[i] = m + (cur.Lo[i] - m) * sy + oy;
            }
          }
        }
        const f = sstep(0.03, 0.2, wo);
        for (const nm of names) {
          const q = K[nm];
          q.wi = q.open ? wo > 1e-4 ? W[nm] / wo * f : 0 : wl > 1e-4 ? W[nm] / wl * (1 - f) : 0;
        }
        if (wl <= 1e-4 && wo > 1e-4) for (const nm of names) {
          const q = K[nm];
          if (q.open) q.wi = W[nm] / wo;
        }
        if (wo <= 1e-4) for (const nm of names) {
          const q = K[nm];
          if (!q.open) q.wi = W[nm] / (wl || 1);
        }
        if (SHARP > 0) {
          let so = 0, sp = 0;
          for (const nm of names) {
            const q = K[nm];
            if (q.open && q.wi > 0) {
              so += q.wi;
              sp += Math.pow(q.wi, SHARP);
            }
          }
          if (sp > 0) for (const nm of names) {
            const q = K[nm];
            if (q.open && q.wi > 0) q.wi = so * Math.pow(q.wi, SHARP) / sp;
          }
        }
      };
      const place = (q) => {
        const m = q.mesh, d = m.pos;
        for (let c = 0; c < q.cols; c++) {
          const u = clamp2(q.uu[c], 0, 1), f = u * (N - 1), i0 = Math.min(Math.floor(f), N - 2), t = f - i0;
          const x = q.uu[c] < 0 ? cur.xa - PADX : q.uu[c] > 1 ? cur.xb + PADX : cur.xa + (cur.xb - cur.xa) * u;
          const Uy = lerp(cur.U[i0], cur.U[i0 + 1], t), Ly = Math.max(lerp(cur.Lo[i0], cur.Lo[i0 + 1], t), Uy + 1), sw = Math.min(STROKE, (Ly - Uy) / 2);
          const ys = [Uy - PADY, Uy, Uy + sw, (Uy + Ly) / 2, Ly - sw, Ly, Ly + PADY];
          for (let r = 0; r < MR; r++) {
            group.apply(x, ys[r], out);
            const v = c * MR + r;
            d[v * 2] = out[0];
            d[v * 2 + 1] = out[1];
          }
        }
        gpu.uploadPos(m);
      };
      km.draw = () => {
        for (const nm of names) {
          const q = K[nm];
          if (q.wi > 4e-3) {
            place(q);
            gpu.drawMesh(q.mesh, q.tex, q.wi);
          }
        }
      };
      return km;
    }
    return { makeKeyEye, makeKeyMouth };
  }

  // packages/k2d/vendor/flow_mouth.js
  var VS2 = `#version 300 es
layout(location=0) in vec2 aPos;
out vec2 vUV;
void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
  var FS2 = `#version 300 es
precision highp float; precision highp int;
in vec2 vUV; out vec4 o;
uniform sampler2D uSpr, uFlow;
uniform vec2 uBox, uFT;            // mouth box (canvas px), flow tile size (texels)
uniform float uFD, uScale;         // flow downscale, max displacement (px) for RG8 decode
uniform vec4 uW; uniform ivec4 uId;
uniform int uK; uniform ivec2 uSG;
uniform float uSharp;            // v9: colour-weight exponent (1 = plain crossfade; >1 = less ghosting, geometry still interpolates)   // v7: flow matrix size (sprites), sprite atlas grid
vec2 fl(int i, int j, vec2 p){
  int k = i * uK + j;
  vec2 t = vec2(float(k - (k / uK) * uK), float(k / uK));
  vec2 q = clamp(p / uFD, vec2(0.5), uFT - 0.5);
  vec2 r = texture(uFlow, (t * uFT + q) / (uFT * float(uK))).rg;
  return (r * 255.0 - 128.0) * (uScale * uFD / 127.0);
}
vec4 sp(int i, vec2 p){
  if (p.x < 0.0 || p.y < 0.0 || p.x > uBox.x || p.y > uBox.y) return vec4(0.0);
  vec2 t = vec2(float(i - (i / uSG.x) * uSG.x), float(i / uSG.x));
  vec2 q = clamp(p, vec2(0.5), uBox - 0.5);
  return texture(uSpr, (t * uBox + q) / (uBox * vec2(uSG)));   // premultiplied
}
void main(){
  vec2 x = vUV * uBox;
  vec4 acc = vec4(0.0);
  float cs = 0.0; for (int m = 0; m < 4; m++) if (uW[m] > 0.0) cs += pow(uW[m], uSharp);
  for (int s = 0; s < 4; s++) {
    float ws = uW[s];
    if (ws <= 0.0) continue;
    int i = uId[s];
    vec2 p = x;
    for (int it = 0; it < 3; it++) {
      vec2 d = vec2(0.0);
      for (int m = 0; m < 4; m++) { if (m == s || uW[m] <= 0.0) continue; d += uW[m] * fl(i, uId[m], p); }
      p = x - d;
    }
    acc += (pow(ws, uSharp) / max(cs, 1e-5)) * sp(i, p);
  }
  o = acc;
}`;
  function createFlowMouth(gl, cfg) {
    const { meta, sprImg, flowImg } = cfg;
    const SSf = cfg.ss || 3;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("flowMouth shader: " + gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS2));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS2));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("flowMouth link: " + gl.getProgramInfoLog(prog));
    const U = {};
    for (const n of ["uSpr", "uFlow", "uBox", "uFT", "uFD", "uScale", "uW", "uId", "uK", "uSG", "uSharp"]) U[n] = gl.getUniformLocation(prog, n);
    const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
    const tex = (img, premul) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premul ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    const tSpr = tex(sprImg, true), tFlow = tex(flowImg, false);
    const W = Math.round(meta.w * SSf), H = Math.round(meta.h * SSf);
    const target = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.useProgram(prog);
    gl.uniform1i(U.uSpr, 2);
    gl.uniform1i(U.uFlow, 3);
    gl.uniform2f(U.uBox, meta.w, meta.h);
    gl.uniform2f(U.uFT, meta.flowTile[0], meta.flowTile[1]);
    gl.uniform1f(U.uFD, meta.flowDown || 1);
    gl.uniform1f(U.uScale, meta.flowScale);
    gl.uniform1i(U.uK, meta.flowGrid || 6);
    gl.uniform2i(U.uSG, (meta.sprGrid || [3, 2])[0], (meta.sprGrid || [3, 2])[1]);
    gl.useProgram(prevProg);
    const wv = new Float32Array(4), iv = new Int32Array(4);
    const api = {
      meta,
      W,
      H,
      passes: 0,
      texObj: { tex: target, w: W, h: H, mip: false },
      // slots: [[visIndex, weight], ...] (<=4, distinct indices, weights sum 1)
      render(slots) {
        wv.fill(0);
        iv.fill(0);
        for (let k = 0; k < Math.min(4, slots.length); k++) {
          iv[k] = slots[k][0];
          wv[k] = slots[k][1];
        }
        const pFb = gl.getParameter(gl.FRAMEBUFFER_BINDING), pVp = gl.getParameter(gl.VIEWPORT), pPr = gl.getParameter(gl.CURRENT_PROGRAM);
        const blend = gl.isEnabled(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.BLEND);
        gl.useProgram(prog);
        gl.uniform4fv(U.uW, wv);
        gl.uniform4iv(U.uId, iv);
        gl.uniform1f(U.uSharp, meta.colorSharpen || 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, tSpr);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, tFlow);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindVertexArray(null);
        gl.activeTexture(gl.TEXTURE0);
        gl.useProgram(pPr);
        gl.bindFramebuffer(gl.FRAMEBUFFER, pFb);
        gl.viewport(pVp[0], pVp[1], pVp[2], pVp[3]);
        if (blend) gl.enable(gl.BLEND);
        api.passes++;
      }
    };
    return api;
  }

  // packages/k2d/vendor/engine.js
  var PARAMS = [
    { key: "yaw", min: -30, max: 30, def: 0, k: 9 },
    { key: "pitch", min: -25, max: 25, def: 0, k: 9 },
    { key: "roll", min: -45, max: 45, def: 0, k: 9 },
    { key: "bodyX", min: -1, max: 1, def: 0, k: 5 },
    { key: "eyeR", min: 0, max: 1.2, def: 1, k: 45 },
    { key: "eyeL", min: 0, max: 1.2, def: 1, k: 45 },
    { key: "eyeSmile", min: 0, max: 1, def: 0, k: 18 },
    { key: "gazeX", min: -1, max: 1, def: 0, k: 24 },
    { key: "gazeY", min: -1, max: 1, def: 0, k: 24 },
    { key: "browY", min: -1, max: 1, def: 0, k: 16 },
    { key: "browAngle", min: -1, max: 1, def: 0, k: 16 },
    { key: "browShow", min: 0, max: 1, def: 0, k: 12 },
    { key: "eyeTilt", min: -1, max: 1, def: 0, k: 18 },
    { key: "eyeJito", min: 0, max: 1, def: 0, k: 18 },
    { key: "eyeShut", min: 0, max: 1, def: 0, k: 18 },
    { key: "irisSize", min: -1, max: 1, def: 0, k: 18 },
    { key: "cheek", min: 0, max: 1, def: 0, k: 10 },
    { key: "browForm", min: -1, max: 1, def: 0, k: 16 },
    { key: "mouthOpen", min: 0, max: 1, def: 0, k: 32 },
    { key: "mouthForm", min: -1, max: 1, def: 0, k: 16 },
    { key: "mouthWidth", min: 0.4, max: 1.3, def: 1, k: 20 },
    { key: "mouthRound", min: 0, max: 1, def: 0, k: 22 },
    { key: "mouthTeeth", min: 0, max: 1, def: 0, k: 22 },
    { key: "mouthWave", min: 0, max: 1, def: 0, k: 14 },
    { key: "mouthFang", min: 0, max: 1, def: 0, k: 14 },
    { key: "mouthTongue", min: 0, max: 1, def: 0, k: 14 },
    { key: "mouthY", min: -1, max: 1, def: 0, k: 22 },
    { key: "mouthTop", min: -1, max: 1, def: 0, k: 22 },
    { key: "mouthPoint", min: 0, max: 1, def: 0, k: 22 },
    { key: "mouthLift", min: 0, max: 1, def: 0.15, k: 22 }
  ];
  var TUNE_DEF = {
    yawMax: 28,
    upMax: 16,
    downMax: 28,
    rollMax: 25,
    depth: 0.9,
    sway: 1.8,
    inertia: 1,
    solid: 1,
    faceFit: 1,
    mouthFit: 1,
    mouthDownSize: 0,
    mouthPitchBend: 0,
    eyeFit: 1,
    headTilt: 1,
    faceDown: 0.85,
    turn: 1,
    strand: 1,
    fluff: 1,
    exprLive: 1,
    link: 1,
    browBounce: 1,
    bodyMove: 1,
    lash: 0.8
  };
  var EYE_TUNE_DEF = { puru: 1, lens: 1, shimmer: 1, gazeBounce: 1 };
  var EX_KEYS = [
    "eyeSmile",
    "eyeNarrow",
    "browSplit",
    "browY",
    "browAngle",
    "browShow",
    "mouthOpen",
    "mouthForm",
    "mouthWave",
    "mouthTongue",
    "eyeTilt",
    "eyeJito",
    "eyeShut",
    "irisSize",
    "cheek",
    "browForm"
  ];
  var EX_DYN = {
    eyeSmile: { t: 0, f: 5, d: 0.9 },
    browShow: { t: 0, f: 5, d: 1 },
    mouthOpen: { t: 0.06, f: 4, d: 0.8 },
    browY: { t: 0.035, f: 4.2, d: 0.5 },
    browAngle: { t: 0.035, f: 4.2, d: 0.55 },
    mouthForm: { t: 0.09, f: 3.6, d: 0.5 }
  };
  var BASE_EXPR = {
    neutral_calm: { rest: "vis_X" },
    soft_smile: { rest: "emo_shy", eyeSmile: 0.32, cheek: 0.07 },
    warm_smile: { rest: "emo_smile", eyeSmile: 1, cheek: 0.38, browY: 0.18, eyeMul: 0.88, roll: 3 },
    polite_smile: { rest: "emo_smile", eyeMul: 1.04, pitch: 2 },
    tight_lipped: { rest: "emo_tight", browY: -0.18, browAngle: 0.22 },
    weary_smile: { rest: "emo_shy", browAngle: -0.6, eyeMul: 0.52, gazeY: 0.36, eyeSmile: 0.12, pitch: -6, roll: -5 },
    drained: { rest: "vis_X", eyeMul: 0.42, browY: -0.26, gazeY: 0.7, pitch: -12, roll: 6 },
    hollow_stare: { rest: "vis_B", eyeMul: 1.08, irisSize: -0.35, gazeX: 0.47 },
    numb_blank: { rest: "vis_X", eyeMul: 0.71, browY: -0.1, pitch: -3 },
    quiet_grief: { rest: "emo_sad", browAngle: -0.93, eyeTilt: -0.58, eyeMul: 0.62, gazeY: 0.65, pitch: -8 },
    bitter_smile: { rest: "emo_shy", browAngle: -0.8, eyeTilt: -0.48, eyeMul: 0.74, gazeY: 0.43, roll: 4 },
    cold_fury: { rest: "emo_tight", browY: -0.56, browAngle: 0.86, eyeMul: 0.73, irisSize: -0.36, eyeTilt: 0.55, pitch: -4 },
    glaring: { rest: "emo_angry", browY: -0.5, browAngle: 1, eyeTilt: 1, eyeMul: 1.18, irisSize: -0.32, browShow: 0.9 },
    guarded: { rest: "vis_X", browY: -0.31, browAngle: 0.52, eyeMul: 0.83, pitch: -10, gazeY: -0.48 },
    wary_side_eye: { rest: "vis_X", browY: -0.34, browAngle: 0.38, eyeMul: 0.72, gazeX: 0.94 },
    suspicious_squint: { rest: "emo_jito", browSplit: 0.49, browY: -0.07, browAngle: 0.24, eyeMulL: 0.46, eyeMulR: 0.72, gazeX: -0.64, roll: -5 },
    nervous_tension: { rest: "vis_B", browAngle: -0.52, browY: 0.36, eyeMul: 1.12, irisSize: -0.22, gazeX: 0.34 },
    startled: { rest: "emo_surprised", browY: 0.61, eyeMul: 1.17, irisSize: -0.32, roll: -7, pitch: 5 },
    panicked: { rest: "emo_surprised", browY: 0.73, browAngle: -0.83, eyeMul: 1.22, irisSize: -0.66, gazeX: -0.71, roll: 6 },
    flustered_blush: { rest: "emo_shy", browY: 0.47, browAngle: -0.38, eyeMul: 1.09, gazeX: 0.8, cheek: 0.9, roll: -4, diffs: ["\u8D64\u9762"] },
    shy_blush: { rest: "emo_shy", browAngle: -0.36, eyeMul: 0.67, eyeSmile: 0.38, gazeY: 0.72, gazeX: -0.3, cheek: 0.84, pitch: -7, roll: 5, diffs: ["\u8D64\u9762"] },
    longing_gaze: { rest: "vis_B", browAngle: -0.54, eyeTilt: -0.28, gazeY: -0.38, gazeX: 0.25, irisSize: 0.14, pitch: 4 },
    tender_gaze: { rest: "emo_shy", eyeSmile: 0.4, eyeTilt: -0.24, browAngle: -0.23, cheek: 0.1, roll: -6 },
    smitten_smile: { rest: "emo_smile", browY: 0.34, eyeSmile: 0.81, irisSize: 0.14, cheek: 0.66, gazeX: 0.22, roll: -7 },
    teasing_smirk: { rest: "emo_smug", browY: -0.16, browAngle: 0.34, eyeMul: 0.68, eyeTilt: 0.46, gazeX: -0.55, browSplit: 0.25 },
    playful_grin: { rest: "emo_laugh", browY: 0.4, browForm: 0.4, eyeMul: 0.69, eyeSmile: 0.94, cheek: 0.31, roll: 8 },
    deadpan: { rest: "emo_jito", eyeMul: 0.82 },
    cold_dismissal: { rest: "emo_sad", browY: -0.24, eyeMul: 0.63, eyeJito: 0.42, gazeX: 0.82, yaw: -8, pitch: 6 },
    lost_in_thought: { rest: "vis_X", browAngle: 0.3, eyeMul: 0.85, gazeX: -0.62, gazeY: -0.65, roll: 6 },
    distant_gaze: { rest: "vis_X", eyeMul: 0.96, gazeX: 0.75, gazeY: -0.39, yaw: 12, pitch: 5 },
    avoiding_eyes: { rest: "vis_X", browAngle: -0.4, eyeMul: 0.8, gazeX: -0.83, gazeY: 0.38, yaw: -12, pitch: -4 },
    downcast: { rest: "vis_X", browAngle: -0.25, eyeMul: 0.57, gazeY: 0.92 },
    shocked_wide_eyes: { rest: "emo_surprised", browY: 0.95, eyeMul: 1.28, irisSize: -0.82 },
    stunned_blank: { rest: "vis_B", browY: 0.18, eyeMul: 1.16, pitch: -2 },
    disbelief: { rest: "vis_C", browAngle: -0.64, browY: 0.36, browSplit: 0.26, eyeMul: 0.95, pitch: 9, roll: -5 },
    bright_grin: { rest: "emo_laugh", browY: 0.54, eyeMul: 0.61, eyeSmile: 1, cheek: 0.54 },
    forced_smile: { rest: "emo_smile", browAngle: -0.44, eyeMul: 0.81, browY: 0.15 },
    masking_pain: { rest: "emo_shy", browAngle: -0.77, eyeMul: 0.55, eyeTilt: -0.37, gazeY: 0.43, pitch: -5 },
    wry_smile: { rest: "emo_smug", browY: 0.42, browAngle: -0.48, eyeMul: 0.62, gazeX: 0.57, gazeY: 0.49, roll: 6 },
    sneering: { rest: "emo_smug", browY: -0.29, browAngle: 0.54, eyeMul: 0.58, eyeJito: 0.58, gazeY: 0.42, pitch: 9, browSplit: 0.32 },
    forced_calm: { rest: "vis_X", browY: -0.12, browAngle: 0.18, eyeMul: 0.87, irisSize: -0.12 },
    clenched_jaw: { rest: "emo_tight", browY: -0.64, browAngle: 0.9, eyeTilt: 0.76, eyeMul: 0.86, pitch: -6 },
    holding_back_tears: { rest: "emo_tight", browAngle: -1, browY: 0.37, eyeMul: 0.74, gazeY: -0.54, pitch: 6, tremor: 0.48 },
    tearful: { rest: "emo_sad", browAngle: -0.9, browY: 0.32, eyeTilt: -0.69, eyeMul: 1.09, gazeY: 0.39, irisSize: 0.19, diffs: ["\u6D99"] },
    simmering_anger: { rest: "emo_tight", browY: -0.38, browAngle: 0.63, eyeMul: 0.92, irisSize: -0.23, tremor: 0.23 },
    "\u901A\u5E38": {},
    "\u306B\u3053": { eyeSmile: 1, cheek: 0.35, browY: 0.15, mouth: { closed: 1 } },
    "\u7B11\u9854": { eyeSmile: 1, eyeMul: 0, cheek: 0.5, browY: 0.3, browForm: 0.3, mouth: { laugh: 1 } },
    "\u308F\u30FC\u3044": { eyeMul: 1.15, browY: 0.55, cheek: 0.45, mouth: { tri: 1, laugh: 0.5 } },
    "\u306B\u3084\u308A": { eyeMul: 0.68, eyeTilt: 0.35, browAngle: 0.35, browY: -0.15, cheek: 0.25, mouth: { smug: 1, closed: 0.3 } },
    "\u30A6\u30A4\u30F3\u30AF": { eyeMulR: 0, eyeSmile: 1, cheek: 0.4, browY: 0.2, mouth: { grin: 1, laugh: 0.5 } },
    "\u9589\u3058\u76EE": { eyeMul: 0, mouth: { closed: 1 } },
    "\u3073\u3063\u304F\u308A": { eyeMul: 1.2, irisSize: -0.55, browY: 0.8, mouth: { round: 1, o: 0.5 } },
    "\u30B8\u30C8\u76EE": { eyeJito: 1, browY: -0.3, browAngle: 0.2, mouth: { pout: 1, closed: 0.3 } },
    "\u6012\u308A": { eyeTilt: 1, browAngle: 1, browY: -0.45, browShow: 0.9, mouth: { he: 1 } },
    "\u56F0\u308A": { eyeTilt: -1, browAngle: -0.9, browY: 0.1, cheek: 0.2, mouth: { wavy: 1, he: 0.4 } },
    "\u7167\u308C": { diffs: ["\u8D64\u9762"], eyeSmile: 0.7, cheek: 0.75, browAngle: -0.3, mouth: { omega: 1, small: 0.3 } },
    "\u9752\u3056\u3081": { diffs: ["\u9752\u3056\u3081", "\u6D99"], eyeTilt: -0.8, browAngle: -0.8, mouth: { wavy: 1, he: 0.5 } },
    "\u304E\u3085\u3063": { eyeMul: 0, eyeShut: 1, browAngle: -0.5, browY: -0.2, mouth: { he: 1 } }
  };
  var FACE = [1, 0, 0, 0];
  var EYE_R = [0, 1, 0, 0];
  var EYE_L = [0, 0, 1, 0];
  var NONE = [0, 0, 0, 0];
  var ONE = () => 1;
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load " + url));
      img.src = url;
    });
  }
  function parseK2DBundle(rawBytes) {
    const bytes2 = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes);
    if (bytes2.length < 8 || bytes2[0] !== 75 || bytes2[1] !== 50 || bytes2[2] !== 68 || bytes2[3] !== 49) {
      throw new Error("Invalid K2D1 bundle header");
    }
    const dv = new DataView(bytes2.buffer, bytes2.byteOffset, bytes2.byteLength);
    const jsonLen = dv.getUint32(4, true);
    const model = JSON.parse(new TextDecoder().decode(bytes2.subarray(8, 8 + jsonLen)));
    const payloadBase = 8 + jsonLen;
    return { model, bytes: bytes2, payloadBase };
  }
  async function createK2DEngine(canvas, opts = {}) {
    const q = opts.query || new URLSearchParams(location.search);
    let modelName = (opts.modelName || q.get("model") || "chiwa").replace(/[^A-Za-z0-9_\-]/g, "");
    let model = null;
    let bundle = null;
    if (opts.bundleBytes) {
      bundle = parseK2DBundle(opts.bundleBytes);
      model = bundle.model;
      if (model.name) modelName = model.name;
    } else if (opts.bundleUrl) {
      const resp = await fetch(opts.bundleUrl);
      if (!resp.ok) throw new Error("HTTP " + resp.status + " for " + opts.bundleUrl);
      bundle = parseK2DBundle(await resp.arrayBuffer());
      model = bundle.model;
      if (model.name) modelName = model.name;
    } else {
      const modelDir = (opts.modelsRoot || "models") + "/" + modelName;
      model = await (await fetch(modelDir + "/model.json")).json();
      bundle = { modelDir };
    }
    const gpu = await createWebGLRenderer(canvas, opts);
    const LAYERS = model.layers;
    const byName = {};
    for (const L of LAYERS) byName[L.name] = L;
    const bitmaps = [];
    if (bundle.bytes) {
      await Promise.all(LAYERS.map(async (L) => {
        const slice = bundle.bytes.subarray(bundle.payloadBase + L.off, bundle.payloadBase + L.off + L.len);
        const blob = new Blob([slice], { type: L.mime || "image/webp" });
        const bmp = await createImageBitmap(blob, ...L.sourceRect || []);
        bitmaps.push(bmp);
        L.img = bmp;
      }));
    } else {
      await Promise.all(LAYERS.map(async (L) => {
        L.img = await loadImage(bundle.modelDir + "/parts/" + L.src);
      }));
    }
    function bakeClip(L, base) {
      if (!L || !base) return;
      const c = document.createElement("canvas");
      c.width = L.w;
      c.height = L.h;
      const x = c.getContext("2d");
      x.drawImage(L.img, 0, 0);
      x.globalCompositeOperation = "destination-in";
      x.drawImage(base.img, base.x - L.x, base.y - L.y);
      L.img = c;
    }
    bakeClip(byName["\u30AB\u30FC\u30C7\u30A3\u30AC\u30F3\u5F71R"], byName["\u30B7\u30E3\u30C4"]);
    bakeClip(byName["\u30AB\u30FC\u30C7\u30A3\u30AC\u30F3\u5F71L"], byName["\u30B7\u30E3\u30C4"]);
    const target = {}, cur = {}, F = {};
    const P_OF = {};
    for (const p of PARAMS) {
      const def = model.params && typeof model.params[p.key] === "number" ? clamp2(model.params[p.key], p.min, p.max) : p.def;
      P_OF[p.key] = Object.assign({}, p, { def });
      target[p.key] = cur[p.key] = F[p.key] = def;
    }
    const tune = Object.assign({}, TUNE_DEF, model.tune || {});
    if (q.has("inertia")) tune.inertia = +q.get("inertia");
    if (q.has("swayGain")) tune.sway = +q.get("swayGain");
    const eyeTune = Object.assign({}, EYE_TUNE_DEF, model.eyeTune || {});
    const user = { sway: 1, body: 1, puru: 1 };
    const EXPR = Object.assign({}, BASE_EXPR);
    if (model.expr) Object.assign(EXPR, model.expr);
    const ex = { eyeMul: 1, mouthWidth: 1, eyeMulR: 1, eyeMulL: 1 };
    for (const k of EX_KEYS) ex[k] = 0;
    const exV = {}, exFrom = {};
    const diffW = {};
    let exprName = "\u901A\u5E38";
    let exprT0 = -1e9;
    let nowT = 0;
    const head = createHead3D(model, LAYERS, tune, q);
    const { HX, R0, S, PIV, BODY_BOTTOM, FACE_TOP, FACE_H, CHIN_Y, EYE_XZ, FIT_Z, MOUTH_ROUND, MOUTH_LEAD_FIT, SKIN, SHADE, SHELL, pose, body, surfMap, headPose, bodyT, dressHemT, makeGroup, earDeform, hairPose, clumpPose, updateHeadPose } = head;
    const phys = createHairInertiaPhysics(model, byName, head, tune, eyeTune, user, q);
    const { SWAY, CLUMP_DEF, PHYS, PHYS_BY_LAYER, swayByLayer, clumpPart, hairPart, physPart } = phys;
    const limbs = createLimbPhysics(model, LAYERS, byName, head, user);
    const { limbDrive, waistY, armDeform, wideSleeveDeform, lowerLimbDeform, applyTopwearSeamFollow } = limbs;
    const bust = (() => {
      const bc = model.bustCups;
      if (!bc || !Array.isArray(bc.r) || !Array.isArray(bc.l)) return null;
      const sc = (model.size && model.size[0] || 2048) / Math.max(256, bc.canvas || 2048);
      const mapCup = (c) => ({
        cx: c[0] * sc,
        cy: c[1] * sc,
        rx: Math.max(24 * S, c[2] * sc),
        ry: Math.max(24 * S, c[3] * sc)
      });
      return {
        r: mapCup(bc.r),
        l: mapCup(bc.l),
        shoulderY: typeof bc.shoulderY === "number" ? bc.shoulderY * sc : CHIN_Y + 0.18 * FACE_H,
        chestCy: typeof bc.chestCy === "number" ? bc.chestCy * sc : CHIN_Y + 0.52 * FACE_H,
        rx: 0,
        ry: 0,
        rvx: 0,
        rvy: 0,
        lx: 0,
        ly: 0,
        lvx: 0,
        lvy: 0,
        prevBounceY: 0,
        prevSway: 0,
        prevBreath: 0,
        prevYaw: 0,
        prevPitch: 0
      };
    })();
    function stepBust(dt) {
      if (!bust) return;
      const totalDt = Math.min(Math.max(dt, 0), 0.12);
      if (totalDt <= 1e-6) return;
      const active2 = user.body > 0.01 && (idle || limbDrive.active);
      const kOn = active2 ? user.body : 0;
      const dBounce = (body.bounceY - bust.prevBounceY) / totalDt;
      const dSway = (body.sway - bust.prevSway) / totalDt;
      const dYaw = clamp2((F.yaw - bust.prevYaw) / totalDt, -180, 180);
      const dPitch = clamp2((F.pitch - bust.prevPitch) / totalDt, -160, 160);
      bust.prevBounceY = body.bounceY;
      bust.prevSway = body.sway;
      bust.prevBreath = body.breath;
      bust.prevYaw = F.yaw;
      bust.prevPitch = F.pitch;
      const isJ = limbDrive.active && limbDrive.isJelly;
      const cupScale = 0.5 * (bust.r.ry + bust.l.ry);
      const maxPx = clamp2(cupScale * (isJ ? 0.24 : 0.16), isJ ? 11 : 7.5, isJ ? 26 : 18);
      const tapImpulse = limbDrive.active ? ((limbDrive.tapW || 0) * 0.1 + (limbDrive.patW || 0) * 0.06) * cupScale : 0;
      const breathY = -body.breath * cupScale * 0.048;
      const bounceDrive = clamp2(dBounce * 0.085, -0.1 * cupScale, 0.1 * cupScale);
      const pitchDrive = clamp2(-dPitch * 2e-3 * cupScale, -0.07 * cupScale, 0.07 * cupScale);
      const jellyY = isJ ? clamp2(limbDrive.jellySqVel * 0.22 * cupScale, -0.18 * cupScale, 0.18 * cupScale) : 0;
      const rollDiffY = clamp2(body.roll * cupScale * 0.16, -0.045 * cupScale, 0.045 * cupScale);
      const tgtYR = kOn * clamp2(breathY + bounceDrive + pitchDrive + tapImpulse + jellyY + rollDiffY, -maxPx, maxPx);
      const tgtYL = kOn * clamp2(breathY + bounceDrive + pitchDrive + tapImpulse + jellyY - rollDiffY, -maxPx, maxPx);
      const dragX = clamp2(dragAccX / 12e3, -1, 1) * cupScale * 0.13;
      const yawLagX = clamp2(-dYaw * 32e-4 * cupScale, -0.11 * cupScale, 0.11 * cupScale);
      const swayLagX = clamp2(-dSway * 0.055, -0.09 * cupScale, 0.09 * cupScale);
      const rollX = -body.roll * cupScale * 0.34;
      const jellyX = isJ ? clamp2(-limbDrive.jellyBend * 0.18 * cupScale, -0.14 * cupScale, 0.14 * cupScale) : 0;
      const tgtX = kOn * clamp2(swayLagX + rollX + yawLagX + dragX + jellyX, -maxPx * 0.78, maxPx * 0.78);
      const nSub = Math.max(1, Math.ceil(totalDt / (1 / 120)));
      const h = totalDt / nSub;
      const wR = TAU * (isJ ? 1.85 : 1.48), zR = isJ ? 0.3 : 0.4;
      const wL = TAU * (isJ ? 1.94 : 1.56), zL = isJ ? 0.32 : 0.42;
      for (let i = 0; i < nSub; i++) {
        bust.rvx += (wR * wR * (tgtX - bust.rx) - 2 * zR * wR * bust.rvx) * h;
        bust.rvy += (wR * wR * (tgtYR - bust.ry) - 2 * zR * wR * bust.rvy) * h;
        bust.rx += bust.rvx * h;
        bust.ry += bust.rvy * h;
        bust.lvx += (wL * wL * (tgtX - bust.lx) - 2 * zL * wL * bust.lvx) * h;
        bust.lvy += (wL * wL * (tgtYL - bust.ly) - 2 * zL * wL * bust.lvy) * h;
        bust.lx += bust.lvx * h;
        bust.ly += bust.lvy * h;
      }
      bust.rx = clamp2(bust.rx, -maxPx, maxPx);
      bust.ry = clamp2(bust.ry, -maxPx, maxPx);
      bust.lx = clamp2(bust.lx, -maxPx, maxPx);
      bust.ly = clamp2(bust.ly, -maxPx, maxPx);
    }
    function stepLimbs(dt, timeMs) {
      limbs.step(dt, timeMs, { F, idle, dragAccX });
    }
    function topwearDeform(x, y, out) {
      bodyT(x, y, out);
      if (bust) {
        const colTop = bust.shoulderY + 0.18 * Math.max(20 * S, bust.chestCy - bust.shoulderY);
        const colW = sstep(colTop, bust.chestCy - 0.15 * Math.max(bust.r.ry, bust.l.ry), y);
        if (colW > 1e-4) {
          const drx = (x - bust.r.cx) / (1.35 * bust.r.rx);
          const dry = (y - bust.r.cy) / (1.35 * bust.r.ry);
          const r2R = drx * drx + dry * dry;
          if (r2R < 1) {
            const wR = Math.pow(1 - r2R, 1.5) * colW;
            out[0] += bust.rx * wR;
            out[1] += bust.ry * wR;
          }
          const dlx = (x - bust.l.cx) / (1.35 * bust.l.rx);
          const dly = (y - bust.l.cy) / (1.35 * bust.l.ry);
          const r2L = dlx * dlx + dly * dly;
          if (r2L < 1) {
            const wL = Math.pow(1 - r2L, 1.5) * colW;
            out[0] += bust.lx * wL;
            out[1] += bust.ly * wL;
          }
        }
      }
    }
    const EYE_KEYS = [0.86, 0.68, 0.48, 0.22, 0];
    function makeEye(c, key) {
      const n = c.U.length;
      const e = {
        key,
        xa: c.xa,
        xb: c.xb,
        n,
        U: Float32Array.from(c.U),
        L: Float32Array.from(c.L),
        Ut: new Float32Array(n),
        Lt: new Float32Array(n),
        Cc: new Float32Array(n),
        Cs: new Float32Array(n),
        open: 1,
        smile: 0,
        gx: 0,
        gy: 0,
        lift: 0,
        ob: 1,
        cb: 0,
        nw: 0,
        lowOpen: 1,
        close: 0,
        fw: new Float32Array(EYE_KEYS.length),
        ke: null
      };
      const yT = Math.min(...c.U), yB = Math.max(...c.L), H = yB - yT;
      const y0 = (c.U[0] + c.L[0]) / 2, y1 = (c.U[n - 1] + c.L[n - 1]) / 2;
      const bc = byName[key === "R" ? "\u9589\u3058\u76EER" : "\u9589\u3058\u76EEL"];
      const bs = byName[key === "R" ? "\u7B11\u3044\u76EER" : "\u7B11\u3044\u76EEL"];
      const closedY = (u, smile) => {
        const base = lerp(y0, y1, (u + 1) / 2), arch = 1 - u * u;
        if (bc) {
          const yc = bc.y + bc.h * (0.36 + 0.3 * arch);
          const ys = bs ? bs.y + bs.h * (0.95 - 0.8 * arch) : base + H * (0.28 - 0.26 * arch);
          return lerp(yc, ys, smile);
        }
        const idx = clamp2(Math.round((u + 1) * 0.5 * (n - 1)), 0, n - 1);
        const restLow = lerp(c.U[idx], c.L[idx], 0.72);
        return lerp(restLow + H * 0.04 * arch, restLow - H * 0.14 * arch, smile);
      };
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1;
        e.Cc[i] = closedY(u, 0);
        e.Cs[i] = closedY(u, 1);
      }
      const lash = c.lash, xm = (c.xa + c.xb) / 2, xh = Math.max(1, (c.xb - c.xa) / 2);
      e.lineDy = (x) => {
        if (bc || !lash) {
          const xf = clamp2(x - e.xa, 0, n - 1);
          const j0 = Math.floor(xf), j1 = Math.min(n - 1, j0 + 1), jf = xf - j0;
          const d0 = lerp(e.Ut[j0] - e.U[j0], e.Ut[j1] - e.U[j1], jf);
          const edgeW = 1 - sstep(0, Math.min(18, n * 0.3), Math.min(xf, n - 1 - xf));
          if (edgeW <= 1e-3) return d0;
          const jIn = xf < n * 0.5 ? Math.min(n - 1, Math.round(n * 0.24)) : Math.max(0, Math.round(n * 0.76));
          return lerp(d0, (e.Ut[jIn] - e.U[jIn]) * 0.74 + d0 * 0.26, edgeW);
        }
        const i = clamp2(Math.round(x - lash.xa), 0, lash.Y.length - 1);
        return (closedY(clamp2((x - xm) / xh, -1.45, 1.45), e.smile) - lash.Y[i]) * (1 - e.open);
      };
      e.H = H;
      e.hasClosed = !!bc;
      e.hasSmile = !!bs;
      e.hasFrames = e.hasClosed && [2, 3, 4].every((k) => !!byName["\u76EE\u30B3\u30DE" + k + key]);
      e.hasNarrow = e.hasFrames && !!byName["\u76EE\u30B3\u30DE6" + key];
      e.group = makeGroup(c.iris[0], c.iris[1], 0.65 * R0, 0.55, 0.75 * R0, { xz: EYE_XZ });
      e.cx = c.iris[0];
      e.cy = c.iris[1];
      e.side = c.iris[0] < HX ? -1 : 1;
      e.lashX = (x) => {
        if (!tune.lash) return x;
        const far = clamp2(e.side * pose.sinY, 0, 1);
        if (far <= 0) return x;
        const corner = e.side < 0 ? e.xa + 0.12 * n : e.xa + 0.88 * n, d = (x - corner) * e.side;
        if (d <= 0) return x;
        const k = lerp(1, 1 / Math.max(e.group.sx, 0.35), Math.min(tune.lash, 1.5) * sstep(0, 0.25, far));
        return corner + e.side * d * k;
      };
      e.jig = { jx: 0, jy: 0, vx: 0, vy: 0, pgx: 0, pgy: 0, armed: false, t0: -9, px: 0, py: 0, sh: 0 };
      const bIris = byName[key === "R" ? "\u77B3\u30D9\u30FC\u30B9R" : "\u77B3\u30D9\u30FC\u30B9L"];
      e.lrx = (bIris ? bIris.w / 2 : 78 * S) * 1.12;
      e.lry = (bIris ? bIris.h / 2 : 78 * S) * 1.12;
      const irisX0 = bIris ? bIris.x : e.cx - e.lrx * 0.85;
      const irisX1 = bIris ? bIris.x + bIris.w : e.cx + e.lrx * 0.85;
      const visXa = typeof c.visXa === "number" ? c.visXa : c.xa;
      const visXb = typeof c.visXb === "number" ? c.visXb : c.xb;
      const visW = Math.max(12 * S, visXb - visXa);
      const roomL = Math.max(0, irisX0 - visXa);
      const roomR = Math.max(0, visXb - irisX1);
      e.visW = visW;
      if (key === "R") {
        e.gxNeg = Math.min(visW * 0.26, Math.max(visW * 0.2, roomL * 0.72));
        e.gxPos = Math.min(visW * 0.22, Math.max(visW * 0.17, (roomR - 1 * S) * 0.62));
      } else {
        e.gxNeg = Math.min(visW * 0.22, Math.max(visW * 0.17, (roomL - 1 * S) * 0.62));
        e.gxPos = Math.min(visW * 0.26, Math.max(visW * 0.2, roomR * 0.72));
      }
      e.gyUp = Math.min(e.H * 0.22, Math.max(e.H * 0.16, 4.2 * S));
      e.gyDown = Math.min(e.H * 0.32, Math.max(e.H * 0.24, 5.8 * S));
      e.gyMax = e.gyDown;
      e.update = (open, smile, gx, gy) => {
        e.open = open;
        e.smile = smile;
        e.gx = gx;
        e.gy = gy;
        const o1 = Math.min(1, open * 3);
        e.lowOpen = o1;
        e.close = 1 - Math.min(open, 1);
        e.cb = e.hasClosed ? 1 - sstep(0.04, 0.12, open) : 0;
        if (e.hasFrames) {
          const K = EYE_KEYS, o = Math.min(open, 1), W = e.fw;
          W.fill(0);
          if (o >= K[0]) W[0] = 1;
          else if (o <= 0) W[K.length - 1] = 1;
          else for (let i = 0; i < K.length - 1; i++) if (o <= K[i] && o >= K[i + 1]) {
            const t = (K[i] - o) / (K[i] - K[i + 1]);
            W[i] = 1 - sstep(0.5, 0.62, t);
            W[i + 1] = sstep(0.38, 0.5, t);
            break;
          }
          e.nw = e.hasNarrow ? clamp2(ex.eyeNarrow || 0, 0, 1) * sstep(0.4, 0.6, o) : 0;
          if (e.nw > 0) {
            const r = 1 - sstep(0.5, 1, e.nw);
            for (let i = 0; i < W.length; i++) W[i] *= r;
          }
          e.ob = W[0];
          e.cb = W[K.length - 1];
        } else {
          e.ob = 1 - e.cb;
        }
        const xTilt = e.ke ? 0 : F.eyeTilt || 0, xJito = e.ke ? 0 : F.eyeJito || 0, xShut = e.ke ? 0 : F.eyeShut || 0;
        const inSign = (e.xa + e.xb) * 0.5 < HX ? 1 : -1;
        if (xShut > 0) smile = Math.max(smile, 0.75 * xShut);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1) * 2 - 1;
          const C = lerp(e.Cc[i], e.Cs[i], smile);
          e.Ut[i] = C + (e.U[i] - C) * open * (1 - 0.5 * xJito);
          const raised = e.L[i] - (smile * 0.05 + (e.lift || 0)) * H * (1 - u * u);
          e.Lt[i] = C + (raised - C) * o1;
          if (xTilt !== 0 || xJito > 0) {
            const ui = u * inSign, w = xTilt > 0 ? Math.pow((ui + 1) / 2, 1.6) : Math.pow((1 - ui) / 2, 1.6);
            let dy = Math.abs(xTilt) * 0.3 * H * w * Math.min(1, open) + xJito * 0.04 * H * (1 - u * u);
            e.Ut[i] = Math.min(e.Ut[i] + dy, e.Lt[i] - 0.06 * H * Math.min(1, open));
          }
        }
        if (e.ke) {
          e.ke.update(open, smile, F.eyeTilt || 0, F.eyeJito || 0, F.eyeShut || 0);
          e.ob = 1;
          e.cb = 0;
        }
        e.group.update();
      };
      e.lidDy = (x, y) => {
        const i = clamp2(Math.round(x - e.xa), 0, n - 1);
        const Uy = e.U[i], Ly = e.L[i];
        const t = e.ke ? clamp2((y - Uy) / Math.max(Ly - Uy, 1), 0, 1) : sstep(0, 1, (y - Uy) / Math.max(Ly - Uy, 24 * S));
        return lerp(e.Ut[i] - Uy, e.Lt[i] - Ly, t);
      };
      return e;
    }
    const eyes = {
      R: makeEye(model.curves.eyeR, "R"),
      L: makeEye(model.curves.eyeL, "L")
    };
    {
      eyes.L.gxNeg = Math.min(eyes.L.gxNeg, eyes.R.gxNeg * 0.86);
      eyes.R.gxNeg = Math.min(eyes.R.gxNeg, eyes.L.gxNeg + eyes.R.visW * 0.085);
      eyes.R.gxPos = Math.min(eyes.R.gxPos, eyes.L.gxPos * 0.86);
      eyes.L.gxPos = Math.min(eyes.L.gxPos, eyes.R.gxPos + eyes.L.visW * 0.085);
      eyes.R.gyUp = eyes.L.gyUp = Math.min(eyes.R.gyUp, eyes.L.gyUp);
      eyes.R.gyDown = eyes.L.gyDown = Math.min(eyes.R.gyDown, eyes.L.gyDown);
      eyes.R.gyMax = eyes.L.gyMax = eyes.R.gyDown;
    }
    const brows = {
      R: makeGroup(model.curves.browR[0], model.curves.browR[1], 0.94 * R0, 0.5, 0, { xz: EYE_XZ }),
      L: makeGroup(model.curves.browL[0], model.curves.browL[1], 0.94 * R0, 0.5, 0, { xz: EYE_XZ })
    };
    const noseL = LAYERS.find((L) => L.path === "\u982D/\u9854/\u9F3B");
    const NA_ = model.noseAxis;
    const noseSpec = model.noseSpec || {};
    const noseAx0 = noseL ? clamp2(HX, noseL.x, noseL.x + noseL.w) : HX;
    const noseAx = typeof noseSpec.ax === "number" ? noseSpec.ax : noseL ? noseL.x + noseL.w * 0.5 : HX;
    const noseAy = noseL ? noseL.y + noseL.h * 0.5 : head.fy(940);
    const nose = makeGroup(noseAx, noseAy, (typeof noseSpec.z === "number" ? noseSpec.z : 1.25) * R0, 0, 0, {
      isNose: true,
      lead: typeof noseSpec.lead === "number" ? noseSpec.lead : 0.1,
      asym: typeof noseSpec.asym === "number" ? noseSpec.asym : 1.85,
      aw: 8 * S,
      fit: [FIT_Z, FIT_Z],
      px: Array.isArray(NA_) ? NA_[0] : typeof NA_ === "number" ? NA_ : noseAx0,
      pxR: Array.isArray(NA_) ? NA_[1] : void 0
    });
    const cheeks = [
      makeGroup(HX - 0.43 * R0, head.fy(952), SKIN, 0.4),
      makeGroup(HX + 0.43 * R0, head.fy(952), SKIN, 0.4)
    ];
    const pinGroup = makeGroup(HX + 0.84 * R0, head.fy(535), SHELL.bangs, 0.5);
    const mouthC = model.curves.mouth;
    const box = opts.flowMouth?.meta.box;
    const pivot = (v, axis) => !box || (v >= box[axis] && v <= box[axis+2])
      ? v : (box[axis]+box[axis+2])/2;
    const mouthCx = pivot((mouthC.xa + mouthC.xb) / 2, 0);
    const mouthHw0 = Math.max(10 * S, (mouthC.xb - mouthC.xa) / 2);
    const mouthYc0 = pivot((mouthC.Y[0] + mouthC.Y[mouthC.Y.length - 1]) / 2, 1);
    const mouthGroup = makeGroup(mouthCx, mouthYc0, 0.92 * R0, 0, 0, {
      lead: 0.2,
      leadFit: MOUTH_LEAD_FIT,
      asym: 1,
      aw: mouthHw0 * 0.5,
      fit: [FIT_Z, FIT_Z],
      round: MOUTH_ROUND,
      mouthPitch: mouthHw0
    });
    const mouthRig = (() => {
      const mo = model.curves.mouthOpen;
      if (!mo || !mo.U0 || !mo.L0 || !mo.C0) return null;
      const N = mo.U0.length;
      const xa = mo.xa, xb = mo.xb, span = Math.max(4, xb - xa), cx = 0.5 * (xa + xb);
      const U0 = Float32Array.from(mo.U0);
      const L0 = Float32Array.from(mo.L0);
      const C0 = Float32Array.from(mo.C0);
      const Ut = new Float32Array(N);
      const Lt = new Float32Array(N);
      const Ct = new Float32Array(N);
      let maxH = 8 * S;
      for (let i = 0; i < N; i++) maxH = Math.max(maxH, L0[i] - U0[i]);
      const st = { N, xa, xb, span, cx, U0, L0, C0, Ut, Lt, Ct, maxH, sx: 1, open: 0, form: 0, round: 0 };
      const sample2 = (arr, u) => {
        const f = clamp2(u, 0, 1) * (N - 1);
        const i0 = Math.min(Math.floor(f), N - 2);
        return lerp(arr[i0], arr[i0 + 1], f - i0);
      };
      st.sample = sample2;
      st.mapX = (x) => {
        const dxC = (st.sx - 1) * (0.5 * span);
        if (x >= xa && x <= xb) return cx + (x - cx) * st.sx;
        if (x < xa) {
          const w2 = 1 - sstep(0, 18 * S, xa - x);
          return x - dxC * w2;
        }
        const w = 1 - sstep(0, 18 * S, x - xb);
        return x + dxC * w;
      };
      st.cornerWeight = (x) => {
        if (x >= xa && x <= xb) return 1;
        const dist = x < xa ? xa - x : x - xb;
        return 1 - sstep(0, 16 * S, dist);
      };
      st.update = () => {
        const O = clamp2(F.mouthOpen, 0, 1);
        const form = clamp2(F.mouthForm || 0, -1, 1);
        const wIn = clamp2(F.mouthWidth || 1, 0.78, 1.12);
        const rnd2 = clamp2(F.mouthRound || 0, 0, 1);
        st.open = O;
        st.form = form;
        st.round = rnd2;
        st.sx = clamp2(wIn * (1 + form * 0.04 - rnd2 * 0.12), 0.76, 1.12);
        const oU = sstep(0.06, 0.96, O);
        const oL = Math.pow(O, 0.92);
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1);
          const du = u * 2 - 1;
          const u2 = du * du;
          const formShift = -form * 2.2 * S * (u2 - 0.35) * sstep(0.08, 0.55, O);
          Ct[i] = C0[i] + formShift;
          const hU = Math.max(0, C0[i] - U0[i]);
          const hL = Math.max(0, L0[i] - C0[i]);
          Ut[i] = Ct[i] - hU * oU;
          Lt[i] = Ct[i] + hL * oL;
        }
      };
      st.update();
      return st;
    })();
    const KS = model.keyEye || model.keyMouth ? setupKeyShapes({ gpu, model, byName, eyes, S }) : null;
    if (KS && model.keyEye) for (const k of ["R", "L"]) eyes[k].ke = KS.makeKeyEye(k);
    const keyMouth = KS && model.keyMouth ? KS.makeKeyMouth(mouthGroup) : null;
    if (keyMouth && model.keyMouthShapes) keyMouth.shapeMod = model.keyMouthShapes;
    const p2lMouthParams = {};
    const normMode = (v) => v === "sprite" || v === "p2l" || v === "flow" ? v : "flow";
    let mouthMode = normMode(q.get("mouthMode") || opts.mouthMode);
    const p2lMouth = (() => {
      const pm = model.p2lMouth;
      if (!pm || !pm.meshes || !pm.meshes.length) return null;
      const qScale = pm.qScale || 0.05;
      const decB64 = (b64) => {
        const bin = atob(b64);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        return u8.buffer;
      };
      const decF32 = (b64) => new Float32Array(decB64(b64));
      const decU16 = (b64) => new Uint16Array(decB64(b64));
      const decI16 = (b64) => new Int16Array(decB64(b64));
      const eval1D = (ks, vals, x) => {
        const n = ks.length;
        if (n === 0) return 0;
        if (x <= ks[0]) return vals[0];
        if (x >= ks[n - 1]) return vals[n - 1];
        for (let i = 0; i < n - 1; i++) {
          if (x <= ks[i + 1]) {
            const t = (x - ks[i]) / Math.max(1e-6, ks[i + 1] - ks[i]);
            return vals[i] + (vals[i + 1] - vals[i]) * t;
          }
        }
        return vals[n - 1];
      };
      const eval1DRgb = (ks, vals, x, outRgb) => {
        const n = ks.length;
        if (x <= ks[0]) {
          outRgb[0] = vals[0][0];
          outRgb[1] = vals[0][1];
          outRgb[2] = vals[0][2];
          return;
        }
        if (x >= ks[n - 1]) {
          const l = vals[n - 1];
          outRgb[0] = l[0];
          outRgb[1] = l[1];
          outRgb[2] = l[2];
          return;
        }
        for (let i = 0; i < n - 1; i++) {
          if (x <= ks[i + 1]) {
            const t = (x - ks[i]) / Math.max(1e-6, ks[i + 1] - ks[i]);
            const a = vals[i], b = vals[i + 1];
            outRgb[0] = a[0] + (b[0] - a[0]) * t;
            outRgb[1] = a[1] + (b[1] - a[1]) * t;
            outRgb[2] = a[2] + (b[2] - a[2]) * t;
            return;
          }
        }
      };
      const bracket = (ks, x) => {
        const n = ks.length;
        if (x <= ks[0]) return [0, 0, 0];
        if (x >= ks[n - 1]) return [n - 1, n - 1, 0];
        for (let i = 0; i < n - 1; i++) {
          if (x <= ks[i + 1]) return [i, i + 1, (x - ks[i]) / Math.max(1e-6, ks[i + 1] - ks[i])];
        }
        return [n - 1, n - 1, 0];
      };
      const items = [];
      for (const ms of pm.meshes) {
        const L = byName[ms.tex];
        if (!L || !L.img) continue;
        const rest2 = decF32(ms.rest);
        const uv = decF32(ms.uv);
        const idx = decU16(ms.idx);
        const nv = ms.nv;
        const mesh = gpu.makeMesh(new Float32Array(nv * 2), uv, idx);
        const tex = gpu.makeTexture(L.img);
        const work = new Float32Array(nv * 2);
        let grid = null;
        if (ms.grid) {
          const axes = ms.grid.axes;
          const cellMap = /* @__PURE__ */ new Map();
          for (const c of ms.grid.cells) cellMap.set(c.c.join(","), decI16(c.d));
          grid = { axes, cellMap };
        }
        const bindings = (ms.bindings || []).map((b) => ({
          p: b.p,
          k: b.k,
          n: b.n,
          d: b.d.map((s) => s ? decI16(s) : null)
        }));
        items.push({
          id: ms.id,
          nv,
          rest: rest2,
          work,
          mesh,
          tex,
          grid,
          bindings,
          opacity: ms.opacity,
          opCh: ms.opCh,
          mulCh: ms.mulCh,
          mul: ms.mul || [1, 1, 1]
        });
      }
      if (!items.length) return null;
      const getP = (name) => {
        if (typeof p2lMouthParams[name] === "number") return p2lMouthParams[name];
        if (name === "ParamMouthOpenY") return clamp2(F.mouthOpen, 0, 1);
        if (name === "ParamMouthForm") return clamp2(F.mouthForm || 0, -1, 1);
        if (name === "ParamA") return kmVow.a || 0;
        if (name === "ParamI") return kmVow.i || 0;
        if (name === "ParamU") return kmVow.u || 0;
        if (name === "ParamE") return kmVow.e || 0;
        if (name === "ParamO") return kmVow.o || 0;
        return 0;
      };
      const outPt = [0, 0];
      const tintTmp = [1, 1, 1];
      const EXG = (() => {
        const vx = LAYERS.find((L) => L.name === "vis_X");
        const x0 = vx ? vx.x + 3 : 954, x1 = vx ? vx.x + vx.w - 3 : 1037;
        return { cx: (x0 + x1) / 2, hw: (x1 - x0) / 2, cy: pm.lipY || 778.5 };
      })();
      const exWarp = (work, nv) => {
        const cL = getP("ExCornerL"), cR = getP("ExCornerR"), cC = getP("ExCenter"), wv = getP("ExWave"), wd = getP("ExWidth");
        if (Math.abs(cL) + Math.abs(cR) + Math.abs(cC) + Math.abs(wv) + Math.abs(wd) < 1e-3) return;
        const { cx, hw, cy } = EXG, LIFT = 0.085 * hw, CEN = 0.05 * hw, WAV = 0.028 * hw, WID = 0.09 * hw;
        for (let k = 0; k < nv; k++) {
          const x = work[k * 2], y = work[k * 2 + 1];
          const u = (x - cx) / hw, au = Math.abs(u), dyN = (y - cy) / (0.5 * hw);
          const wy = Math.exp(-dyN * dyN);
          const corner = sstep(0.1, 0.95, au) * Math.exp(-Math.pow(Math.max(0, au - 1) / 0.35, 2));
          const inside = Math.max(0, 1 - u * u);
          const lift = u < 0 ? cL : cR;
          let dy = -lift * LIFT * corner * wy;
          dy += -cC * CEN * inside * wy;
          dy += wv * WAV * Math.sin(u * Math.PI * 2) * inside * Math.exp(-Math.pow(dyN + 0.15, 2) * 2);
          const dx = wd * WID * u * Math.exp(-Math.pow(Math.max(0, au - 1) / 0.5, 2)) * wy + lift * 0.25 * LIFT * corner * wy * Math.sign(u);
          work[k * 2] = x + dx;
          work[k * 2 + 1] = y + dy;
        }
      };
      return {
        draw() {
          for (const it of items) {
            const alpha = it.opCh ? eval1D(it.opCh.k, it.opCh.v, getP(it.opCh.p)) : it.opacity;
            if (alpha <= 3e-3) continue;
            const n2 = it.nv * 2;
            const work = it.work;
            const rest2 = it.rest;
            for (let i = 0; i < n2; i++) work[i] = rest2[i];
            if (it.grid) {
              const axes = it.grid.axes;
              if (axes.length === 2) {
                const [a0, a1, t0] = bracket(axes[0].k, getP(axes[0].p));
                const [b0, b1, t1] = bracket(axes[1].k, getP(axes[1].p));
                const w00 = (1 - t0) * (1 - t1), w10 = t0 * (1 - t1), w01 = (1 - t0) * t1, w11 = t0 * t1;
                const d00 = it.grid.cellMap.get(`${a0},${b0}`);
                const d10 = it.grid.cellMap.get(`${a1},${b0}`);
                const d01 = it.grid.cellMap.get(`${a0},${b1}`);
                const d11 = it.grid.cellMap.get(`${a1},${b1}`);
                for (let i = 0; i < n2; i++) {
                  let d = 0;
                  if (d00 && w00) d += w00 * d00[i];
                  if (d10 && w10) d += w10 * d10[i];
                  if (d01 && w01) d += w01 * d01[i];
                  if (d11 && w11) d += w11 * d11[i];
                  work[i] += d * qScale;
                }
              } else if (axes.length === 1) {
                const [a0, a1, t0] = bracket(axes[0].k, getP(axes[0].p));
                const d0 = it.grid.cellMap.get(`${a0}`);
                const d1 = it.grid.cellMap.get(`${a1}`);
                for (let i = 0; i < n2; i++) {
                  const v0 = d0 ? d0[i] : 0, v1 = d1 ? d1[i] : 0;
                  work[i] += (v0 + (v1 - v0) * t0) * qScale;
                }
              }
            }
            for (const b of it.bindings) {
              const x = getP(b.p);
              const [i0, i1, t] = bracket(b.k, x);
              const d0 = b.d[i0], d1 = b.d[i1];
              if (!d0 && !d1) continue;
              const w0 = 1 - t, w1 = t;
              for (let i = 0; i < n2; i++) {
                work[i] += ((d0 ? w0 * d0[i] : 0) + (d1 ? w1 * d1[i] : 0)) * qScale;
              }
            }
            exWarp(work, it.nv);
            const pos = it.mesh.pos;
            for (let k = 0; k < it.nv; k++) {
              mouthGroup.apply(work[k * 2], work[k * 2 + 1], outPt);
              pos[k * 2] = outPt[0];
              pos[k * 2 + 1] = outPt[1];
            }
            gpu.uploadPos(it.mesh);
            let tint = null;
            if (it.mulCh) {
              eval1DRgb(it.mulCh.k, it.mulCh.v, getP(it.mulCh.p), tintTmp);
              tint = tintTmp;
            } else if (it.mul[0] < 0.999 || it.mul[1] < 0.999 || it.mul[2] < 0.999) {
              tint = it.mul;
            }
            gpu.drawMesh(it.mesh, it.tex, alpha, { sel1: FACE, tint });
          }
        }
      };
    })();
    const blush = (() => {
      if (LAYERS.some((L) => L.name === "\u8D64\u9762" || L.name === "\u982C\u659C\u7DDA")) return null;
      const cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const x = cv.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, "rgba(236,104,118,0.85)");
      g.addColorStop(0.45, "rgba(238,112,124,0.45)");
      g.addColorStop(1, "rgba(240,120,130,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      const tex = gpu.makeTexture(cv, false);
      const mk = (k, i) => {
        const e = eyes[k], ecx = (e.xa + e.xb) / 2, ew = e.xb - e.xa;
        const ey = Math.max(...e.L), cy = ey + 0.36 * (mouthYc0 - ey);
        const cx = ecx + (ecx < HX ? -1 : 1) * 0.08 * ew;
        const w = ew * 1.15, h = ew * 0.62;
        const mesh = gpu.gridMesh({ x: cx - w / 2, y: cy - h / 2, w, h }, Math.max(4, Math.round(8 * S)), 0);
        return { mesh, grp: cheeks[i] };
      };
      const parts2 = [mk("R", 0), mk("L", 1)];
      const o = [0, 0];
      return {
        draw() {
          const a = clamp2(F.cheek || 0, 0, 1) * 0.62;
          if (a <= 0.01) return;
          for (const p of parts2) {
            const m = p.mesh, r = m.rest, d = m.pos;
            for (let k = 0; k < m.n; k++) {
              p.grp.apply(r[k * 2], r[k * 2 + 1], o);
              d[k * 2] = o[0];
              d[k * 2 + 1] = o[1];
            }
            gpu.uploadPos(m);
            gpu.drawMesh(m, tex, a, { sel1: FACE });
          }
        }
      };
    })();
    const spriteMouth = (() => {
      const ls = LAYERS.filter((L) => L.path === "\u982D/\u9854/\u53E3Sprite");
      if (!ls.length) return null;
      const items = {};
      for (const L of ls) {
        const mesh = gpu.gridMesh(L, Math.max(4, Math.round(6 * S)), 0);
        items[L.name] = { L, mesh, tex: gpu.makeTexture(L.img) };
      }
      const VMAP = Object.assign({}, K2DMouth.visemes, model.visemes || {});
      const SHAPE = { vis_X: [0, 1], vis_B: [0.2, 1.06], vis_C: [0.5, 1.07], vis_D: [0.95, 1.04], vis_E: [0.62, 0.86], vis_F: [0.3, 0.82] };
      const silentOrder = ["vis_X", "vis_B", "vis_C", "vis_D"].filter((n) => items[n]);
      const base = items.vis_X ? items.vis_X.L : ls[0];
      const PX = base.x + base.w * 0.5, PY = base.y + base.h * 0.3;
      const TR = 0.09;
      let amp = (() => {
        const v = parseFloat(q.get("mamp"));
        if (!Number.isFinite(v)) return 0.5;
        return clamp2(v > 1 ? v / 100 : v, 0.3, 1);
      })();
      const st = { cur: silentOrder[0], prev: null, hold: 0, forced: null, viseme: null, shape: "X", tr: 1, env: 0, envS: 0, amp };
      const out = [0, 0];
      const smooth3 = (t) => {
        t = clamp2(t, 0, 1);
        return t * t * (3 - 2 * t);
      };
      const hX = items.vis_X ? items.vis_X.L.h : base.h, wX = items.vis_X ? items.vis_X.L.w : base.w;
      const sil = (name) => {
        const L = items[name].L;
        return [Math.max(0.6, (L.y + L.h - PY) / Math.max(1, base.y + hX - PY)), Math.max(0.6, L.w / Math.max(1, wX))];
      };
      function ampScale(name) {
        if (name === "vis_X") return [1, 1];
        const [hy, wx] = sil(name);
        const fy = 1 + (hy - 1) * amp * amp, fx = 1 + (wx - 1) * (0.55 + 0.45 * amp);
        return [clamp2(fx / wx, 0.6, 1.15), clamp2(fy / hy, 0.55, 1.15)];
      }
      function setCur(name) {
        if (!items[name] || name === st.cur) return;
        st.prev = st.tr < 1 ? st.cur : st.cur;
        st.cur = name;
        st.tr = 0;
      }
      function place(it, sx, sy) {
        const m = it.mesh, r = m.rest, d = m.pos;
        for (let k = 0; k < m.n; k++) {
          const x = PX + (r[k * 2] - PX) * sx, y = PY + (r[k * 2 + 1] - PY) * sy;
          mouthGroup.apply(x, y, out);
          d[k * 2] = out[0];
          d[k * 2 + 1] = out[1];
        }
        gpu.uploadPos(m);
      }
      let flowM = null, flowMesh = null;
      if (opts.flowMouth) {
        try {
          flowM = createFlowMouth(gpu.gl, opts.flowMouth);
          const b = flowM.meta.box;
          flowMesh = gpu.gridMesh({ x: b[0], y: b[1], w: flowM.meta.w, h: flowM.meta.h }, Math.max(4, Math.round(6 * S)), 0);
        } catch (e) {
          throw e;
        }
      }
      const FN = flowM ? flowM.meta.names : [];
      const NF = Math.max(1, FN.length);
      const profile = K2DMouth.mouthProfile(flowM?.meta);
    const restName = () => profile.resolve(exprName, EXPR[exprName]?.rest).name;
    const restWeights = new Float32Array(NF);
      restWeights[Math.max(0, FN.indexOf(restName()))] = 1;
      const SPEAK = FN.map((n, k) => n !== "vis_X" && n.startsWith("vis_") ? k : -1).filter((k) => k >= 0);
      const fs = { w: new Float32Array(NF), from: new Float32Array(NF), tgt: 0, p: 1, TR: 0.11, slots: [], speed: 1, soft: 1, cueDur: 0, rest: "vis_X" };
      fs.w[0] = 1;
      fs.from[0] = 1;
      const ss = (t) => {
        t = clamp2(t, 0, 1);
        return t * t * t * (t * (t * 6 - 15) + 10);
      };
      function flowRetarget(idx) {
        const cur2 = fs.w, ord = [...Array(NF).keys()].filter((k) => k !== idx).sort((a, b) => cur2[b] - cur2[a]);
        fs.from.fill(0);
        fs.from[idx] = cur2[idx];
        for (const k of ord.slice(0, 3)) fs.from[k] = cur2[k];
        let sum = 0;
        for (let k = 0; k < NF; k++) sum += fs.from[k];
        for (let k = 0; k < NF; k++) fs.from[k] /= sum || 1;
        const exprSwitch = !st.viseme || st.viseme === "X" || st.viseme === "A" ? (FN[idx] || "").startsWith("emo_") || FN[fs.tgt]?.startsWith("emo_") : false;
        fs.tgt = idx;
        fs.p = 0;
        const sp = st.viseme && fs.cueDur > 0 ? Math.min(fs.cueDur * 0.7, 0.13) : st.viseme && st.viseme !== "X" ? fs.cueDur > 0 ? clamp2(fs.cueDur * 0.7, 0.06, 0.13) : 0.11 : exprSwitch && !activeSpeech() ? 0.24 : 0.12;
        fs.TR = sp * fs.soft;
      }
      function drawFlow(dt) {
        const rest2 = restName();
        fs.rest = rest2;
        const vm = st.viseme ? VMAP[st.viseme] || "vis_X" : null;
        const name = st.mix ? null : st.forced && FN.includes(st.forced)
        ? st.forced : profile.speech(fs.rest, st.viseme, vm);
        const w = fs.w;
        if (st.mix) {
          w.fill(0);
          w[FN.indexOf(st.mix[0])] += 1 - st.mix[2];
          w[FN.indexOf(st.mix[1])] += st.mix[2];
          fs.p = 1;
        } else {
          const idx = Math.max(0, FN.indexOf(name));
          if (idx !== fs.tgt) flowRetarget(idx);
          fs.p = Math.min(1, fs.p + dt * fs.speed / fs.TR);
          const e = ss(fs.p);
          for (let k = 0; k < NF; k++) w[k] = fs.from[k] * (1 - e) + (k === idx ? e : 0);
        }
        st.cur = FN[fs.tgt] || st.cur;
        st.envS += (st.env - st.envS) * Math.min(1, dt * 30);
        let open = 0;
        for (const k of SPEAK) open += w[k];
        const ri = Math.max(0, FN.indexOf(rest2));
        const sAmp = st.mix ? 0 : clamp2((1 - amp) * 0.8 - 0.25 * amp * (st.envS - 0.45) * open, 0, 0.9) * open;
        const slots = [];
        for (let k = 0; k < NF; k++) {
          restWeights[k] += ((k === ri ? 1 : 0) - restWeights[k]) * exprBlend;
          const speechScale = SPEAK.includes(k) ? 1 - sAmp / Math.max(open, 1e-4) : 1;
          const weight = w[k] * speechScale + sAmp * restWeights[k];
          if (weight > 2e-3) slots.push([k, weight]);
        }
        slots.sort((a, b) => b[1] - a[1]);
        slots.length = Math.min(4, slots.length);
        let sum = 0;
        for (const x of slots) sum += x[1];
        for (const x of slots) x[1] /= sum;
        fs.slots = slots;
        st.blend = fs.p;
        st.sAmp = sAmp;
        flowM.render(slots);
        const m = flowMesh, r = m.rest, d = m.pos;
        for (let k = 0; k < m.n; k++) {
          mouthGroup.apply(r[k * 2], r[k * 2 + 1], out);
          d[k * 2] = out[0];
          d[k * 2 + 1] = out[1];
        }
        gpu.uploadPos(m);
        gpu.drawMesh(m, flowM.texObj, 1, st.noMask ? {} : { sel1: FACE });
      }
      const activeSpeech = () => !!(st.viseme && st.viseme !== "X");
      return {
        items,
        st,
        VMAP,
        SHAPE,
        fs,
        get flow() {
          return flowM;
        },
        restName,
        setSpeed(v) {
          fs.speed = clamp2(+v || 1, 0.1, 2);
        },
        setSoft(v) {
          fs.soft = clamp2(+v || 1, 0.3, 3);
          return fs.soft;
        },
        setCueDur(v) {
          fs.cueDur = +v || 0;
        },
        setAmp(v) {
          if (Number.isFinite(v)) {
            amp = clamp2(v, 0.3, 1);
            st.amp = amp;
          }
          return amp;
        },
        get amp() {
          return amp;
        },
        openOf(shape) {
          const s = SHAPE[VMAP[shape]];
          return s ? s[0] * (0.35 + 0.65 * amp) : 0;
        },
        setViseme(shape, env) {
          st.viseme = shape == null ? null : String(shape);
          st.env = typeof env === "number" ? clamp2(env, 0, 1) : 0;
        },
        pick(open, dt) {
          if (st.forced && items[st.forced]) {
            setCur(st.forced);
            return st.cur;
          }
          if (st.viseme) {
            st.shape = st.viseme;
            setCur(VMAP[st.viseme] || "vis_X");
            return st.cur;
          }
          const i = Math.max(0, silentOrder.indexOf(st.cur));
          const up = [0.1, 0.3, 0.66], dn = [0.06, 0.22, 0.52];
          let ni = i;
          if (i < silentOrder.length - 1 && open > up[i]) ni = i + 1;
          else if (i > 0 && open < dn[i - 1]) ni = i - 1;
          st.hold = Math.max(0, st.hold - dt);
          if (ni !== i && st.hold <= 0) {
            setCur(silentOrder[ni]);
            st.hold = 0.05;
          }
          st.shape = st.cur.replace("vis_", "");
          return st.cur;
        },
        draw(dt) {
          dt = dt || 0;
          if (mouthMode === "flow" && flowM) {
            if (!st.hide) drawFlow(dt);
            return;
          }
          dt *= fs.speed;
          const it = items[this.pick(clamp2(F.mouthOpen, 0, 1), dt)];
          if (!it || st.hide) return;
          st.tr = Math.min(1, st.tr + dt / TR);
          const t = smooth3(st.tr);
          st.envS += (st.env - st.envS) * Math.min(1, dt * 30);
          const opt = st.noMask ? {} : { sel1: FACE };
          const [acx, acy] = ampScale(st.cur);
          const op = (SHAPE[st.cur] || [0])[0];
          const micro = 1 + 0.07 * amp * op * (st.envS - 0.45);
          const pv = st.prev && items[st.prev] && st.tr < 1 ? st.prev : null;
          if (!pv) {
            const sy = acy * micro, sx = acx;
            st.sy = sy;
            st.sx = sx;
            st.blend = 1;
            place(it, sx, sy);
            gpu.drawMesh(it.mesh, it.tex, 1, opt);
            return;
          }
          const pit = items[pv];
          const [apx, apy] = ampScale(pv);
          const [cy0, cx0] = sil(st.cur), [py0, px0] = sil(pv);
          const K = 0.6;
          const rOutY = clamp2(cy0 / py0, 0.7, 1.4), rOutX = clamp2(cx0 / px0, 0.8, 1.25);
          const rInY = clamp2(py0 / cy0, 0.7, 1.4), rInX = clamp2(px0 / cx0, 0.8, 1.25);
          const osy = apy * lerp(1, rOutY, K * t) * micro, osx = apx * lerp(1, rOutX, K * t);
          const isy = acy * lerp(rInY, 1, t) * micro, isx = acx * lerp(rInX, 1, t);
          st.sy = isy;
          st.sx = isx;
          st.blend = t;
          st.prevShown = pv;
          place(pit, osx, osy);
          gpu.drawMesh(pit.mesh, pit.tex, 1, opt);
          place(it, isx, isy);
          gpu.drawMesh(it.mesh, it.tex, t, opt);
        }
      };
    })();
    let frameT = 0;
    let idle = q.get("idle") !== "0";
    let showHair = q.get("hair") !== "0";
    const getFrameState = () => ({ time: frameT, idle });
    const FRAME_H = 12 * S;
    function makeFrame(spec, ax0, ay0, standDef = false) {
      const ax = spec.anchor ? spec.anchor[0] : ax0;
      const ay = spec.anchor ? spec.anchor[1] : ay0;
      const stand = typeof spec.stand === "boolean" ? spec.stand : standDef;
      const f = { ax, ay, stamp: -1, p: [0, 0], J: [1, 0, 0, 1] };
      const o0 = [0, 0], o1 = [0, 0], o2 = [0, 0];
      let Ffn = null, g = null;
      const resolve = () => {
        if (spec.follow && CLUMP_DEF[spec.follow]) Ffn = CLUMP_DEF[spec.follow];
        else if (spec.surf === "skin") Ffn = (x, y, o) => {
          surfMap(SKIN, x, y, o);
          headPose(o);
        };
        else if (spec.surf === "ear") Ffn = earDeform;
        else if (spec.surf === "side") {
          g = makeGroup(ax, ay, (typeof spec.z === "number" ? spec.z : 0.3) * R0, typeof spec.zx === "number" ? spec.zx : 1, 0);
          Ffn = (x, y, o) => g.apply(x, y, o);
        } else if (model.hairClumps) Ffn = (x, y, o) => {
          surfMap(SHELL.clumpFront, x, y, o);
          clumpPose(x, y, o);
        };
        else Ffn = (x, y, o) => {
          surfMap(SHELL.bangs, x, y, o);
          hairPose(x, y, o);
        };
      };
      f.update = () => {
        if (f.stamp === frameT) return;
        f.stamp = frameT;
        if (!Ffn) resolve();
        if (g) g.update();
        if (stand) {
          Ffn(ax, ay, o0);
          f.p[0] = o0[0];
          f.p[1] = o0[1];
          const a = Math.atan2(pose.sr, pose.cr), ca = Math.cos(a), sa = Math.sin(a);
          f.J[0] = ca;
          f.J[1] = -sa;
          f.J[2] = sa;
          f.J[3] = ca;
          return;
        }
        Ffn(ax, ay, o0);
        Ffn(ax + FRAME_H, ay, o1);
        Ffn(ax, ay + FRAME_H, o2);
        f.p[0] = o0[0];
        f.p[1] = o0[1];
        f.J[0] = (o1[0] - o0[0]) / FRAME_H;
        f.J[1] = (o2[0] - o0[0]) / FRAME_H;
        f.J[2] = (o1[1] - o0[1]) / FRAME_H;
        f.J[3] = (o2[1] - o0[1]) / FRAME_H;
      };
      f.apply = (x, y, out) => {
        f.update();
        const lx = x - ax, ly = y - ay;
        out[0] = f.p[0] + f.J[0] * lx + f.J[1] * ly;
        out[1] = f.p[1] + f.J[2] * lx + f.J[3] * ly;
      };
      return f;
    }
    const PIN_FRAMES = {};
    function pinFrame(n) {
      const sp = model.rigidPins && model.rigidPins[n], L = byName[n];
      if (!sp || !L) return null;
      return PIN_FRAMES[n] || (PIN_FRAMES[n] = makeFrame(sp, L.x + L.w / 2, L.y + L.h / 2));
    }
    const HAIR_SHELL = {
      "\u5F8C\u982D\u90E8": SHELL.cap,
      "\u5F8C\u308D\u9AEA2": SHELL.back2,
      "\u5F8C\u308D\u9AEA1R": SHELL.back1,
      "\u5F8C\u308D\u9AEA1L": SHELL.back1,
      "\u6A2A\u9AEAR": SHELL.side,
      "\u6A2A\u9AEAL": SHELL.side,
      "\u4E0B\u9AEA": SHELL.bun,
      "\u304A\u56E3\u5B50": SHELL.bun,
      "\u30A2\u30DB\u6BDB": SHELL.bun
    };
    const NECK_COMPLETE = !!(model.neck && model.neck.complete);
    const BROW_AMP = typeof model.browAmp === "number" ? model.browAmp : 16 * S;
    const HAT_SWAY = model.hat && typeof model.hat.sway === "number" ? model.hat.sway : 0.25;
    const CLUMPS = model.hairClumps || null;
    const bangsGroup = (name) => /前髪[67]|エアインテーク/.test(name) ? "side" : "bangs";
    const tmpNeck = [0, 0], tmpNeck2 = [0, 0];
    function eyeFollowPart(sel) {
      const gR = eyes.R.group, gL = eyes.L.group, oa = [0, 0], ob = [0, 0];
      return {
        cell: Math.max(10, Math.round(20 * S)),
        sel1: sel,
        deform: (x, y, out) => {
          const w = sstep(HX - 50 * S, HX + 50 * S, x);
          gR.apply(x, y, oa);
          gL.apply(x, y, ob);
          out[0] = lerp(oa[0], ob[0], w);
          out[1] = lerp(oa[1], ob[1], w);
        }
      };
    }
    function eyePart(L, key) {
      const e = eyes[key], sel = key === "R" ? EYE_R : EYE_L, n = L.name;
      const isIris = /瞳ベース|瞳孔|^ハイライト|ハート|しいたけ|ぐるぐる|闇/.test(n);
      const p = { cell: Math.max(6, Math.round(12 * S)), sel1: FACE, sel2: NONE };
      if (isIris) {
        p.sel2 = sel;
        const hl = /^ハイライト/.test(n) ? 0.8 : 1;
        p.cell = Math.max(5, Math.round(8 * S));
        const isHl = /^ハイライト/.test(n);
        p.deform = (x, y, out) => {
          const j = e.jig, k = isHl ? 1.4 : 1;
          const dx = x - e.cx, dy = y - e.cy;
          const r2 = dx * dx / (e.lrx * e.lrx) + dy * dy / (e.lry * e.lry);
          const m = r2 < 1 ? Math.pow(1 - r2, 2.2) : 0;
          const P = eyeTune.puru * user.puru, Lm = eyeTune.lens * user.puru * m * 4;
          const sx = 1 + P * j.px * (0.15 + Lm * 0.32) + eyeTune.shimmer * user.puru * 4 * m * j.sh;
          const sy = 1 + P * j.py * (0.15 + Lm * 0.28) - eyeTune.shimmer * user.puru * 4 * m * j.sh * 0.45;
          const ik = 1 + 0.2 * (F.irisSize || 0);
          const px = e.cx + dx * sx * ik + j.jx * S * k;
          const py = e.cy + dy * sy * ik + j.jy * S * k;
          const partner = eyes[key === "R" ? "L" : "R"];
          const inward = key === "R" && e.gx > 0 || key === "L" && e.gx < 0;
          const foreshort = inward ? clamp2(partner.group.sx / Math.max(e.group.sx, 0.5), 0.55, 1) : 1;
          const gxPx = (e.gx < 0 ? e.gx * e.gxNeg : e.gx * e.gxPos) * foreshort * hl;
          const gyPx = (e.gy < 0 ? e.gy * e.gyUp : e.gy * e.gyDown) * hl;
          e.group.apply(px + gxPx, py + gyPx + (1 - Math.min(e.open, 1)) * 10 * S, out);
        };
        if (n.startsWith("\u77B3\u5B54")) {
          p.alpha = () => 1 - Math.max(diffW["\u30CF\u30FC\u30C8"] || 0, diffW["\u3057\u3044\u305F\u3051"] || 0, diffW["\u3050\u308B\u3050\u308B"] || 0);
        }
        if (isHl) {
          const a0 = p.alpha || ONE;
          p.alpha = () => a0() * (e.ke ? e.ke.apert <= 0.16 ? 0 : sstep(0.16, 0.32, e.ke.apert) : e.open <= 0.14 ? 0 : sstep(0.14, 0.3, e.open));
        }
      } else if (n.startsWith("\u76EE\u30B3\u30DE")) {
        const k = +n.charAt(3) - 1;
        p.deform = (x, y, out) => e.group.apply(x, y, out);
        p.alpha = k === 5 ? () => e.nw : () => e.fw[k] || 0;
      } else if (/^(閉じ目|笑い目)/.test(n)) {
        p.lashFree = true;
        const sm = n.startsWith("\u7B11\u3044\u76EE");
        p.deform = (x, y, out) => e.group.apply(e.lashX(x), y - Math.min(e.open, 0.3) * e.H * 0.5, out);
        p.alpha = () => e.cb * (e.hasSmile ? sm ? e.smile : 1 - e.smile : 1);
      } else if (n.startsWith("\u4E0A\u307E\u3076\u305F\u808C")) {
        p.cell = Math.max(4, Math.round(7 * S));
        const lidTop = L.y + L.h * 0.12;
        p.deform = (x, y, out) => {
          const j = clamp2(Math.round(x - e.xa), 0, e.n - 1);
          const uY = e.U[j];
          const dyMax = e.Ut[j] - uY;
          const w = sstep(lidTop, uY, y);
          e.group.apply(x, y + dyMax * w, out);
        };
        p.alpha = () => sstep(0.12, 0.34, e.close);
      } else if (n.startsWith("\u4E0A\u307E\u3064\u6BDB")) {
        p.lashFree = true;
        p.cell = Math.max(3, Math.round(5 * S));
        p.deform = (x, y, out) => {
          const xf = clamp2(x - e.xa, 0, e.n - 1);
          const j0 = Math.floor(xf), j1 = Math.min(e.n - 1, j0 + 1), jf = xf - j0;
          const yRef = lerp(e.U[j0], e.U[j1], jf);
          const comp = y > yRef ? 1 - 0.84 * e.close : 1 - 0.62 * e.close;
          const yFlat = yRef + (y - yRef) * comp;
          e.group.apply(e.lashX(x), yFlat + e.lineDy(x), out);
        };
      } else if (n.startsWith("\u4E0B\u307E\u3064\u6BDB")) {
        p.cell = Math.max(4, Math.round(7 * S));
        p.deform = (x, y, out) => {
          const j = clamp2(Math.round(x - e.xa), 0, e.n - 1);
          const tuck = (1 - clamp2(e.open, 0, 1)) * 2.5 * S;
          e.group.apply(x, y + (e.Lt[j] - e.L[j]) - tuck, out);
        };
        p.alpha = () => sstep(0.58, 0.92, e.open);
      } else {
        if (/^(アイライン線|アイラインハイライト|まつげ|二重)/.test(n)) {
          if (!n.startsWith("\u4E8C\u91CD")) p.lashFree = true;
          const follow = n.startsWith("\u4E8C\u91CD") ? 0.62 : 1;
          p.deform = (x, y, out) => e.group.apply(e.lashX(x), y + e.lineDy(x) * follow, out);
        } else {
          p.deform = (x, y, out) => e.group.apply(x, y + e.lidDy(x, y), out);
        }
        if (n.startsWith("\u767D\u76EE\u5F71")) p.sel2 = sel;
        if (n.startsWith("\u30A2\u30A4\u30E9\u30A4\u30F3\u30CF\u30A4\u30E9\u30A4\u30C8")) p.alpha = () => sstep(0.55, 0.9, e.open);
        if (/下まつげ|くま/.test(n)) p.alpha = () => sstep(0.3, 1, e.lowOpen) * (1 - e.smile * 0.6);
        if (/^まつげ2|^アイライン下/.test(n)) {
          const side = key === "R" ? -1 : 1;
          p.alpha = () => 1 - sstep(0.25, 0.5, pose.sinY * side) * sstep(0.3, 0.8, e.close);
        }
        if (n.startsWith("\u767D\u76EE")) {
          const a0 = p.alpha || ONE;
          p.alpha = () => a0() * (e.ke ? sstep(0.05, 0.16, e.ke.apert) : sstep(0.01, 0.08, e.open));
        }
        if (e.hasClosed) {
          const a1 = p.alpha || ONE;
          p.alpha = () => a1() * e.ob;
        }
      }
      return p;
    }
    function browPart(L, key) {
      const g = brows[key], side = key === "R" ? 1 : -1;
      return {
        cell: Math.max(8, Math.round(14 * S)),
        deform: (x, y, out) => {
          const a = F.browAngle * side * 0.3, lx = x - g.ax, ly = y - g.ay;
          const ca = Math.cos(a), sa = Math.sin(a);
          const bend = F.browForm ? -F.browForm * 11 * S * (1 - Math.min(1, (lx / Math.max(1, 0.5 * L.w)) ** 2)) : 0;
          g.apply(g.ax + lx * ca - ly * sa, g.ay + lx * sa + ly * ca - (F.browY + side * ex.browSplit) * BROW_AMP + bend, out);
        }
      };
    }
    function skinPart(sel) {
      const Sh = sel === FACE ? SHADE : SKIN;
      return { cell: Math.max(12, Math.round(28 * S)), maxDiv: 32, sel1: sel || NONE, deform: (x, y, out) => {
        surfMap(Sh, x, y, out);
        headPose(out);
      } };
    }
    const GLASSES = "頭/眼鏡";
    function classify(L) {
      const n = L.name, path = L.path;
      if (path === GLASSES) return {
        cell: Math.max(12, Math.round(30 * S)),
        deform: (x, y, out) => {
          surfMap(SKIN, x, y, out);
          headPose(out);
        }
      };
      if (PHYS_BY_LAYER[n]) return physPart(L, PHYS_BY_LAYER[n], makeFrame, pinFrame, pinGroup);
      if ((model.eyeAttach || []).includes(n)) return eyeFollowPart(FACE);
      if (model.rigidPins && model.rigidPins[n]) {
        const f = pinFrame(n);
        return { cell: Math.max(14, Math.round(32 * S)), maxDiv: 24, deform: (x, y, out) => f.apply(x, y, out) };
      }
      if (CLUMPS && CLUMPS[n]) return clumpPart(L, CLUMPS[n], getFrameState);
      if (path === "\u7D50\u3073\u9AEA") {
        const grp = n === "\u4E0B\u9AEA" ? "tail" : n === "\u30A2\u30DB\u6BDB" ? "ahoge" : null;
        return hairPart(L, grp, HAIR_SHELL[n] || SHELL.bun, L.y + (n === "\u30A2\u30DB\u6BDB" ? L.h : 0), n === "\u30A2\u30DB\u6BDB" ? -L.h : L.h);
      }
      if (path === "\u5F8C\u308D\u9AEA") {
        const rigid = n === "\u5F8C\u982D\u90E8" || !!CLUMPS || (model.hairRigid || []).includes(n);
        const rootY = head.fy(560);
        return hairPart(L, rigid ? null : "back", (CLUMPS && n === "\u5F8C\u982D\u90E8" ? SHELL.clumpBack : HAIR_SHELL[n]) || SHELL.back2, rootY, Math.max(40 * S, L.y + L.h - rootY));
      }
      if (L.neckFollow) {
        const nk = model.outfitSlot && model.outfitSlot.neck || { cx: HX, hw: 130 };
        const y1060n = head.fy(1060), y1300n = head.fy(1300);
        const hw0 = nk.hw * 1, hw1 = nk.hw * 1.9;
        return {
          cell: Math.max(12, Math.round(26 * S)),
          maxDiv: 40,
          deform: (x, y, out) => {
            bodyT(x, y, out);
            if (user.clench && !L.pose && L.outfit === "coat") {
              const grip = user.clench * sstep(300, 500, x - HX) * sstep(1450, 2140, y) * (1 - sstep(2350, 2910, y));
              out[1] += 32 * grip;
              out[0] -= 22 * grip;
            }
            const w = (1 - sstep(y1060n, y1300n, y)) * 0.55 * (1 - sstep(hw0, hw1, Math.abs(x - nk.cx)));
            if (w > 0) {
              const nr = Math.atan2(pose.neckSr,pose.neckCr) - (body.poseRoll||0)*.85, ca=Math.cos(nr), sa=Math.sin(nr);
              const rx = x - PIV[0], ry = y - PIV[1];
              const tx = PIV[0] + rx * ca - ry * sa + pose.ox - (body.headOffsetX||0), ty = PIV[1] + rx * sa + ry * ca + pose.oy - (body.headOffsetY||0);
              out[0] = lerp(out[0], tx, w);
              out[1] = lerp(out[1], ty, w);
            }
          }
        };
      }
      if (L.fgHand) {
        const A = L.anchor || [HX, FACE_TOP], hf = L.headFollow || 0, y0 = L.hfY0 || 700, y1 = L.hfY1 || 860, ta = [0, 0];
        return {
          cell: Math.max(10, Math.round(22 * S)),
          maxDiv: 40,
          deform: (x, y, out) => {
            bodyT(x, y, out);
            const w = hf * (1 - sstep(y0, y1, y));
            if (w > 0) {
              surfMap(SKIN, A[0], A[1], ta);
              headPose(ta);
              const ca = pose.cr, sa = pose.sr, rx = x - A[0], ry = y - A[1];
              out[0] = lerp(out[0], ta[0] + rx * ca - ry * sa, w);
              out[1] = lerp(out[1], ta[1] + rx * sa + ry * ca, w);
            }
          }
        };
      }
      if (n === "\u9996") {
        const y985 = head.fy(985), y1130 = head.fy(1130), y1060 = head.fy(1060), y1300 = head.fy(1300), y1045 = head.fy(1045);
        return {
          cell: Math.max(14, Math.round(40 * S)),
          maxDiv: 28,
          deform: (x0, y, out) => {
            const x = NECK_COMPLETE ? x0 : HX + (x0 - HX) * lerp(0.3, 1, sstep(y985, y1130, y));
            bodyT(x, y, out);
            const w = (1 - sstep(y1060, y1300, y)) * 0.55;
            if (w > 0) {
              const nr = Math.atan2(pose.neckSr,pose.neckCr) - (body.poseRoll||0)*.85, ca=Math.cos(nr), sa=Math.sin(nr);
              const rx = x - PIV[0], ry = y - PIV[1];
              tmpNeck[0] = PIV[0] + rx * ca - ry * sa + pose.ox;
              tmpNeck[1] = PIV[1] + rx * sa + ry * ca + pose.oy;
              out[0] = lerp(out[0], tmpNeck[0], w);
              out[1] = lerp(out[1], tmpNeck[1], w);
            }
            const hide = NECK_COMPLETE ? 0 : 1 - sstep(y985, y1045, y);
            if (hide > 0) {
              surfMap(SKIN, x, y, tmpNeck2);
              headPose(tmpNeck2);
              out[0] = lerp(out[0], tmpNeck2[0], hide);
              out[1] = lerp(out[1], tmpNeck2[1], hide);
            }
          }
        };
      }
      if (L.dressHem || path === "\u4E0B\u88C5" || n === "\u4E0B\u88C5") {
        return { cell: Math.max(14, Math.round(28 * S)), maxDiv: 34, deform: lowerLimbDeform };
      }
      if ((path === "\u4E0A\u534A\u8EAB/\u8155" || typeof L.limbSide === "number") && limbs.bySide[L.limbSide]) {
        const arm = limbs.bySide[L.limbSide];
        return { cell: Math.max(12, Math.round(24 * S)), maxDiv: 36, deform: (x, y, out) => armDeform(arm, x, y, out) };
      }
      if (path.startsWith("\u30AB\u30FC\u30C7\u30A3\u30AC\u30F3") || path.startsWith("\u4E0A\u534A\u8EAB") || path === "\u4F53") {
        if (limbs.wideSleeveByLayer[n]) {
          const ws = limbs.wideSleeveByLayer[n];
          return { cell: Math.max(14, Math.round(28 * S)), maxDiv: 34, deform: (x, y, out) => wideSleeveDeform(ws, x, y, out) };
        }
        if (/^リボン[12]/.test(n) || n === "\u30EA\u30DC\u30F31 \u5F71R" || n === "\u30EA\u30DC\u30F31 \u5F71L") {
          const s = SWAY.ribbon, root = head.fy(1500), len = 260 * S, isTail = /リボン2/.test(n);
          return {
            cell: Math.max(16, Math.round(40 * S)),
            maxDiv: 24,
            deform: (x, y, out) => {
              const t = clamp2((y - root) / len, 0, 1);
              bodyT(x + (isTail ? len * s.phi * 0.5 * t * t : 0), y, out);
            }
          };
        }
        const hasSeam = Boolean(limbs.topwearSeamMeta[n]);
        if (L.bustTarget || n === "\u4E0A\u8863" || n === "\u4E0A\u88632" || n === "\u4E0A\u8863_\u5F8C" || n === "\u5916\u5957\u524D\u895F") {
          if (bust) {
            return {
              cell: Math.max(14, Math.round(28 * S)),
              maxDiv: hasSeam ? 34 : 28,
              deform: hasSeam ? (x, y, out) => {
                topwearDeform(x, y, out);
                applyTopwearSeamFollow(n, x, y, out);
              } : topwearDeform
            };
          }
        }
        if (hasSeam) {
          return {
            cell: Math.max(16, Math.round(32 * S)),
            maxDiv: 30,
            deform: (x, y, out) => {
              bodyT(x, y, out);
              applyTopwearSeamFollow(n, x, y, out);
            }
          };
        }
        return { cell: Math.max(20, Math.round(52 * S)), maxDiv: 20, deform: bodyT };
      }
      if (path === "\u982D/\u8033") return { cell: Math.max(10, Math.round(24 * S)), deform: earDeform };
      if (path === "\u982D/\u9854/\u8F2A\u90ED/\u524D\u9AEA\u5F71") {
        const src = byName[n.replace("\u5F71", "")] || L, root = src.y, len = src.h;
        let s = SWAY[bangsGroup(n)];
        return {
          cell: Math.max(16, Math.round(40 * S)),
          sel1: FACE,
          deform: (x, y, out) => {
            s = swayByLayer[src.name] || s;
            const t = clamp2((y - root) / Math.max(1, len), 0, 1);
            const sx = x + len * (s.phi * 0.7 * Math.pow(t, 1.6) + s.phi2 * 0.5 * t * t * t);
            surfMap(SHELL.bangs, sx, y, out);
            headPose(out);
          }
        };
      }
      if (path === "\u982D/\u9854/\u8F2A\u90ED") {
        const isLine = n === "\u8F2A\u90ED\u7DDA";
        const p = skinPart(n === "\u8F2A\u90ED\u30D9\u30FC\u30B9" || isLine ? NONE : FACE);
        p.cell = Math.max(10, Math.round((isLine ? 20 : 24) * S));
        const Sh = n === "\u982C" ? SHADE : SKIN;
        const isBase = n === "\u8F2A\u90ED\u30D9\u30FC\u30B9" || isLine;
        p.deform = (x, y, out) => {
          let yy = y;
          if (isBase && mouthRig && mouthRig.open > 5e-3 && y > mouthYc0) {
            const jawDrop = mouthRig.open * Math.min(3.2 * S, mouthRig.maxH * 0.11);
            const span = Math.max(12 * S, CHIN_Y - mouthYc0);
            yy += jawDrop * ((y - mouthYc0) / span);
          }
          surfMap(Sh, x, yy, out);
          headPose(out);
        };
        return p;
      }
      if (path === "\u982D/\u9854/\u9F3B") return { cell: Math.max(4, Math.round(6 * S)), deform: (x, y, out) => nose.apply(x, y, out) };
      if (n === "\u307B\u304F\u308D") return { cell: Math.max(10, Math.round(20 * S)), sel1: FACE, deform: (x, y, out) => eyes.L.group.apply(x, y, out) };
      if (n === "\u982C\u659C\u7DDA") return { cell: Math.max(12, Math.round(24 * S)), sel1: FACE, deform: (x, y, out) => cheeks[x < HX ? 0 : 1].apply(x, y, out) };
      if (path === "\u982D/\u9854") return skinPart(NONE);
      if (path.startsWith("\u982D/\u9854/\u77B3R")) return eyePart(L, "R");
      if (path.startsWith("\u982D/\u9854/\u77B3L")) return eyePart(L, "L");
      if (path === "\u982D/\u9854/\u7709\u6BDB") return browPart(L, n.endsWith("R") ? "R" : "L");
      if (path.startsWith("\u982D/\u9854/\u53E3")) {
        const mOpenFn = () => clamp2(F.mouthOpen, 0, 1);
        if (mouthRig) {
          const mr = mouthRig;
          if (n === "\u9589\u53E3") {
            return {
              cell: Math.max(3, Math.round(5 * S)),
              sel1: FACE,
              deform: (x, y, out) => {
                mouthGroup.apply(x, y, out);
              },
              alpha: () => 1 - sstep(0.025, 0.06, mOpenFn())
            };
          }
          if (n === "\u53E3\u8154") {
            return {
              cell: Math.max(3, Math.round(5 * S)),
              sel1: FACE,
              deform: (x, y, out) => {
                const u = clamp2((x - mr.xa) / mr.span, 0, 1);
                const u0 = mr.sample(mr.U0, u), l0 = mr.sample(mr.L0, u);
                const ut = mr.sample(mr.Ut, u), lt = mr.sample(mr.Lt, u);
                const h0 = Math.max(2, l0 - u0);
                const topTuck = (1 - sstep(0.18, 0.72, mr.open)) * Math.min(4.5 * S, h0 * 0.24);
                const utEff = ut - topTuck;
                let yy;
                if (y < u0) {
                  yy = utEff + (y - u0) * 0.35;
                } else if (y > l0) {
                  yy = lt + (y - l0) * 0.35;
                } else {
                  const v = (y - u0) / h0;
                  yy = lerp(utEff, lt, v);
                }
                yy = clamp2(yy, utEff - 1.5 * S, lt + 1.5 * S);
                mouthGroup.apply(mr.mapX(x), yy, out);
              },
              alpha: () => sstep(0.025, 0.06, mOpenFn())
            };
          }
          if (n === "\u4E0B\u5507") {
            const yBot = L.y + L.h;
            return {
              cell: Math.max(3, Math.round(5 * S)),
              sel1: FACE,
              deform: (x, y, out) => {
                const u = clamp2((x - mr.xa) / mr.span, 0, 1);
                const l0 = mr.sample(mr.L0, u), lt = mr.sample(mr.Lt, u);
                const dL = (lt - l0) * mr.cornerWeight(x);
                const w = 1 - sstep(l0, yBot, y);
                mouthGroup.apply(x, y + dL * w, out);
              },
              alpha: () => sstep(0.025, 0.06, mOpenFn())
            };
          }
          if (n === "\u4E0A\u5507") {
            const yTop = L.y;
            return {
              cell: Math.max(3, Math.round(5 * S)),
              sel1: FACE,
              deform: (x, y, out) => {
                const u = clamp2((x - mr.xa) / mr.span, 0, 1);
                const u0 = mr.sample(mr.U0, u), ut = mr.sample(mr.Ut, u);
                const dU = (ut - u0) * mr.cornerWeight(x);
                const w = sstep(yTop, Math.max(yTop + 2, u0), y);
                mouthGroup.apply(x, y + dU * w, out);
              },
              alpha: () => sstep(0.025, 0.06, mOpenFn())
            };
          }
        }
        if (n === "\u9589\u53E3") {
          return {
            cell: Math.max(4, Math.round(7 * S)),
            sel1: FACE,
            deform: (x, y, out) => mouthGroup.apply(x, y, out),
            alpha: () => 1 - sstep(0.03, 0.14, mOpenFn())
          };
        }
        if (n === "\u53E3\u8154") {
          const openCx = L.x + L.w * 0.5;
          const dxAlign = Math.abs(openCx - mouthCx) > 10 * S ? mouthCx - openCx : 0;
          const openTopY = L.y + L.h * 0.22;
          const anchorY = mouthYc0 - L.h * 0.12;
          return {
            cell: Math.max(4, Math.round(7 * S)),
            sel1: FACE,
            deform: (x, y, out) => {
              const O = clamp2(mOpenFn(), 0, 1);
              const sx = clamp2(F.mouthWidth || 1, 0.62, 1.18);
              const sy = lerp(0.18, 0.98, O);
              mouthGroup.apply(openCx + dxAlign + (x - openCx) * sx, anchorY + (y - openTopY) * sy, out);
            },
            alpha: () => sstep(0.02, 0.14, mOpenFn())
          };
        }
        if (n === "\u4E0A\u5507" || n === "\u4E0B\u5507") return null;
      }
      if (path === "\u982D/\u524D\u9AEA") return hairPart(L, (model.hairRigid || []).includes(n) ? null : bangsGroup(n), CLUMPS ? SHELL.clumpFront : SHELL.bangs, L.y, L.h);
      if (path === "\u982D/\u30D4\u30F3\u7559\u3081") {
        return model.pinAttach === "skin" ? { cell: Math.max(12, Math.round(30 * S)), deform: (x, y, out) => {
          surfMap(SKIN, x, y, out);
          headPose(out);
        } } : { cell: Math.max(12, Math.round(28 * S)), deform: (x, y, out) => {
          surfMap(SHELL.accessory || SHELL.clumpFront, x, y, out);
          headPose(out);
        } };
      }
      if (path === "\u982D/\u5E3D\u5B50") return hairPart(L, "bangs", SHELL.hat, L.y, L.h, HAT_SWAY);
      if (path.startsWith("\u8868\u60C5\u5DEE\u5206")) {
        const key = n.replace(/[RL]$/, "");
        let p;
        if (/ハート|しいたけ|ぐるぐる|闇/.test(n)) p = eyePart(L, L.x + L.w / 2 < HX ? "R" : "L");
        else if ((model.diffAttach || {})[key] === "eye") p = eyeFollowPart(NONE);
        else p = skinPart(/汗|涙/.test(n) ? NONE : FACE);
        const a0 = p.alpha || ONE;
        p.alpha = key === "\u8D64\u9762" ? () => a0() * Math.max(diffW[key] || 0, F.cheek || 0) : () => a0() * (diffW[key] || 0);
        p.diff = key;
        return p;
      }
      return null;
    }
    const draws = [];
    const parts = [];
    function addPart(L) {
      const p = classify(L);
      if (!p) return null;
      p.L = L;
      // Painted portrait inserts use the same skin transform as their parent.
      if (L.pose && L.lidSide) {
        const follow = p.deform, aperture = () => clamp2(cur["eye" + L.lidSide], 0, 1);
        p.deform = (x, y, out) => follow(x, lerp(L.lidY, y, 0.14 + 0.86 * aperture()), out);
        p.alpha = () => sstep(0, 0.18, aperture());
      }
      if (L.pose && L.restLip) p.alpha = () => spriteMouth?.st.viseme == null ? 1 : 0;
      if (L.sleeve) {
        const follow = p.deform;
        const both = L.pose === "hands_clasped" || L.pose === "hugging_self";
        const low = L.pose === "fist_clenched";
        p.deform = (x, y, out) => {
          const stroke = L.stroke || 0;
          const side = both && x < HX ? -1 : 1;
          const weight = L.fgHand ? 1 - sstep(L.y + 160, L.y + L.h, y) : sstep(140, 430, both ? Math.abs(x - HX) : x - HX) * sstep(990, 1450, y) * (1 - sstep(2350, 2910, y));
          const travel = weight * (stroke * (low ? -64 : L.fgHand ? 340 : 125) + sleeveLag);
          follow(x + side * travel * 0.28, y + travel, out);
        };
      }
      if (L.rigMap) {
        const follow = p.deform, point = [0, 0];
        p.deform = (x, y, out) => {
          L.rigMap(x, y, point);
          follow(point[0], point[1], out);
        };
      }
      p.mesh = gpu.gridMesh(L, p.cell, p.maxDiv || 0);
      p.tex = gpu.makeTexture(L.img);
      p.alpha = p.alpha || ONE;
      p.sel1 = p.sel1 || NONE;
      p.sel2 = p.sel2 || NONE;
      parts.push(p);
      return p;
    }
    function installRig(data, coat, countTexture, motion = defaultMotion) {
      const rig = bindRig(data, coat);
      rig.motion = motion;
      rig.release = installSequence(rig.layers, coat[0]);
      for (const L of rig.layers) {
        countTexture(L);
        delete L.img;
      }
      return rig;
    }
    function transitionMotion(to, u, m = defaultMotion) {
      const { dipEnd, swayPeak, settleStart, dip, overshoot } = m;
      const d = to === "stand" ? -1 : 1;
      const mix = 1 - (1 - u) ** m.ease;
      const tail = clamp2((u - settleStart) / (1 - settleStart), 0, 1);
      const settle = (1 - tail) ** m.damping * Math.cos(m.reboundTurns * TAU * tail);
      const y = u < dipEnd ? -dip * Math.sin(u / dipEnd * Math.PI / 2) : u < settleStart ? lerp(-dip, overshoot, sstep(dipEnd, settleStart, u)) : overshoot * settle;
      const sway = d * sstep(0, swayPeak, u) * (1 - m.counterSway * sstep(swayPeak, settleStart, u)) * settle;
      return {
        mix,
        y,
        x: m.shift * sway,
        r: m.rotation * sway,
        rollDeg: m.roll * sway,
        nodDeg: m.nod * Math.sin(Math.PI * clamp2(u / settleStart, 0, 1))
      };
    }
    function stepTransition(tr, dt, freeze, duration, cutMotion, applyAlpha) {
      if (freeze == null) tr.t += dt;
      const t = freeze ?? tr.t;
      const { from, to, rig } = tr;
      if (rig?.cut) return commercialCut(from, to, t, applyAlpha);
      if (!tr.astra) return cutMotion(from, to, t);
      const motion = transitionMotion(to, clamp2(t / duration, 0, 1), rig?.motion);
      if (!rig) return motion;
      const { mix } = motion;
      if (mix <= 0 || mix >= 1) {
        applyAlpha({ [mix <= 0 ? from : to]: 1 }, from, to, mix);
      } else {
        const [phase] = sample(rig.timeline, from === rig.from ? mix : 1 - mix);
        const joints = sample(rig.curves, phase);
        if (rig.updatePose) {
          rig.updatePose(phase, joints);
          return motion;
        }
        applyAlpha({ [rig.to]: rig.finish ? sstep(...rig.finish, phase) : 0 }, from, to, mix);
        for (const update of rig.updates) update(phase, joints);
      }
      return motion;
    }
    function insertGlasses(glasses) {
      if (!glasses.length) return;
      let index = draws.findIndex(d => d.p?.L.path === "頭/前髪");
      if (index < 0) index = draws.findIndex(d => d.over || d.excludeGlasses || d.p?.L.slot === "fg");
      draws.splice(index < 0 ? draws.length : index, 0, ...glasses);
    }
    function installSequence(layers, before) {
      const slot = draws.findIndex((d) => d.p?.L === before);
      if (slot < 0) throw new Error("Missing sequence draw slot");
      const body2 = [], front = [], glasses = [];
      let prev;
      for (const L of layers) {
        const p = addPart(L);
        L.id = LAYERS.length;
        LAYERS.push(L);
        (L.path === GLASSES ? glasses : L.slot === "fg" ? front : body2).push({ p });
        if (Number.isInteger(L.astra)) {
          if (prev) prev.nextTex = p.tex;
          prev = p;
        }
      }
      draws.splice(slot, 0, ...body2);
      insertGlasses(glasses);
      draws.push(...front);
      return () => {
        const removed = new Set(layers);
        for (let i = draws.length - 1; i >= 0; i--) if (removed.has(draws[i].p?.L)) draws.splice(i, 1);
        for (let i = parts.length - 1; i >= 0; i--) if (removed.has(parts[i].L)) gpu.releasePart(parts.splice(i, 1)[0]);
        for (let i = LAYERS.length - 1; i >= 0; i--) if (removed.has(LAYERS[i])) LAYERS.splice(i, 1);
      };
    }
    const enableCornealGloss = model.cornealGloss === true || model.cornealGloss !== false && !byName["\u30CF\u30A4\u30E9\u30A4\u30C81R"];
    const glossMeshes = {
      R: [
        gpu.makeMesh(new Float32Array(8), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2])),
        gpu.makeMesh(new Float32Array(8), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]))
      ],
      L: [
        gpu.makeMesh(new Float32Array(8), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2])),
        gpu.makeMesh(new Float32Array(8), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]))
      ]
    };
    let lastGlossDraws = 0;
    function drawCornealGloss(key) {
      if (!enableCornealGloss) return;
      const e = eyes[key];
      const ap = e.ke ? e.ke.apert : e.open;
      if (ap <= 0.16) return;
      const alpha = sstep(0.16, 0.34, ap) * (typeof model.cornealGlossAlpha === "number" ? model.cornealGlossAlpha : 0.85);
      if (alpha <= 5e-3) return;
      const rx = e.lrx * 0.16, ry = e.lry * 0.15;
      const j = e.jig;
      const gx = e.gx * 16 * S + j.jx * 1.35 * S;
      const gy = e.gy * 10 * S + j.jy * 1.35 * S + (1 - Math.min(e.open, 1)) * 6 * S;
      const spots = [
        { cx: e.cx - e.lrx * 0.28 + gx, cy: e.cy - e.lry * 0.26 + gy, rx, ry, a: alpha },
        { cx: e.cx + e.lrx * 0.24 + gx * 0.8, cy: e.cy + e.lry * 0.28 + gy * 0.8, rx: rx * 0.52, ry: ry * 0.48, a: alpha * 0.65 }
      ];
      const sel = key === "R" ? EYE_R : EYE_L;
      const tmp = [0, 0];
      for (let si = 0; si < 2; si++) {
        const sp = spots[si], m = glossMeshes[key][si];
        const corners = [
          [sp.cx - sp.rx, sp.cy - sp.ry],
          [sp.cx + sp.rx, sp.cy - sp.ry],
          [sp.cx - sp.rx, sp.cy + sp.ry],
          [sp.cx + sp.rx, sp.cy + sp.ry]
        ];
        for (let ci = 0; ci < 4; ci++) {
          e.group.apply(corners[ci][0], corners[ci][1], tmp);
          m.pos[ci * 2] = tmp[0];
          m.pos[ci * 2 + 1] = tmp[1];
        }
        gpu.uploadPos(m);
        gpu.drawMesh(m, gpu.GLOSS_TEX, sp.a, { sel1: FACE, sel2: sel });
        lastGlossDraws++;
      }
    }
    {
      const diffs = LAYERS.filter((L) => L.path.startsWith("\u8868\u60C5\u5DEE\u5206")).map(addPart).filter(Boolean);
      const irisDiff = (key) => diffs.filter((p) => p.sel2 !== NONE && (key === "R" ? p.sel2 === EYE_R : p.sel2 === EYE_L));
      const faceDiff = diffs.filter((p) => p.sel2 === NONE);
      let mouthDone = false, diffDone = false, spriteDone = false, p2lDone = false;
      const browParts = [], glasses = [];
      const keyDone = {};
      const glossDone = {};
      for (const L of LAYERS) {
        if (L.path.startsWith("\u8868\u60C5\u5DEE\u5206")) continue;
        if (L.path === GLASSES) {
          glasses.push({ p: addPart(L) });
          continue;
        }
        if (L.name.startsWith("\u76EE\u30AD\u30FC_")) {
          const k = L.name.endsWith("R") ? "R" : "L";
          if (enableCornealGloss && !glossDone[k]) {
            glossDone[k] = true;
            draws.push({ cornealGloss: k });
          }
          if (eyes[k].ke && !keyDone[k]) {
            keyDone[k] = true;
            draws.push({ keyEye: k });
          }
          continue;
        }
        if (L.path === "\u982D/\u9854/\u53E3Sprite") {
          if (spriteMouth && !spriteDone) {
            draws.push({ spriteMouth: true });
            spriteDone = true;
          }
          continue;
        }
        if (L.path === "\u982D/\u9854/\u53E3P2L") {
          if (p2lMouth && !p2lDone) {
            draws.push({ p2lMouth: true });
            p2lDone = true;
          }
          continue;
        }
        if (L.path.startsWith("\u982D/\u9854/\u53E3")) {
          if (p2lMouth) continue;
          if (keyMouth) {
            if (!mouthDone) {
              draws.push({ mouth: true });
              mouthDone = true;
            }
            continue;
          }
        }
        if (L.path === "\u982D/\u524D\u9AEA" && !diffDone) {
          diffDone = true;
          for (const p2 of faceDiff) draws.push({ p: p2 });
        }
        const p = addPart(L);
        if (!p) continue;
        draws.push({ p });
        if (L.name === "\u77B3\u30D9\u30FC\u30B9R" && enableCornealGloss && !glossDone.R) {
          glossDone.R = true;
          draws.push({ cornealGloss: "R" });
        }
        if (L.name === "\u77B3\u30D9\u30FC\u30B9L" && enableCornealGloss && !glossDone.L) {
          glossDone.L = true;
          draws.push({ cornealGloss: "L" });
        }
        if (L.name === "\u30CF\u30A4\u30E9\u30A4\u30C81R") for (const d of irisDiff("R")) draws.push({ p: d });
        if (L.name === "\u30CF\u30A4\u30E9\u30A4\u30C81L") for (const d of irisDiff("L")) draws.push({ p: d });
        if (L.path === "\u982D/\u9854/\u7709\u6BDB") browParts.push(p);
      }
      if (!diffDone && glasses.length) {
        glasses.unshift(...faceDiff.map(p => ({ p })));
      }
      insertGlasses(glasses);
      const lashOver = q.has("lashOver") ? +q.get("lashOver") : model.lashOver || 0;
      if (lashOver > 0) {
        for (const k of ["R", "L"]) if (eyes[k].ke) draws.push({ keyEye: k, over: lashOver });
      }
      for (const p of browParts) {
        draws.push({ p, alpha: () => F.browShow * 0.92, tint: Array.isArray(model.browTint) ? model.browTint : null, excludeGlasses: true });
      }
    }
    const pFace = parts.find((p) => p.L.name === "\u8F2A\u90ED\u30D9\u30FC\u30B9");
    const pWhiteR = parts.find((p) => p.L.name === "\u767D\u76EER");
    const pWhiteL = parts.find((p) => p.L.name === "\u767D\u76EEL");
    const MV = model.view || {};
    const VIEW = {
      cx: +(q.get("cx") || MV.cx || HX),
      cy: +(q.get("cy") || MV.cy || FACE_TOP + FACE_H * 0.85),
      half: (MV.half || 1060 * S) / +(q.get("zoom") || MV.zoom || 1)
    };
    const VIEW0 = Object.assign({}, VIEW);
    const kmT = {}, exMouth = {};
    const kmVow = { a: 0, i: 0, u: 0, e: 0, o: 0, vol: 0 };
    let kmDirect = null;
    function keyMouthStep(dt) {
      if (!keyMouth) return;
      const km = keyMouth, names = km.names;
      if (kmDirect) {
        km.step(kmDirect, dt, 60);
        return;
      }
      const em = EXPR[exprName] && EXPR[exprName].mouth || { closed: 1 };
      const k = dt > 1e-5 ? 1 - Math.exp(-dt * 13) : 1;
      let se = 0;
      for (const nm of names) {
        const c0 = exMouth[nm] ?? (nm === "closed" ? 1 : 0);
        exMouth[nm] = c0 + ((em[nm] || 0) - c0) * k;
        se += exMouth[nm];
      }
      for (const nm of names) kmT[nm] = exMouth[nm] / (se || 1);
      const neg = km.has("he") ? sstep(0.25, 0.8, -(cur.mouthForm - P_OF.mouthForm.def)) : 0;
      if (neg > 0) {
        for (const nm of names) kmT[nm] *= 1 - neg;
        kmT.he = (kmT.he || 0) + neg;
      }
      const v = clamp2(kmVow.vol * 1.2, 0, 1);
      const vs = kmVow.a + kmVow.i + kmVow.u + kmVow.e + kmVow.o;
      if (v > 0.01 && vs > 0.01) {
        for (const nm of names) kmT[nm] *= 1 - v;
        for (const c of ["a", "i", "u", "e", "o"]) if (km.has(c)) kmT[c] = (kmT[c] || 0) + v * kmVow[c] / vs;
      } else if (cur.mouthOpen > 0.01 && !Object.keys(em).some((n) => n !== "closed" && km.K[n] && km.K[n].open)) {
        const O = clamp2(cur.mouthOpen, 0, 1);
        const aKey = km.has("small") ? "small" : "a";
        const hl = km.has("laugh");
        const wS = O < 0.4 ? O / 0.4 : O < 0.75 ? 1 - (O - 0.4) / 0.35 : 0;
        const wA = O < 0.4 ? 0 : O < 0.75 ? (O - 0.4) / 0.35 : hl ? 1 - (O - 0.75) / 0.25 : 1;
        const wL = O > 0.75 && hl ? (O - 0.75) / 0.25 : 0;
        const tot = Math.min(wS + wA + wL, 1);
        for (const nm of names) kmT[nm] *= 1 - tot;
        kmT[aKey] = (kmT[aKey] || 0) + wS;
        if (km.has("a")) kmT.a = (kmT.a || 0) + wA;
        if (wL) kmT.laugh = (kmT.laugh || 0) + wL;
      }
      km.step(kmT, dt, dt > 1e-5 ? 30 : 1e9);
    }
    let eyeRest = 1;
    const smileSide = { R: 1, L: 1 };
    const browSp = { x: null, v: 0 };
    const GAZE_SPRING = {
      gazeX: { f: 6.2, d: 0.82, r: 0.2, v: 0, pt: null },
      gazeY: { f: 5.8, d: 0.84, r: 0.16, v: 0, pt: null }
    };
    function gazeStep(g, key, dt) {
      const tg = target[key];
      if (g.pt === null) g.pt = tg;
      const b = eyeTune.gazeBounce * user.puru;
      const d = b <= 1 ? lerp(1, g.d, b) : lerp(g.d, 0.5, b - 1);
      const r = g.r * Math.min(b, 1);
      const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
      const tv = dt > 1e-5 ? (tg - g.pt) / dt : 0;
      const om = TAU * g.f;
      for (let i = 0; i < n; i++) {
        g.v += (om * om * (tg - cur[key]) + 2 * d * om * (r * tv - g.v)) * h;
        cur[key] += g.v * h;
      }
      cur[key] = clamp2(cur[key], -1.2, 1.2);
      g.pt = tg;
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    const blink = { next: 1400, steps: null, i: 0, t0: 0 };
    function blinkSteps() {
      const r = Math.random();
      if (r < 0.18) return [[rnd(62, 86), rnd(32, 56), rnd(108, 146), rnd(86, 142)], [rnd(58, 82), rnd(30, 52), rnd(118, 158), 0]];
      if (r < 0.27) return [[rnd(72, 98), rnd(120, 210), rnd(150, 210), 0]];
      return [[rnd(62, 90), rnd(32, 66), rnd(122, 178), 0]];
    }
    const BLINK_ANT = 18, BLINK_POP = 95;
    function autoBlink(time) {
      if (!blink.steps) {
        if (time < blink.next) return 1;
        blink.steps = blinkSteps();
        blink.i = 0;
        blink.t0 = time;
      }
      const s = blink.steps[blink.i], last = blink.i === blink.steps.length - 1;
      let t = time - blink.t0;
      if (t < s[0]) {
        if (t < BLINK_ANT) return 1 + 0.05 * Math.sin(Math.PI * t / BLINK_ANT);
        const u = (t - BLINK_ANT) / Math.max(1, s[0] - BLINK_ANT);
        return 1 - u * u * u;
      }
      t -= s[0];
      if (t < s[1]) return 0;
      t -= s[1];
      if (t < s[2]) return (1 - Math.pow(1 - t / s[2], 3)) * 1.04;
      t -= s[2];
      const tail = last ? BLINK_POP : s[3];
      if (t < tail) return 1 + 0.04 * (1 - smoother(clamp2(t / BLINK_POP, 0, 1)));
      if (last) {
        blink.steps = null;
        blink.next = time + (Math.random() < 0.2 ? rnd(850, 1500) : rnd(1900, 4600));
        return 1;
      }
      blink.i++;
      blink.t0 = time;
      return 1;
    }
    let mode = q.get("mode") || "mouse";
    const mouse = { x: 0, y: 0 };
    let lastPointerMoveMs = -1e9;
    let dragAccX = 0, dragAccY = 0;
    let activeVoice = null;
    const actingEnabled = q.get("acting") !== "0";
    const dynOutlineEnabled = q.get("dynOutline") !== "0";
    const faceInk = Array.isArray(model.faceInk) && model.faceInk.length >= 3 ? model.faceInk : [0.24, 0.19, 0.18];
    const acting = createActingDirector({ enabled: actingEnabled, seed: 2026 });
    let extActingOn = false;
    const details = (opts.flowMouth?.meta.patches || []).map((p) => ({
      ...p,
      tex: gpu.makeTexture(p.img),
      mesh: gpu.gridMesh(p, 6, 0)
    }));
    function drawDetails(side) {
      for (const p of details) {
        if ((p.side ?? null) !== side || !p.weight) continue;
        const eye = side && eyes[side], group = eye ? eye.group : p.file.startsWith("nose") ? nose : cheeks[(p.cheekSide ? p.cheekSide === 'left' : p.x + p.w / 2 < HX) ? 0 : 1];
        const m = p.mesh, o = [0, 0];
        for (let i = 0; i < m.n * 2; i += 2) {
          const x = m.rest[i], y = m.rest[i + 1];
          const j = eye && clamp2(Math.round(x - eye.xa), 0, eye.n - 1);
          group.apply(x, y + (eye ? eye.Lt[j] - eye.L[j] : 0), o);
          m.pos[i] = o[0];
          m.pos[i + 1] = o[1];
        }
        gpu.uploadPos(m);
        gpu.drawMesh(m, p.tex, p.alpha * p.weight * (eye ? clamp2(cur["eye" + side] * 2, 0, 1) : 1), { sel1: FACE });
      }
    }
    let exprFade = null, exprBlend = 1;
    function setExpr(name, immediate = false, duration = 0) {
      if (!EXPR[name]) throw Error("未知表情 / Unknown expression: " + name);
      exprFade = duration > 0 && !immediate ? { duration, elapsed: 0, weight: 0 } : null;
      exprName = name;
      exprT0 = nowT;
      for (const k of EX_KEYS) {
        exFrom[k] = ex[k];
        exV[k] = 0;
      }
      if (immediate) stepExpr(0, true);
    }
    function stepExpr(dt, immediate = false) {
      const E = EXPR[exprName] || {};
      const live = tune.exprLive;
      if (immediate) exprFade = null;
      const timed = !!exprFade;
      let kFade = immediate || dt <= 1e-5 ? 1 : 1 - Math.exp(-dt * 14);
      if (timed) {
        exprFade.elapsed += dt * (opts.playbackRate?.() ?? 1);
        const weight = sstep(0, exprFade.duration, exprFade.elapsed);
        kFade = (weight - exprFade.weight) / (1 - exprFade.weight);
        exprFade.weight = weight;
        if (weight >= 1) exprFade = null;
      }
      exprBlend = kFade;
    // Carry the previous weight through interruptions, including shared patches.
    for (const p of details) {
      const target = Number(p.names.includes(exprName));
      p.weight = (p.weight ?? 0) * (1 - kFade) + target * kFade;
    }
      const activeDiffs = new Set(E.diffs || []);
      for (const p of parts) {
        if (!p.diff) continue;
        const tg = activeDiffs.has(p.diff) ? 1 : 0;
        diffW[p.diff] = (diffW[p.diff] || 0) + (tg - (diffW[p.diff] || 0)) * kFade;
      }
      const em = typeof E.eyeMul === "number" ? E.eyeMul : 1;
      const emR = typeof E.eyeMulR === "number" ? E.eyeMulR : 1;
      const emL = typeof E.eyeMulL === "number" ? E.eyeMulL : 1;
      const mw = typeof E.mouthWidth === "number" ? E.mouthWidth : 1;
      ex.eyeMul += (em - ex.eyeMul) * kFade;
      ex.eyeMulR += (emR - ex.eyeMulR) * kFade;
      ex.eyeMulL += (emL - ex.eyeMulL) * kFade;
      ex.mouthWidth += (mw - ex.mouthWidth) * kFade;
      const elapsed = (nowT - exprT0) / 1e3;
      for (const k of EX_KEYS) {
        const tg = typeof E[k] === "number" ? E[k] : 0;
        if (timed || immediate || dt <= 1e-5 || live <= 0 || !EX_DYN[k]) {
          ex[k] += (tg - ex[k]) * kFade;
          exV[k] = 0;
        } else {
          const dyn = EX_DYN[k];
          if (elapsed < dyn.t) continue;
          const om = TAU * dyn.f;
          const damp = lerp(1, dyn.d, Math.min(live, 1));
          const nS = Math.max(1, Math.ceil(dt / 8e-3)), hS = dt / nS;
          for (let i = 0; i < nS; i++) {
            exV[k] = (exV[k] || 0) + (om * om * (tg - ex[k]) - 2 * damp * om * (exV[k] || 0)) * hS;
            ex[k] += exV[k] * hS;
          }
        }
      }
    }
    function sampleVoice(tSec) {
      if (!activeVoice || !activeVoice.data) return false;
      const d = activeVoice.data, tr = d.tracks;
      if (!tr || !d.n_frames) return false;
      const idxF = tSec * (d.fps || 30);
      if (idxF < 0 || idxF >= d.n_frames) {
        kmVow.vol = 0;
        target.mouthOpen = 0;
        return false;
      }
      const i0 = clamp2(Math.floor(idxF), 0, d.n_frames - 1);
      const i1 = Math.min(i0 + 1, d.n_frames - 1);
      const fr = idxF - i0;
      const get = (k, def = 0) => tr[k] ? lerp(tr[k][i0], tr[k][i1], fr) : def;
      const open = clamp2(get("open", 0), 0, 1);
      kmVow.a = get("A", 0);
      kmVow.i = get("I", 0);
      kmVow.u = get("U", 0);
      kmVow.e = get("E", 0);
      kmVow.o = get("O", 0);
      kmVow.vol = open;
      target.mouthOpen = open;
      target.yaw = clamp2(get("yawX", 0) * 18, -30, 30);
      target.pitch = clamp2(get("nodY", 0) * 14, -25, 25);
      target.roll = clamp2(get("tiltZ", 0) * 12, -25, 25);
      target.browY = clamp2(get("browY", 0) * 0.7, -1, 1);
      return true;
    }
    async function playVoice(urlJson, urlAudio) {
      stopVoice();
      const data = await (await fetch(urlJson)).json();
      const audio = new Audio(urlAudio);
      audio.crossOrigin = "anonymous";
      activeVoice = { data, audio, startTimeMs: nowT, playing: true };
      audio.onended = () => {
        if (activeVoice && activeVoice.audio === audio) {
          activeVoice.playing = false;
          kmVow.vol = 0;
          target.mouthOpen = 0;
        }
      };
      try {
        await audio.play();
      } catch (e) {
        activeVoice.audioFailed = true;
      }
      return data;
    }
    function stopVoice() {
      if (activeVoice) {
        try {
          activeVoice.audio.pause();
        } catch (e) {
        }
        activeVoice = null;
        kmVow.vol = 0;
        target.mouthOpen = 0;
      }
    }
    let sleeveLag = 0, sleeveVelocity = 0, lastBreath = 0;
    function stepParams(dt, timeMs) {
      nowT = timeMs;
      if (activeVoice && activeVoice.playing) {
        const tSec = activeVoice.audioFailed ? (timeMs - activeVoice.startTimeMs) / 1e3 : activeVoice.audio.currentTime;
        if (!sampleVoice(tSec) && activeVoice.audioFailed && tSec > (activeVoice.data.duration || 8)) {
          activeVoice.playing = false;
        }
      } else if (mode === "mouse") {
        target.yaw = clamp2(mouse.x * 26, -30, 30);
        target.pitch = clamp2(-mouse.y * 20, -25, 25);
        target.roll = clamp2(mouse.x * 8, -25, 25);
        target.bodyX = clamp2(mouse.x * 0.35, -1, 1);
        target.gazeX = clamp2(mouse.x * 0.85, -1, 1);
        target.gazeY = clamp2(mouse.y * 0.75, -1, 1);
      }
      if (idle && mode !== "manual") {
        const b = autoBlink(timeMs);
        target.eyeR = b;
        target.eyeL = b;
      }
      // Lower neutral lids with a strong downward baseline, before eye smoothing.
      if (body.poseGazeY > 0 && (exprName === "neutral_calm" || exprName === "\u901A\u5E38") && EXPR[exprName]?.gazeY == null && idle && mode !== "manual") {
        const lid = 1 - 0.48 * sstep(0.35, 1, Math.min(target.gazeY, body.poseGazeY));
        target.eyeL *= lid;
        target.eyeR *= lid;
      }
      stepExpr(dt, false);
      for (const p of PARAMS) {
        if (p.key === "gazeX" || p.key === "gazeY") {
          gazeStep(GAZE_SPRING[p.key], p.key, dt);
          continue;
        }
        const alpha = dt > 1e-5 ? 1 - Math.exp(-dt * p.k) : 1;
        cur[p.key] += (target[p.key] - cur[p.key]) * alpha;
      }
    }
    const invCanvasW = 1 / (model.size && model.size[0] || 2048);
    const invCanvasH = 1 / (model.size && model.size[1] || 2048);
    let relightConfig = null;
    const ZERO_ROT = [0, 0, 0];
    function renderFrame(timeMs, dt, skipDraw = false) {
      frameT = timeMs;
      for (const p of PARAMS) F[p.key] = cur[p.key];
      F._actingBreath = void 0;
      if (actingEnabled && (mode !== "manual" || extActingOn)) {
        const lanOnNow = Boolean(relightConfig && relightConfig.enabled && relightConfig.lantern && relightConfig.lantern.strength > 0.05);
        const ptrActive = lanOnNow || timeMs - lastPointerMoveMs < 2200 && Math.hypot(mouse.x, mouse.y) > 0.08;
        const act = acting.step(dt, timeMs, {
          idle,
          pointerActive: ptrActive,
          speaking: Boolean(activeVoice && activeVoice.playing)
        });
        F._actingBreath = act.breath;
        if (!lanOnNow && !(user.idle?.lockGaze ?? Boolean(EXPR[exprName]?.rest))) {
          const amount = user.idle?.sway ?? 1;
          F.yaw = clamp2(F.yaw + act.yaw * amount, -30, 30);
          F.pitch = clamp2(F.pitch + act.pitch * amount, -25, 25);
          F.roll = clamp2(F.roll + act.roll * amount, -45, 45);
          F.gazeX = clamp2(F.gazeX + act.gazeX * amount, -1, 1);
          F.gazeY = clamp2(F.gazeY + act.gazeY * amount, -1, 1);
        }
        F.irisSize = clamp2(F.irisSize + act.irisSize, -1, 1);
        F.eyeR *= act.eyeMul;
        F.eyeL *= act.eyeMul;
        F.eyeSmile = clamp2(F.eyeSmile + act.eyeSmile, 0, 1);
        F.eyeTilt = clamp2(F.eyeTilt + act.eyeTilt, -1, 1);
        F.browY = clamp2(F.browY + act.browY, -1.2, 1.2);
        F.browAngle = clamp2(F.browAngle + act.browAngle, -1.2, 1.2);
        F.cheek = clamp2(F.cheek + act.cheek, 0, 1);
        F.mouthForm = clamp2(F.mouthForm + act.mouthForm, -1.2, 1.2);
        F.mouthOpen = clamp2(F.mouthOpen + act.mouthOpen, 0, 1);
        if (act.blinkTrig && !blink.steps) {
          blink.steps = blinkSteps();
          blink.i = 0;
          blink.t0 = timeMs;
        }
      }
      const lookDown = 1 - 0.05 * clamp2(-cur.pitch / 25 * tune.downMax / 31, 0, 1) - 0.07 * clamp2(cur.gazeY, 0, 1) - 0.045 * Math.abs(clamp2(cur.gazeX, -1, 1));
      F.eyeR *= ex.eyeMul * ex.eyeMulR * lookDown;
      F.eyeL *= ex.eyeMul * ex.eyeMulL * lookDown;
      eyeRest = ex.eyeMul * lookDown;
      F.eyeSmile = clamp2(F.eyeSmile + ex.eyeSmile, 0, 1);
      const eo = (cur.eyeR + cur.eyeL) / 2;
      const eyeLinkT = -0.2 * clamp2(1 - eo, 0, 1) + 1.6 * Math.max(eo - 1, 0);
      let eyeLink = eyeLinkT;
      const bb = tune.browBounce;
      if (bb > 0) {
        const tg = eyeLinkT * (1 + 0.5 * Math.min(bb, 1));
        if (browSp.x === null) {
          browSp.x = tg;
          browSp.v = 0;
        }
        if (dt > 1e-5) {
          const om = TAU * 4.6, d = bb <= 1 ? lerp(1, 0.42, bb) : lerp(0.42, 0.28, bb - 1);
          const nS = Math.max(1, Math.ceil(dt / 8e-3)), hS = dt / nS;
          for (let i = 0; i < nS; i++) {
            browSp.v += (om * om * (tg - browSp.x) - 2 * d * om * browSp.v) * hS;
            browSp.x += browSp.v * hS;
          }
        }
        eyeLink = browSp.x;
      } else {
        browSp.x = null;
      }
      const browLink = tune.link * (0.22 * Math.max(-F.gazeY, 0) - 0.1 * Math.max(F.gazeY, 0) + eyeLink);
      F.browY = clamp2(F.browY + ex.browY + browLink, -1.2, 1.2);
      F.browAngle = clamp2(F.browAngle + ex.browAngle, -1.2, 1.2);
      F.browShow = clamp2(F.browShow + ex.browShow, 0, 1);
      F.eyeTilt = clamp2(F.eyeTilt + ex.eyeTilt, -1, 1);
      F.eyeJito = clamp2(F.eyeJito + ex.eyeJito, 0, 1);
      F.eyeShut = clamp2(F.eyeShut + ex.eyeShut, 0, 1);
      F.irisSize = clamp2(F.irisSize + ex.irisSize, -1, 1);
      F.cheek = clamp2(F.cheek + ex.cheek, 0, 1);
      F.browForm = clamp2(F.browForm + ex.browForm, -1.2, 1.2);
      F.mouthOpen = clamp2(F.mouthOpen + ex.mouthOpen, 0, 1);
      F.mouthForm = clamp2(F.mouthForm + ex.mouthForm, -1.2, 1.2);
      F.mouthWidth = F.mouthWidth * ex.mouthWidth;
      updateHeadPose(F.yaw, F.pitch, F.roll, idle, timeMs, dt, F, user.body);
      phys.step(dt, { eyes, eyeRest, idle, exprName, dragAccX, dragAccY });
      stepLimbs(dt, timeMs);
      const h = Math.min(dt, 0.05);
      sleeveVelocity += (body.breath - lastBreath) * 65;
      lastBreath = body.breath;
      sleeveVelocity = (sleeveVelocity - 145 * sleeveLag * h) * Math.exp(-12 * h);
      sleeveLag += sleeveVelocity * h;
      stepBust(dt);
      dragAccX *= Math.exp(-dt * 18);
      dragAccY *= Math.exp(-dt * 18);
      if (skipDraw) return;
      eyes.R.lift = eyes.L.lift = tune.link * (0.03 * clamp2(F.mouthForm, 0, 1) + 0.022 * clamp2(F.mouthOpen, 0, 1));
      eyes.R.update(F.eyeR, F.eyeSmile * smileSide.R, F.gazeX, F.gazeY);
      eyes.L.update(F.eyeL, F.eyeSmile * smileSide.L, F.gazeX, F.gazeY);
      brows.R.update();
      brows.L.update();
      nose.update();
      pinGroup.update();
      cheeks[0].update();
      cheeks[1].update();
      mouthGroup.update();
      if (mouthRig) mouthRig.update();
      if (keyMouth) {
        keyMouthStep(dt);
        keyMouth.update();
      }
      const aspect = Math.max(1, canvas.width) / Math.max(1, canvas.height);
      const view4 = [VIEW.cx, VIEW.cy, 1 / (VIEW.half * aspect), 1 / VIEW.half];
      const useRelight = Boolean(relightConfig && relightConfig.enabled);
      gpu.beginFrame(view4, useRelight);
      const o = [0, 0];
      for (const p of parts) {
        if (p !== pFace && p !== pWhiteR && p !== pWhiteL) {
          if (p.L.hidden && !p.diff || p.diff && p.alpha() <= 3e-3) continue;
        }
        const m = p.mesh;
        if (p.deformMesh) {
          p.deformMesh(m);
        } else {
          const r = m.rest, d = m.pos;
          for (let k = 0; k < m.n; k++) {
            p.deform(r[k * 2], r[k * 2 + 1], o);
            d[k * 2] = o[0];
            d[k * 2 + 1] = o[1];
          }
        }
        gpu.uploadPos(m);
      }
      gpu.beginMaskPass();
      if (pFace) gpu.drawMask(0, pFace.mesh, pFace.tex, 1);
      if (pWhiteR) gpu.drawMask(1, pWhiteR.mesh, pWhiteR.tex, pWhiteR.alpha());
      if (pWhiteL) gpu.drawMask(2, pWhiteL.mesh, pWhiteL.tex, pWhiteL.alpha());
      const hides = body.poseHides;
      for (const p of parts) {
        const L = p.L;
        if (L.path !== GLASSES) continue;
        if (hides?.length && !L.outfit && !L.seq && !L.pose && hides.includes(L.name)) continue;
        const a = p.alpha() * (L.hidden && !p.diff ? 0 : 1) * (L.opacity ?? 1);
        if (a > 3e-3) gpu.drawMask(3, p.mesh, p.tex, a);
      }
      gpu.endMaskPass();
      lastGlossDraws = 0;
      for (const d of draws) {
        const eye = d.keyEye || d.cornealGloss;
        if (eye && hides?.includes("目キー_open" + eye)) continue;
        if (d.cornealGloss) {
          drawCornealGloss(d.cornealGloss);
          continue;
        }
        if (d.spriteMouth) {
          if (blush) blush.draw();
          drawDetails(null);
          drawDetails("R");
          drawDetails("L");
          if (!p2lMouth || mouthMode !== "p2l") spriteMouth.draw(dt);
          continue;
        }
        if (d.p2lMouth) {
          if (p2lMouth && (mouthMode === "p2l" || !spriteMouth)) p2lMouth.draw();
          continue;
        }
        if (d.mouth) {
          if (keyMouth) gpu.makeLayer(keyMouth.draw, FACE, NONE, 1);
          continue;
        }
        if (d.keyEye) {
          const ke = eyes[d.keyEye].ke;
          const free = tune.lash > 0 ? NONE : FACE;
          if (d.over) {
            if (showHair) gpu.makeLayer(() => ke.drawLash(0), free, NONE, d.over);
            continue;
          }
          ke.drawUnder(model.eyeLineClip ? FACE : free, NONE);
          if (Array.isArray(model.lidShadow)) {
            gpu.makeLayer(() => ke.drawLash(model.lidShadow[0] * S), d.keyEye === "R" ? EYE_R : EYE_L, FACE, model.lidShadow[1]);
          }
          gpu.makeLayer(() => ke.drawLash(0), free, NONE, 1);
          continue;
        }
        const p = d.p, L = p.L;
        if (hides?.length && !L.outfit && !L.seq && !L.pose && hides.includes(L.name)) continue;
        if (!showHair && /^(結び髪|後ろ髪|頭\/前髪|頭\/帽子|頭\/ピン留め|頭\/顔\/輪郭\/前髪影)/.test(L.path)) continue;
        const a = (d.alpha ? d.alpha() : p.alpha() * (L.hidden && !p.diff ? 0 : 1)) * (L.opacity ?? 1);
        if (a <= 3e-3) continue;
        gpu.drawMesh(p.mesh, p.tex, a, {
          nextTex: L.frameMix ? p.nextTex : null,
          frameMix: L.frameMix,
          armFlow: L.armFlow,
          multiply: L.blend === "multiply",
          sel1: p.lashFree && tune.lash > 0 ? NONE : p.sel1,
          sel2: p.sel2,
          excludeGlasses: !!d.excludeGlasses,
          excludeFace: L.path === "\u982D/\u8033\u98FE",
          tint: d.tint || null
        });
        if (dynOutlineEnabled && L.name === "\u8F2A\u90ED\u30D9\u30FC\u30B9") {
          const ptEye = [0, 0], ptChin = [0, 0];
          surfMap(SKIN, HX, head.PY, ptEye);
          headPose(ptEye);
          surfMap(SKIN, HX, CHIN_Y, ptChin);
          headPose(ptChin);
          const toScrY = (wy) => 0.5 - -(wy - view4[1]) * view4[3] * 0.5;
          const scrEyeY = toScrY(ptEye[1]);
          const scrChinY = toScrY(ptChin[1]);
          const jawStart = clamp2(scrEyeY + 0.08 * (scrChinY - scrEyeY), 0, 1);
          const jawEnd = clamp2(scrEyeY + 0.36 * (scrChinY - scrEyeY), jawStart + 0.01, 1);
          const yawRatio = clamp2(Math.abs(pose.sinY) / 0.24, 0, 1);
          const outAlpha = (0.14 + 0.56 * yawRatio) * (1 - (body.standWeight || 0));
          const strokePx = Math.max(1.2, 1.55 * (canvas.height / 1080));
          const fPos = p.mesh.pos;
          let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
          for (let i = 0; i < fPos.length; i += 2) {
            const fx = fPos[i], fy = fPos[i + 1];
            if (fx < minX) minX = fx;
            if (fx > maxX) maxX = fx;
            if (fy < minY) minY = fy;
            if (fy > maxY) maxY = fy;
          }
          const padX = strokePx * 4 / Math.max(2, canvas.width) * 2;
          const padY = strokePx * 4 / Math.max(2, canvas.height) * 2;
          const x0 = clamp2((minX - view4[0]) * view4[2] - padX, -1, 1);
          const x1 = clamp2((maxX - view4[0]) * view4[2] + padX, -1, 1);
          const y0 = clamp2((minY - view4[1]) * view4[3] - padY, -1, 1);
          const y1 = clamp2((maxY - view4[1]) * view4[3] + padY, -1, 1);
          if (x1 > x0 && y1 > y0) {
            gpu.drawFaceOutline(faceInk, outAlpha, strokePx, jawStart, jawEnd, [x0, y0, x1, y1]);
          }
        }
      }
      if (useRelight && gpu.beginGbufPass()) {
        const hYaw = clamp2(pose.sinY || 0, -0.5, 0.5) * 0.72;
        const hPitch = clamp2(pose.sinP || 0, -0.45, 0.45) * 0.65;
        const hRoll = clamp2(pose.sinR || 0, -0.4, 0.4) * 0.65;
        const headRot = [hYaw, hPitch, hRoll];
        const bodyRot = [hYaw * 0.18, hPitch * 0.12, hRoll * 0.15];
        const faceCenterUV = (() => {
          if (Array.isArray(model.faceCenterUV) && model.faceCenterUV.length >= 2) return model.faceCenterUV;
          const fL = byName["\u8F2A\u90ED\u30D9\u30FC\u30B9"];
          if (!fL || fL.w <= 1 || fL.h <= 1) return [0.5, 0.65];
          const eyeCx = 0.5 * (eyes.R.cx + eyes.L.cx);
          const eyeCy = 0.5 * (eyes.R.cy + eyes.L.cy);
          const noseL2 = byName["\u9F3B"];
          const noseCy = noseL2 ? noseL2.y + noseL2.h * 0.5 : eyeCy + R0 * 0.35;
          return [
            clamp2((eyeCx - fL.x) / fL.w, 0.25, 0.75),
            clamp2((0.5 * (eyeCy + noseCy) - fL.y) / fL.h, 0.35, 0.8)
          ];
        })();
        const restRollRad = (model.headRestRoll || 0) * Math.PI / 180;
        const headCuvRoll = Math.abs(restRollRad) > 1e-4 ? [head.PIV[0] * invCanvasW, head.PIV[1] * invCanvasH, Math.cos(restRollRad), Math.sin(restRollRad)] : null;
        const canvasAspect = invCanvasH / Math.max(1e-6, invCanvasW);
        for (const d of draws) {
          if (!d.p) continue;
          const p = d.p, L = p.L;
          if (hides?.length && !L.outfit && !L.seq && !L.pose && hides.includes(L.name)) continue;
          if (L.blend === "multiply") continue;
          if (/^頭\/顔\//.test(L.path || "") && L.name !== "\u8F2A\u90ED\u30D9\u30FC\u30B9") continue;
          if (!showHair && /^(結び髪|後ろ髪|頭\/前髪|頭\/帽子|頭\/ピン留め|頭\/顔\/輪郭\/前髪影)/.test(L.path)) continue;
          const a = (d.alpha ? d.alpha() : p.alpha() * (L.hidden && !p.diff ? 0 : 1)) * (L.opacity ?? 1);
          if (a <= 4e-3) continue;
          const isHeadLayer = /^頭\//.test(L.path || "") || /^(前髪|後ろ髪|結び髪)/.test(L.path || "");
          const isFaceBase = L.name === "\u8F2A\u90ED\u30D9\u30FC\u30B9";
          const isNeckSkin = L.name === "\u9996" || L.path === "\u982D/\u8033";
          const isHairMat = /^(後ろ髪|結び髪|頭\/前髪)/.test(L.path || "") || /^(前髪|後ろ髪|後頭部)/.test(L.name || "");
          const matType = isFaceBase ? 3 : isNeckSkin ? 2 : isHairMat ? 1 : 0;
          gpu.drawGbufMesh(
            p.mesh,
            p.tex,
            [L.x * invCanvasW, L.y * invCanvasH, L.w * invCanvasW, L.h * invCanvasH],
            isHeadLayer ? headRot : bodyRot,
            {
              sel1: p.lashFree && tune.lash > 0 ? NONE : p.sel1,
              sel2: p.sel2,
              excludeFace: L.path === "\u982D/\u8033\u98FE",
              matType,
              faceCenter: isFaceBase ? faceCenterUV : null,
              cuvRoll: isHeadLayer ? headCuvRoll : null,
              canvasAspect
            }
          );
        }
        gpu.endGbufPass();
      }
      if (useRelight) {
        if (typeof relightConfig.tick === "function") relightConfig.tick(timeMs / 1e3, dt);
        relightConfig.parallaxX = clamp2(-(pose.sinY || 0) * 0.024, -0.022, 0.022);
        relightConfig.parallaxY = clamp2((pose.sinP || 0) * 0.018, -0.018, 0.018);
        gpu.endFrame(relightConfig);
      } else {
        gpu.endFrame();
      }
    }
    let frameDriver;
    let rafId = 0, lastRaf = 0, running = false;
    function loop(t) {
      if (!running) return;
      const dt = lastRaf ? Math.min((t - lastRaf) / 1e3, 0.05) : 1 / 60;
      lastRaf = t;
      try {
        frameDriver?.(t, dt);
        stepParams(dt, t);
        renderFrame(t, dt, false);
        opts.rendered?.();
      } catch (error) {
        stop();
        opts.failed?.(error);
        return;
      }
      rafId = requestAnimationFrame(loop);
    }
    function start(driver) {
      if (running) return;
      frameDriver = driver;
      running = true;
      lastRaf = 0;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }
    function setPointer(nx, ny) {
      if (Math.hypot(nx - mouse.x, ny - mouse.y) > 4e-3) lastPointerMoveMs = nowT;
      mouse.x = clamp2(nx, -1, 1);
      mouse.y = clamp2(ny, -1, 1);
    }
    function triggerActing(zone, side = 1) {
      acting.triggerReaction(zone, nowT, side);
      if (zone === "pat") phys.injectImpulse(0, -140, 190);
      else if (zone === "cheek") phys.injectImpulse(-side * 160, -60, 90);
      else if (zone === "shoulder") phys.injectImpulse(side * 220, -180, 260);
    }
    function triggerBounce(strength = 1) {
      phys.injectImpulse((Math.random() - 0.5) * 180 * strength, -340 * strength, 420 * strength);
    }
    function applyDragDelta(dxPx, dyPx, dtSec = 1 / 60) {
      const scale = 12 / Math.max(dtSec, 8e-3);
      dragAccX = clamp2(dxPx * scale, -16e3, 16e3);
      dragAccY = clamp2(dyPx * scale, -12e3, 12e3);
      phys.injectImpulse(dxPx * 18, dyPx * 14, 0);
    }
    function setPoseImmediate(p = {}) {
      mode = "manual";
      if (typeof p.idle === "boolean") idle = p.idle;
      if (typeof p.expr === "string") setExpr(p.expr, true);
      for (const pr of PARAMS) {
        if (typeof p[pr.key] === "number") {
          target[pr.key] = cur[pr.key] = clamp2(p[pr.key], pr.min, pr.max);
        }
      }
      if (p.mouthKey && keyMouth) {
        kmDirect = typeof p.mouthKey === "string" ? { [p.mouthKey]: 1 } : p.mouthKey;
      } else if (p.mouthKey === null) {
        kmDirect = null;
      }
      stepExpr(0, true);
      renderFrame(nowT, 0, false);
    }
    function simulateSteps(totalSec, fps = 60, fn = null) {
      stop();
      const dt = 1 / fps;
      const steps = Math.max(1, Math.round(totalSec * fps));
      for (let i = 0; i < steps; i++) {
        nowT += dt * 1e3;
        if (fn) fn(i * dt, i, steps);
        stepParams(dt, nowT);
        renderFrame(nowT, dt, i < steps - 1);
      }
      return phys.getTelemetry();
    }
    function stepExternal(dt, timeMs, ext = {}, doDraw = true) {
      nowT = timeMs;
      mode = "manual";
      extActingOn = !!ext.acting;
      if (typeof ext.idle === "boolean") idle = ext.idle;
      if (ext.p2lMouthParams) Object.assign(p2lMouthParams, ext.p2lMouthParams);
      if (ext.limbDrive) Object.assign(limbDrive, ext.limbDrive);
      for (const pr of PARAMS) {
        if (typeof ext[pr.key] === "number") {
          const v = clamp2(ext[pr.key], pr.min, pr.max);
          target[pr.key] = v;
          if (ext.immediate) cur[pr.key] = v;
        }
      }
      if (!ext.immediate) {
        for (const pr of PARAMS) {
          if (pr.key === "gazeX" || pr.key === "gazeY") {
            gazeStep(GAZE_SPRING[pr.key], pr.key, dt);
            continue;
          }
          const alpha = dt > 1e-5 ? 1 - Math.exp(-dt * pr.k) : 1;
          cur[pr.key] += (target[pr.key] - cur[pr.key]) * alpha;
        }
      } else {
        cur.gazeX = target.gazeX;
        cur.gazeY = target.gazeY;
      }
      stepExpr(dt, !!ext.immediate);
      renderFrame(timeMs, dt, !doDraw);
    }
    function reset() {
      nowT = 0;
      frameT = 0;
      lastRaf = 0;
      exprName = "\u901A\u5E38";
      exprFade = null;
      exprT0 = -1e9;
      ex.eyeMul = 1;
      ex.mouthWidth = 1;
      ex.eyeMulR = 1;
      ex.eyeMulL = 1;
      for (const k of EX_KEYS) {
        ex[k] = 0;
        exV[k] = 0;
        exFrom[k] = 0;
      }
      for (const k in diffW) diffW[k] = 0;
      for (const p of PARAMS) target[p.key] = cur[p.key] = F[p.key] = P_OF[p.key].def;
      eyeRest = 1;
      browSp.x = null;
      browSp.v = 0;
      GAZE_SPRING.gazeX.v = 0;
      GAZE_SPRING.gazeX.pt = null;
      GAZE_SPRING.gazeY.v = 0;
      GAZE_SPRING.gazeY.pt = null;
      blink.next = 1400;
      blink.steps = null;
      blink.i = 0;
      blink.t0 = 0;
      mouse.x = 0;
      mouse.y = 0;
      dragAccX = 0;
      dragAccY = 0;
      limbs.reset();
      if (bust) {
        bust.rx = bust.ry = bust.rvx = bust.rvy = 0;
        bust.lx = bust.ly = bust.lvx = bust.lvy = 0;
        bust.prevBounceY = bust.prevSway = bust.prevBreath = bust.prevYaw = bust.prevPitch = 0;
      }
      kmVow.a = kmVow.i = kmVow.u = kmVow.e = kmVow.o = kmVow.vol = 0;
      kmDirect = null;
      for (const k in exMouth) delete exMouth[k];
      for (const k in p2lMouthParams) p2lMouthParams[k] = 0;
      head.reset();
      phys.reset(eyes);
      acting.reset();
      extActingOn = false;
    }
    function dispose() {
      stop();
      stopVoice();
      for (const bmp of bitmaps) {
        try {
          bmp.close();
        } catch (_) {
        }
      }
      bitmaps.length = 0;
      gpu.dispose();
    }
    const physPartsById = {};
    for (const p of parts) {
      if (p.phys && p.phys.id) physPartsById[p.phys.id] = p;
    }
    function getSkeletonOverlay() {
      const pt = [0, 0];
      const evalBody = (x, y) => {
        bodyT(x, y, pt);
        return [pt[0], pt[1]];
      };
      const evalHead = (x, y) => {
        surfMap(SKIN, x, y, pt);
        headPose(pt);
        return [pt[0], pt[1]];
      };
      const collarY = CHIN_Y + 0.24 * FACE_H;
      const chestY = lerp(collarY, waistY, 0.48);
      const pelvisY = Math.min(BODY_BOTTOM - 28 * S, waistY + 0.28 * (BODY_BOTTOM - waistY));
      const spine = [
        evalBody(HX, collarY),
        evalBody(HX, chestY),
        evalBody(HX, waistY),
        evalBody(HX, pelvisY)
      ];
      const headRig = {
        piv: [PIV[0] + pose.ox, PIV[1] + pose.oy],
        collar: spine[0],
        chin: evalHead(HX, CHIN_Y),
        center: evalHead(HX, FACE_TOP + 0.52 * FACE_H),
        crown: evalHead(HX, FACE_TOP + 0.04 * FACE_H),
        sideL: evalHead(HX - R0 * 0.92, FACE_TOP + 0.5 * FACE_H),
        sideR: evalHead(HX + R0 * 0.92, FACE_TOP + 0.5 * FACE_H)
      };
      const armBones = limbs.arms.map((a) => {
        const pSh = [0, 0], pEl = [0, 0], pWr = [0, 0], pTip = [0, 0];
        armDeform(a, a.shX, a.shY, pSh);
        armDeform(a, a.elX, a.elY, pEl);
        armDeform(a, a.wrX, a.wrY, pWr);
        armDeform(a, a.tipX, a.tipY, pTip);
        const restTip = [0, 0], restEl = [0, 0];
        bodyT(a.tipX, a.tipY, restTip);
        bodyT(a.elX, a.elY, restEl);
        a.lastWristDx = +(pTip[0] - restTip[0]).toFixed(2);
        a.lastWristDy = +(pTip[1] - restTip[1]).toFixed(2);
        return {
          side: a.side,
          joints: [pSh, pEl, pWr, pTip],
          theta1Deg: +(a.theta1 * 180 / Math.PI).toFixed(2),
          theta2Deg: +(a.theta2 * 180 / Math.PI).toFixed(2),
          theta3Deg: +(a.theta3 * 180 / Math.PI).toFixed(2),
          elbowDispPx: +Math.hypot(pEl[0] - restEl[0], pEl[1] - restEl[1]).toFixed(2),
          wristDx: a.lastWristDx,
          wristDy: a.lastWristDy
        };
      });
      const wideSleeveBones = limbs.wideSleeves.map((ws) => {
        const p0 = [0, 0], p1 = [0, 0], p2 = [0, 0];
        const midX = ws.pivX + ws.side * 0.55 * R0;
        const tipX = ws.side < 0 ? ws.x0 + 0.16 * ws.w : ws.x0 + 0.84 * ws.w;
        wideSleeveDeform(ws, ws.pivX, ws.pivY, p0);
        wideSleeveDeform(ws, midX, ws.y0 + 0.52 * ws.h, p1);
        wideSleeveDeform(ws, tipX, ws.y0 + 0.88 * ws.h, p2);
        return {
          side: ws.side,
          name: ws.name,
          joints: [p0, p1, p2],
          phi1Deg: +(ws.phi1 * 180 / Math.PI).toFixed(2),
          phi2Deg: +(ws.phi2 * 180 / Math.PI).toFixed(2)
        };
      });
      const hairBones = [];
      if (CLUMPS) {
        for (const [nm, info] of Object.entries(CLUMPS)) {
          const fn = CLUMP_DEF[nm];
          if (!fn) continue;
          const sts = info.field && Array.isArray(info.strands) ? info.strands : [info];
          for (let si = 0; si < sts.length; si++) {
            const st = sts[si];
            if (!st.root || !st.tip) continue;
            const r = st.root, tp = st.tip;
            const joints = [];
            for (let k = 0; k <= 4; k++) {
              const u = k / 4;
              const p = [0, 0];
              fn(lerp(r[0], tp[0], u), lerp(r[1], tp[1], u), p);
              joints.push(p);
            }
            hairBones.push({ name: `${nm}_${si}`, grp: st.g || info.g || "front", joints });
          }
        }
      }
      const pendulums = [];
      for (const s of PHYS) {
        const pp = physPartsById[s.id];
        if (!pp) continue;
        const p0 = [0, 0], p1 = [0, 0];
        pp.deform(s.px, s.py, p0);
        pp.deform(s.px, s.py + s.len * (s.type === "sprout" ? -1 : 1), p1);
        pendulums.push({ id: s.id, label: s.label || s.id, root: p0, tip: p1 });
      }
      const env = head.getSafeEnvelope();
      const cd = env && env.cardinalDeg;
      const safeEnv = cd ? {
        yawMinDeg: cd.left,
        yawMaxDeg: cd.right,
        pitchMinDeg: cd.down,
        pitchMaxDeg: cd.up
      } : null;
      const bustOverlay = bust ? (() => {
        const pR = [0, 0], pL = [0, 0], pClavL = [0, 0], pClavR = [0, 0];
        topwearDeform(bust.r.cx, bust.r.cy, pR);
        topwearDeform(bust.l.cx, bust.l.cy, pL);
        bodyT(bust.r.cx - bust.r.rx * 1.4, bust.shoulderY, pClavL);
        bodyT(bust.l.cx + bust.l.rx * 1.4, bust.shoulderY, pClavR);
        return {
          clavL: pClavL,
          clavR: pClavR,
          r: [pR[0], pR[1], bust.r.rx, bust.r.ry],
          l: [pL[0], pL[1], bust.l.rx, bust.l.ry]
        };
      })() : null;
      return {
        spine,
        headRig,
        faceBounds: { hx: HX, r0: R0, top: FACE_TOP, chin: CHIN_Y, h: FACE_H },
        arms: armBones,
        wideSleeves: wideSleeveBones,
        hair: hairBones,
        pendulums,
        bustOverlay,
        legs: {
          thetaDeg: +(limbs.legs.theta * 180 / Math.PI).toFixed(2),
          hemThetaDeg: +(limbs.legs.hemTheta * 180 / Math.PI).toFixed(2),
          waistY
        },
        safeEnv,
        clumpCount: phys.getTelemetry().clumpCount
      };
    }
    function getSleeveSeamDiagnostics() {
      const pTw = parts.find((p) => p.L.name === "\u4E0A\u8863" || p.L.bustTarget || p.L.path === "\u4E0A\u534A\u8EAB" && p.L.name !== "\u9996");
      const outA = [0, 0], outB = [0, 0], outC = [0, 0];
      const items = [];
      for (const a of limbs.arms) {
        let maxSleeveGapPx = 0;
        let shoulderTorsoDriftPx = 0;
        if (pTw) {
          pTw.deform(a.shX, a.shY, outA);
          bodyT(a.shX, a.shY, outC);
          shoulderTorsoDriftPx = Math.hypot(outA[0] - outC[0], outA[1] - outC[1]);
          if (a.sleeveExitS > 0) {
            const pts = [
              [lerp(a.shX, a.pivX, 0.5), lerp(a.shY, a.pivY, 0.5)],
              [a.pivX, a.pivY]
            ];
            for (const [px, py] of pts) {
              bodyT(px, py, outA);
              armDeform(a, px, py, outB);
              const g = Math.hypot(outA[0] - outB[0], outA[1] - outB[1]);
              if (g > maxSleeveGapPx) maxSleeveGapPx = g;
            }
          }
        }
        armDeform(a, a.tipX, a.tipY, outA);
        bodyT(a.tipX, a.tipY, outC);
        const handDriftPx = Math.hypot(outA[0] - outC[0], outA[1] - outC[1]);
        items.push({
          side: a.side,
          handAnchored: a.handAnchored,
          hasSleeveExit: a.sleeveExitS > 0,
          maxSleeveGapPx: +maxSleeveGapPx.toFixed(2),
          shoulderTorsoDriftPx: +shoulderTorsoDriftPx.toFixed(2),
          handDriftPx: +handDriftPx.toFixed(2)
        });
      }
      return items;
    }
    return {
      model,
      installSequence,
      installRig,
      stepTransition,
      modelName,
      gpu,
      head,
      phys,
      limbs,
      eyes,
      keyMouth,
      spriteMouth,
      p2lMouth,
      p2lMouthParams,
      setMouthMode(v) {
        mouthMode = normMode(v);
        return mouthMode;
      },
      getMouthMode() {
        return mouthMode;
      },
      VIEW,
      VIEW0,
      tune,
      eyeTune,
      user,
      target,
      cur,
      EXPR,
      start,
      stop,
      setMode: (m) => {
        mode = m;
      },
      getMode: () => mode,
      setIdle: (v) => {
        idle = !!v;
      },
      setShowHair: (v) => {
        showHair = !!v;
      },
      setExpr,
      EXPR_NAMES: Object.keys(EXPR),
      getExpr: () => exprName,
      setPointer,
      triggerBounce,
      triggerActing,
      getActingState: () => acting.getState(),
      getFlowFields: () => {
        const out = {};
        if (CLUMPS) {
          for (const [nm, info] of Object.entries(CLUMPS)) {
            if (info && info.flow) out[nm] = info.flow;
          }
        }
        return out;
      },
      applyDragDelta,
      setPoseImmediate,
      stepExternal,
      simulateSteps,
      reset,
      playVoice,
      stopVoice,
      dispose,
      setRelightConfig: (cfg) => {
        relightConfig = cfg || null;
      },
      getRelightLantern: () => {
        const l = relightConfig && relightConfig.enabled && relightConfig.lantern;
        return l && l.strength > 0.05 ? { active: true, x: l.x, y: l.y, strength: l.strength } : null;
      },
      getEyeModelCenter: () => [0.5 * (eyes.R.cx + eyes.L.cx), 0.5 * (eyes.R.cy + eyes.L.cy)],
      setRelightMaps: (n, d, m = null) => {
        gpu.setRelightMaps(n, d, m);
      },
      setRelightBg: (bg) => {
        gpu.setRelightBg(bg);
      },
      hasRelightMaps: () => gpu.hasRelightMaps(),
      renderNow: () => renderFrame(nowT, 0, false),
      getClosedEyeGlossDraws: () => lastGlossDraws,
      getSkeletonOverlay,
      getSleeveSeamDiagnostics,
      getTelemetry: () => {
        const irisOff = (e, key) => {
          const partner = eyes[key === "R" ? "L" : "R"];
          const inward = key === "R" && e.gx > 0 || key === "L" && e.gx < 0;
          const foreshort = inward ? clamp2(partner.group.sx / Math.max(e.group.sx, 0.5), 0.55, 1) : 1;
          const dx = (e.gx < 0 ? e.gx * e.gxNeg : e.gx * e.gxPos) * foreshort;
          const dy = e.gy * e.gyMax;
          return [+dx.toFixed(2), +dy.toFixed(2)];
        };
        const [rx, ry] = irisOff(eyes.R, "R");
        const [lx, ly] = irisOff(eyes.L, "L");
        let maxSkirtIdx = -1, minTopIdx = 1e9;
        for (let i = 0; i < LAYERS.length; i++) {
          const Lp = LAYERS[i].path || "";
          if (Lp === "\u4E0B\u88C5" || LAYERS[i].dressHem) maxSkirtIdx = Math.max(maxSkirtIdx, i);
          if (Lp === "\u4E0A\u534A\u8EAB") minTopIdx = Math.min(minTopIdx, i);
        }
        const armSandwich = [];
        const armBboxBySide = {};
        for (let i = 0; i < LAYERS.length; i++) {
          const L = LAYERS[i];
          if (L.path === "\u4E0A\u534A\u8EAB/\u8155" && typeof L.limbSide === "number") {
            const arm = limbs.bySide[L.limbSide];
            if (arm && !arm.handAnchored && maxSkirtIdx >= 0 && minTopIdx < 1e9 && i > maxSkirtIdx && i < minTopIdx) {
              armSandwich.push({ name: L.name, idx: i, maxSkirtIdx, minTopIdx });
            }
            const b = armBboxBySide[L.limbSide] || [1e9, 1e9, -1e9, -1e9];
            b[0] = Math.min(b[0], L.x);
            b[1] = Math.min(b[1], L.y);
            b[2] = Math.max(b[2], L.x + L.w);
            b[3] = Math.max(b[3], L.y + L.h);
            armBboxBySide[L.limbSide] = b;
          }
        }
        const armCouplingViolations = [];
        for (const a of limbs.arms) {
          const ab = armBboxBySide[a.side];
          if (!ab) continue;
          const aArea = Math.max(1, (ab[2] - ab[0]) * (ab[3] - ab[1]));
          for (let i = 0; i < LAYERS.length; i++) {
            const L = LAYERS[i];
            if (L.hidden || L.path !== "\u4E0A\u534A\u8EAB" || typeof L.limbSide === "number" || L.name === "\u9996" || L.bustTarget) continue;
            const straddlesCenter = L.x < HX - R0 * 0.25 && L.x + L.w > HX + R0 * 0.25;
            if (straddlesCenter) continue;
            const moveY = a.handAnchored || a.sleeveExitS >= 0.4 ? a.elY + 0.35 * Math.max(80, a.tipY - a.elY) : Math.max(a.elY, a.pivY || a.shY);
            if (L.y + L.h <= moveY + 24) continue;
            const ox0 = Math.max(L.x, ab[0]), oy0 = Math.max(L.y, ab[1]);
            const ox1 = Math.min(L.x + L.w, ab[2]), oy1 = Math.min(L.y + L.h, ab[3]);
            if (ox1 <= ox0 || oy1 <= oy0) continue;
            const ovArea = (ox1 - ox0) * (oy1 - oy0);
            const lArea = Math.max(1, L.w * L.h);
            const selfRatio = ovArea / lArea;
            const armRatio = ovArea / aArea;
            const isSleeve = L.name.toLowerCase().includes("sleeve");
            if (selfRatio >= 0.35 || isSleeve || armRatio >= 0.2) {
              armCouplingViolations.push({
                name: L.name,
                side: a.side,
                reason: selfRatio >= 0.35 ? "arm_accessory_unrigged" : "sleeve_unrigged_over_arm",
                overlapSelf: +selfRatio.toFixed(3),
                overlapArm: +armRatio.toFixed(3)
              });
            }
          }
        }
        const upperLashViolations = [];
        for (const side of ["R", "L"]) {
          const ec = model.curves && model.curves["eye" + side];
          const ul = byName["\u4E0A\u307E\u3064\u6BDB" + side];
          if (!ec || !ul || !Array.isArray(ec.L) || !ec.L.length) continue;
          let lMax = -1e9;
          for (let k = 0; k < ec.L.length; k++) if (ec.L[k] > lMax) lMax = ec.L[k];
          const ulBot = ul.y + ul.h;
          if (ulBot > lMax + 0.5) {
            upperLashViolations.push({
              side,
              ulBot,
              lowerMax: +lMax.toFixed(1),
              overhangPx: +(ulBot - lMax).toFixed(1)
            });
          }
        }
        const faceL = byName["\u8F2A\u90ED\u30D9\u30FC\u30B9"];
        const eRot = [0, 0], mRot = [0, 0], cRot = [0, 0];
        surfMap(SKIN, 0.5 * (eyes.R.cx + eyes.L.cx), 0.5 * (eyes.R.cy + eyes.L.cy), eRot);
        headPose(eRot);
        surfMap(SKIN, mouthCx, mouthYc0, mRot);
        headPose(mRot);
        surfMap(SKIN, HX, CHIN_Y, cRot);
        headPose(cRot);
        const jointModelPts = {
          size: [model.size[0], model.size[1]],
          hx: +cRot[0].toFixed(1),
          r0: +R0.toFixed(1),
          eyeCenter: [+eRot[0].toFixed(1), +eRot[1].toFixed(1)],
          mouthCenter: [+mRot[0].toFixed(1), +mRot[1].toFixed(1)],
          chinY: +cRot[1].toFixed(1),
          faceBox: faceL ? [faceL.x, faceL.y, faceL.w, faceL.h] : null,
          arms: limbs.arms.map((a) => ({
            side: a.side,
            sh: [+a.shX.toFixed(1), +a.shY.toFixed(1)],
            el: [+a.elX.toFixed(1), +a.elY.toFixed(1)],
            tip: [+a.tipX.toFixed(1), +a.tipY.toFixed(1)],
            box: armBboxBySide[a.side] || null
          }))
        };
        return Object.assign(phys.getTelemetry(), {
          model: modelName,
          expr: exprName,
          apertR: +(eyes.R.ke ? eyes.R.ke.apert : eyes.R.open).toFixed(3),
          apertL: +(eyes.L.ke ? eyes.L.ke.apert : eyes.L.open).toFixed(3),
          irisOffsetPx: { rx, ry, lx, ly },
          armAngles: limbs.arms.map((a) => ({
            side: a.side,
            handAnchored: !!a.handAnchored,
            theta1: +a.theta1.toFixed(4),
            theta2: +a.theta2.toFixed(4),
            theta3: +a.theta3.toFixed(4)
          })),
          wideSleeveAngles: limbs.wideSleeves.map((ws) => ({
            name: ws.name,
            side: ws.side,
            phi1: +ws.phi1.toFixed(4),
            phi2: +ws.phi2.toFixed(4)
          })),
          legAngles: {
            theta: +limbs.legs.theta.toFixed(4),
            hemTheta: +limbs.legs.hemTheta.toFixed(4)
          },
          armSandwich,
          armCouplingViolations,
          upperLashViolations,
          jointModelPts,
          glossDraws: lastGlossDraws,
          layers: parts.length,
          armCount: limbs.arms.length,
          bustActive: !!bust,
          bustDisp: bust ? {
            rx: +bust.rx.toFixed(3),
            ry: +bust.ry.toFixed(3),
            lx: +bust.lx.toFixed(3),
            ly: +bust.ly.toFixed(3)
          } : null,
          clamp: head.getLastClamp(),
          safeEnv: head.getSafeEnvelope()
        });
      }
    };
  }

  // packages/k2d/vendor/shoulder_shrug.json
  var shoulder_shrug_default = {
    expr: { name: "\u56F0\u308A", in: 0.34, out: 0.47 },
    duration: 0.85,
    requires: ["upperBody"],
    mix: "add",
    pitchDuringNod: 0,
    curves: {
      liftPx: [[0, 0], [0.2, 9.4], [0.3, 9.4], [0.71, -0.53], [0.85, 0]],
      pitch: [[0, 0], [0.235, -1.8], [0.34, -1.8], [0.77, 0]]
    }
  };

  // packages/k2d/vendor/deep_breath.json
  var deep_breath_default = {
    expr: { name: "\u9589\u3058\u76EE", in: 0.48, out: 0.6 },
    duration: 2.4,
    requires: ["upperBody"],
    mix: "add",
    pitchDuringNod: 0.35,
    curves: {
      chest: [[0, 0], [0.768, 0.020833], [0.96, 0.020833], [1.98, -479e-5], [2.4, 0]],
      shoulder: [[0, 0], [0.768, 0.014583], [0.96, 0.014583], [1.98, -335e-5], [2.4, 0]],
      expand: [[0, 0], [0.768, 0.017], [0.96, 0.017], [1.98, -391e-5], [2.4, 0]],
      pitch: [[0, 0], [0.768, 4], [0.96, 4], [1.9, -6], [2.4, 0]],
      idleDamp: [[0, 0], [0.55, 0.8], [1.98, 0.8], [2.4, 0]]
    }
  };

  // packages/k2d/player.js
  var demeanors = Object.keys(BASE_EXPR).filter(
    (k) => BASE_EXPR[k].rest
  );
  var expressions = [
    "\u901A\u5E38",
    "\u9589\u3058\u76EE",
    "\u306B\u3053",
    "\u7167\u308C",
    "\u7B11\u9854",
    "\u308F\u30FC\u3044",
    "\u30A6\u30A4\u30F3\u30AF",
    "\u306B\u3084\u308A",
    "\u6012\u308A",
    "\u30B8\u30C8\u76EE",
    "\u304E\u3085\u3063",
    "\u56F0\u308A",
    "\u9752\u3056\u3081",
    "\u3073\u3063\u304F\u308A"
  ];
  var motions = ["shoulder_shrug", "deep_breath", "nod", "tilt"];
  var mouthPreview = "XBCDDCEFAXBDEFCX";
  var clips = /* @__PURE__ */ new Map([
    [motions[0], shoulder_shrug_default],
    [motions[1], deep_breath_default]
  ]);
  var bytes = (s) => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer;
    const raw = atob(s);
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
    return data.buffer;
  };
  var bitmap = (s) => createImageBitmap(new Blob([bytes(s)]), {
    colorSpaceConversion: "none"
  });
  var initializing = Promise.resolve();
  var activeEngine;
  async function loadPortrait(canvas, pack, onFallback, signal) {
    if (!pack || pack.version !== 1 || signal?.aborted) return null;
    const previous = initializing;
    let unlock;
    initializing = new Promise((resolve) => {
      unlock = resolve;
    });
    await previous;
    if (signal?.aborted) {
      unlock();
      return null;
    }
    activeEngine?.();
    activeEngine = destroy;
    let driver, bodies, engine, actions, disposed = false, ready;
    const firstFrame = new Promise((resolve) => {
      ready = resolve;
    });
    function destroy() {
      if (disposed) return;
      disposed = true;
      if (activeEngine === destroy) activeEngine = void 0;
      ready(false);
      signal?.removeEventListener("abort", destroy);
      canvas.removeEventListener("webglcontextlost", failed);
      actions?.stop();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("message", visibility);
      driver?.dispose();
      bodies?.dispose();
      engine?.dispose();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    }
    let tick, visible = true;
    function visibility(event) {
      if (event instanceof MessageEvent) {
        if (event.data?.type !== "preview.visibility") return;
        visible = event.data.active;
      }
      if (document.hidden || !visible) engine.stop();
      else engine.start(tick);
    }
    function failed(error) {
      if (!disposed) {
        destroy();
        onFallback?.(
          error?.type === "webglcontextlost" ? Error(error.statusMessage || "K2D_CONTEXT") : error instanceof Error ? error : Error(String(error))
        );
      }
    }
    try {
      let bundleBytes = bytes(pack.model);
      let outfit = "base";
      if (pack.bodies) {
        outfit = pack.outfit;
        bundleBytes = mergeOutfits(bundleBytes, [
          { pose: "stand", outfit, bytes: bytes(pack.bodies.stand) }
        ]);
      } else if (pack.part) {
        const part = bytes(pack.part);
        outfit = parseK2D(part).meta.outfit;
        bundleBytes = mergeOutfits(bundleBytes, [part]);
      }
      const decoded = [];
      const patches = [];
      try {
        for (const data of [pack.vis, pack.flow])
          decoded.push(await bitmap(data));
        for (const patch of pack.meta.patches ?? []) {
          const img = await bitmap(pack.patches[patch.file]);
          decoded.push(img);
          patches.push({ ...patch, img });
        }
        if (signal?.aborted) {
          activeEngine = void 0;
          return null;
        }
        const [sprImg, flowImg] = decoded;
        engine = await createK2DEngine(canvas, {
          bundleBytes,
          query: new URLSearchParams(),
          mouthMode: "flow",
          flowMouth: { meta: { ...pack.meta, patches }, sprImg, flowImg, ss: 3 },
          rendered: () => ready(true),
          failed
        });
      } finally {
        for (const image of decoded) image.close();
      }
      if (signal?.aborted) {
        destroy();
        return null;
      }
      signal?.addEventListener("abort", destroy, { once: true });
      canvas.addEventListener("webglcontextlost", failed);
      canvas.style.objectFit = "contain";
      canvas.style.objectPosition = "center center";
      const frame = engine.model.frame;
      const hidden = new Set(engine.model.outfits?.[outfit]?.hides);
      for (const layer of engine.model.layers) {
        if (layer.outfit) layer.hidden = layer.outfit !== outfit;
        else if (layer.baseBody) layer.hidden = hidden.has(layer.name);
      }
      const state = { pose: "stand", outfit, nodT: -1 };
      let mouthTime = Infinity, speech;
      let idlePack = pack;
      let explicit, temporary, tilt = false;
      const apply = (duration) => {
        const name = explicit || temporary?.name || "\u901A\u5E38";
        engine.user.idle = idleFor(idle_defaults_default, engine.model, idlePack, name);
        engine.setExpr(name, false, duration);
      };
      actions = actionPlayer({
        state,
        eng: engine,
        clips,
        binding: pack.binding,
        buttons: [],
        onExpr(expr) {
          const duration = expr?.in ?? temporary?.out;
          temporary = expr;
          if (!explicit) apply(duration);
        }
      });
      engine.setMode("lite");
      engine.spriteMouth.setAmp(0.5);
      if (pack.bodies) {
        bodies = bodyLayers(engine, outfit, bytes);
        await bodies.update(pack.bodies, signal);
        if (disposed) return null;
        driver = poseDriver(engine, outfit, pack, canvas);
      }
      if (pack.expression) {
        explicit = pack.expression;
        apply(0);
      }
      tick = (now, dt) => {
        const motion = actions.step(dt);
        const t = (now - state.nodT) / 900;
        if (t > 1) state.nodT = -1;
        const nod = state.nodT < 0 ? 0 : Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t) * 8;
        const offset = driver?.step(dt);
        const look = engine.EXPR[explicit] ?? {};
        const { sway = 1, lockGaze = false } = engine.user.idle ?? {};
        const seconds = now / 1e3;
        const gain = 0.35 * (offset?.headGain ?? 1) * sway;
        const x = gain * (0.55 * Math.sin(seconds * 0.31) + 0.25 * Math.sin(seconds * 0.83 + 1.3));
        const y = gain * (0.3 * Math.sin(seconds * 0.23 + 0.7) + 0.12 * Math.sin(seconds * 0.61));
        const shape = mouthPreview[Math.floor(mouthTime / 0.15)];
        mouthTime += dt;
        driveMouth(engine.spriteMouth, engine.target, speech?.() ?? (shape && {
          shape,
          level: shape === "X" ? 0 : 1,
          duration: 0.15
        }));
        engine.setPointer(lockGaze ? 0 : x, lockGaze ? 0 : y);
        Object.assign(engine.target, {
          yaw: (look.yaw ?? 0) + x * 30,
          pitch: (look.pitch ?? 0) - y * 22 + (motion?.pitch || 0) - nod,
          roll: (look.roll ?? 0) + (look.tremor || 0) * Math.sin(now * 0.034) + x * 8 + (tilt ? 13 : 0),
          bodyX: (look.yaw ?? 0) / 90 + x * 0.35,
          gazeX: (look.gazeX ?? 0) + (lockGaze ? 0 : x * 0.9),
          gazeY: (look.gazeY ?? 0) + (lockGaze ? 0 : y * 0.75)
        });
        // An authored expression owns its specified axes, including explicit zero.
        const expression = engine.EXPR[explicit || temporary?.name] ?? look;
        if (offset?.gazeX && expression.gazeX == null)
          engine.target.gazeX = clamp2(engine.target.gazeX + offset.gazeX, -1, 1);
        if (offset?.gazeY && expression.gazeY == null)
          engine.target.gazeY = clamp2(engine.target.gazeY + offset.gazeY, -1, 1);
        engine.target.pitch += offset?.pitch || 0;
        engine.target.roll += offset?.roll || 0;
        // StoryWnd right slot, same coordinates as ../app.js.
        const half = canvas.dataset.frame === "half";
        const unit = frame.w / (half ? 1840 : 1410);
        engine.gpu.wire = canvas.dataset.wire === "true";
        Object.assign(engine.VIEW, {
          cx: frame.x + frame.w / 2 + (393 - (half ? 460 : 577)) * unit,
          cy: frame.y + (852 - (half ? 174 : 260)) * unit,
          half: 852 * unit
        });
      };
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("message", visibility);
      visibility();
      unlock();
      if (!await firstFrame || disposed) return null;
      if (pack.from) driver.setPose(pack.pose);
      return {
        async changePose(input, signal2) {
          await bodies.update(input.bodies, signal2);
          if (disposed || signal2.aborted) return;
          if (!driver.resumeCut(input)) {
            driver.dispose();
            driver = poseDriver(engine, outfit, input, canvas);
            if (input.from) driver.setPose(input.pose);
          }
          idlePack = input.idleByExpression ? input : pack;
          this.setExpression(input.expression);
        },
        setExpression(name) {
          if (!disposed && name != null && !expressions.includes(name) && !demeanors.includes(name)) throw Error("未知表情 / Unknown expression: " + name);
          if (!disposed && (name === null || expressions.includes(name) || demeanors.includes(name))) {
            explicit = name;
            apply(name === null ? temporary?.in : void 0);
          }
        },
        speak(line, seconds) {
          speech = line ? dialogueTrack(line, seconds) : void 0;
          mouthTime = Infinity;
        },
        play(name) {
          if (disposed) return;
          if (name === "mouth_preview") {
            speech = void 0;
            mouthTime = 0;
          } else if (name === "nod") state.nodT = performance.now();
          else if (name === "tilt") tilt = !tilt;
          else actions.play(name);
        },
        destroy
      };
    } catch (error) {
      failed(error);
      return null;
    } finally {
      unlock();
    }
  }
  var active;
  var cachedFace;
  function createPortraitStage(mount, post, onError, bookId) {
    let player, current, canvas, controller, pending, next;
    let generation = 0, closed = false;
    function request(selection, signal) {
      const requestId = crypto.randomUUID();
      const face = cachedFace?.bookId === bookId && cachedFace?.characterId === selection.characterId ? cachedFace : void 0;
      return new Promise((resolve, reject) => {
        function cleanup() {
          window.removeEventListener("message", receive);
          signal.removeEventListener("abort", cancel);
        }
        function cancel() {
          cleanup();
          reject(new DOMException("Aborted", "AbortError"));
        }
        function receive({ data }) {
          if (data?.type !== "k2d.result" || data.requestId !== requestId) return;
          cleanup();
          if (data.error) return reject(Error(data.error));
          const result = data.render;
          if (!result?.pack) return reject(Error("K2D_UNREGISTERED"));
          result.face ??= face?.data;
          resolve(result);
        }
        window.addEventListener("message", receive);
        signal.addEventListener("abort", cancel, { once: true });
        try {
          post({
            type: "k2d.render",
            requestId,
            bookId,
            selection: typeof selection === "string" ? selection : { ...selection, faceRevision: face?.revision }
          });
        } catch (error) {
          cleanup();
          reject(error);
        }
      });
    }
    function release() {
      controller?.abort();
      player?.destroy();
      canvas?.remove();
      player = current = canvas = void 0;
    }
    function destroy() {
      closed = true;
      generation++;
      pending?.abort();
      next?.controller.abort();
      next = void 0;
      release();
      if (active === destroy) active = void 0;
    }
    function setExpression(expression) {
      if (!demeanors.includes(expression))
        throw Error("K2D_EXPRESSION " + expression);
      if (current) current.expression = expression;
      player?.setExpression(expression);
    }
    function prepare(input) {
      if (typeof input === "string") return input;
      const pose = input.pose ?? "stand";
      const same = current && input.characterId === current.characterId && input.outfitId === current.outfitId;
      return { ...input, pose, from: input.from ?? (same ? current.pose : pose) };
    }
    function preload(input) {
      if (closed) return;
      const selection = prepare(input);
      if (current && selection.characterId === current.characterId && selection.outfitId === current.outfitId && selection.pose === current.pose)
        return;
      next?.controller.abort();
      const ctrl = new AbortController();
      next = {
        controller: ctrl,
        key: JSON.stringify(selection),
        promise: request(selection, ctrl.signal).catch((error) => ({ error }))
      };
    }
    async function show(input) {
      if (closed) return;
      if (active !== destroy) active?.();
      active = destroy;
      const id = ++generation;
      pending?.abort();
      const selection = prepare(input);
      const cached = next;
      next = void 0;
      const reuse = cached && cached.key === JSON.stringify(selection);
      if (!reuse) cached?.controller.abort();
      pending = reuse ? cached.controller : new AbortController();
      try {
        if (current && typeof selection !== "string" && selection.characterId === current.characterId && selection.outfitId === current.outfitId && selection.pose === current.pose && selection.from === current.pose) {
          setExpression(selection.expression);
          return;
        }
        const result = await (reuse ? cached.promise : request(selection, pending.signal));
        if (id !== generation) return;
        if (result.error) throw result.error;
        const { face, pack, revision, characterId, outfitId, expression } = result;
        cachedFace = { bookId, characterId, revision, data: face };
        const identity = {
          characterId,
          outfitId,
          expression,
          pose: result.canonicalPose,
          revision,
          stand: pack.bodies.stand,
          rig: result.rigRevision
        };
        if (player && current.characterId === characterId && current.outfitId === outfitId && current.revision === revision && current.rig === identity.rig && current.stand === identity.stand) {
          await player.changePose(pack, pending.signal);
          if (id === generation) {
            current = identity;
            canvas.dataset.k2dPose = result.canonicalPose;
          }
          return;
        }
        release();
        controller = new AbortController();
        const mounted = controller;
        canvas = document.createElement("canvas");
        canvas.width = 576;
        canvas.height = 1024;
        canvas.style.cssText = "width:100%;height:100%;object-fit:contain;object-position:center center;display:block";
        mount.append(canvas);
        let failure;
        const instance = await loadPortrait(
          canvas,
          { ...face, ...pack },
          (error) => {
            failure = error;
            if (!mounted.signal.aborted && player) {
              release();
              onError(error);
            }
          },
          controller.signal
        );
        if (id !== generation) {
          instance?.destroy();
          return;
        }
        if (!instance) throw failure ?? Error("K2D_RENDER");
        canvas.dataset.k2dPose = result.canonicalPose;
        player = instance;
        current = identity;
      } catch (error) {
        if (id === generation) {
          release();
          onError(error);
        }
      }
    }
    return {
      show,
      play(name) {
        player?.play(name);
      },
      previewExpression(name) {
        player?.setExpression(name);
      },
      setExpression,
      preload,
      destroy,
      setPose(pose, animate = true) {
        if (!current) return Promise.reject(Error("K2D_UNREGISTERED"));
        const { characterId, outfitId, expression } = current;
        return show({
          characterId,
          outfitId,
          expression,
          pose,
          from: animate ? current.pose : pose
        });
      }
    };
  }
  return __toCommonJS(player_exports);
})();
