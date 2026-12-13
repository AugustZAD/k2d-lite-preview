// flow_mouth.js — v6 optical-flow viseme morph (WebGL2). One offscreen pass renders the mouth box into a small
// premultiplied RGBA target; the engine then draws that target with a grid mesh through the same 2.5D head projection.
// Multi-way flow morph: out(x) = Σ_i w_i · V_i(p_i),  p_i = x − Σ_j w_j · F_{i→j}(p_i)   (3 fixed-point steps)
// F_{i→j} = dense DIS optical flow from viseme i to viseme j (precomputed, 6×6 RG8 atlas, diagonal = 0).
const VS = `#version 300 es
layout(location=0) in vec2 aPos;
out vec2 vUV;
void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
const FS = `#version 300 es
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

export function createFlowMouth(gl, cfg) {
  const { meta, sprImg, flowImg } = cfg;
  const SSf = cfg.ss || 3;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('flowMouth shader: ' + gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('flowMouth link: ' + gl.getProgramInfoLog(prog));
  const U = {}; for (const n of ['uSpr', 'uFlow', 'uBox', 'uFT', 'uFD', 'uScale', 'uW', 'uId', 'uK', 'uSG', 'uSharp']) U[n] = gl.getUniformLocation(prog, n);
  const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
  const tex = (img, premul) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premul ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const tSpr = tex(sprImg, true), tFlow = tex(flowImg, false);
  const W = Math.round(meta.w * SSf), H = Math.round(meta.h * SSf);
  const target = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, target);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  gl.useProgram(prog);
  gl.uniform1i(U.uSpr, 2); gl.uniform1i(U.uFlow, 3);
  gl.uniform2f(U.uBox, meta.w, meta.h); gl.uniform2f(U.uFT, meta.flowTile[0], meta.flowTile[1]);
  gl.uniform1f(U.uFD, meta.flowDown || 1); gl.uniform1f(U.uScale, meta.flowScale);
  gl.uniform1i(U.uK, meta.flowGrid || 6); gl.uniform2i(U.uSG, (meta.sprGrid || [3, 2])[0], (meta.sprGrid || [3, 2])[1]);
  gl.useProgram(prevProg);
  const wv = new Float32Array(4), iv = new Int32Array(4);
  const api = {
    meta, W, H, passes: 0,
    texObj: { tex: target, w: W, h: H, mip: false },
    // slots: [[visIndex, weight], ...] (<=4, distinct indices, weights sum 1)
    render(slots) {
      wv.fill(0); iv.fill(0);
      for (let k = 0; k < Math.min(4, slots.length); k++) { iv[k] = slots[k][0]; wv[k] = slots[k][1]; }
      const pFb = gl.getParameter(gl.FRAMEBUFFER_BINDING), pVp = gl.getParameter(gl.VIEWPORT), pPr = gl.getParameter(gl.CURRENT_PROGRAM);
      const blend = gl.isEnabled(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      gl.useProgram(prog);
      gl.uniform4fv(U.uW, wv); gl.uniform4iv(U.uId, iv); gl.uniform1f(U.uSharp, meta.colorSharpen || 1.0);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tSpr);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tFlow);
      gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE0);
      gl.useProgram(pPr); gl.bindFramebuffer(gl.FRAMEBUFFER, pFb); gl.viewport(pVp[0], pVp[1], pVp[2], pVp[3]);
      if (blend) gl.enable(gl.BLEND);
      api.passes++;
    },
  };
  return api;
}
