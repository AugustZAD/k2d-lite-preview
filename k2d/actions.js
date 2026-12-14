import {sample} from './rig_player.js?v=35nic105e';

export async function loadActions(names) {
  const clips = new Map();
  await Promise.all(names.map(async name => {
    const res = await fetch('./rig_templates/actions/' + name + '.json?v=35nic105e');
    if (res.ok) clips.set(name, await res.json());
  }));
  for (const [name, clip] of clips) {
    if (!clip.base) continue;
    const base = clips.get(clip.base);
    if (base) clips.set(name, {...base, ...clip, curves:{...base.curves, ...clip.curves}});
    else clips.delete(name);
  }
  return clips;
}

// Convert aligned sprite landmarks once, before the per-vertex body transform.
export function upperMesh(points, frame) {
  if (!points) return null;
  // Half-body packs without a sprite frame author landmarks in native model pixels.
  frame ??= {x:0, y:0, scale:1};
  const scale = frame.scale || frame.w / frame.sprite[0];
  const point = ([x,y]) => [frame.x + x * scale, frame.y + y * scale];
  return {
    neck:point(points.neck), left:point(points.shoulderL), right:point(points.shoulderR),
    chest:point(points.chest), waist:frame.y + points.waistY * scale,
    width:points.shoulderWidth * scale, scale, amp:points.amp ?? 1
  };
}

export function actionPlayer({state, eng, clips, binding, palmOutfit, palm, applyAlpha, steady, buttons}) {
  const defaultMesh = upperMesh(binding?.upperBody, eng.model.frame);
  const meshes = new Map(Object.entries(binding?.outfits || {}).map(([outfit, data]) =>
    [outfit, upperMesh(data.upperBody, eng.model.frame)]));
  const currentMesh = () => meshes.get(state.outfit) ?? defaultMesh;
  const body = eng.head.body;
  let active;
  const hasPalm = () => !!palm && state.outfit === palmOutfit;
  function available(clip) {
    return clip && clip.requires.every(key => {
      if (key === 'upperBody') return !!currentMesh();
      if (key !== 'palmPose' || !hasPalm()) return false;
      return clip.mix !== 'parts' || (binding.wristLimit > 0 && binding.holdPhase > 0 &&
        Number.isInteger(binding.palmChain));
    });
  }
  function refresh() {
    for (const b of buttons) {
      const name = b.dataset.act;
      b.disabled = !available(clips.get(name)) || state.pose !== 'stand' || !!state.tr;
      b.classList.toggle('on', active?.name === name);
      b.title = name;
    }
  }
  function stop() {
    if (!active) return;
    // A later story or manual nod owns its own timestamp and must keep playing.
    if (active.nodStart != null && state.nodT === active.nodStart) state.nodT = -1;
    if (active.rig) steady();
    active = null;
    body.upper = null;
    refresh();
  }
  function play(name) {
    const clip = clips.get(name);
    if (!available(clip) || state.pose !== 'stand' || state.tr) return false;
    let rig;
    if (clip.requires.includes('palmPose')) {
      try { rig = palm(); } catch { return false; }
    }
    stop();
    active = {name, clip, rig, t:0};
    refresh();
    return true;
  }
  function step(dt, now) {
    if (!active) return;
    const {clip, rig} = active;
    const t = active.t += dt;
    if (t >= clip.duration) return stop();
    const v = {};
    for (const [key, rows] of Object.entries(clip.curves)) v[key] = sample(rows,t,true)[0];
    if (clip.nodAt != null && !active.nodded && t >= clip.nodAt) {
      active.nodded = true;
      if (state.nodT < 0) {
        active.nodStart = now;
        state.nodT = now;
      }
    }
    if (clip.mix === 'add') {
      const mesh = currentMesh();
      body.upper = {mesh, ...v};
      if (v.pitch != null) v.pitch *= mesh.amp;
      if (state.nodT >= 0 && clip.pitchDuringNod != null) v.pitch *= clip.pitchDuringNod;
      v.dip = clip.combineNod === 'deeper';
    } else if (clip.mix === 'endpoint') {
      eng.stepTransition({from:'stand', to:'palm', astra:true, rig}, 0, v.arm, 1, null, applyAlpha);
    } else {
      // Stay on the cut pieces. Blending the endpoint here would show a second palm.
      const phase = binding.holdPhase * v.arm;
      const joints = sample(rig.curves, phase);
      const limit = binding.wristLimit;
      joints[4 * binding.palmChain + 2] += Math.max(-limit, Math.min(limit, v.wrist));
      applyAlpha({}, 'stand', 'stand', 0);
      for (const update of rig.updates) update(phase, joints);
    }
    return v;
  }
  for (const b of buttons) b.onclick = () => play(b.dataset.act);
  return {play, step, stop, refresh, hasPalm};
}
