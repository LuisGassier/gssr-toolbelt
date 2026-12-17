/** GLSL compartido: ruido, cielo (también sirve de reflejo y niebla) y materiales de hielo, nieve y roca. */

export const noise = /* glsl */ `
float hash13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash13(i), hash13(i+vec3(1,0,0)), f.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), f.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p*=2.03; a*=.5; } return s; }
`;

/** uDawn 0 = noche azul, 1 = amanecer sobre el volcán. */
export const sky = /* glsl */ `
uniform float uDawn;
uniform vec3 uSunDir;
vec3 srgb(float r, float g, float b){ return pow(vec3(r,g,b)/255., vec3(2.2)); }
vec3 skyColor(vec3 d){
  float h = clamp(d.y, -.1, 1.);
  vec3 zen = mix(srgb(3.,10.,28.), srgb(46.,92.,150.), uDawn);
  vec3 mid = mix(srgb(18.,44.,86.), srgb(132.,166.,206.), uDawn);
  vec3 hor = mix(srgb(70.,108.,150.), srgb(247.,190.,160.), uDawn);
  vec3 c = mix(hor, mid, smoothstep(0., .2, h));
  c = mix(c, zen, smoothstep(.14, .7, h));
  float s = max(dot(d, uSunDir), 0.);
  c += srgb(255.,150.,120.) * pow(s, 6.) * (.08 + .7*uDawn) * (1.-smoothstep(0.,.55,h));
  c += srgb(255.,225.,190.) * (pow(s, 900.)*2.2 + pow(s, 60.)*.35) * uDawn;
  return c;
}
`;

export const lighting = /* glsl */ `
uniform vec3 uLampPos;
uniform float uLamp;
uniform float uTime;
vec3 lampColor(){ return vec3(1., .42, .11); }
vec3 keyDir(){ return normalize(mix(vec3(-.45,.7,.55), vec3(.35,.38,-.6)+vec3(0.,0.,.9)*(1.-uDawn), uDawn)); }
vec3 keyColor(){ return mix(vec3(.30,.46,.78), vec3(1.0,.6,.42), uDawn); }
vec3 ambient(vec3 n){ return mix(vec3(.030,.055,.11), mix(vec3(.075,.14,.26), vec3(.19,.27,.45), uDawn), n.y*.5+.5) * (1. + uDawn*.2); }
vec3 applyFog(vec3 c, vec3 wp){
  vec3 v = wp - cameraPosition; float dist = length(v);
  float f = 1. - exp(-pow(dist*.0062, 1.6));
  vec3 d = normalize(vec3(v.x, max(v.y,0.)*.35 + .015*dist*0., v.z));
  return mix(c, skyColor(d), clamp(f,0.,.94));
}
`;

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }
`;
export const skyFrag = /* glsl */ `
varying vec3 vDir;
uniform float uTime;
${noise}
${sky}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  vec3 q = d*260.; vec3 cell = floor(q);
  float st = step(.986, hash13(cell)) * smoothstep(.45, .0, length(fract(q)-.5));
  float tw = .65 + .35*sin(uTime*1.7 + hash13(cell+7.)*30.);
  c += vec3(.8,.9,1.) * st * tw * (1.-uDawn) * smoothstep(.02,.25,d.y) * 1.3;
  float cl = fbm(vec3(d.xz/(d.y+.18)*1.6, uTime*.008));
  c = mix(c, mix(vec3(.05,.085,.15), vec3(.82,.46,.40), uDawn), smoothstep(.52,.85,cl) * smoothstep(.0,.1,d.y) * smoothstep(.5,.12,d.y) * .55);
  gl_FragColor = vec4(c,1.);
}
`;

/** Hielo tallado. aEdge = 1 en los cantos (más delgados: dejan pasar más luz de la lámpara). */
export const iceVert = /* glsl */ `
attribute float aEdge;
varying float vEdge;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
void main(){
  vEdge = aEdge; vLocal = position;
  vec4 w = modelMatrix * vec4(position,1.);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const iceFrag = /* glsl */ `
varying float vEdge;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
uniform float uSeed;
uniform float uFlash;
uniform float uThaw;
uniform float uClear;
uniform float uGlow;
uniform float uAmber;
${noise}
${sky}
${lighting}
void main(){
  float edge = clamp(vEdge, 0., 1.);
  vec3 p = vLocal*1. + uSeed*17.3;
  float melt = vnoise(vLocal*2.4 + uSeed) * .75 + vnoise(vLocal*7.) * .25;
  float cut = uThaw * 1.15 - .05;
  if (uThaw > 0. && melt < cut) discard;

  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
  float e = .09;
  float n0 = fbm(p*3.2);
  vec3 g = vec3(fbm((p+vec3(e,0,0))*3.2)-n0, fbm((p+vec3(0,e,0))*3.2)-n0, fbm((p+vec3(0,0,e))*3.2)-n0)/e;
  N = normalize(N - g*.22);

  vec3 L = keyDir();
  float wrap = clamp((dot(N,L)+.45)/1.45, 0., 1.);
  float fres = pow(1. - clamp(dot(N,V),0.,1.), 4.);

  // interior del bloque: burbujas y fracturas con paralaje
  vec3 deep = p - V*.28;
  float cracks = pow(1. - abs(vnoise(deep*2.1)*2.-1.), 14.);
  float bubbles = smoothstep(.78, .92, vnoise(deep*11.));
  float frost = smoothstep(.42, .78, fbm(p*1.7));

  vec3 body = mix(vec3(.055,.17,.30), vec3(.46,.68,.82), frost*.8 + edge*.25);
  vec3 c = body * (ambient(N)*2.4 + keyColor()*wrap);
  c += skyColor(reflect(-V,N)) * (.04 + fres*.9);
  c += vec3(.55,.8,.95) * (cracks*.14 + bubbles*.08) * (.35 + wrap);
  c += keyColor() * pow(max(dot(reflect(-L,N),V),0.), 70.) * .9;
  c += vec3(.7,.85,1.) * step(.9965, hash13(floor(p*70. + V*3.))) * wrap * 1.6;

  // lámpara: ilumina el interior y atraviesa los cantos hacia fuera
  vec3 toL = uLampPos - vWorld; float d = length(toL); toL /= d;
  float att = uLamp / (1. + d*d*.14);
  float inner = max(dot(N, toL), 0.);
  // dentro del domo no entra el cielo: la única luz es la lámpara
  float indoor = step(length(vWorld), 2.92) * step(.05, inner);
  c *= 1. - indoor*.5;
  float outer = max(dot(N, -toL), 0.) * step(d, 5.2);
  float low = smoothstep(2.7, .1, vWorld.y);
  vec3 warm = lampColor() * mix(vec3(1.), body*2.1, .65) * inner * att;
  c += warm * mix(1.15, .12 + 1.5*low*low*low, indoor);
  // de noche el hielo deja pasar un azul frío por los cantos
  c += vec3(.07,.24,.55) * indoor * (.2 + edge*edge*.9 + cracks*.5);
  float through = (.035 + pow(edge, 2.2)*1.0 + (1.-frost)*.05) * uGlow;
  c += lampColor() * outer * att * through * 1.5;

  // destello al asentarse
  c += vec3(.55,.8,1.) * uFlash * (.15 + edge*1.6);
  c += lampColor() * uAmber * (.22 + edge*1.5);

  float alpha = 1.;
  if (uClear > 0.) alpha = clamp(.20 + fres*.75 + frost*.34 + edge*.34 + cracks*.2, 0., .94);
  if (uThaw > 0.) c += lampColor() * smoothstep(.07, .0, melt - cut) * 3.;
  c = applyFog(c, vWorld);
  gl_FragColor = vec4(c, alpha);
}
`;

export const groundVert = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
void main(){
  vec4 w = modelMatrix * vec4(position,1.);
  vWorld = w.xyz; vNormalW = normalize(mat3(modelMatrix)*normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const snowFrag = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
uniform vec4 uShadow[4];
${noise}
${sky}
${lighting}
void main(){
  vec3 V = normalize(cameraPosition - vWorld);
  float dist = length(cameraPosition - vWorld);
  vec3 p = vec3(vWorld.x, 0., vWorld.z);
  vec2 g = vec2(0.);
  float e = .08;
  vec3 s = vec3(p.x*1.1 + fbm(p*.3)*3., 0., p.z*2.6);
  float a = fbm(s), b = fbm(s+vec3(e*1.1,0,0)), c2 = fbm(s+vec3(0,0,e*2.6));
  g = vec2(b-a, c2-a)/e;
  float fade = 1. - smoothstep(8., 45., dist);
  vec3 N = normalize(vNormalW - vec3(g.x,0.,g.y)*.11*fade);
  vec3 L = keyDir();
  float diff = max(dot(N,L),0.);
  vec3 base = vec3(.72,.80,.90);
  vec3 c = base * (ambient(N)*1.5 + keyColor()*diff*.75);
  float sp = step(.985, hash13(floor(vWorld*38.))) * fade * (.4 + .6*sin(uTime*2. + hash13(floor(vWorld*38.)+3.)*40. + V.x*30.));
  c += keyColor() * max(sp,0.) * 1.1;

  float shade = 1.;
  for (int i=0;i<4;i++){ float r = uShadow[i].z; if (r > 0.) shade *= 1. - uShadow[i].w * (1. - smoothstep(r*.72, r*1.5, length(vWorld.xz - uShadow[i].xy))); }
  c *= shade;

  // luz que se derrama por la puerta (+z) y por el piso interior
  float r = length(vWorld.xz);
  float spill = smoothstep(.55, .0, abs(vWorld.x)/(max(vWorld.z-2.6,0.)*.55+.9)) * step(2.6, vWorld.z) * exp(-max(vWorld.z-2.6,0.)*.42);
  float floorGlow = (1.-smoothstep(1.2, 3.1, r)) * (.35 + .65/(1.+dot(vWorld.xz,vWorld.xz)*.7));
  c += lampColor() * uLamp * (spill*.55 + floorGlow*.42) * base;
  c += lampColor() * uLamp * .05 * exp(-max(r-3.,0.)*.9) * step(3., r);

  c = applyFog(c, vWorld);
  gl_FragColor = vec4(c,1.);
}
`;

export const rockFrag = /* glsl */ `
varying vec3 vWorld;
varying vec3 vNormalW;
uniform float uBase;
uniform float uPeak;
${noise}
${sky}
${lighting}
void main(){
  vec3 N = normalize(vNormalW);
  float h = clamp((vWorld.y - uBase)/(uPeak - uBase), 0., 1.);
  float n = fbm(vWorld*.16);
  float fine = fbm(vWorld*.9);
  float snow = smoothstep(.34, .62, h + (n-.5)*.75 + (fine-.5)*.28 + (N.y-.7)*.35);
  vec3 rock = mix(vec3(.018,.028,.055), vec3(.09,.075,.09), uDawn) * (.6 + fine*.9);
  vec3 alb = mix(rock, vec3(.66,.75,.86), snow);
  vec3 L = normalize(mix(vec3(-.6,.55,.55), vec3(.75,.35,.45), uDawn));
  float diff = max(dot(N,L),0.);
  vec3 key = mix(vec3(.20,.34,.62), vec3(1.35,.62,.55), uDawn);
  vec3 c = alb * (ambient(N)*1.3 + key*diff);
  vec3 v = vWorld - cameraPosition;
  vec3 hz = skyColor(normalize(vec3(v.x, v.y*.5, v.z)));
  c = mix(c, hz, .22 + .5*(1.-smoothstep(0.,.42,h)));
  gl_FragColor = vec4(c,1.);
}
`;

export const snowfallVert = /* glsl */ `
attribute float aSize;
uniform float uTime;
uniform float uScale;
varying float vA;
void main(){
  vec3 p = position;
  vec3 box = vec3(30., 14., 30.);
  p.y -= uTime * (.35 + aSize*.35);
  p.x += sin(uTime*.4 + position.z) * .5 + uTime*.18;
  vec3 c = cameraPosition;
  p = mod(p - c + box*.5, box) - box*.5 + c;
  vec4 mv = viewMatrix * vec4(p,1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(aSize * uScale / -mv.z, 14.);
  vA = smoothstep(.6, 2.5, -mv.z) * (1. - smoothstep(9., 15., -mv.z));
}
`;
export const snowfallFrag = /* glsl */ `
varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(vec3(.82,.9,1.), smoothstep(.5,.05,d) * vA * .75);
}
`;

export const flameFrag = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
${noise}
void main(){
  vec2 p = vUv - vec2(.5, .2);
  float n = fbm(vec3(p*5. - vec2(0., uTime*2.2), uTime*.5));
  p.x += (n-.5)*.16*smoothstep(0.,.5,p.y);
  float d = length(vec2(p.x*(2.4 + p.y*5.), p.y*1.35 - .08));
  float f = smoothstep(.42,.02,d);
  vec3 c = mix(vec3(1.,.25,.03), vec3(1.,.82,.45), f) * f * 3.2;
  c += vec3(1.,.38,.08) * smoothstep(.55,.0,length(vUv-vec2(.5,.35))) * .35;
  gl_FragColor = vec4(c, clamp(f + .25*smoothstep(.55,.0,length(vUv-vec2(.5,.35))),0.,1.));
}
`;

export const plumeFrag = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
${noise}
${sky}
void main(){
  vec2 p = vUv;
  float x = p.x - .12 - p.y*p.y*.55;
  float n = fbm(vec3(p.x*4. - uTime*.03, p.y*5. - uTime*.11, uTime*.02));
  float w = .04 + p.y*.22;
  float a = smoothstep(w, 0., abs(x + (n-.5)*.28)) * smoothstep(1., .45, p.y) * smoothstep(0., .06, p.y) * smoothstep(.25,.7,n);
  vec3 c = mix(vec3(.12,.19,.32), vec3(.86,.55,.50), uDawn);
  gl_FragColor = vec4(c, a*.85);
}
`;

export const uvVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }
`;

/** Escarcha que crece desde los bordes: la transición entre capítulos. */
export const frostShader = {
  uniforms: { tDiffuse: { value: null }, uFrost: { value: 0 }, uAspect: { value: 1 } },
  vertexShader: uvVert,
  fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D tDiffuse;
    uniform float uFrost;
    uniform float uAspect;
    ${noise}
    vec2 voro(vec2 p){
      vec2 i = floor(p), f = fract(p); float m = 8., m2 = 8.;
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
        vec2 g = vec2(x,y); vec2 o = vec2(hash13(vec3(i+g,1.)), hash13(vec3(i+g,2.)));
        float d = length(g+o-f); if(d<m){ m2=m; m=d; } else if(d<m2) m2=d;
      }
      return vec2(m, m2-m);
    }
    void main(){
      vec2 p = (vUv - .5) * vec2(uAspect, 1.);
      vec2 cr = voro(p*11. + fbm(vec3(p*6.,0.))*1.6);
      float n = fbm(vec3(p*3.5, .3));
      float edge = length((vUv-.5)*2.) / 1.414;
      float a = smoothstep(.0, .42, uFrost*1.85 - (1.-edge) - (n-.5)*.9 - cr.x*.18);
      a *= smoothstep(0., .06, uFrost);
      vec2 uv = vUv + (n-.5)*.05*a + (cr.x-.5)*.02*a;
      vec3 col = texture2D(tDiffuse, uv).rgb;
      vec3 ice = mix(vec3(.30,.48,.68), vec3(.80,.90,.98), n + cr.x*.3);
      ice += vec3(.35) * smoothstep(.07, .0, cr.y);
      col = mix(col, ice, a*(.78 + .22*smoothstep(.55,1.,uFrost)));
      float v = smoothstep(1.25, .35, length((vUv-.5)*vec2(1.05,1.15))*1.6);
      col *= mix(.84, 1., v);
      gl_FragColor = vec4(col, 1.);
    }
  `,
};
