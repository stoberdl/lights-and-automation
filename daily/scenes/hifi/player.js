/* Plays a layered scene (daily/hifi) on a canvas: mixes the light plates live, so lamps flicker, fairy
   lights twinkle on the snow, leaves move, steam and clouds drift. HifiLive(canvas, "/daily/hifi/out/x-night")
   resolves once the first frame is up and returns { stop() }. opts.at draws one still moment (for checks).  */
(function(){
const VS = "#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FS = (N, J) => `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 v; out vec4 o; uniform float t; uniform sampler2DArray P; uniform sampler2DArray B; uniform float pf[${N}], pi_[${N}], pb[${N}], w[${N}]; uniform float ps, pc;
const vec2 R=vec2(2560.,720.);
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}
float h3(vec2 p){uvec2 q=uvec2(p);uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;n^=n>>16;return float(n)/4294967295.;}
vec3 lin(vec3 c,float k){return pow(c,vec3(2.6))*k;}
vec3 pl(float i,vec2 u,float k){return lin(texture(P,vec3(u,i)).rgb,k);}
vec2 wind(vec2 u,float s){vec2 q=u*R/s;float g=.55+.45*sin(t*.23+u.x*5.)*sin(t*.11+1.7);return vec2(n2(q+vec2(t*.42,0.))-.5+.35*sin(t*1.3+q.x*1.7+q.y),.45*(n2(q+vec2(7.3,t*.5))-.5))*g*2.;}
void main(){
  vec4 mv=texture(P,vec3(v,${2 * N + 3}.));
  vec2 uf=v+wind(v,90.)*mv.r*${J.front.toFixed(2)}/R, ui=v+wind(v+3.1,46.)*mv.g*${J.inner.toFixed(2)}/R;
  vec3 al=texture(P,vec3(v,${2 * N + 2}.)).rgb; float af=mix(al.r,texture(P,vec3(uf,${2 * N + 2}.)).r,step(.004,mv.r)), ai=mix(al.g,texture(P,vec3(ui,${2 * N + 2}.)).g,step(.004,mv.g));
  vec3 c=pl(${2 * N}.,v,ps);
  ${J.stars ? "float lum=dot(c,vec3(.33));float base=dot(pl(" + 2 * N + ".,v+vec2(0.,6./720.),ps),vec3(.33));float tw=.62+.6*n2(floor(v*R/9.)*3.7+vec2(t*1.1,t*.7));c*=mix(1.,tw,smoothstep(2.,4.5,lum/(base+.006)));" : ""}
  /* clouds: two copies sliding and cross-fading, so the drift never ends or jumps */
  {float T=t/${J.cloudLoop || 140}.;float a=fract(T),b=fract(T+.5);vec2 k=vec2(${(J.cloudMove || 190).toFixed(1)},0.)/R;vec2 ua=v-(a-.5)*k,ub=v-(b-.5)*k;float m=abs(a-.5)*2.;vec3 ca=pl(${2 * N + 1}.,ua,pc),cb=pl(${2 * N + 1}.,ub,pc);float aa=texture(P,vec3(ua,${2 * N + 2}.)).b,ab=texture(P,vec3(ub,${2 * N + 2}.)).b;c=c*(1.-mix(aa,ab,m))+mix(ca,cb,m);}
  float L[${N}];for(int i=0;i<${N};i++)L[i]=w[i];
  ${J.sunGroup >= 0 ? `float sh=mix(.60,1.12,smoothstep(.30,.58,fb(vec2(v.x*2.6-t*.022,v.y*5.-t*.006)+3.)));L[${J.sunGroup}]*=sh;` : ""}
  ${(J.fairy || []).map((g, i) => `L[${g}]*=.72+.55*n2(vec2(t*${(.55 + i * .13).toFixed(2)}+${i * 9}.,v.x*7.+${i * 3}.));`).join("")}
  ${(J.lamps || []).map(([g, x, s]) => `L[${g}]*=1.+.13*(n2(vec2(t*5.3,floor(v.x*6.)*7.))-.5)+.06*(n2(vec2(t*13.,floor(v.x*6.)*3.))-.5);`).join("")}
  vec3 I=vec3(0.),F=vec3(0.),G=vec3(0.);
  for(int i=0;i<${N};i++){I+=pl(float(i*2+1),ui,pi_[i])*L[i];F+=pl(float(i*2),uf,pf[i])*L[i];G+=lin(texture(B,vec3(v,float(i))).rgb,pb[i])*L[i];}
  /* warm damp air drifting behind the glass */
  {float m=fb(vec2(v.x*R.x/150.+t*.035,v.y*R.y/70.-t*.05)+fb(v*R/95.+t*.03));vec3 mist=vec3(${J.mist.map(x => x.toFixed(4)).join()})*smoothstep(.36,.95,m);float q=al.g*(1.-.35*mv.g);I=I*(1.-.16*m*q)+mist*q;}
  c=c*(1.-ai)+I;
  c=c*(1.-af)+F;
  /* glints on the snow */
  {vec2 q=v*R;vec2 i=floor(q/2.);float s=h3(i),z=h3(i+991.);float g=step(.9955,s)*pow(max(0.,sin(t*(.5+z)+z*90.)),14.);c+=g*mv.b*(F*${J.glint.toFixed(2)}+.02);}
  /* steam from the vents */
  ${(J.steam || []).map(([x, y, s]) => `{vec2 d=(v*R-vec2(${x.toFixed(1)},${y.toFixed(1)}))/${s.toFixed(1)};float up=-d.y;if(up>0.&&up<1.6&&abs(d.x-up*.6)<1.2){float m=fb(vec2(d.x*4.-t*.10-up*1.5,d.y*3.2+t*.42)+fb(vec2(d.x*7.,d.y*5.+t*.6)));float e=exp(-pow((d.x-up*up*.62-.10*sin(t*.4+up*3.))/(.07+up*.33),2.))*smoothstep(0.,.06,up)*smoothstep(1.55,.15,up);float a=clamp(e*smoothstep(.40,.95,m)*.95,0.,.7);c=mix(c,vec3(${J.steamRGB.map(q => q.toFixed(3)).join()})*(1.+.5*exp(-up*4.)),a);}}`).join("\n")}
  c=c*${(1 - (J.bloomSum || .16)).toFixed(3)}+G; c*=${J.exposure.toFixed(3)};
  c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); float y=dot(c,vec3(.2126,.7152,.0722)); c=clamp(mix(vec3(y),c,${J.saturation.toFixed(3)}),0.,1.);
  c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h2(v*R+fract(t))-.5)/255.; o=vec4(c,1.);
}`;
window.HifiLive = async function(canvas, base, opts = {}){
  const J = await (await fetch(base + ".json", { cache: "no-cache" })).json(), N = J.groups, gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: !!opts.at }); if(!gl) throw new Error("no WebGL2");
  const v = J.stamp ? "?" + J.stamp : "", img = async p => { const r = await fetch(base + "-" + p + ".webp" + v); if(!r.ok) throw new Error(p + " " + r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }); };
  const names = []; for(let g = 0; g < N; g++) names.push("f" + g, "i" + g); names.push("sky", "cloud", "alpha", "move"); const big = await Promise.all(names.map(img)), small = await Promise.all([...Array(N)].map((_, g) => img("b" + g)));
  const W = big[0].width, H = big[0].height; canvas.width = 2560; canvas.height = 720;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS(N, J))); gl.linkProgram(pr); if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
  const arr = (unit, list, w, h) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, w, h, list.length); list.forEach((b, i) => { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); }); for(const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b); };
  arr(0, big, W, H); arr(1, small, small[0].width, small[0].height); const u = n => gl.getUniformLocation(pr, n), K = J.peaks, seq = p => [...Array(N)].map((_, g) => K[p + g]); gl.uniform1i(u("P"), 0); gl.uniform1i(u("B"), 1); gl.uniform1fv(u("pf"), seq("f")); gl.uniform1fv(u("pi_"), seq("i")); gl.uniform1fv(u("pb"), seq("b")); gl.uniform1fv(u("w"), J.mix); gl.uniform1f(u("ps"), K.sky); gl.uniform1f(u("pc"), K.cloud);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, 2560, 720); const ut = u("t"), draw = s => { gl.uniform1f(ut, s); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  let drawn = 0;
  /* once per load: tell our own server which graphics card this is and how fast it drew (lands in its log) */
  if(opts.at == null) setTimeout(() => { try { const x = gl.getExtension("WEBGL_debug_renderer_info"); fetch("/daily/scenes/hifi/report?" + new URLSearchParams({ gpu: gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER), fps: (drawn / 15).toFixed(1), size: innerWidth + "x" + innerHeight, dpr: devicePixelRatio, cores: navigator.hardwareConcurrency })).catch(() => {}); } catch {} }, 15000);
  let live = true, last = 0, fps = J.fps || 30, seen = 0, slow = 0; if(opts.at != null){ draw(opts.at); return { stop(){}, draw }; }
  const t0 = performance.now() - 1e4, tick = now => { if(!live) return; requestAnimationFrame(tick); const gap = now - last; if(gap < 1000 / fps - 3) return; last = now;
    /* a screen that cannot keep up gets fewer frames instead of a sluggish page */
    if(gap < 2000){ seen++; if(gap > 1900 / fps) slow++; if(seen >= 90){ if(slow > 60 && fps > 4) fps = Math.max(4, fps / 2); seen = slow = 0; } } drawn++; draw((now - t0) / 1000); }; draw(10); requestAnimationFrame(tick);
  return { stop(){ live = false; const x = gl.getExtension("WEBGL_lose_context"); if(x) x.loseContext(); } };
};
})();
