// k2d-webgl-renderer.js — lightweight WebGL2 2D textured-mesh renderer for .k2d
// Drop-in replacement for live2d-forge's webgpu_renderer.js API (MIT), with ALL 3D relighting / G-buffer / PBR removed.
// Shader = unlit premultiplied-alpha sprite/mesh shader (same as a Cocos builtin-unlit / sprite cc.Effect),
// plus the 4-channel screen-space clip mask (face / eyeR / eyeL / spare) that k2d uses to clip eyes & mouth to the face.
const VS = `#version 300 es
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
const FS = `#version 300 es
precision mediump float;
in vec2 vUV;
uniform sampler2D uTex, uNext;
uniform sampler2D uMask;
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
  if (s1 > 0.5 || s2 > 0.5 || uParams.y > 0.5) {
    vec4 mk = texture(uMask, scr);
    if (s1 > 0.5) f *= dot(mk, uSel1);
    if (s2 > 0.5) f *= dot(mk, uSel2);
    if (uParams.y > 0.5) f *= (1.0 - mk.r);
  }
  c *= alpha * f;
  if (mode > 0.5) { o = vec4(vec3(1.0 - c.a) + c.rgb, 1.0); return; }  // multiply layer
  o = c;
}`;

const NONE_MASK = [0, 0, 0, 0];
const ONE_TINT = [1, 1, 1];

export async function createWebGLRenderer(canvas, opts = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, preserveDrawingBuffer: !!opts.preserveDrawingBuffer });
  if (!gl) throw new Error('WebGL2 unavailable');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const U = {};
  for (const n of ['uView', 'uTex', 'uNext', 'uJoints', 'uMask', 'uSel1', 'uSel2', 'uTintAlpha', 'uParams', 'uRes']) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uMask, 1); gl.uniform1i(U.uNext, 2);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND);

  const stats = { drawCalls: 0, tris: 0, verts: 0, passes: 0, textures: 0, texBytes: 0, meshes: 0 };
  const tracked = { tex: [], buf: [], vao: [] };
  const tmpCanvas = document.createElement('canvas');
  const tctx = tmpCanvas.getContext('2d', { willReadFrequently: false });

  function uploadSource(tex, source, mip) {
    let src = source;
    if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
      // normalise to a 2D canvas so premultiplication is well-defined on every browser
      tmpCanvas.width = source.width; tmpCanvas.height = source.height;
      tctx.clearRect(0, 0, source.width, source.height); tctx.drawImage(source, 0, 0); src = tmpCanvas;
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
    stats.textures++; stats.texBytes += w * h * 4 * (mipmap ? 4 / 3 : 1);
    return { tex, w, h, mip: mipmap };
  }
  function updateTexture(t, source) { uploadSource(t.tex, source, t.mip); }

  function makeMesh(pos, uv, idx) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const posBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uvBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    const idxBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    tracked.vao.push(vao); tracked.buf.push(posBuf, uvBuf, idxBuf); stats.meshes++;
    return { pos, uv, idx, vao, posBuf, uvBuf, idxBuf, count: idx.length, nv: pos.length >> 1 };
  }
  function gridMesh(L, cell, maxDiv = 0) {
    const effCell = maxDiv > 0 ? Math.max(cell, Math.ceil(Math.max(L.w, L.h) / maxDiv)) : cell;
    const nx = Math.max(2, Math.ceil(L.w / effCell));
    const ny = Math.max(2, Math.ceil(L.h / effCell));
    const n = (nx + 1) * (ny + 1);
    const rest = new Float32Array(n * 2), uv = new Float32Array(n * 2), idx = [];
    for (let j = 0, k = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++, k++) {
        rest[k * 2] = L.x + (L.w * i) / nx; rest[k * 2 + 1] = L.y + (L.h * j) / ny;
        uv[k * 2] = i / nx; uv[k * 2 + 1] = j / ny;
        if (i < nx && j < ny) idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
      }
    }
    const m = makeMesh(new Float32Array(n * 2), uv, new Uint16Array(idx));
    m.rest = rest; m.n = n;
    return m;
  }
  function stripMesh(maxVerts) {
    const m = makeMesh(new Float32Array(maxVerts * 2), new Float32Array(maxVerts * 2), new Uint16Array(maxVerts * 3));
    m.count = 0; return m;
  }
  function uploadPos(mesh) { gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos); }
  function stagePos(mesh, nFloats) { gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos, 0, nFloats || mesh.pos.length); return 0; }
  function uploadAll(mesh, nv, ni) {
    mesh.nv = nv; mesh.count = ni;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.pos, 0, nv * 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.uv, 0, nv * 2);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, mesh.idx, 0, ni);
  }

  const mk = (w, h, c) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; c(cv.getContext('2d')); return cv; };
  const WHITE = makeTexture(mk(2, 2, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); }), false);
  const GLOSS_TEX = makeTexture(mk(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 3, 32, 32, 28);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.68, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  }), false);
  const fsQuad = makeMesh(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]));
  const outlineQuad = makeMesh(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 1, 3, 2]));
  const blackTex = makeTexture(mk(2, 2, (x) => {}), false);

  // offscreen targets: mask (RGBA8, 4 clip channels) + layer (for clipped composite groups)
  let rtW = 0, rtH = 0;
  const maskTex = gl.createTexture(), layerTex = gl.createTexture();
  const maskFbo = gl.createFramebuffer(), layerFbo = gl.createFramebuffer();
  function initRT(t, f, w, h) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  }
  function resizeTargets(w, h) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0);
    if (w === rtW && h === rtH) return;
    rtW = w; rtH = h;
    initRT(maskTex, maskFbo, w, h); initRT(layerTex, layerFbo, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const layerBind = { tex: layerTex, w: 0, h: 0 };

  let currentView = [0, 0, 1, 1];
  let inLayer = false, curBlend = '';
  const frame = { drawCalls: 0, tris: 0, verts: 0, passes: 0 };
  function setBlend(b) {
    if (b === curBlend) return; curBlend = b;
    if (b === 'premul') { gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    else if (b === 'multiply') { gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE); }
    else if (b === 'add') { gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); }
    else if (b === 'max') { gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); }
  }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, blackTex.tex);
  gl.activeTexture(gl.TEXTURE0);
  function issue(mesh, tex, view4, sel1, sel2, tint, alpha, mode, invFace, scrTex, next, mix, joints) {
    if (next && joints) {
      gl.uniform4fv(U.uJoints, joints);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, next.tex);
    }
    gl.uniform4fv(U.uView, view4);
    gl.uniform4fv(U.uSel1, sel1); gl.uniform4fv(U.uSel2, sel2);
    gl.uniform4f(U.uTintAlpha, tint[0], tint[1], tint[2], alpha);
    gl.uniform4f(U.uParams, mode, invFace, scrTex ? 1 : 0, next && joints ? mix : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.tex);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    frame.drawCalls++; frame.tris += mesh.count / 3; frame.verts += mesh.nv;
  }
  function bindMask(on) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, on ? maskTex : blackTex.tex); }

  function beginFrame(view4) {
    resizeTargets(canvas.width, canvas.height);
    currentView = view4;
    frame.drawCalls = frame.tris = frame.verts = 0; frame.passes = 1;
    gl.uniform2f(U.uRes, rtW, rtH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, rtW, rtH);
    gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    curBlend = '';
  }
  function beginMaskPass() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, maskFbo); gl.viewport(0, 0, rtW, rtH);
    gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    bindMask(false); setBlend('max'); frame.passes++;
  }
  function drawMask(channel, mesh, tex, alpha) {
    if (!mesh || mesh.count <= 0 || alpha <= 0.003) return;
    gl.colorMask(channel === 0, channel === 1, channel === 2, channel === 3);
    issue(mesh, tex, currentView, NONE_MASK, NONE_MASK, ONE_TINT, alpha, 2, 0, false);
  }
  function endMaskPass() {
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, rtW, rtH);
    bindMask(true);
  }
  function drawMesh(mesh, tex, alpha, o = {}) {
    if (!mesh || mesh.count <= 0 || alpha <= 0.003) return;
    const sel1 = inLayer ? NONE_MASK : (o.sel1 || NONE_MASK);
    const sel2 = inLayer ? NONE_MASK : (o.sel2 || NONE_MASK);
    const multiply = !!o.multiply;
    setBlend(inLayer ? 'add' : multiply ? 'multiply' : 'premul');
    issue(mesh, tex, o.view || currentView, sel1, sel2, o.tint || ONE_TINT, alpha, multiply && !inLayer ? 1 : 0, !inLayer && o.excludeFace ? 1 : 0, !!o.scrTex, o.nextTex, o.frameMix, o.armFlow);
    if (api.wire && mesh !== fsQuad && !o.scrTex) wireList.push(mesh);
  }
  const wireList = [];
  function lineIdx(mesh) {
    if (mesh.lineBuf && mesh.lineFor === mesh.count) return mesh.lineBuf;
    const t = mesh.idx, n = mesh.count, a = new Uint16Array(n * 2);
    for (let i = 0, j = 0; i < n; i += 3) { a[j++] = t[i]; a[j++] = t[i + 1]; a[j++] = t[i + 1]; a[j++] = t[i + 2]; a[j++] = t[i + 2]; a[j++] = t[i]; }
    mesh.lineBuf = mesh.lineBuf || gl.createBuffer(); mesh.lineFor = n; mesh.lineN = a.length;
    gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.lineBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
    return mesh.lineBuf;
  }
  function drawWire() {
    setBlend('premul');
    gl.uniform4fv(U.uView, currentView); gl.uniform4fv(U.uSel1, NONE_MASK); gl.uniform4fv(U.uSel2, NONE_MASK);
    gl.uniform4f(U.uTintAlpha, 0.45, 0.95, 1.0, 0.2); gl.uniform4f(U.uParams, 0, 0, 0, 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, WHITE.tex);
    for (const m of wireList) {
      const lb = lineIdx(m);
      gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lb);
      gl.drawElements(gl.LINES, m.lineN, gl.UNSIGNED_SHORT, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idxBuf); gl.bindVertexArray(null);
    }
    wireList.length = 0;
  }
  function drawFaceOutline(ink, alpha, strokePx, j0, j1, ndcBox = null) {
    if (alpha <= 0.004 || strokePx <= 0.1 || inLayer) return;
    let q = fsQuad;
    if (ndcBox) {
      const p = outlineQuad.pos;
      p[0] = ndcBox[0]; p[1] = ndcBox[1]; p[2] = ndcBox[2]; p[3] = ndcBox[1];
      p[4] = ndcBox[0]; p[5] = ndcBox[3]; p[6] = ndcBox[2]; p[7] = ndcBox[3];
      uploadPos(outlineQuad); q = outlineQuad;
    }
    setBlend('premul');
    issue(q, WHITE, [0, 0, 1, 1], [strokePx / rtW, strokePx / rtH, j0, j1], NONE_MASK, ink || [0.22, 0.18, 0.17], alpha, 3, 0, false);
  }
  function makeLayer(drawFn, sel1, sel2, alpha = 1) {
    if (alpha <= 0.003) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, layerFbo); gl.viewport(0, 0, rtW, rtH);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); frame.passes++;
    inLayer = true; drawFn(); inLayer = false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, rtW, rtH);
    drawMesh(fsQuad, layerBind, alpha, { sel1, sel2, view: [0, 0, 1, 1], scrTex: true });
  }
  function endFrame() {
    if (api.wire && wireList.length) drawWire(); else wireList.length = 0;
    gl.bindVertexArray(null);
    stats.drawCalls = frame.drawCalls; stats.tris = frame.tris; stats.verts = frame.verts; stats.passes = frame.passes;
  }
  function dispose() {
    for (const t of tracked.tex) gl.deleteTexture(t);
    for (const b of tracked.buf) gl.deleteBuffer(b);
    for (const v of tracked.vao) gl.deleteVertexArray(v);
    gl.deleteTexture(maskTex); gl.deleteTexture(layerTex); gl.deleteFramebuffer(maskFbo); gl.deleteFramebuffer(layerFbo);
    gl.deleteProgram(prog);
  }
  const api = {
    wire: false, gl, stats, adapterInfo: { vendor: 'webgl2', architecture: 'lite' },
    WHITE, GLOSS_TEX, makeTexture, updateTexture, makeMesh, gridMesh, stripMesh,
    uploadPos, uploadAll, stagePos, beginFrame, beginMaskPass, drawMask, endMaskPass,
    drawMesh, drawFaceOutline, makeLayer,
    // relighting removed in the lite runtime:
    beginGbufPass: () => false, drawGbufMesh() {}, endGbufPass() {},
    setRelightMaps() {}, setRelightBg() {}, hasRelightMaps: () => false,
    endFrame, resizeTargets, dispose,
  };
  return api;
}
