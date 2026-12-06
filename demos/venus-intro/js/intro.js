// Cinematic opening: a real-time ray-marched colonnade (inspired by the hotel's classical facade)
// rendered in a single WebGL fragment shader — no 3D libraries, no model downloads (~10 KB).
// The camera glides down a marble hall with a crimson runner toward a golden doorway,
// the VENUS identity resolves, and the scene opens onto the homepage.
// Lite CSS fallback for mobile / low-power devices / no WebGL. Plays once per session.

const root = document.documentElement;
const intro = document.getElementById('intro');

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `
precision highp float;
uniform vec2 R; uniform float T; uniform float D;
#define BAY 3.2
#define CX 2.75
#define CH 5.2
#define BACK -38.0
float sdBox(vec3 p, vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// returns (distance, material)  1 floor  2 marble column  3 wall/ceiling  4 gold  5 doorway light
vec2 map(vec3 p){
  vec2 r=vec2(p.y,1.);
  float c=CH+.8-p.y; if(c<r.x) r=vec2(c,3.);
  float w=4.4-abs(p.x); if(w<r.x) r=vec2(w,3.);
  // back wall with an arched doorway
  float door=sdBox(p-vec3(0.,1.9,BACK),vec3(1.2,1.9,1.));
  door=min(door,max(length(p.xy-vec2(0.,3.8))-1.2,abs(p.z-BACK)-1.));
  float b=max(p.z-BACK,-door); if(b<r.x) r=vec2(b,3.);
  float glow=sdBox(p-vec3(0.,2.6,BACK-1.9),vec3(1.7,2.7,.1)); if(glow<r.x) r=vec2(glow,5.);
  // colonnade
  vec3 q=p; q.x=abs(q.x)-CX; float id=floor(q.z/BAY+.5); q.z-=id*BAY;
  if(p.z>BACK+1.5){
    float a=atan(q.z,q.x);
    float rad=.3+.011*cos(a*20.);
    float shaft=max(length(q.xz)-rad,abs(q.y-CH*.5)-CH*.5)*.8;
    float base=sdBox(q-vec3(0.,.16,0.),vec3(.43,.16,.43));
    float base2=sdBox(q-vec3(0.,.38,0.),vec3(.37,.07,.37));
    float col=min(shaft,min(base,base2));
    if(col<r.x) r=vec2(col,2.);
    float cap=min(sdBox(q-vec3(0.,CH-.14,0.),vec3(.46,.14,.46)),sdBox(q-vec3(0.,CH-.34,0.),vec3(.36,.06,.36)));
    if(cap<r.x) r=vec2(cap,4.);
  }
  // gold ceiling beams
  vec3 bq=p; bq.z=mod(bq.z+BAY*.5,BAY)-BAY*.5;
  float beam=sdBox(bq-vec3(0.,CH+.55,0.),vec3(4.4,.1,.09));
  if(beam<r.x) r=vec2(beam,4.);
  float ent=sdBox(vec3(abs(p.x)-CX,p.y-CH-.2,p.z),vec3(.1,.2,200.)); // architrave
  if(ent<r.x) r=vec2(ent,4.);
  return r;
}
vec3 normal(vec3 p){vec2 e=vec2(.0015,-.0015);
  return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec2 march(vec3 ro, vec3 rd, int steps, out float t){
  t=0.; vec2 h=vec2(0.);
  for(int i=0;i<90;i++){ if(i>=steps) break; h=map(ro+rd*t); if(abs(h.x)<.0015*t+.001||t>80.) break; t+=h.x; }
  return h;
}
float ao(vec3 p, vec3 n){float o=0.,s=1.;for(int i=1;i<4;i++){float h=.08*float(i);o+=(h-map(p+n*h).x)*s;s*=.6;}return clamp(1.-2.2*o,0.,1.);}
vec3 shade(vec3 p, vec3 n, vec3 rd, float m, out float refl){
  refl=0.;
  vec3 alb; float sp=.3, gl=24.;
  if(m<1.5){ // floor: polished dark marble + crimson runner with gold borders
    float ax=abs(p.x);
    if(ax<1.05){ alb=vec3(.32,.03,.06)*(.85+.15*noise(p.xz*40.)); sp=.05; }
    else if(ax<1.12){ alb=vec3(.85,.62,.32); sp=.8; gl=60.; refl=.15; }
    else { float v=noise(p.xz*1.3)*.6+noise(p.xz*5.)*.3; alb=mix(vec3(.05,.04,.04),vec3(.16,.13,.12),v);
      float tile=step(.985,fract(p.z/BAY+.5))+step(.985,fract((ax-1.12)/1.6)); alb=mix(alb,vec3(.7,.52,.28),clamp(tile,0.,1.)*.6);
      sp=.9; gl=90.; refl=.38; }
  } else if(m<2.5){ float v=noise(vec2(atan(p.z,p.x)*3.,p.y*2.)+p.z); alb=mix(vec3(.82,.77,.69),vec3(.95,.92,.86),v); sp=.35; gl=40.; }
  else if(m<3.5){ alb=vec3(.16,.035,.05); float pn=step(.96,fract(p.y*.55))+step(.97,fract(p.z/BAY*2.)); alb=mix(alb,vec3(.5,.36,.2),clamp(pn,0.,1.)*.35); sp=.1; }
  else if(m<4.5){ alb=vec3(.88,.64,.33); sp=1.2; gl=70.; }
  else { return vec3(1.,.82,.55)*6.; }
  vec3 col=alb*.035; // ambient
  // doorway light
  vec3 lp=vec3(0.,2.2,BACK-2.); vec3 l=lp-p; float d=length(l); l/=d;
  float att=26./(1.+d*d*.035);
  float dif=max(dot(n,l),0.);
  float spec=pow(max(dot(n,normalize(l-rd)),0.),gl)*sp;
  col+=vec3(1.,.74,.45)*(alb*dif+spec)*att*.08;
  // wall sconces between columns
  for(int k=-1;k<=1;k++){
    float zc=(floor(p.z/BAY)+.5+float(k))*BAY;
    vec3 sl=vec3(sign(p.x)*4.05,3.3,zc); vec3 L=sl-p; float dl=length(L); L/=dl;
    float a2=1./(1.+dl*dl*1.6);
    col+=vec3(1.,.7,.4)*(alb*max(dot(n,L),0.)+pow(max(dot(n,normalize(L-rd)),0.),gl)*sp*.6)*a2*1.6;
    if(m>2.5&&m<3.5) col+=vec3(1.,.75,.45)*smoothstep(.32,.0,length(p.yz-sl.yz))*2.5*step(4.3,abs(p.x));
  }
  return col*ao(p,n);
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  float t=clamp(T/D,0.,1.);
  float e=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;
  float z=mix(7.,BACK+7.5,e*.92+t*.08);
  vec3 ro=vec3(sin(T*.35)*.25,1.65+sin(T*.6)*.04,z);
  vec3 ta=vec3(0.,2.05,z-10.);
  vec3 ww=normalize(ta-ro), uu=normalize(cross(ww,vec3(0,1,0))), vv=cross(uu,ww);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+1.55*ww);
  float tt; vec2 h=march(ro,rd,90,tt);
  vec3 col=vec3(0.);
  if(tt<80.){
    vec3 p=ro+rd*tt, n=normal(p); float rf;
    col=shade(p,n,rd,h.y,rf);
    if(rf>0.){ vec3 rr=reflect(rd,n); float t2; vec2 h2=march(p+n*.02,rr,48,t2);
      if(t2<60.){ vec3 p2=p+n*.02+rr*t2; float dummy; col+=shade(p2,normal(p2),rr,h2.y,dummy)*rf*(.5+.5*pow(1.-max(dot(-rd,n),0.),3.)); } }
    col=mix(col,vec3(.05,.018,.02),1.-exp(-tt*.028));
  }
  // volumetric bloom from the doorway
  vec3 lp=vec3(0.,2.2,BACK-1.5); float tc=max(dot(lp-ro,rd),0.); float dd=length(ro+rd*tc-lp);
  col+=vec3(1.,.7,.42)*(.55/(1.+dd*dd*1.2))*(.6+e*1.6);
  // drifting gold dust
  for(int i=0;i<3;i++){ float s=float(i)*7.3+1.; vec2 g=uv*(18.+s*6.)+vec2(T*.15*s,-T*.35); vec2 id=floor(g), f=fract(g)-.5;
    float hsh=hash(id+s); vec2 o=vec2(hash(id+s+3.),hash(id+s+7.))-.5; float sp=smoothstep(.06,0.,length(f-o*.7))*step(.93,hsh);
    col+=vec3(1.,.82,.55)*sp*(.4+.6*sin(T*3.+hsh*40.))*.35; }
  col*=1.+smoothstep(.82,1.,t)*3.5; // walk into the light
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14); // ACES
  col=pow(clamp(col,0.,1.),vec3(.4545));
  col*=.4+.6*pow(16.*gl_FragCoord.x/R.x*gl_FragCoord.y/R.y*(1.-gl_FragCoord.x/R.x)*(1.-gl_FragCoord.y/R.y),.18);
  col+=(hash(gl_FragCoord.xy+T)-.5)*.025;
  col*=smoothstep(0.,.9,T);
  gl_FragColor=vec4(col,1.);
}`;

function lowPower() {
  const nav = navigator;
  if (matchMedia('(max-width: 760px)').matches) return true;
  if (nav.connection?.saveData) return true;
  if ((nav.hardwareConcurrency || 8) <= 2) return true;
  if (nav.deviceMemory && nav.deviceMemory <= 2) return true;
  return false;
}

function startGL(canvas, duration) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'R'), uT = gl.getUniformLocation(prog, 'T'), uD = gl.getUniformLocation(prog, 'D');
  let scale = Math.min(1, 1100 / Math.max(innerWidth, 1)) * Math.min(devicePixelRatio || 1, 1.5) * 0.75;
  const resize = () => { canvas.width = Math.max(320, Math.round(innerWidth * scale)); canvas.height = Math.max(200, Math.round(innerHeight * scale)); gl.viewport(0, 0, canvas.width, canvas.height); };
  resize(); addEventListener('resize', resize);
  let raf = 0, t0 = performance.now(), frames = 0, slow = 0, last = t0, stopped = false;
  const frame = (now) => {
    if (stopped) return;
    const dt = now - last; last = now; frames++;
    // adaptive resolution: drop render scale if frames are slow
    if (frames > 4 && frames < 60 && dt > 34) { if (++slow > 6 && scale > 0.32) { scale *= 0.72; resize(); slow = 0; } }
    gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, (now - t0) / 1000); gl.uniform1f(uD, duration);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', resize); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}

function run() {
  if (!intro || !root.classList.contains('intro-on')) { dispatchEvent(new Event('intro:done')); return; }
  try { sessionStorage.setItem('vh_intro', '1'); } catch {}
  const lite = lowPower();
  const duration = lite ? 2.8 : 5.4;
  intro.style.setProperty('--intro-dur', `${duration}s`);
  let gl = null;
  if (!lite) {
    try { gl = startGL(intro.querySelector('[data-intro-canvas]'), duration); if (gl) intro.classList.add('has-gl'); }
    catch (e) { console.warn('[intro] WebGL unavailable, using lite intro', e.message); gl = null; }
  }
  if (!gl) intro.classList.add('is-lite');
  intro.classList.add('is-playing');
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    intro.classList.add('is-leaving');
    dispatchEvent(new Event('intro:done'));
    setTimeout(() => { gl?.stop(); root.classList.remove('intro-on'); intro.remove(); }, 1100);
  };
  const timer = setTimeout(finish, duration * 1000);
  const skip = () => { clearTimeout(timer); finish(); };
  intro.querySelector('[data-intro-skip]')?.addEventListener('click', skip);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip(); }, { once: true });
  intro.querySelector('[data-intro-skip]')?.focus({ preventScroll: true });
}

run();
