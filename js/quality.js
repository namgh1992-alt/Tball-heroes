// 기기 사양에 맞춘 화질: 처음에 재고, 하는 동안에도 스스로 맞춤
import * as THREE from 'three';
/** pr 화소 배율 위 한도, px 그릴 화소 수(백만), sh 그림자 크기, se 그림자 다시 그리는 간격(장면), near 자세한 선수를 쓰는 거리(m), lite 가벼운 재질, crowd 관중, tuft 풀잎, det 질감, fps 목표 */
export const TIER=[
 {n:'크롬북',pr:1,px:.62,sh:0,se:0,near:0,lite:1,crowd:.34,tuft:0,det:0,ani:1,fx:.4,skip:3,fps:30},
 {n:'가볍게',pr:1,px:1.05,sh:1024,se:2,near:4.5,lite:0,crowd:.6,tuft:.35,det:0,ani:2,fx:.6,skip:2,fps:40},
 {n:'보통',pr:1.5,px:1.9,sh:1024,se:1,near:9,lite:0,crowd:1,tuft:.7,det:1,ani:4,fx:1,skip:1,fps:55},
 {n:'높게',pr:2,px:3.2,sh:2048,se:1,near:16,lite:0,crowd:1,tuft:1,det:1,ani:8,fx:1,skip:1,fps:55},
 {n:'최고',pr:2.5,px:6,sh:4096,se:1,near:60,lite:0,crowd:1,tuft:1,det:1,ani:16,fx:1,skip:1,fps:58}];
export const Q={t:2,auto:true,scale:1,max:4,on:[],get v(){return TIER[Q.t]},get low(){return Q.t<=1}};
export const U={det:{value:1}};
const KEY='ontu-teeball-q2';
/** 그래픽 장치 이름과 기기 정보로 첫 등급을 어림 */
export function guess(R){
  let g='';try{const x=R.getContext(),e=x.getExtension('WEBGL_debug_renderer_info');g=String(e?x.getParameter(e.UNMASKED_RENDERER_WEBGL):x.getParameter(x.RENDERER))}catch{}
  const c=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||(/iPad|iPhone|Mac/.test(navigator.userAgent)?6:4),cr=/CrOS/.test(navigator.userAgent),mob=/Android|iPhone|iPad|Mobile/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);let t=2;
  if(/swiftshader|llvmpipe|software|basic render/i.test(g))t=0;
  else if(/RTX|Radeon RX|Radeon Pro|Arc\(?TM\)? A|M[1-9] (Pro|Max|Ultra)/i.test(g))t=4;
  else if(/GTX 1[0-9]|GTX 9|Apple M[1-9]|Iris|Radeon.*(680M|780M|7[0-9]0M)/i.test(g))t=3;
  else if(/Apple GPU|Apple A1[4-9]|Adreno.*[67][3-9]\d|Mali-G7[1-9]|Mali-G[67]1\d|Immortalis/i.test(g))t=mob?2:3;
  else if(/Mali-(4|T)|Mali-G(31|51|52|57)|Adreno.*[345]\d\d|PowerVR|HD Graphics (4|5|6)\d\d|UHD Graphics 6|UHD Graphics$|UHD Graphics,|Celeron|Vivante/i.test(g))t=1;
  if(c<=2||m<=2)t=Math.min(t,0);else if(c<=4&&m<=4)t=Math.min(t,cr?0:1);return {t,g,c,m}}
/** 실제로 몇 장을 그려 걸린 시간을 잼 (ms). draw: 한 장 그리는 함수 */
export function bench(R,draw){const x=R.getContext(),px=new Uint8Array(4),one=()=>{const t=performance.now();draw();x.readPixels(0,0,1,1,x.RGBA,x.UNSIGNED_BYTE,px);return performance.now()-t};one();one();const L=[one(),one(),one(),one(),one()].sort((a,b)=>a-b);return L[2]}
export const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};
export const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({t:Q.t,s:+Q.scale.toFixed(2),v:1}))}catch{}};
export function setTier(t,why){t=Math.max(0,Math.min(4,t));if(t===Q.t&&why!=='first')return;Q.t=t;U.det.value=Q.v.det;for(const f of Q.on)f(t,why);if(Q.auto)keep()}
/** 지금 화면 크기에서 쓸 화소 배율 */
export function ratio(w,h){const v=Q.v;return Math.max(.5,Math.min(devicePixelRatio||1,v.pr,Math.sqrt(v.px*1e6/(w*h)))*Q.scale)}
// ---------- 하는 동안 맞추기: 배율을 먼저 낮추고, 그래도 느리면 등급을 낮춤. 여유가 오래 이어지면 다시 올림
const st={t:[],bad:0,good:0,cool:3,up:0,drop:0};
export function watch(dt,busy,hold){if(!Q.auto||document.visibilityState!=='visible')return false;if(busy||dt>.6){st.t.length=0;return false}st.cool-=dt;st.t.push(dt);if(st.t.length<45)return false;const L=st.t.slice().sort((a,b)=>a-b),md=L[L.length>>1],p9=L[L.length*.9|0];st.t.length=0;if(st.cool>0)return false;if(hold){if(md>1.22/Q.v.fps||p9>2.1/Q.v.fps)st.bad=1;return false}   // 공이 움직이는 동안에는 바꾸지 않고 타자 사이에 바꿈
  const goal=1/Q.v.fps;let ch=false;
  if(md>goal*1.22||p9>goal*2.1){st.good=0;if(++st.bad>=2){st.bad=0;ch=true;st.cool=2.2;if(Q.scale>.74&&!(md>goal*2&&Q.t>0))Q.scale-=.13;else if(Q.t>0){st.drop++;Q.max=Q.t-1;setTier(Q.t-1,'slow');Q.scale=.9}else if(Q.scale>.58)Q.scale-=.1;else ch=false}}
  else{st.bad=0;if(md<goal*.80||md<1/57){if(++st.good>=(Q.scale<.99?5:14)){st.good=0;if(Q.scale<.99){Q.scale=Math.min(1,Q.scale+.09);ch=true;st.cool=3}else if(Q.t<Q.max&&st.up<2){st.up++;setTier(Q.t+1,'fast');Q.scale=.9;ch=true;st.cool=4}}}else st.good=0}
  if(ch)keep();return ch}
// ---------- 가벼운 재질: 빛 계산을 줄인 재질로 바꿔 끼움
const LM=new WeakMap();
const lite1=m=>{if(!m||!m.isMeshStandardMaterial||m.userData.nolite)return m;let l=LM.get(m);if(!l){l=new THREE.MeshLambertMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,emissiveMap:m.emissiveMap,depthWrite:m.depthWrite,flatShading:m.flatShading});l.color=m.color;l.emissive=m.emissive;l.userData.full=m;if(m.onBeforeCompile&&m.userData.keepShader){l.onBeforeCompile=m.onBeforeCompile;l.customProgramCacheKey=m.customProgramCacheKey}LM.set(m,l)}return l};
export function lite(root,on){root.traverse(o=>{if(!o.material)return;const f=m=>on?lite1(m):m&&m.userData&&m.userData.full||m;o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)})}
export const liteMat=m=>Q.v.lite?lite1(m):m;
// ---------- 선수: 멀면 가벼운 모양, 화면 밖이면 그리지 않음
const F=new THREE.Frustum(),PM=new THREE.Matrix4(),SP=new THREE.Sphere(new THREE.Vector3(),1.5),CP=new THREE.Vector3();
export function pass(chars,cam){cam.updateMatrixWorld();PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(PM);cam.getWorldPosition(CP);const z=34/Math.max(12,cam.fov),n=Q.v.near;
  for(const c of chars){if(!c.g.visible)continue;SP.center.set(c.g.position.x,c.g.position.y+.7,c.g.position.z);const see=F.intersectsSphere(SP);c.w.visible=see;c.far=CP.distanceTo(SP.center)/z;c.see=see;if(c.sh&&c.sh.visible!==!!Q.v.sh)c.sh.visible=!!Q.v.sh;c.lod(n>0&&c.far<n*(c.lv?1:1.15)?0:1)}}
// ---------- 그림자를 끈 기기용 둥근 그림자
export class Blobs{constructor(root,n=34){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(20,12,6,.62)');g.addColorStop(.55,'rgba(20,12,6,.34)');g.addColorStop(1,'rgba(20,12,6,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);this.m=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),n);this.m.frustumCulled=false;this.m.renderOrder=1;this.n=n;this.o=new THREE.Matrix4();root.add(this.m)}
  set(L){this.m.visible=!Q.v.sh;if(Q.v.sh)return;let k=0;for(const [x,z,s,y=0] of L){if(k>=this.n)break;const q=s*(1+y*.12);this.o.makeScale(q,1,q*.8).setPosition(x,.022,z);this.m.setMatrixAt(k++,this.o)}this.m.count=k;this.m.instanceMatrix.needsUpdate=true}}
// ---------- 색 보정: 모든 재질의 마지막 단계에서 한 번에. 따로 화면을 다시 그리지 않아 느려지지 않음
/** 구장마다의 느낌: [그늘 색, 밝은 곳 색, 진하기, 대비] */
export const LOOK=[
 [[.94,.98,1.07],[1.045,1.0,.93],1.13,1.10],   // 새벽: 푸른 그늘, 노란 빛
 [[.90,.97,1.12],[1.05,.99,.95],1.12,1.12],    // 오로라 숲
 [[.95,1.02,1.0],[1.03,1.01,.95],1.14,1.10],   // 초록 언덕
 [[.97,.96,1.05],[1.07,1.0,.89],1.12,1.12],    // 황금 노을
 [[.98,.95,1.08],[1.03,.99,1.0],1.10,1.08],    // 벚꽃
 [[.93,1.01,1.03],[1.04,1.01,.93],1.17,1.12],  // 열대
 [[.98,.96,1.05],[1.08,.99,.89],1.12,1.13],    // 붉은 벽돌
 [[.95,.98,1.07],[1.05,1.0,.92],1.13,1.10],
 [[.92,.99,1.10],[1.02,1.0,.98],1.08,1.10],    // 얼음과 바위
 [[.96,.99,1.05],[1.05,1.0,.93],1.11,1.10],
 [[.96,.99,1.06],[1.04,1.0,.95],1.10,1.09]];
export function installGrade(){const v=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`,n=LOOK.length;
  THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,`
vec3 CustomToneMapping( vec3 color ) {
  float e=toneMappingExposure,k=floor(e/10.+.001);float x=e-k*10.;color*=x;if(k<.5)return color;
  vec3 sh=vec3(1.),hi=vec3(1.);float sa=1.,ct=1.;
  ${LOOK.map((L,i)=>`${i?'else ':''}if(k<${i+1}.5){sh=${v(L[0])};hi=${v(L[1])};sa=${L[2].toFixed(3)};ct=${L[3].toFixed(3)};}`).join('\n  ')}
  float l=dot(color,vec3(.2126,.7152,.0722));float t=smoothstep(.02,.62,l);
  color=pow(max(color,vec3(0.))/.21,vec3(ct))*.21;                    // 대비
  color*=mix(sh,hi,t);                                               // 그늘과 빛의 색을 나눔
  float m=max(color.r,max(color.g,color.b)),n=min(color.r,min(color.g,color.b)),s=(m-n)/max(m,1e-4);l=dot(color,vec3(.2126,.7152,.0722));
  color=max(vec3(0.),mix(vec3(l),color,1.+(sa-1.)*(1.-s*.75)*1.6));    // 옅은 색을 더 살리고 진한 색은 지킴
  vec3 o=max(color-.72,vec3(0.));color=min(color,vec3(.72))+o/(1.+o*1.9);   // 밝은 곳이 하얗게 타지 않게
  return color;
}`)}
export const lookOf=(i,x=1)=>i<0?x:(i%LOOK.length+1)*10+x;
/** 천과 잔디의 손에 닿을 듯한 질감: 결을 따라 빛이 달라지고 가장자리에 보송한 빛이 돎 */
export function tactile(m,o={}){const k=o.k??1,s=o.s??230;m.customProgramCacheKey=()=>'tac'+k+'_'+s;m.userData.keepShader=false;m.onBeforeCompile=q=>{q.uniforms.uDet=U.det;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vRp;uniform float uDet;
   float tH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
   float tN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(tH(i),tH(i+vec3(1,0,0)),f.x),mix(tH(i+vec3(0,1,0)),tH(i+vec3(1,1,0)),f.x),f.y),mix(mix(tH(i+vec3(0,0,1)),tH(i+vec3(1,0,1)),f.x),mix(tH(i+vec3(0,1,1)),tH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   float tF=0.;if(uDet>.5){float d=length(vViewPosition);tF=1.-smoothstep(3.,9.,d);if(tF>0.){float n=tN(vRp*${s.toFixed(1)})-.5,b=tN(vRp*26.)-.5;diffuseColor.rgb*=1.+(n*.10+b*.055)*tF*${k.toFixed(2)};roughnessFactor=clamp(roughnessFactor+n*.22*tF,.2,1.);}}`)
   .replace('#include <opaque_fragment>',`{float rim=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=diffuseColor.rgb*rim*${(.34*k).toFixed(3)}*step(.5,uDet);}
   #include <opaque_fragment>`)};return m}
