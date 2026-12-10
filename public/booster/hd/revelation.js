/* ZENKAI 2027 — Révélation HD.
   Une seule scène WebGL : la carte en grand (78 % de la hauteur), un fond « nuit nacrée », des faisceaux derrière la carte,
   de la poussière en profondeur, puis une post-production de cinéma (bloom, onde de choc, aberration chromatique, grain).
   La rareté se lit à la lumière et à la matière, jamais à des dessins posés par-dessus :
   ÉCLAT  un retournement net, un reflet qui balaie la face
   PRISME la lumière blanche frappe la tranche et se décompose en spectre
   SPECTRE le dos se consume depuis les bords, braises violettes
   MIRAGE l'air tremble, des doubles colorés se séparent puis se referment
   ZENKAI un filet d'or fait le tour de la carte, le dos se fissure, noir total, le dos éclate en morceaux vers la caméra */
import * as THREE from "three";
import { EffectComposer } from "./vendor/postprocessing/EffectComposer.js";
import { RenderPass } from "./vendor/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./vendor/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "./vendor/postprocessing/ShaderPass.js";
import { OutputPass } from "./vendor/postprocessing/OutputPass.js";

const gsap = window.gsap;
const A = window.ZKA || new Proxy({}, { get: () => () => {} });
const REDUIT = matchMedia("(prefers-reduced-motion: reduce)").matches;

const CH = 2.0, CW = CH * 600 / 838;            // la carte, en unités de scène
const COULEUR = {                                // lumière propre à chaque rareté (linéaire, > 1 = elle brille)
  eclat: [1.0, 0.92, 0.78], prisme: [1.0, 1.0, 1.0], spectre: [0.55, 0.35, 1.0], mirage: [0.85, 0.75, 1.0], zenkai: [1.0, 0.72, 0.28],
};

const GLSL = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 hash2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 spectre(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.67)));}
`;

/* ---------- le fond : nuit nacrée, reflets iridescents très lents */
const FOND = new THREE.ShaderMaterial({
  depthWrite: false, depthTest: false,
  uniforms: { uT: { value: 0 }, uDim: { value: 0 }, uTint: { value: new THREE.Color(0.35, 0.25, 0.6) }, uAsp: { value: 1 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.9999,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform float uT,uDim,uAsp;uniform vec3 uTint;
void main(){
 vec2 p=(vUv-.5)*vec2(uAsp,1.);
 float r=length(p*vec2(.8,1.));
 vec3 base=mix(vec3(.05,.04,.09),vec3(.012,.01,.02),smoothstep(.1,.95,r));
 float n=fbm(p*1.6+vec2(uT*.02,-uT*.015));
 vec3 iri=spectre(n*1.4+uT*.01+p.x*.2)*.08;
 vec3 col=base+uTint*.22*smoothstep(.75,.0,r)+iri*smoothstep(.9,.2,r);
 col*=1.-uDim;
 gl_FragColor=vec4(col,1.);
}`,
});

/* ---------- les faisceaux derrière la carte */
const RAYONS = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uA: { value: 0 }, uCol: { value: new THREE.Color(1, .8, .5) }, uSpec: { value: 0 }, uTourne: { value: 0 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform float uT,uA,uSpec,uTourne;uniform vec3 uCol;
void main(){
 vec2 p=vUv-.5;float r=length(p);float a=atan(p.y,p.x)+uTourne;
 float f=fbm(vec2(a*3.2,uT*.25))*.7+fbm(vec2(a*9.,uT*.4))*.5;
 float rays=pow(clamp(f,0.,1.),3.2)*1.5;
 float fall=smoothstep(.46,.1,r);
 vec3 c=mix(uCol,mix(spectre(a*.159+.1),vec3(1.),.35)*.9,uSpec);
 gl_FragColor=vec4(c*rays*fall*uA+c*smoothstep(.2,.0,r)*uA*.25,1.);
}`,
});

/* ---------- la face */
const FACE = () => new THREE.ShaderMaterial({
  transparent: true,
  uniforms: { uMap: { value: null }, uT: { value: 0 }, uHolo: { value: 0.22 }, uSweep: { value: -1 }, uChaud: { value: 0 }, uTilt: { value: new THREE.Vector2() },
    uSpec: { value: 0 }, uCol: { value: new THREE.Color(1, 1, 1) }, uFlou: { value: 0 },
    uSp: { value: 0 }, uSpMode: { value: 0 }, uTx: { value: new THREE.Vector2(1 / 600, 1 / 838) } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform sampler2D uMap;uniform float uT,uHolo,uSweep,uChaud,uSpec,uFlou,uSp,uSpMode;uniform vec2 uTilt,uTx;uniform vec3 uCol;
float lum(vec2 p){return dot(texture2D(uMap,p).rgb,vec3(.3,.59,.11));}
float traits(vec2 p){vec2 e=uTx*1.3;
 float gx=lum(p+vec2(e.x,0.))-lum(p-vec2(e.x,0.)),gy=lum(p+vec2(0.,e.y))-lum(p-vec2(0.,e.y));
 return smoothstep(.06,.28,length(vec2(gx,gy)));}
vec3 papier(vec2 p){return vec3(.8,.78,.74)*(.93+.07*vnoise(p*vec2(420.,90.)))*(.97+.03*fbm(p*14.));}
void main(){
 vec2 uv=vUv;
 vec2 q=(uv-.5)*vec2(${(CW / CH).toFixed(4)},1.);
 float d=sdRB(q,vec2(${(CW / CH / 2).toFixed(4)},.5),.035);
 if(d>0.)discard;
 vec4 c=texture2D(uMap,uv);
 // netteté : les cartes font 600 px de large, on rend les contours plus francs
 vec3 flou=(texture2D(uMap,uv+vec2(uTx.x,0.)).rgb+texture2D(uMap,uv-vec2(uTx.x,0.)).rgb+texture2D(uMap,uv+vec2(0.,uTx.y)).rgb+texture2D(uMap,uv-vec2(0.,uTx.y)).rgb)*.25;
 c.rgb=clamp(c.rgb+(c.rgb-flou)*.45,0.,1.);
 if(uFlou>0.){vec4 s=vec4(0.);for(int i=0;i<8;i++){float a=float(i)*.785;s+=texture2D(uMap,uv+vec2(cos(a),sin(a))*uFlou*.012);}c=mix(c,s/8.,min(1.,uFlou*1.5));}
 // les spécialités : la face apparaît d'abord dans l'état de sa technique, puis se résout (uSp de 1 à 0)
 float k=uSp;int sp=int(uSpMode+.5);
 if(sp>0&&k>.001){
  if(sp==1){ // GENGA : le dessin clé au crayon, la couleur monte depuis le bas
   vec3 cr=papier(uv)*(1.-traits(uv)*.85);
   float w=(1.-uv.y)*.85+fbm(uv*5.)*.3;
   float m=smoothstep(k*1.15-.1,k*1.15,w);
   c.rgb=mix(cr,c.rgb,m)+vec3(1.,.85,.55)*exp(-pow((w-k*1.15+.05)*30.,2.))*.9*step(.02,k);
  }else if(sp==2){ // SAKUGA : flou de mouvement vers le centre et images en négatif, comme une image d'impact
   vec3 s=vec3(0.);vec2 dir=(uv-vec2(.5,.48));for(int i=0;i<8;i++)s+=texture2D(uMap,uv-dir*float(i)*.012*k).rgb;
   c.rgb=mix(c.rgb,s/8.,k);
   float f=step(.5,fract(k*5.5))*step(.3,k);c.rgb=mix(c.rgb,vec3(1.)-c.rgb,f*.92);
  }else if(sp==3){ // CELLULOID : le cellulo posé sur une table lumineuse, projecteur qui vacille, rayures de pellicule
   vec3 cal=texture2D(uMap,uv+vec2(.025,-.012)*k).rgb;
   c.rgb=mix(c.rgb,c.rgb*1.35+vec3(.22,.18,.1)+cal*.25,k)*(1.-k*.12*step(.5,fract(uT*13.)));
   float ray=step(.988,hash(vec2(floor(uv.x*260.),floor(uT*24.))));c.rgb+=vec3(.9,.85,.7)*ray*k*.6;
  }else if(sp==4){ // SUMI : l'encre se répand dans le papier et révèle l'image
   float b=fbm(uv*3.2+3.)*.75+(1.-length((uv-vec2(.5,.45))*vec2(1.3,1.)))*.55;
   float m=smoothstep(k-.03,k+.03,b);
   float bord=exp(-pow((b-k)*22.,2.))*step(.02,k);
   c.rgb=mix(papier(uv),c.rgb,m)*(1.-bord*.85);
  }else if(sp==5){ // HANGA : l'estampe, une plaque de couleur après l'autre, d'abord décalées puis calées
   float o=k*.045;
   vec3 pl=vec3(texture2D(uMap,uv+vec2(o,-o*.4)).r,texture2D(uMap,uv+vec2(-o*.8,o*.5)).g,texture2D(uMap,uv+vec2(o*.2,o)).b);
   pl=mix(pl,floor(pl*4.+.5)/4.,smoothstep(.15,.6,k));
   vec3 pa=papier(uv);
   vec3 r=vec3(k<.85?pl.r:pa.r,k<.6?pl.g:pa.g,k<.35?pl.b:pa.b);
   c.rgb=mix(c.rgb,r*(.9+.1*vnoise(uv*vec2(60.,300.))),smoothstep(0.,.12,k));
  }else if(sp==6){ // REIATSU : la pression spirituelle fait vibrer la face, des veines de lumière la traversent
   float v=pow(fbm(uv*vec2(5.,9.)+vec2(0.,-uT*1.6)),3.);
   c.rgb+=uCol*v*k*3.;c.rgb*=1.-k*.25;
  }else if(sp==7){ // EKONTE : le storyboard, trois cases au crayon qui passent en couleur l'une après l'autre
   float cs=2.-floor(uv.y*3.);float f=fract(uv.y*3.);
   float vue=step(cs/3.,1.-k*1.02);
   vec3 cr=papier(uv)*(1.-traits(uv)*.8);
   float cadre=max(smoothstep(.015,.0,f),smoothstep(.985,1.,f));cadre=max(cadre,smoothstep(.02,.0,min(uv.x,1.-uv.x)));
   c.rgb=mix(cr*(1.-cadre*.85),c.rgb*(1.-cadre*.5*k),vue);
  }
 }
 float lum=dot(c.rgb,vec3(.3,.59,.11));
 // feuille holo : la teinte dépend de l'angle de la carte
 float hh=fract(uv.x*.7+uv.y*.5+uTilt.x*.9-uTilt.y*.6+uT*.02);vec3 rb=mix(mix(vec3(1.,.55,.85),vec3(.5,.85,1.),smoothstep(0.,.5,hh)),vec3(1.,.85,.5),smoothstep(.5,1.,hh));
 float bande=.5+.5*sin((uv.x*1.3+uv.y*.9+uTilt.x*2.)*9.);
 c.rgb+=rb*uHolo*pow(bande,3.)*.32*(.25+lum);
 // le reflet qui balaie la face
 float s=(uv.x+(1.-uv.y)*.55)-uSweep*1.9+.3;
 c.rgb+=mix(vec3(1.,.97,.9),spectre(uv.y+uT*.1)*1.2,uSpec)*exp(-s*s*90.)*.7;
 // chaleur : la carte sort blanche de lumière puis refroidit
 float ch=uChaud*(1.-step(.5,uSpMode)*uSp*.85);
 c.rgb=c.rgb*(1.+ch*2.2)+uCol*ch*.9;
 // liseré lumineux le long du bord
 c.rgb+=uCol*smoothstep(-.012,0.,d)*(.25+uChaud*2.);
 gl_FragColor=vec4(c.rgb,1.);
}`,
});

/* ---------- le dos : filet d'or, fissures, combustion */
const DOS = () => new THREE.ShaderMaterial({
  transparent: true,
  uniforms: { uMap: { value: null }, uT: { value: 0 }, uFilet: { value: 0 }, uFissure: { value: 0 }, uBrule: { value: 0 }, uLueur: { value: 0 },
    uCol: { value: new THREE.Color(1, .72, .28) }, uTilt: { value: new THREE.Vector2() } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform sampler2D uMap;uniform float uT,uFilet,uFissure,uBrule,uLueur;uniform vec3 uCol;uniform vec2 uTilt;
float voro(vec2 p){vec2 i=floor(p),f=fract(p);float m1=8.,m2=8.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=hash2(i+g);float d=length(g+o-f);if(d<m1){m2=m1;m1=d;}else if(d<m2)m2=d;}
 return m2-m1;}
void main(){
 vec2 uv=vUv;const float ASP=${(CW / CH).toFixed(4)};
 vec2 q=(uv-.5)*vec2(ASP,1.);
 float d=sdRB(q,vec2(ASP/2.,.5),.035);
 if(d>0.)discard;
 vec4 c=texture2D(uMap,uv);
 vec3 rb=spectre(uv.x*.6+uv.y*.4+uTilt.x*.8+uT*.03);
 c.rgb+=rb*.08;
 vec3 em=vec3(0.);
 // filet d'or : il part du haut et fait le tour de la carte
 float s=fract(atan(q.x,-q.y*ASP)/6.2831+.5);
 float bord=exp(-pow((d+.008)*160.,2.));
 float tete=exp(-pow((s-uFilet)*28.,2.))*step(.001,uFilet)*step(uFilet,.999);
 em+=uCol*bord*(step(s,uFilet)*.9+tete*4.);
 // fissures : elles partent du centre et gagnent les bords
 float r=length(q*vec2(1.,.9));
 float v=voro(q*11.+fbm(q*3.5)*1.6);
 float front=uFissure*.85-r;
 float fis=smoothstep(.035,.0,v)*smoothstep(-.02,.06,front);
 em+=uCol*fis*(1.6+uFissure*2.4);
 em+=uCol*smoothstep(.1,.0,v)*smoothstep(-.1,.1,front)*.12*uFissure;
 c.rgb*=1.-min(uFissure,1.)*.7;
 // lueur derrière la carte qui traverse le dos
 em+=uCol*uLueur*.45*smoothstep(.55,.0,r);
 // combustion depuis les bords (Spectre)
 if(uBrule>0.){
  float n=fbm(uv*4.5+uT*.05);
  float m=clamp(-d*3.2,0.,1.)*.62+n*.5;
  float k=uBrule*1.15;
  if(m<k-.02)discard;
  float braise=smoothstep(.09,.0,m-k);
  em+=mix(vec3(.6,.3,1.),vec3(.4,.95,1.),n)*braise*2.6;
  c.rgb*=1.-braise*.7;
 }
 gl_FragColor=vec4(c.rgb+em,1.);
}`,
});

/* ---------- l'aura autour de la carte (Reiatsu) */
const AURA = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uT: { value: 0 }, uA: { value: 0 }, uCol: { value: new THREE.Color(.6, .7, 1) } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform float uT,uA;uniform vec3 uCol;
void main(){vec2 q=(vUv-.5)*vec2(${(CW * 1.6).toFixed(3)},${(CH * 1.45).toFixed(3)});
 float d=sdRB(q,vec2(${(CW / 2).toFixed(3)},${(CH / 2).toFixed(3)}),.07);
 float n=fbm(vec2(q.x*3.,q.y*2.-uT*2.6))*.8+fbm(vec2(q.x*7.,q.y*5.-uT*4.))*.4;
 float f=exp(-max(d,0.)*(5.-n*3.))*smoothstep(-.02,.02,d)*n*(.6+.4*smoothstep(-1.,1.,q.y));
 float bordP=smoothstep(0.,.18,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
 gl_FragColor=vec4(uCol*f*uA*2.2*bordP,1.);}`,
});

/* ---------- les éclats du dos (Zenkai) */
function eclats(tex) {
  const nx = 9, ny = 13, pts = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const bord = i === 0 || j === 0 || i === nx || j === ny;
    pts.push([i / nx + (bord ? 0 : (Math.random() - .5) * .07), j / ny + (bord ? 0 : (Math.random() - .5) * .05)]);
  }
  const P = (i, j) => pts[j * (nx + 1) + i];
  const pos = [], uv = [], cen = [], rnd = [];
  const tri = (a, b, c) => {
    const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, R = [Math.random(), Math.random(), Math.random()];
    for (const v of [a, b, c]) { pos.push((v[0] - .5) * CW, (v[1] - .5) * CH, 0); uv.push(v[0], v[1]); cen.push((cx - .5) * CW, (cy - .5) * CH, 0); rnd.push(...R); }
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    if ((i + j) % 2) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aCen", new THREE.Float32BufferAttribute(cen, 3));
  g.setAttribute("aRnd", new THREE.Float32BufferAttribute(rnd, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { uMap: { value: tex }, uK: { value: 0 }, uCol: { value: new THREE.Color(1, .72, .28) } },
    vertexShader: `attribute vec3 aCen,aRnd;uniform float uK;varying vec2 vUv;varying float vA,vL;
mat3 rot(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),o=1.-c;
 return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}
void main(){vUv=uv;
 float dl=length(aCen.xy)*.12+aRnd.x*.08;
 float k=clamp((uK-dl)/(1.-dl),0.,1.);
 float e=1.-pow(1.-k,3.);
 vec3 dir=normalize(vec3(aCen.xy*1.5+(aRnd.yz-.5)*.9,1.1+aRnd.x*1.4));
 vec3 p=rot(aRnd-.5+vec3(.01),e*(3.+aRnd.y*7.))*(position-aCen);
 p+=aCen+dir*e*(2.2+aRnd.z*2.6);
 vA=1.-smoothstep(.45,1.,k);vL=1.-smoothstep(0.,.35,k);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 vUv;varying float vA,vL;uniform sampler2D uMap;uniform vec3 uCol;
void main(){vec4 c=texture2D(uMap,vUv);gl_FragColor=vec4(c.rgb*(1.+vL)+uCol*(.25+vL*3.),vA);}`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.visible = false; mesh.frustumCulled = false;
  return mesh;
}

/* ---------- poussière en profondeur */
function poussiere(n = 700) {
  const g = new THREE.BufferGeometry(), p = [], v = [], r = [];
  for (let i = 0; i < n; i++) {
    p.push((Math.random() - .5) * 9, (Math.random() - .5) * 6, -3 + Math.random() * 6);
    const a = Math.random() * 6.283, z = Math.random() * 2 - 1, s = Math.sqrt(1 - z * z);
    v.push(Math.cos(a) * s, Math.sin(a) * s, Math.abs(z) + .3);
    r.push(Math.random());
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("aV", new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute("aR", new THREE.Float32BufferAttribute(r, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uA: { value: .5 }, uB: { value: 0 }, uCol: { value: new THREE.Color(1, .85, .6) }, uMonte: { value: 0 }, uPx: { value: 1 } },
    vertexShader: `attribute vec3 aV;attribute float aR;uniform float uT,uB,uMonte,uPx;varying float vA;
void main(){vec3 p=position;
 p.x+=sin(uT*.2+aR*30.)*.15;p.y+=mod(uT*(.04+aR*.06)*(1.+uMonte*6.)+aR*6.,6.)-3.;
 vec3 q=vec3(0.,0.,.2)+aV*uB*(2.5+aR*4.);
 p=mix(p,q,clamp(uB*1.2,0.,1.)*step(.55,aR));
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_PointSize=(1.+aR*3.5)*uPx*(6./-mv.z);
 vA=(.25+aR*.75)*(.5+.5*sin(uT*1.3+aR*40.));
 gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform float uA;uniform vec3 uCol;varying float vA;
void main(){vec2 c=gl_PointCoord-.5;float d=length(c);gl_FragColor=vec4(uCol*vA*uA*smoothstep(.5,.0,d)*2.,1.);}`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false;
  return pts;
}

/* ---------- post-production finale : onde de choc, brume de chaleur, aberration, grain, vignette */
const FINAL = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uChroma: { value: .0015 }, uOndeR: { value: 0 }, uOndeA: { value: 0 }, uBrume: { value: 0 },
    uGrain: { value: .045 }, uVig: { value: .9 }, uExpo: { value: 1 }, uVitesse: { value: 0 }, uAsp: { value: 1 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, .95, .85) } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `${GLSL}varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uT,uChroma,uOndeR,uOndeA,uBrume,uGrain,uVig,uAsp,uFlash,uExpo,uVitesse;uniform vec3 uFlashCol;
void main(){
 vec2 uv=vUv;vec2 d=(uv-.5)*vec2(uAsp,1.);float r=length(d);
 float o=uOndeA*exp(-pow((r-uOndeR)*9.,2.));
 uv-=normalize(d+1e-5)/vec2(uAsp,1.)*o*.05;
 if(uBrume>0.){uv+=(vec2(fbm(uv*6.+vec2(0.,uT*1.4)),fbm(uv*6.+vec2(5.,uT*1.2)))-.5)*.018*uBrume;}
 vec2 off=(uv-.5)*(uChroma+o*.02+uBrume*.006);
 vec3 c=vec3(texture2D(tDiffuse,uv+off).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-off).b);
 c=c*uExpo+uFlashCol*uFlash;
 if(uVitesse>0.){float a=atan(d.y,d.x);float l=smoothstep(.72,1.,hash(vec2(floor(a*70.),floor(uT*18.))))*smoothstep(.28,.75,r);c=mix(c,vec3(1.),l*uVitesse*.85);}
 c*=mix(1.,smoothstep(1.25,.25,r),uVig*.55);
 c+=(hash(vUv*vec2(1920.,1080.)+fract(uT)*91.)-.5)*uGrain;
 gl_FragColor=vec4(c,1.);
}`,
};

export class Revelation {
  constructor(canvas, ui = {}) {
    this.ui = ui; this.pause = !!ui.pause;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
    this.cam = { z: 5, dz: 0, x: 0, y: 0, secoue: 0, main: 1 };
    this.loader = new THREE.TextureLoader();

    const fond = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), FOND); fond.frustumCulled = false; fond.renderOrder = -10; this.scene.add(fond);
    this.rayons = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), RAYONS); this.rayons.position.z = -1.2; this.scene.add(this.rayons);
    this.poussiere = poussiere(innerWidth < 700 ? 380 : 700); this.scene.add(this.poussiere);

    this.carte = new THREE.Group(); this.scene.add(this.carte);
    this.aura = new THREE.Mesh(new THREE.PlaneGeometry(CW * 1.6, CH * 1.45), AURA); this.aura.position.z = -.06; this.carte.add(this.aura);
    this.pivot = new THREE.Group(); this.carte.add(this.pivot);
    const geo = new THREE.PlaneGeometry(CW, CH);
    this.face = new THREE.Mesh(geo, FACE()); this.face.rotation.y = Math.PI; this.face.position.z = -.004;
    this.dos = new THREE.Mesh(geo, DOS());
    this.pivot.add(this.face, this.dos);
    this.doubles = [0, 1, 2].map(i => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color().setHSL(i / 3 + .05, 1, .6) })); m.visible = false; this.carte.add(m); return m; });

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .35, .6, .96);
    this.composer.addPass(this.bloom);
    this.final = new ShaderPass(FINAL); this.composer.addPass(this.final);
    this.composer.addPass(new OutputPass());

    this.tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) { this.tilt.tx = (e.clientX / innerWidth - .5) * 2; this.tilt.ty = (e.clientY / innerHeight - .5) * 2; } });
    addEventListener("pointerup", e => { if (e.pointerType !== "mouse") { this.tilt.tx = 0; this.tilt.ty = 0; } });
    // téléphone Android : l'inclinaison du téléphone bouge la lumière (iOS demande une permission, on s'en passe)
    addEventListener("deviceorientation", e => { if (e.gamma == null) return; this.tilt.tx = Math.max(-1, Math.min(1, e.gamma / 30)); this.tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); });
    addEventListener("resize", () => this.taille()); this.taille();
    this.horloge = new THREE.Clock(); this.t = 0;
    // mode film (pour les captures) : l'horloge avance image par image
    this.film = new URLSearchParams(location.search).has("film");
    if (this.film) { gsap.ticker.remove(gsap.updateRoot); this.tg = 0; window.__image = (dt = 1 / 30) => { this.tg += dt; gsap.updateRoot(this.tg); this.image(dt); }; }
    else { const boucle = () => { this.image(); this.raf = requestAnimationFrame(boucle); }; boucle(); }
    this.dosTex = this.tex(new URL("../img/dos.webp", import.meta.url).href);
    this.dos.material.uniforms.uMap.value = this.dosTex;
    this.eclats = eclats(this.dosTex); this.pivot.add(this.eclats);
  }

  tex(src) { const t = this.loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }

  taille() {
    const w = innerWidth, h = innerHeight, asp = w / h;
    this.renderer.setSize(w, h, false); this.composer.setSize(w, h);
    this.bloom.resolution.set(w / 2, h / 2);
    this.camera.aspect = asp; this.camera.updateProjectionMatrix();
    const tan = Math.tan(THREE.MathUtils.degToRad(15));
    const dpr = this.renderer.getPixelRatio();
    const hMax = Math.min(asp < .75 ? .64 : .74, (838 * 1.7 / dpr) / h);          // au plus 1,7 fois sa taille réelle à l'écran
    const parH = (CH / hMax) / 2 / tan, parL = (CW / (asp < .75 ? .8 : .86)) / 2 / (tan * asp);
    this.cam.y = CH * (asp < .75 ? .11 : .07) * -1;   // la carte remonte un peu pour laisser la place au nom en bas
    this.cam.z = Math.max(parH, parL);
    FOND.uniforms.uAsp.value = asp; this.final.uniforms.uAsp.value = asp;
    this.poussiere.material.uniforms.uPx.value = this.renderer.getPixelRatio() * Math.min(1.4, h / 700);
  }

  image(pas) {
    if (this.pause && pas === undefined) { this.horloge.getDelta(); return; }
    const dt = pas ?? Math.min(this.horloge.getDelta(), .05); this.t += dt; const t = this.t;
    FOND.uniforms.uT.value = t; RAYONS.uniforms.uT.value = t; AURA.uniforms.uT.value = t; this.final.uniforms.uT.value = t;
    this.poussiere.material.uniforms.uT.value = t;
    this.face.material.uniforms.uT.value = t; this.dos.material.uniforms.uT.value = t;
    const T = this.tilt; T.x += (T.tx - T.x) * .06; T.y += (T.ty - T.y) * .06;
    const tv = new THREE.Vector2(T.x, T.y);
    this.face.material.uniforms.uTilt.value.copy(tv); this.dos.material.uniforms.uTilt.value.copy(tv);
    this.carte.rotation.y = T.x * .16 * this.cam.main; this.carte.rotation.x = T.y * .1 * this.cam.main;
    // caméra : légère respiration à la main + secousses
    const C = this.cam, s = C.secoue;
    this.camera.position.set(C.x + Math.sin(t * .7) * .015 * C.main + (Math.sin(t * 61.) ) * s * .015, C.y + Math.sin(t * .9 + 1) * .012 * C.main + (Math.sin(t * 47. + 2.)) * s * .015, C.z + C.dz);
    this.camera.lookAt(C.x * .5, C.y, 0);
    this.composer.render(dt);
  }

  /* ---- une carte arrive, dos visible */
  async charger(c) {
    this.c = c;
    const t = await new Promise(ok => { const x = this.loader.load(c.full, ok, undefined, ok); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; this._face = x; });
    this.face.material.uniforms.uMap.value = this._face;
    return t;
  }
  remettre() {
    const F = this.face.material.uniforms, D = this.dos.material.uniforms;
    Object.assign(this.pivot.rotation, { x: 0, y: 0, z: 0 }); this.pivot.position.set(0, 0, 0); this.pivot.scale.setScalar(1);
    this.carte.position.set(0, 0, 0);
    this.face.rotation.y = Math.PI; this.face.position.z = -.004; this.face.visible = true;
    this.dos.visible = true; this.eclats.visible = false; this.eclats.material.uniforms.uK.value = 0;
    F.uHolo.value = .22; F.uSweep.value = -1; F.uSp.value = 0; F.uSpMode.value = 0; F.uChaud.value = 0; F.uSpec.value = 0; F.uFlou.value = 0;
    D.uFilet.value = 0; D.uFissure.value = 0; D.uBrule.value = 0; D.uLueur.value = 0;
    RAYONS.uniforms.uA.value = 0; RAYONS.uniforms.uSpec.value = 0; FOND.uniforms.uDim.value = 0;
    Object.assign(this.final.uniforms, {}); const U = this.final.uniforms; U.uOndeA.value = 0; U.uBrume.value = 0; U.uFlash.value = 0; U.uChroma.value = .0015; U.uExpo.value = 1; U.uVitesse.value = 0; AURA.uniforms.uA.value = 0;
    this.bloom.strength = .35; this.cam.dz = 0; this.cam.secoue = 0; this.cam.main = 1;
    this.doubles.forEach(d => { d.visible = false; d.material.opacity = 0; d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); });
    const P = this.poussiere.material.uniforms; P.uB.value = 0; P.uMonte.value = 0; P.uA.value = .5;
  }
  arriver() {
    this.remettre();
    A.slide && A.slide();
    const tl = gsap.timeline();
    tl.fromTo(this.carte.position, { y: -3.2 }, { immediateRender: false, y: 0, duration: REDUIT ? .01 : 1.05, ease: "expo.out" }, 0)
      .fromTo(this.carte.rotation, { x: .9 }, { immediateRender: false, x: 0, duration: REDUIT ? .01 : 1.2, ease: "expo.out" }, 0);
    return tl;
  }
  partir() {
    const tl = gsap.timeline();
    A.slide && A.slide(true);
    tl.to(this.carte.position, { x: -3.4, y: -.4, duration: .55, ease: "power3.in" }, 0)
      .to(this.pivot.rotation, { z: .35, y: "-=.5", duration: .55, ease: "power3.in" }, 0)
      .to(RAYONS.uniforms.uA, { value: 0, duration: .4 }, 0)
      .to(FOND.uniforms.uDim, { value: 0, duration: .6 }, 0);
    return tl;
  }
  // à la fin de chaque révélation : la face regarde la caméra, le dos est rangé
  pose() { this.pivot.rotation.set(0, 0, 0); this.face.rotation.y = 0; this.face.position.z = .002; this.dos.visible = false; this.eclats.visible = false; }

  couleur(rar) {
    const c = new THREE.Color(...COULEUR[rar]);
    RAYONS.uniforms.uCol.value.copy(c); this.face.material.uniforms.uCol.value.copy(c);
    this.dos.material.uniforms.uCol.value.copy(c); this.eclats.material.uniforms.uCol.value.copy(c);
    this.poussiere.material.uniforms.uCol.value.copy(c).lerp(new THREE.Color(1, 1, 1), .3);
    FOND.uniforms.uTint.value.copy(c).multiplyScalar(.6);
  }

  // le retournement : anticipation, la carte se soulève, pivote, dépasse à peine et se pose
  retourner(tl, at, dur = .9) {
    const P = this.pivot;
    tl.to(P.rotation, { y: -.18, duration: .18, ease: "power2.out" }, at - .18)
      .call(() => A.flick && A.flick(), null, at)
      .to(P.rotation, { y: Math.PI, duration: dur, ease: "elastic.out(1, 0.75)" }, at)
      .to(P.position, { z: .45, duration: dur * .35, ease: "power2.out" }, at)
      .to(P.position, { z: 0, duration: dur * .8, ease: "power3.inOut" }, at + dur * .35)
      .to(P.rotation, { x: .12, duration: dur * .3, ease: "sine.out" }, at)
      .to(P.rotation, { x: 0, duration: dur * .7, ease: "power2.out" }, at + dur * .3);
    return tl;
  }

  reveler(rar, special) {
    this.couleur(rar);
    const f = { eclat: this.eclat, prisme: this.prisme, spectre: this.spectre, mirage: this.mirage, zenkai: this.zenkai }[rar] || this.eclat;
    const SP = ["genga", "sakuga", "celluloid", "sumi", "hanga", "reiatsu", "ekonte"].indexOf(special) + 1;
    const F = this.face.material.uniforms;
    if (SP) { F.uSp.value = 1; F.uSpMode.value = SP; }
    const tl = f.call(this);
    if (SP) this.specialite(tl, SP, { spectre: 2.9, mirage: 2.4, zenkai: 4.1 }[rar] ?? 1.2);
    tl.call(() => this.pose());
    return tl;
  }

  /* la touche de la spécialité, une fois la face apparue */
  specialite(tl, sp, at) {
    const F = this.face.material.uniforms, U = this.final.uniforms;
    const D = { 1: 2.2, 2: 1.4, 3: 1.8, 4: 2.2, 5: 2.0, 6: 2.0, 7: 2.1 }[sp];
    tl.to({}, { duration: .15 }, at - .15);
    if (sp === 1) tl.call(() => A.whoosh && A.whoosh(.8, true), null, at);
    if (sp === 2) tl.call(() => A.impact && A.impact(), null, at)
      .fromTo(U.uVitesse, { value: 1 }, { immediateRender: false, value: 0, duration: 1.2, ease: "power2.in" }, at)
      .fromTo(this.cam, { secoue: 1.6 }, { immediateRender: false, secoue: 0, duration: .6 }, at)
      .fromTo(U.uChroma, { value: .012 }, { immediateRender: false, value: .0015, duration: 1, ease: "expo.out" }, at);
    if (sp === 3) tl.call(() => A.glass && A.glass(), null, at)
      .fromTo(U.uFlash, { value: .18 }, { immediateRender: false, value: 0, duration: .25, repeat: 3, yoyo: false }, at);
    if (sp === 4) tl.call(() => A.whoosh && A.whoosh(1.2, false), null, at);
    if (sp === 5) [0, .5, .9, 1.25].forEach(d => tl.call(() => A.flick && A.flick(), null, at + d));
    if (sp === 6) tl.call(() => A.rumble && A.rumble(1.8), null, at)
      .fromTo(AURA.uniforms.uA, { value: 0 }, { immediateRender: false, value: 1, duration: .5, ease: "power2.out" }, at)
      .to(AURA.uniforms.uA, { value: .35, duration: 1.6 }, at + .9)
      .fromTo(this.cam, { secoue: 1 }, { immediateRender: false, secoue: 0, duration: 1.8, ease: "power1.in" }, at)
      .fromTo(U.uOndeR, { value: .1 }, { immediateRender: false, value: 1.3, duration: .9, ease: "power2.out", repeat: 1 }, at)
      .fromTo(U.uOndeA, { value: .5 }, { immediateRender: false, value: 0, duration: .9, repeat: 1 }, at);
    if (sp === 7) [0, .65, 1.3].forEach(d => tl.call(() => A.flick && A.flick(), null, at + .2 + d));
    tl.to(F.uSp, { value: 0, duration: D, ease: sp === 5 || sp === 7 ? "none" : "power1.inOut" }, at);
    return tl;
  }

  /* ÉCLAT : net et propre */
  eclat() {
    const F = this.face.material.uniforms, tl = gsap.timeline();
    tl.call(() => A.eclatFlip && A.eclatFlip(), null, .15);
    this.retourner(tl, .2, .85);
    tl.fromTo(F.uChaud, { value: .12 }, { immediateRender: false, value: 0, duration: .8, ease: "power2.out" }, .55)
      .fromTo(F.uSweep, { value: -.2 }, { immediateRender: false, value: 1.2, duration: .9, ease: "power2.inOut" }, .55)
      .fromTo(this.bloom, { strength: .9 }, { immediateRender: false, strength: .35, duration: 1.1, ease: "power2.out" }, .6)
      .to(RAYONS.uniforms.uA, { value: .25, duration: .8 }, .5)
      .fromTo(this.poussiere.material.uniforms.uB, { value: 0 }, { immediateRender: false, value: .25, duration: 1.4, ease: "expo.out" }, .6);
    return tl;
  }

  /* PRISME : la lumière blanche frappe la tranche et se décompose */
  prisme() {
    const F = this.face.material.uniforms, R = RAYONS.uniforms, U = this.final.uniforms, tl = gsap.timeline();
    tl.call(() => A.prismeStart && A.prismeStart(), null, 0)
      .to(FOND.uniforms.uDim, { value: .35, duration: .8 }, 0)
      .to(this.pivot.rotation, { y: -.42, duration: 1.1, ease: "sine.inOut" }, 0)
      .to(R.uA, { value: .8, duration: 1.1, ease: "power1.in" }, .1)
      .to(R.uSpec, { value: 1, duration: .9, ease: "sine.inOut" }, .5)
      .to(R.uTourne, { value: 1.2, duration: 2.6, ease: "sine.inOut" }, 0)
      .to(this.bloom, { strength: 1.1, duration: .9 }, .3)
      .to(U.uChroma, { value: .006, duration: .9 }, .4)
      .call(() => A.prismeFlip && A.prismeFlip(), null, 1.15);
    this.retourner(tl, 1.25, .9);
    tl.set(F.uSpec, { value: 1 }, 1.5)
      .fromTo(F.uSweep, { value: -.2 }, { immediateRender: false, value: 1.2, duration: 1.1, ease: "power2.inOut" }, 1.55)
      .fromTo(F.uHolo, { value: 1.4 }, { immediateRender: false, value: .45, duration: 1.6, ease: "power2.out" }, 1.55)
      .fromTo(U.uFlash, { value: .25 }, { immediateRender: false, value: 0, duration: .6 }, 1.55)
      .to(U.uChroma, { value: .0015, duration: 1.2, ease: "power2.out" }, 1.6)
      .to(this.bloom, { strength: .4, duration: 1.4 }, 1.7)
      .to(R.uA, { value: .25, duration: 1.4 }, 1.8)
      .to(FOND.uniforms.uDim, { value: .1, duration: 1.2 }, 1.8)
      .fromTo(this.poussiere.material.uniforms.uB, { value: 0 }, { immediateRender: false, value: .35, duration: 1.6, ease: "expo.out" }, 1.55);
    return tl;
  }

  /* SPECTRE : le dos se consume depuis les bords, la face apparaît dessous */
  spectre() {
    const F = this.face.material.uniforms, D = this.dos.material.uniforms, U = this.final.uniforms, P = this.poussiere.material.uniforms, tl = gsap.timeline();
    tl.call(() => A.spectreStart && A.spectreStart(), null, 0)
      .to(FOND.uniforms.uDim, { value: .55, duration: 1 }, 0)
      .to(this.cam, { dz: -.35, duration: 3.2, ease: "sine.inOut" }, 0)
      .call(() => { this.face.rotation.y = 0; this.face.position.z = -.004; }, null, .3)
      .call(() => A.fire && A.fire(2.6), null, .4)
      .to(D.uBrule, { value: .08, duration: .5, ease: "sine.in" }, .4)
      .to(D.uBrule, { value: 1, duration: 1.9, ease: "power1.in" }, .9)
      .to(P.uMonte, { value: 1, duration: 1 }, .6).to(P.uA, { value: 1.2, duration: 1 }, .6)
      .to(this.bloom, { strength: .8, duration: 1.4 }, .6)
      .to(RAYONS.uniforms.uA, { value: .6, duration: 1.6 }, .9)
      .fromTo(F.uChaud, { value: .25 }, { immediateRender: false, value: 0, duration: 1.4, ease: "power2.out" }, 2.4)
      .call(() => { this.dos.visible = false; A.whoomph && A.whoomph(); }, null, 2.82)
      .fromTo(U.uOndeR, { value: .1 }, { immediateRender: false, value: 1.2, duration: 1, ease: "power2.out" }, 2.82)
      .fromTo(U.uOndeA, { value: .6 }, { immediateRender: false, value: 0, duration: 1, ease: "power2.out" }, 2.82)
      .to(this.cam, { dz: 0, duration: 1.4, ease: "power2.inOut" }, 2.85)
      .to(this.bloom, { strength: .45, duration: 1.4 }, 2.9)
      .to(FOND.uniforms.uDim, { value: .2, duration: 1.4 }, 2.9)
      .to(P.uMonte, { value: .15, duration: 2 }, 2.9)
      .fromTo(F.uSweep, { value: -.2 }, { immediateRender: false, value: 1.2, duration: 1.2, ease: "power2.inOut" }, 3.0);
    return tl;
  }

  /* MIRAGE : l'air tremble, des doubles colorés se séparent puis se referment, mise au point */
  mirage() {
    const F = this.face.material.uniforms, U = this.final.uniforms, tl = gsap.timeline();
    const off = [[-.55, .06, -.14], [.55, -.04, .12], [0, .32, .05]];
    tl.call(() => { A.mirageStart && A.mirageStart(); A.heat && A.heat(); }, null, 0)
      .to(FOND.uniforms.uDim, { value: .3, duration: 1.2 }, 0)
      .to(U.uBrume, { value: 1, duration: 1.3, ease: "sine.in" }, .1)
      .to(RAYONS.uniforms.uA, { value: .5, duration: 1.4 }, .2)
      .to(this.bloom, { strength: .9, duration: 1.2 }, .2);
    this.doubles.forEach((d, i) => {
      d.material.map = this.dosTex; d.material.needsUpdate = true;
      tl.call(() => { d.visible = true; }, null, .15)
        .fromTo(d.position, { x: 0, y: 0, z: -.01 }, { immediateRender: false, x: off[i][0], y: off[i][1], duration: 1, ease: "power2.out" }, .15 + i * .07)
        .fromTo(d.rotation, { z: 0 }, { immediateRender: false, z: off[i][2], duration: 1, ease: "power2.out" }, .15 + i * .07)
        .to(d.material, { opacity: .55, duration: .6 }, .15 + i * .07)
        .to(d.position, { x: 0, y: 0, duration: .5, ease: "power3.in" }, 1.55)
        .to(d.rotation, { z: 0, duration: .5, ease: "power3.in" }, 1.55)
        .to(d.material, { opacity: 0, duration: .25 }, 2.0)
        .call(() => { d.visible = false; }, null, 2.3);
    });
    this.retourner(tl, 1.8, 1.0);
    tl.call(() => A.mirageMerge && A.mirageMerge(), null, 2.05)
      .to(U.uBrume, { value: 0, duration: .6 }, 2.0)
      .fromTo(U.uFlash, { value: .2 }, { immediateRender: false, value: 0, duration: .7 }, 2.1)
      .fromTo(U.uOndeR, { value: .15 }, { immediateRender: false, value: 1.1, duration: .9, ease: "power2.out" }, 2.1)
      .fromTo(U.uOndeA, { value: .35 }, { immediateRender: false, value: 0, duration: .9 }, 2.1)
      .fromTo(F.uFlou, { value: 1 }, { immediateRender: false, value: 0, duration: 1.4, ease: "expo.out" }, 2.15)
      .fromTo(F.uHolo, { value: .8 }, { immediateRender: false, value: .3, duration: 1.8 }, 2.15)
      .to(this.bloom, { strength: .45, duration: 1.4 }, 2.4)
      .to(FOND.uniforms.uDim, { value: .1, duration: 1.4 }, 2.6)
      .fromTo(this.poussiere.material.uniforms.uB, { value: 0 }, { immediateRender: false, value: .4, duration: 1.8, ease: "expo.out" }, 2.1);
    return tl;
  }

  /* ZENKAI : filet d'or, fissures, noir, éclatement, la carte sort blanche de lumière et refroidit */
  zenkai() {
    const F = this.face.material.uniforms, D = this.dos.material.uniforms, U = this.final.uniforms, R = RAYONS.uniforms, P = this.poussiere.material.uniforms, tl = gsap.timeline();
    tl.call(() => A.rumble && A.rumble(2.6), null, 0)
      .to(FOND.uniforms.uDim, { value: .5, duration: .8 }, 0)
      .to(this.cam, { dz: -.4, duration: 2.4, ease: "sine.inOut" }, 0)
      .to(D.uFilet, { value: 1, duration: 1.3, ease: "power1.inOut" }, .3)
      .to(this.bloom, { strength: 1.1, duration: 1.3 }, .3)
      .to(this.cam, { secoue: .25, duration: 1.2 }, .8)
      .to(D.uFissure, { value: .6, duration: .9, ease: "power1.in" }, 1.55)
      .to(D.uFissure, { value: 1.25, duration: .6, ease: "power2.in" }, 2.45)
      .to(D.uLueur, { value: .6, duration: 1.4, ease: "power1.in" }, 1.6)
      .to(R.uA, { value: 1.4, duration: 1.4, ease: "power1.in" }, 1.6)
      .to(this.bloom, { strength: 1.3, duration: 1.4 }, 1.6)
      .to(this.cam, { secoue: .9, duration: .8 }, 2.2)
      // noir total, silence
      .call(() => { A.cut && A.cut(); A.dark && A.dark(); }, null, 3.05)
      .to(FOND.uniforms.uDim, { value: .97, duration: .12 }, 3.05)
      .to(R.uA, { value: 0, duration: .12 }, 3.05)
      .to(P.uA, { value: 0, duration: .12 }, 3.05)
      .to(this.cam, { secoue: 0, duration: .05 }, 3.05)
      .to(D.uLueur, { value: 0, duration: .12 }, 3.05)
      .to(U.uExpo, { value: .07, duration: .12 }, 3.05)
      .to(this.bloom, { strength: .3, duration: .12 }, 3.05)
      .set(U.uExpo, { value: 1 }, 3.4)
      // éclatement
      .call(() => {
        A.impact && A.impact();
        this.face.rotation.y = 0; this.face.position.z = -.02;
        this.dos.visible = false; this.eclats.visible = true; this.eclats.material.uniforms.uK.value = 0;
      }, null, 3.4)
      .to(this.eclats.material.uniforms.uK, { value: 1, duration: 1.5, ease: "none" }, 3.4)
      .fromTo(U.uFlash, { value: .9 }, { immediateRender: false, value: 0, duration: .7, ease: "power2.out" }, 3.4)
      .fromTo(U.uOndeR, { value: .05 }, { immediateRender: false, value: 1.6, duration: 1.1, ease: "power2.out" }, 3.4)
      .fromTo(U.uOndeA, { value: 1.2 }, { immediateRender: false, value: 0, duration: 1.1, ease: "power2.out" }, 3.4)
      .fromTo(U.uChroma, { value: .02 }, { immediateRender: false, value: .0015, duration: 1.6, ease: "expo.out" }, 3.4)
      .fromTo(this.bloom, { strength: 2.4 }, { immediateRender: false, strength: .5, duration: 2.2, ease: "expo.out" }, 3.4)
      .fromTo(this.cam, { secoue: 3 }, { immediateRender: false, secoue: 0, duration: .7, ease: "power2.out" }, 3.4)
      .fromTo(this.cam, { dz: -1.1 }, { immediateRender: false, dz: 0, duration: 2.6, ease: "expo.out" }, 3.4)
      .fromTo(F.uChaud, { value: 1.2 }, { immediateRender: false, value: 0, duration: 2.2, ease: "power2.out" }, 3.4)
      .fromTo(F.uHolo, { value: 1.2 }, { immediateRender: false, value: .5, duration: 2.4 }, 3.4)
      .to(FOND.uniforms.uDim, { value: .15, duration: 2 }, 3.45)
      .to(R.uA, { value: .32, duration: 1.6 }, 3.5)
      .to(P.uA, { value: 1, duration: .5 }, 3.4)
      .fromTo(P.uB, { value: 0 }, { immediateRender: false, value: 1, duration: 2.4, ease: "expo.out" }, 3.4)
      .call(() => A.zenkaiChord && A.zenkaiChord(), null, 3.9)
      .fromTo(F.uSweep, { value: -.2 }, { immediateRender: false, value: 1.2, duration: 1.3, ease: "power2.inOut" }, 4.6);
    return tl;
  }
}
