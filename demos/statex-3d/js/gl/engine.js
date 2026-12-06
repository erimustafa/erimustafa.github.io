// A compact WebGL2 renderer built for architectural models made of boxes:
// sun + sky lighting, soft shadow map, fog, orbit camera with damping, picking and screen projection.
// It replaces a general 3D library so the whole 3D layer ships in a few kilobytes.

// ---------- math ----------
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = (2 * f * n) / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  look(e, c, u) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  inv(m) {
    const o = new Float32Array(16), a = m;
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return null; det = 1 / det;
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * det; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * det; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * det; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * det;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * det; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * det; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * det; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * det;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * det; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * det; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * det; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * det;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * det; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * det; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * det; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * det;
    return o;
  },
  xf(m, v) { const w = m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15]; return [(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12]) / w, (m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]) / w, (m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]) / w]; },
};
export const hex = (h) => { const n = parseInt(h.replace('#', ''), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((c) => Math.pow(c, 2.2)); };
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol; layout(location=3) in float aEmi;
uniform mat4 uVP, uLVP; out vec3 vCol, vNor, vW; out vec4 vL; out float vEmi;
void main(){ vCol=aCol; vNor=aNor; vW=aPos; vEmi=aEmi; vL=uLVP*vec4(aPos,1.0); gl_Position=uVP*vec4(aPos,1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vCol, vNor, vW; in vec4 vL; in float vEmi; out vec4 o;
uniform vec3 uSun, uSunCol, uSky, uGround, uFog, uEye; uniform float uFogA, uFogB, uTexel, uExposure; uniform sampler2DShadow uShadow;
void main(){
  vec3 n=normalize(vNor); float d=max(dot(n,uSun),0.0);
  vec3 p=vL.xyz/vL.w*0.5+0.5; float s=1.0;
  if(p.x>0.0&&p.x<1.0&&p.y>0.0&&p.y<1.0&&p.z<1.0){ s=0.0; float b=mix(0.0026,0.0007,d);
    for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s+=texture(uShadow, vec3(p.xy+vec2(x,y)*uTexel*1.4, p.z-b)); s/=9.0; }
  vec3 hemi=mix(uGround,uSky,n.y*0.5+0.5);
  vec3 c=vCol*(hemi+uSunCol*d*s) + vCol*vEmi*2.6;
  float dist=length(vW-uEye); float f=clamp((dist-uFogA)/(uFogB-uFogA),0.0,1.0); c=mix(c,uFog,f*f);
  c*=uExposure; c=c/(1.0+c*0.42); o=vec4(pow(c,vec3(1.0/2.2)),1.0);
}`;
const DVS = `#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uLVP; void main(){ gl_Position=uLVP*vec4(aPos,1.0); }`;
const DFS = `#version 300 es
precision mediump float; void main(){}`;

const FACES = [ // normal, 4 corners (unit cube -0.5..0.5)
  [[1, 0, 0], [[.5, -.5, .5], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5]]], [[-1, 0, 0], [[-.5, -.5, -.5], [-.5, -.5, .5], [-.5, .5, .5], [-.5, .5, -.5]]],
  [[0, 1, 0], [[-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5]]], [[0, -1, 0], [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5]]],
  [[0, 0, 1], [[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]]], [[0, 0, -1], [[.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5]]],
];

export function supported() {
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; }
}

export class Engine {
  constructor(canvas, opt = {}) {
    this.canvas = canvas;
    this.opt = Object.assign({ bg: '#202226', sky: '#8fa3b8', ground: '#4a4640', sun: [0.55, 0.8, 0.35], sunCol: '#fff1dc', sunPower: 2.4, skyPower: 0.55,
      fog: [60, 220], exposure: 1, shadowSize: 2048, shadowRange: 40, fov: 38, interactive: true, zoom: true, autoRotate: 0 }, opt);
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.boxes = []; this.dirty = true; this.needs = true; this.tweens = [];
    this.cam = { target: [0, 0, 0], dist: 30, az: 0.7, pol: 1.1, minPol: 0.02, maxPol: 1.5, minDist: 4, maxDist: 200, shiftX: 0, shiftY: 0 };
    this.goal = { az: this.cam.az, pol: this.cam.pol, dist: this.cam.dist, target: [0, 0, 0] };
    this.visible = true; this.running = false; this.onFrame = null; this.onPick = null; this.onHover = null; this.lastInput = 0;
    this._init();
    if (this.opt.interactive) this._controls();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.running = false; });
    canvas.addEventListener('webglcontextrestored', () => { this._init(); this.dirty = true; this.start(); });
    this.ro = new ResizeObserver(() => { this.needs = true; }); this.ro.observe(canvas);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; if (this.visible) this.start(); }, { rootMargin: '100px' }); this.io.observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.start(); });
  }
  _prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }
  _init() {
    const gl = this.gl;
    this.main = this._prog(VS, FS); this.depth = this._prog(DVS, DFS);
    this.vao = gl.createVertexArray(); this.vbo = gl.createBuffer();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    const st = 40; [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]].forEach(([i, n, off]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); });
    gl.bindVertexArray(null);
    const S = this.opt.shadowSize;
    this.stex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.stex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.stex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  }

  // ---- scene ----
  // box: {p:[x,y,z] centre, s:[w,h,d], c:[r,g,b] linear, e: emissive 0..1, ry: rotation about Y, id, pick, data, dy: animated lift, hide}
  add(b) { const o = Object.assign({ e: 0, ry: 0, dy: 0, hide: false, shadow: true }, b); this.boxes.push(o); this.dirty = true; return o; }
  clear() { this.boxes = []; this.dirty = true; this.tweens = []; }
  touch() { this.dirty = true; this.needs = true; this.start(); }
  _build() {
    const list = this.boxes.filter((b) => !b.hide);
    const data = new Float32Array(list.length * 36 * 10); let k = 0;
    for (const b of list) {
      const cs = Math.cos(b.ry), sn = Math.sin(b.ry), [sx, sy, sz] = b.s, [px, py, pz] = b.p, y0 = py + b.dy;
      for (const [nor, q] of FACES) {
        const nx = nor[0] * cs + nor[2] * sn, nz = -nor[0] * sn + nor[2] * cs;
        for (const i of [0, 1, 2, 0, 2, 3]) {
          const lx = q[i][0] * sx, ly = q[i][1] * sy, lz = q[i][2] * sz;
          data[k++] = px + lx * cs + lz * sn; data[k++] = y0 + ly; data[k++] = pz - lx * sn + lz * cs;
          data[k++] = nx; data[k++] = nor[1]; data[k++] = nz; data[k++] = b.c[0]; data[k++] = b.c[1]; data[k++] = b.c[2]; data[k++] = b.e;
        }
      }
    }
    const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    this.count = list.length * 36; this.dirty = false;
  }

  // ---- camera ----
  eye() { const c = this.cam, sp = Math.sin(c.pol); return [c.target[0] + c.dist * sp * Math.sin(c.az), c.target[1] + c.dist * Math.cos(c.pol), c.target[2] + c.dist * sp * Math.cos(c.az)]; }
  setView(v, instant = false) {
    Object.assign(this.goal, v, v.target ? { target: [...v.target] } : {});
    if (instant) { const c = this.cam; c.az = this.goal.az; c.pol = this.goal.pol; c.dist = this.goal.dist; c.target = [...this.goal.target]; }
    this.needs = true; this.start();
  }
  _matrices() {
    const cv = this.canvas, c = this.cam, asp = cv.width / cv.height;
    const proj = M.persp((this.opt.fov * Math.PI) / 180, asp, Math.max(0.1, c.dist / 60), c.dist * 6 + 300);
    proj[8] = c.shiftX; proj[9] = c.shiftY; // lens shift: moves the subject off-centre without changing perspective
    const view = M.look(this.eye(), c.target, [0, 1, 0]);
    this.vp = M.mul(proj, view); this.ivp = M.inv(this.vp);
    const s = this.opt.sun, l = Math.hypot(...s), sun = [s[0] / l, s[1] / l, s[2] / l], R = this.opt.shadowRange, ct = this.opt.shadowCenter || c.target;
    const lv = M.look([ct[0] + sun[0] * R * 2, ct[1] + sun[1] * R * 2, ct[2] + sun[2] * R * 2], ct, [0, 1, 0]);
    this.lvp = M.mul(M.ortho(-R, R, -R, R, 0.1, R * 5), lv); this.sunDir = sun;
  }
  project(p) { const v = M.xf(this.vp, p), r = this.canvas.getBoundingClientRect(); return { x: (v[0] * 0.5 + 0.5) * r.width, y: (1 - (v[1] * 0.5 + 0.5)) * r.height, behind: v[2] > 1 }; }
  pick(cx, cy) {
    const r = this.canvas.getBoundingClientRect(), x = ((cx - r.left) / r.width) * 2 - 1, y = 1 - ((cy - r.top) / r.height) * 2;
    if (!this.ivp) return null;
    const a = M.xf(this.ivp, [x, y, -1]), b = M.xf(this.ivp, [x, y, 1]);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let best = null, bt = Infinity;
    for (const o of this.boxes) {
      if (!o.pick || o.hide) continue;
      const cs = Math.cos(-o.ry), sn = Math.sin(-o.ry), ox = a[0] - o.p[0], oy = a[1] - (o.p[1] + o.dy), oz = a[2] - o.p[2];
      const lo = [ox * cs + oz * sn, oy, -ox * sn + oz * cs], ld = [d[0] * cs + d[2] * sn, d[1], -d[0] * sn + d[2] * cs];
      let t0 = 0, t1 = 1, hit = true;
      for (let i = 0; i < 3; i++) {
        const h = o.s[i] / 2;
        if (Math.abs(ld[i]) < 1e-9) { if (Math.abs(lo[i]) > h) { hit = false; break; } continue; }
        let u = (-h - lo[i]) / ld[i], v = (h - lo[i]) / ld[i]; if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) { hit = false; break; }
      }
      if (hit && t0 < bt) { bt = t0; best = o; }
    }
    return best;
  }

  // ---- animation ----
  tween(obj, key, to, ms = 700) { this.tweens = this.tweens.filter((t) => !(t.obj === obj && t.key === key)); this.tweens.push({ obj, key, from: obj[key], to, t0: performance.now(), ms }); this.start(); }
  start() { if (this.running) return; this.running = true; this._last = performance.now(); requestAnimationFrame((t) => this._tick(t)); }
  _tick(now) {
    if (!this.visible || document.hidden || this.gl.isContextLost()) { this.running = false; return; }
    const dt = Math.min(0.05, (now - this._last) / 1000); this._last = now;
    let busy = false;
    if (this.tweens.length) {
      this.tweens = this.tweens.filter((t) => { const k = Math.min(1, (now - t.t0) / t.ms); t.obj[t.key] = t.from + (t.to - t.from) * ease(k); return k < 1; });
      this.dirty = true; busy = true;
    }
    const c = this.cam, g = this.goal;
    if (this.opt.autoRotate && now - this.lastInput > 2500 && !this.reduce) { g.az += this.opt.autoRotate * dt; busy = true; }
    const k = 1 - Math.exp(-dt * 7);
    for (const key of ['az', 'pol', 'dist']) { const dlt = g[key] - c[key]; if (Math.abs(dlt) > 1e-4) { c[key] += dlt * k; busy = true; } }
    for (let i = 0; i < 3; i++) { const dlt = g.target[i] - c.target[i]; if (Math.abs(dlt) > 1e-4) { c.target[i] += dlt * k; busy = true; } }
    if (this.onFrame && this.onFrame(dt, now)) busy = true;
    if (busy || this.needs || this.dirty) this.render();
    if (busy) requestAnimationFrame((t) => this._tick(t)); else this.running = false;
  }
  render() {
    const gl = this.gl, cv = this.canvas;
    const dpr = Math.min(window.devicePixelRatio || 1, this.opt.maxDpr || (matchMedia('(max-width: 720px)').matches ? 1.5 : 2));
    const w = Math.max(2, Math.round(cv.clientWidth * dpr)), h = Math.max(2, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    if (this.dirty) this._build();
    this._matrices(); this.needs = false;
    gl.bindVertexArray(this.vao);
    // shadow pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.opt.shadowSize, this.opt.shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.depth.p); gl.uniformMatrix4fv(this.depth.u.uLVP, false, this.lvp);
    gl.cullFace(gl.FRONT); gl.drawArrays(gl.TRIANGLES, 0, this.count); gl.cullFace(gl.BACK);
    // main pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    const o = this.opt, bg = hex(o.bg), u = this.main.u;
    const out = bg.map((c) => { const e = c * o.exposure, tm = e / (1 + e * 0.42); return Math.pow(tm, 1 / 2.2); });
    gl.clearColor(out[0], out[1], out[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.main.p);
    gl.uniformMatrix4fv(u.uVP, false, this.vp); gl.uniformMatrix4fv(u.uLVP, false, this.lvp);
    gl.uniform3fv(u.uSun, this.sunDir); gl.uniform3fv(u.uSunCol, hex(o.sunCol).map((c) => c * o.sunPower));
    gl.uniform3fv(u.uSky, hex(o.sky).map((c) => c * o.skyPower)); gl.uniform3fv(u.uGround, hex(o.ground).map((c) => c * o.skyPower));
    gl.uniform3fv(u.uFog, bg); gl.uniform3fv(u.uEye, this.eye()); gl.uniform1f(u.uFogA, o.fog[0]); gl.uniform1f(u.uFogB, o.fog[1]);
    gl.uniform1f(u.uTexel, 1 / o.shadowSize); gl.uniform1f(u.uExposure, o.exposure);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.stex); gl.uniform1i(u.uShadow, 0);
    gl.drawArrays(gl.TRIANGLES, 0, this.count);
    gl.bindVertexArray(null);
    if (this.onRender) this.onRender();
  }

  // ---- input: drag to orbit, wheel / pinch to zoom, click to pick ----
  _controls() {
    const cv = this.canvas, pts = new Map(); let moved = 0, pinch = 0;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cv.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; this.lastInput = performance.now(); if (e.pointerType !== 'touch' || !this.opt.scrollThrough) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId);
      if (!p) { if (this.onHover && e.pointerType === 'mouse') this.onHover(this.pick(e.clientX, e.clientY), e); return; }
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); this.lastInput = performance.now();
      const g = this.goal, c = this.cam;
      if (pts.size === 1) { g.az -= dx * 0.0055; if (!this.opt.lockPolar) g.pol = Math.max(c.minPol, Math.min(c.maxPol, g.pol - dy * 0.0045)); }
      else if (pts.size === 2 && this.opt.zoom) { const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) g.dist = Math.max(c.minDist, Math.min(c.maxDist, g.dist * (pinch / dist))); pinch = dist; }
      this.start();
    });
    const up = (e) => { if (pts.has(e.pointerId) && moved < 6 && pts.size === 1 && this.onPick) this.onPick(this.pick(e.clientX, e.clientY), e); pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); pinch = 0; });
    if (this.opt.zoom) cv.addEventListener('wheel', (e) => { e.preventDefault(); const g = this.goal, c = this.cam; g.dist = Math.max(c.minDist, Math.min(c.maxDist, g.dist * Math.exp(e.deltaY * 0.0012))); this.lastInput = performance.now(); this.start(); }, { passive: false });
    cv.tabIndex = cv.tabIndex >= 0 ? cv.tabIndex : 0;
    cv.addEventListener('keydown', (e) => {
      const g = this.goal, c = this.cam; let hit = true;
      if (e.key === 'ArrowLeft') g.az -= 0.15; else if (e.key === 'ArrowRight') g.az += 0.15;
      else if (e.key === 'ArrowUp') g.pol = Math.max(c.minPol, g.pol - 0.1); else if (e.key === 'ArrowDown') g.pol = Math.min(c.maxPol, g.pol + 0.1);
      else if (e.key === '+' || e.key === '=') g.dist = Math.max(c.minDist, g.dist * 0.88); else if (e.key === '-') g.dist = Math.min(c.maxDist, g.dist * 1.14); else hit = false;
      if (hit) { e.preventDefault(); this.lastInput = performance.now(); this.start(); }
    });
  }
}
