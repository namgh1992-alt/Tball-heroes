// 캐릭터 조립: Blender 부품을 골라 색을 입히고 한 덩어리로 합친 뒤 공통 뼈대에 붙인다.
import {shapeFace,PART,browOf} from './face.js';
import * as THREE from 'three';
import {skinMesh,skOf,aura} from './skins.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KIT} from './kit.js';
import {KIT as KITLO} from './kitlo.js';
import {Q,liteMat,tactile} from './quality.js';
import {GEAR,tintOf,place,shirtTex,shirtGeo,resolve} from './gear.js';

const kl={parts:{},lo:1};
const kit={parts:{},props:{},clips:{},bones:null,root:null,inv:null};
const ROLE={};           // 재질 이름 → 기본 색
const tmp=new THREE.Color();

import {batMesh,gloveMesh} from './equip.js';
import {palms} from './palm.js';
import {ballMesh} from './glow.js';
import {wearEq,wearKey} from './wear.js';
import {kitOf,wearKit,cutPart,CUTS} from './uniform.js';
export async function loadKit(){
  const bin=Uint8Array.from(atob(KIT),c=>c.charCodeAt(0)).buffer;
  const g=await new Promise((ok,no)=>new GLTFLoader().parse(bin,'',ok,no));
  g.scene.updateMatrixWorld(true);
  const take=(node)=>{const L=[];node.traverse(o=>{if(o.isMesh)L.push(o)});return L};
  for(const o of [...g.scene.children,...g.scene.getObjectByName('Rig').children]){
    if(['Ball','Bat','Glove'].includes(o.name))kit.props[o.name]=take(o);
  }
  g.scene.traverse(o=>{
    if(o.isSkinnedMesh&&!kit.inv){kit.bones=o.skeleton.bones.map(b=>b.name);kit.inv=o.skeleton.boneInverses}
    if(o.isMesh)ROLE[o.material.name]=o.material.color.clone();
  });
  const rig=g.scene.getObjectByName('Rig');
  for(const o of rig.children){if(/^(Base|Face|Lash|Top|Trim|Pants|Shoes|Hair_|Hat_|Ext_|Trail_)/.test(o.name))kit.parts[o.name]=take(o)}
  HI=kit.bones.map(b=>/^(hand|index|middle|ring|pinky|thumb)/.test(b));kit.root=rig.getObjectByName('root');handInit(kit.root);
  for(const c of g.animations){
    c.tracks=c.tracks.filter(t=>!/^(index|middle|ring|pinky|thumb)_/.test(t.name)&&!/scale$/.test(t.name)&&(!/position$/.test(t.name)||/^hips/.test(t.name)));
    // 이웃한 키의 회전값 부호를 맞춤: 어긋나면 그 사이에서 다리나 옷자락이 한 바퀴 돌아 튀어 보임
    for(const t of c.tracks)if(/quaternion$/.test(t.name)){const v=t.values,w=v.length/t.times.length,o=w===12?4:0;if(w===12)for(let k=0;k<t.times.length;k++)for(const q of [0,8]){const j=k*w+q;if(Math.hypot(v[j],v[j+1],v[j+2],v[j+3])>25)v[j]=v[j+1]=v[j+2]=v[j+3]=0}for(let k=1;k<t.times.length;k++){const a=(k-1)*w+o,b=k*w+o;if(v[a]*v[b]+v[a+1]*v[b+1]+v[a+2]*v[b+2]+v[a+3]*v[b+3]<0)for(let i=0;i<w;i++)v[k*w+i]*=-1
      if(w===12){const h=(t.times[k]-t.times[k-1])/8;let n=0;for(let i=0;i<4;i++){const m=(v[a+i]+v[b+i])/2+h*(v[a+4+i]-v[b-4+i]);n+=m*m}if(n<.5)for(let i=0;i<4;i++)v[a+4+i]=v[b-4+i]=0}}}
    kit.clips[c.name]=c;
  }
  {const b2=Uint8Array.from(atob(KITLO),c=>c.charCodeAt(0)).buffer,h=await new Promise((ok,no)=>new GLTFLoader().parse(b2,'',ok,no)),r=h.scene.getObjectByName('Rig');let nm=null;h.scene.traverse(o=>{if(o.isSkinnedMesh&&!nm)nm=o.skeleton.bones.map(b=>b.name)});
    for(const o of r.children)if(/^(Base|Face|Lash|Top|Trim|Pants|Shoes|Hair_|Hat_|Ext_|Trail_)/.test(o.name))kl.parts[o.name]=take(o);
    const same=nm&&nm.every((n,i)=>n===kit.bones[i]);if(!same){const mp=nm.map(n=>kit.bones.indexOf(n));for(const k in kl.parts)for(const m of kl.parts[k]){const a=m.geometry.attributes.skinIndex;if(a&&!a.done){a.done=1;for(let i=0;i<a.count;i++)for(let e=0;e<4;e++)a.setComponent(i,e,Math.max(0,mp[a.getComponent(i,e)]))}}}
    kl.inv=kit.inv;kl.bones=kit.bones;kl.root=kit.root}
  return kit;
}
// ---------- 손 모양: 손가락마다 [뿌리, 가운데, 끝] 마디를 굽히는 각도, 엄지는 [뿌리 굽힘, 벌림, 가운데, 끝]
const FG=['index','middle','ring','pinky'];
export const HAND={
  relax:[[16,24,12],[21,28,14],[25,31,16],[29,31,16],[6,0,12,10],3],     // 힘을 뺀 손: 새끼 쪽으로 갈수록 더 굽음
  open:[[2,5,3],[0,4,3],[2,5,3],[4,6,4],[-8,-8,0,0],5],                  // 활짝 편 손
  flat:[[3,6,4],[3,5,4],[3,6,4],[5,7,4],[6,4,8,6],-2],                   // 손뼉, 손날
  bat:[[62,78,42],[66,80,44],[69,80,44],[72,76,42],[30,20,34,34],-2],    // 손잡이를 감싸고 엄지로 잠금
  ball:[[34,44,26],[32,42,24],[40,48,28],[52,54,30],[10,30,20,18],6],    // 큰 공을 손가락과 엄지로 감쌈
  release:[[6,14,8],[8,14,8],[14,20,12],[20,24,14],[2,0,8,6],6],         // 공을 놓는 순간
  ready:[[14,22,12],[14,22,12],[17,25,13],[20,26,14],[-4,-4,6,6],6],     // 잡을 준비
  fist:[[80,96,58],[83,98,58],[84,98,58],[84,94,54],[34,14,42,44],-3],
  point:[[2,4,2],[80,96,56],[83,98,58],[84,94,54],[36,18,44,42],0],
  thumb:[[80,96,58],[83,98,58],[84,98,58],[84,94,54],[-26,-22,-4,-6],-3],
  glove:[[24,30,16],[24,30,16],[26,32,16],[28,32,16],[8,6,12,10],2]};
/** 동작마다 [왼손, 오른손]. 함수면 시간(초)에 따라 바뀜 */
const HP={idle:['relax','relax'],ready:['glove','ready'],bat_ready:['bat','bat'],swing:['bat','bat'],bat_drop:['relax',t=>t<.27?'bat':'open'],run:['fist','fist'],jog:['relax','relax'],stop:[t=>t<.26?'open':'relax',t=>t<.26?'open':'relax'],scoop:['glove',t=>t<.34?'ready':'ball'],slide:['glove',t=>t<.9?'open':'ball'],
  backhand:['glove',t=>t<.45?'open':'ball'],jump:['glove','open'],over:['glove','ready'],under:['glove','relax'],back:['glove','open'],jump_back:['glove','open'],thumbs:['glove',t=>t>.12&&t<1.05?'thumb':'relax'],stretch_low:['glove',t=>t<.6?'open':'ball'],stretch_high:['glove',t=>t<.6?'relax':'ball'],catch_fly:['glove',t=>t<.34?'ready':'ball'],look_up:['glove','ready'],block:['glove','ready'],throw:['glove',t=>t<.30?'ball':t<.42?'release':'relax'],throw_run:['glove',t=>t<.22?'ball':t<.34?'release':'relax'],
  toss:['glove',t=>t<.26?'ball':'open'],pivot:['glove',t=>t<.29?'ball':t<.42?'release':'relax'],stretch:['glove',t=>t<.62?'open':'ball'],stretch_hold:['glove','open'],receive:['glove','ready'],tag:['glove','open'],relay:['open','open'],call:['glove','open'],cheer:['fist','fist'],sad:['relax','relax'],clap:['flat','flat'],bow:['relax','relax'],wave:['relax','open'],
  shake:['relax','flat'],five:['relax',t=>t>.15&&t<.8?'flat':'relax'],pump:['fist','fist'],down_knee:['relax','relax'],down_sit:['relax','relax'],down_lean:['open','open'],down_prone:['flat','flat'],down_bow:['fist','fist'],down_back:['open','open'],down_crouch:['open','open'],
  ump_out:['relax',t=>t>.12&&t<1.05?'fist':'relax'],ump_safe:['flat','flat'],ump_play:['relax',t=>t>.15&&t<.95?'point':'relax']};
for(const [n,t] of Object.entries({over_hi:.5,over_lo:.5,over_leap:.5,knee:.44,run_l:9,run_r:9,shoe:.7,catch_high:.4,catch_basket:.34,scoop_l:.5,leap_l:.66}))HP[n]=['glove',x=>x<t?'ready':t>8?'relax':'ball'];
for(const n of ['dive','dive_l','dive_r'])HP[n]=['glove','flat'];HP.over_look=['glove','fist'];Object.assign(HP,{oh_no:['glove','flat'],wave_both:['open','open'],hop:['fist','fist'],heart:['flat','flat'],wave_run:['fist','open'],ten:['open','open'],low5:['relax','open'],bump:['relax','fist']});
const HB=[];  // 손가락 뼈의 처음 회전과 굽히는 축
function handInit(root){for(const [h,L] of ['L','R'].entries())for(let f=0;f<5;f++)for(let j=0;j<3;j++){const n=(f<4?FG[f]:'thumb')+'_'+(j+1)+L,b=root.getObjectByName(n);if(b)HB.push({n,h,f,j,q:b.quaternion.clone()})}}
const qh=new THREE.Quaternion(),qx=new THREE.Quaternion(),qz=new THREE.Quaternion(),AX=new THREE.Vector3(1,0,0),AZ=new THREE.Vector3(0,0,1),RAD=Math.PI/180;
const mat=tactile(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0,envMapIntensity:.9}));
const faceMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,side:THREE.DoubleSide});
const cache=new Map();let HI=[];

const shM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function shadowGeo(ms){let nv=0,ni=0;for(const m of ms){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index.count}const P=new Float32Array(nv*3),J=new Uint16Array(nv*4),W=new Float32Array(nv*4),I=new Uint32Array(ni);let o=0,q=0;for(const m of ms){const g=m.geometry,a=g.attributes;for(let i=0;i<a.position.count;i++){const k=o+i;P[k*3]=a.position.getX(i);P[k*3+1]=a.position.getY(i);P[k*3+2]=a.position.getZ(i);for(let e=0;e<4;e++){J[k*4+e]=a.skinIndex.getComponent(i,e);W[k*4+e]=a.skinWeight.getComponent(i,e)}}for(let i=0;i<g.index.count;i++)I[q+i]=g.index.getX(i)+o;o+=a.position.count;q+=g.index.count}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));G.setIndex(new THREE.BufferAttribute(I,1));return G}
function merge(meshes,colors,morph,tint,hand){
  let nv=0,ni=0;for(const m of meshes){nv+=m.geometry.attributes.position.count;ni+=m.geometry.index.count}
  const skin=!!meshes[0].geometry.attributes.skinIndex;
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint32Array(ni),J=skin&&new Uint16Array(nv*4),W=skin&&new Float32Array(nv*4);
  const mk=morph?meshes[0].geometry.morphAttributes.position.length:0,M=Array.from({length:mk},()=>new Float32Array(nv*3));
  let o=0,q=0;
  for(const m of meshes){
    const g=m.geometry,a=g.attributes,n=a.position.count,col=tmp.copy(colors[m.material.name]||ROLE[m.material.name]);let r=col.r,gg=col.g,b=col.b;const cc=a.color,tn=tint&&m.material.name.startsWith('hair')&&tint;
    for(let i=0;i<n;i++){
      const k=(o+i)*3;P[k]=a.position.getX(i);P[k+1]=a.position.getY(i);P[k+2]=a.position.getZ(i);N[k]=a.normal.getX(i);N[k+1]=a.normal.getY(i);N[k+2]=a.normal.getZ(i);
      if(tn){tn(P[k],P[k+1],P[k+2],TC.copy(col));r=TC.r;gg=TC.g;b=TC.b}
      if(hand&&m.material.name==='skin'){let hw=0;for(let e=0;e<4;e++)if(HI[a.skinIndex.getComponent(i,e)])hw+=a.skinWeight.getComponent(i,e);const q=hw>.6?hand[P[k]>0?0:1]:null;TC.copy(q||col);r=TC.r;gg=TC.g;b=TC.b}
      C[k]=r*(cc?cc.getX(i):1);C[k+1]=gg*(cc?cc.getY(i):1);C[k+2]=b*(cc?cc.getZ(i):1);
      if(skin){const z=(o+i)*4;for(let e=0;e<4;e++){J[z+e]=a.skinIndex.getComponent(i,e);W[z+e]=a.skinWeight.getComponent(i,e)}}
      for(let e=0;e<mk;e++){const t=g.morphAttributes.position[e];M[e][k]=t.getX(i);M[e][k+1]=t.getY(i);M[e][k+2]=t.getZ(i)}
    }
    const ix=g.index;for(let i=0;i<ix.count;i++)I[q+i]=ix.getX(i)+o;o+=n;q+=ix.count;
  }
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(I,1));
  if(skin){G.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(W,4))}
  if(mk){G.morphAttributes.position=M.map(m=>new THREE.BufferAttribute(m,3));G.morphTargetsRelative=true}
  return G;
}
const TC=new THREE.Color(),C3=h=>new THREE.Color(h);
const SZ=1.05,HEADK=.88;   // 시트의 세 등신에 맞춘 머리와 온몸 크기
export const hex=h=>new THREE.Color(h);
const SCALE={'장타형':[1.06,1.0],'철벽형':[1.09,.98],'질주형':[.96,1.05],'외야형':[.98,1.04],'교타형':[.97,1.01],'응원형':[1.04,.98],'내야형':[1,.99],'만능형':[1,1.02]};
/** 좌우를 뒤집은 머리 */
function flipPart(n){const k=n+'_m';if(!kit.parts[k]&&kit.parts[n])kit.parts[k]=kit.parts[n].map(m=>{const g=m.geometry.clone();for(const a of ['position','normal']){const q=g.attributes[a];for(let i=0;i<q.count;i++)q.setX(i,-q.getX(i))}const x=g.index.array;for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+2];x[i+2]=t}const j=g.attributes.skinIndex;for(let i=0;i<j.count;i++)for(let e=0;e<4;e++){const b=kit.bones[j.getComponent(i,e)],o=b.endsWith('L')?b.slice(0,-1)+'R':b.endsWith('R')?b.slice(0,-1)+'L':b,q=kit.bones.indexOf(o);if(q>=0)j.setComponent(i,e,q)}return{geometry:g,material:m.material}});return k}
export function partsOf(l,G={}){
  const H=G.hair||l.hair,h=G.hat||l.hat,cap=h==='cap',cov=['cap','beanie','bear','cat'].includes(h),L=['Hair_shell'];
  const tied=['pony','twin','braid','bun','mane'].includes(H),u=cov?'u_':'';
  // 모자를 쓰면 모자 밖으로 나온 머리만 붙임
  L.push({side:`Hair_${u}side`,short:cov?'Hair_u_short':'Hair_short',spike:cov?'Hair_u_side':'Hair_spike',fluffy:`Hair_${u}fluffy`,mohawk:cov?'Hair_u_side':'Hair_mohawk',bob:cov?'Hair_u_bob':'Hair_bobtop',curl:cov?'Hair_u_side':'Hair_curl',flip:cov?'Hair_u_bob':'Hair_boblow'}[H]||(H==='crest'&&'Hair_crest')||(tied?(!cov&&['visor','band','bandO'].includes(h)?'Hair_vsweep':`Hair_${u}sweep`):'Hair_short'));
  if(H==='spike'&&h==='none')L.push('Hair_spike_f');
  if(G.top)L[1]='Hair_'+u+G.top;
  if(tied&&!(cov&&(H==='bun'||H==='mane')))L.push('Hair_'+H);
  if(h==='bear'||h==='cat')L.push('Hat_beanie','Hat_ear'+h);else if(h!=='none')L.push('Hat_'+(h==='band'&&H==='bob'?'bandO':h));
  if(cov&&!cap&&(h==='beanie'&&G.pom!==0||G.pom))L.push('Hat_pom');if(cov&&!cap&&G.rib)L.push('Hat_beanie_stripe');
  const e=G.ext||l.ext;if(h==='hood')L.splice(1,1,H==='crest'?'Hair_crest':'Hair_u_side');for(const x of [].concat(e))if(kit.parts['Ext_'+x]&&!(x==='goggles'&&H==='fluffy'&&!cov))L.push('Ext_'+x);
  const t=G.trail===undefined?l.trail:G.trail;if(t&&kit.parts['Trail_'+t])L.push('Trail_'+t);
  if(t==='tails'&&h==='none'&&!G.nb)L.push('Hat_band');
  if(cap&&G.brim===0){if(!kit.parts.Hat_dome)kit.parts.Hat_dome=kit.parts.Hat_cap.filter(m=>/^hat[APQR]$/.test(m.material.name));L[L.indexOf('Hat_cap')]='Hat_dome'}
  if(cap&&G.capband)L.push('Hat_capband');
  if(cap&&G.seam)L.push('Hat_capline');
  if(G.flip)for(let i=0;i<L.length;i++)if(/^Hair_(u_)?(pony|braid|side|bun|sweep)$/.test(L[i]))L[i]=flipPart(L[i]);
  if(G.flipT)for(let i=0;i<L.length;i++)if(/^Trail_/.test(L[i]))L[i]=flipPart(L[i]);
  for(const x of G.add||[])if(kit.parts[x])L.push(x);
  return L;
}
/** look: 겉모습, uni:{a,b,pants} 유니폼 색 */
// 팀 마크: 가슴과 모자 앞면의 굴곡에 맞춘 얇은 천 조각
const MT=(()=>{const t=new THREE.TextureLoader().load(new URL('../art/mark.webp',import.meta.url).href);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
export const markMat=new THREE.MeshStandardMaterial({map:MT,transparent:true,alphaTest:.35,roughness:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const mg={},MKH={cap:[.36,.17],beanie:[.36,.17],bear:[.36,.17],cat:[.36,.17]};
/** part 부품의 앞면(+z)에 가로세로 s 크기로 붙임. (x,y)는 처음 자세에서의 자리 */
function markGeo(part,bone,x,y,s,k){const key=part+k+bone;if(mg[key]!==undefined)return mg[key];const M=(kit.parts[part]||[]).map(m=>{const q=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));q.updateMatrixWorld();return q}),bi=kit.bones.indexOf(bone);if(!M.length||bi<0)return mg[key]=null;
  const N=8,g=new THREE.PlaneGeometry(s,s,N,N),p=g.attributes.position,u=g.attributes.uv,rc=new THREE.Raycaster(),o=new THREE.Vector3(),d=new THREE.Vector3(0,0,-1),Z=[];
  for(let i=0;i<p.count;i++){o.set(x+p.getX(i),y+p.getY(i),5);rc.set(o,d);const h=rc.intersectObjects(M)[0];Z.push(h?h.point.z:null)}
  const ok=Z.filter(z=>z!==null);if(ok.length<p.count*.6)return mg[key]=null;const lo=Math.min(...ok);for(let i=0;i<p.count;i++)p.setXYZ(i,x+p.getX(i),y+p.getY(i),(Z[i]??lo)+.006);
  for(let i=0;i<u.count;i++)u.setXY(i,(k%4+u.getX(i))/4,(2-(k/4|0)+u.getY(i))/3);g.computeVertexNormals();g.applyMatrix4(kit.inv[bi]);return mg[key]=g}
const LASH=new Set(['로우히','세크메트','이둔']);
const restPos=n=>new THREE.Vector3().setFromMatrixPosition(kit.inv[kit.bones.indexOf(n)].clone().invert());
/** 선수 차림표. 차림새 스킨을 입으면 모자·소품·걸치는 것만 바꿈 */
function gearOf(p){const g=GEAR[p.n]||{};if(!p.ov)return g;const o={...g};for(const k of ['hat','ext','trail'])if(p.ov[k])o[k]=p.ov[k];if(p.ov.hat){for(const k of ['hA','hB','hC','hP','rib','pom'])delete o[k];o.items=(g.items||[]).filter(i=>i[1]!=='h')}if(p.ov.ext)o.items=(o.items||[]).filter(i=>i[1]!=='h');return o}
// 유니폼: 소매 끝과 깃의 색을 따로, 바지 옆줄은 두 줄로
const UM={};function uniPart(n,B){const q=B[n]||kit.parts[n]||[];if(CUTS.has(n)){const k=n+(B===kit.parts?'h':'l');return UM[k]||(UM[k]=[n,...(CUTS.has(n+2)?[n+2]:[])].reduce((q,n)=>cutPart(n,q,()=>{const g=new THREE.BufferGeometry();return{g,set:(k,a,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,z)),index:n=>g.setIndex(Array.from({length:n},(_,i)=>i))}}),q))}if(n==='TrimS')return q.map(m=>m.material.name==='trim'?{geometry:m.geometry,material:{name:'trimS'}}:m);if(n==='Pants_stripe2'){const k=B===kit.parts?'h':'l';return UM[k]||(UM[k]=(B.Pants_stripe||kit.parts.Pants_stripe).map(m=>{const g=m.geometry.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+.014);return{geometry:g,material:{name:'stripe2'}}}))}return q}
export class Character{
  constructor(p,uni){
    const l=p.look,gr=wearEq(wearKit(gearOf(p),l,uni,p.ov),p,uni,kitOf(uni)),L=partsOf(l,gr),key=JSON.stringify([p.n,l,uni,p.ov,wearKey(p)]);
    let G=cache.get(key);
    if(!G){
      const colors=resolve(gr,l,uni),body=['Base','Pants','Shoes','Top_trim',gr.short?'TrimS':'Trim',...(gr.neck==='crew'?['Top_crew']:gr.neck==='v'?[]:['Top_placket']),...(gr.stripe===0?[]:['Pants_stripe']),...(gr.stripe2?['Pants_stripe2']:[]),...L].flatMap(n=>gr.uf?uniPart(n,kit.parts):kit.parts[n]||[]),face=[...kit.parts.Face,...(LASH.has(p.n)?kit.parts.Lash:[])];
      const it=place(gr,colors,body,kit);
      G={mk:()=>{const B2=n=>gr.uf?uniPart(n,kl.parts):(kl.parts[n]||kit.parts[n]||[]),bn=['Base','Pants','Shoes','Top_trim',gr.short?'TrimS':'Trim',...(gr.neck==='crew'?['Top_crew']:gr.neck==='v'?[]:['Top_placket']),...(gr.stripe===0?[]:['Pants_stripe']),...(gr.stripe2?['Pants_stripe2']:[]),...L].flatMap(B2);const b=merge([...bn,...it],colors,false,tintOf(gr),gr.glove&&gr.glove.map(C3)),t=shirtGeo(kl,gr.short);return {b,t,s:shadowGeo([...bn,...kl.parts[gr.short?'TopS':'Top']])}},b:merge([...body,...it],colors,false,tintOf(gr),gr.glove&&gr.glove.map(C3)),f:shapeFace(merge(face,{...colors,hair:browOf(p.n)?C3(browOf(p.n)):colors.hair.clone().lerp(C3('#3b2723'),.6)},true),face.flatMap(m=>Array(m.geometry.attributes.position.count).fill(PART(m.material.name))),p.n),t:shirtGeo(kit,gr.short),m:shirtTex(p.n,gr,colors,uni.m??11)};cache.set(key,G);if(cache.size>90){const k=cache.keys().next().value;cache.get(k).m.map.dispose();cache.delete(k)}
    }
    this.p=p;this.g=new THREE.Group();this.w=new THREE.Group();this.g.add(this.w);
    const root=kit.root.clone(true);this.w.add(root);const map={};root.traverse(o=>map[o.name]=o);this.bone=map;
    const sk=new THREE.Skeleton(kit.bones.map(n=>map[n]),kit.inv);
    this.body=new THREE.SkinnedMesh(G.b,liteMat(mat));this.face=new THREE.SkinnedMesh(G.f,liteMat(faceMat));this.top=new THREE.SkinnedMesh(G.t,liteMat(G.m));
    for(const m of [this.body,this.face,this.top]){m.bind(sk,new THREE.Matrix4());m.frustumCulled=false;this.w.add(m)}
    if(!GEAR[p.n]&&MKH[l.hat]){const [y,s]=MKH[l.hat],g=markGeo(l.hat==='cap'?'Hat_cap':'Hat_beanie','head',0,restPos('head').y+y,s,uni.m??11);if(g){const e=new THREE.Mesh(g,markMat);e.receiveShadow=true;map.head.add(e)}}
    this.top.castShadow=true;this.top.receiveShadow=true;
    this.body.castShadow=true;this.body.receiveShadow=true;this.sk=sk;
    this.G=G;this.lv=0;this.stamp=Math.random()*3|0;this.acc=0;this.far=0;this.see=true;const s=SCALE[p.ty]||[1,1];this.w.scale.set(s[0]*SZ,s[1]*SZ,s[0]*SZ);map.head.scale.setScalar(HEADK);map.head.position.y+=.002;
    this.mixer=new THREE.AnimationMixer(root);this.act=null;this.name='';this.blinkT=1+Math.random()*3;this.mood='';this.moodT=0;this.hb=HB.map(o=>map[o.n]);this.hc=HB.map(o=>[0,0]);this.hset=[null,null];this.hands(1);this.want=[0,0,0,0,0,0];this.base='';if(p.en>=3)this.glow(p.en);
  }
  /** 0 자세한 모양, 1 가벼운 모양. 그림자는 늘 가벼운 모양으로 */
  lod(n){if(n===this.lv)return;const G=this.G;if(!G.lo)G.lo=G.mk();this.lv=n;this.body.geometry=n?G.lo.b:G.b;this.top.geometry=n?G.lo.t:G.t}
  castLow(){if(this.sh)return;const G=this.G;if(!G.lo)G.lo=G.mk();const m=this.sh=new THREE.SkinnedMesh(G.lo.s,shM);m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=true;m.renderOrder=-1;m.onBeforeRender=()=>m.geometry.setDrawRange(0,0);m.onAfterRender=()=>m.geometry.setDrawRange(0,Infinity);this.w.add(m);   // 그림자에만 쓰이고 화면에는 그리지 않음
    this.body.castShadow=this.top.castShadow=false}
  /** 강화 단계의 빛 */
  glow(n){if(this.au){this.au.removeFromParent();const q=this.au.userData.sp;if(q){q.material.map.dispose();q.material.dispose()}if(this.au.userData.p)this.au.userData.p.dispose()}this.au=aura(n);this.at0=0;if(this.au)this.g.add(this.au)}
  /** 배트는 치는 동작과 서 있을 때만. 달리거나 던지거나 잡을 때는 손에서 뺌 */
  play(n,{fade=.12,speed=1,loop=null,at=0,force=false}={}){
    if(this.name===n&&!force&&this.act){this.act.timeScale=speed;return this.act}
    const c=kit.clips[n];if(!c)return null;if(this.pp&&this.pp.b&&this.pp.b.visible&&!BATOK.has(n))this.pp.b.visible=false;const a=this.mixer.clipAction(c);
    const lp=loop??LOOP.has(n);
    a.reset();a.setLoop(lp?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=true;a.timeScale=speed;a.time=at;a.enabled=true;a.setEffectiveWeight(1);a.play();
    if(this.act&&this.act!==a)this.act.crossFadeTo(a,fade,false);;
    this.act=a;this.name=n;return a;
  }
  /** 시트의 앞모습처럼 활짝 웃는 얼굴 */
  smile(on=true){this.base=on?'grin':'';this.face.morphTargetInfluences[5]=on?1:0}
  express(m,t=1.6){this.mood=m;this.moodT=t}
  prop(which){ // 'glove','bat','ball',null
    this.pp=this.pp||{};const mkp=(n,s)=>{const m=propMesh(n,this.p.wr&&this.p.wr[n.toLowerCase()],this.p.eq&&this.p.eq[n==='Bat'?'배트':'글러브']);m.castShadow=true;this.bone[s].add(m);return m};
    if(which.glove!==undefined){if(which.glove&&!this.pp.g)this.pp.g=mkp('Glove','S_glove');if(this.pp.g){this.pp.g.visible=which.glove;for(const f of ['index','middle','ring','pinky','thumb']){const b=this.bone[f+'_1L'];if(b)b.scale.setScalar(which.glove?.02:1)}}}
    if(which.bat!==undefined){if(which.bat&&!this.pp.b)this.pp.b=mkp('Bat','S_bat');if(this.pp.b)this.pp.b.visible=which.bat}
  }
  at(x,z,ry){this.g.position.set(x,this.g.position.y,z);if(ry!==undefined)this.g.rotation.y=ry}
  /** 캐릭터가 (dx,dz) 방향을 보게 함 */
  face2(dx,dz,k=1){const t=Math.atan2(dx,dz);let d=t-this.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));this.g.rotation.y+=d*k}
  /** 손 모양을 지금 동작에 맞춤. k: 다가가는 비율 */
  hands(k){const t=this.act?this.act.time:0,w=HP[this.name]||HP.idle;
    for(let i=0;i<HB.length;i++){const o=HB[i];let p=this.hset[o.h]||w[o.h];if(typeof p==='function')p=p(t);
      if(this.pp){if(o.h===0&&p==='glove'&&!(this.pp.g&&this.pp.g.visible))p='ready';if(o.h===0&&this.pp.g&&this.pp.g.visible&&!(this.pp.b&&this.pp.b.visible))p='glove';if(this.pp.b&&this.pp.b.visible&&p!=='open'&&(o.h===1||this.name==='bat_ready'||this.name==='swing'))p='bat'}
      const H=HAND[p],s=o.h?-1:1;let x,z=0;
      if(o.f<4){x=H[o.f][o.j];if(o.j===0)z=H[5]*(1.5-o.f)*.8*s}else{const T=H[4];x=o.j===0?T[0]:T[o.j+1];if(o.j===0)z=T[1]*s}
      const c=this.hc[i],dx=x-c[0],dz=z-c[1];if(c[2]&&dx*dx+dz*dz<.02)continue;c[2]=1;   // 이미 그 모양이면 다시 계산하지 않음
      c[0]+=dx*k;c[1]+=dz*k;this.hb[i].quaternion.copy(qh.copy(o.q).multiply(qz.setFromAxisAngle(AZ,-c[1]*RAD)).multiply(qx.setFromAxisAngle(AX,c[0]*RAD)))}}
  update(dt){
    const sk=!this.see?3:this.far>14?Q.v.skip:1;if(sk>1){this.acc+=dt;if(++this.stamp%sk)return;dt=Math.min(.12,this.acc);this.acc=0}else if(this.acc){dt+=this.acc;this.acc=0}
    if(this.au&&this.au.userData.f)this.au.userData.f(this.at0+=dt);
    this.mixer.update(dt);if(this.far>8){this.hd=(this.hd||0)+dt;if(this.hd>.055){this.hands(Math.min(1,this.hd*20));this.hd=0}}else{this.hands(Math.min(1,dt*20));palms(this)}
    this.blinkT-=dt;const inf=this.face.morphTargetInfluences,w=this.want;w.fill(0);
    if(this.moodT>0){this.moodT-=dt;const i={focus:0,joy:1,sad:2,wow:3,grin:5}[this.mood];if(i!==undefined)w[i]=1}else if(this.base==='grin')w[5]=1;
    if(this.blinkT<0&&w[1]<.5){w[4]=1;if(this.blinkT<-.12)this.blinkT=1.6+Math.random()*3.4}
    for(let i=0;i<6;i++)inf[i]+=(w[i]-inf[i])*Math.min(1,dt*(i===4?34:14));
  }
  wpos(bone,v=new THREE.Vector3()){return this.bone[bone].getWorldPosition(v)}
  dispose(){if(this.au&&this.au.userData.p)this.au.userData.p.dispose();this.g.removeFromParent();this.sk.dispose();this.mixer.stopAllAction()}
}
const BATOK=new Set(['idle','bat_ready','swing','bat_drop']);
const LOOP=new Set(['idle','ready','bat_ready','run','jog','wave_both','hop','heart','wave_run','over','over_look','under','back','look_up','stretch_hold','relay','cheer','clap','wave','shake','pump','down_knee','down_sit','down_lean','down_prone','down_bow','down_back','down_crouch']);
export const clipLen=n=>kit.clips[n].duration;
const pg={};
export function propGeo(n){return pg[n]||(pg[n]=merge(kit.props[n],{}))}
/** 소품 하나(배트, 글러브, 공). 스킨 이름을 주면 그 무늬로 */
export function propMesh(n,skin,eq){const s=skin&&skOf(skin);if(!s&&n==='Bat')return batMesh(eq);if(!s&&n==='Glove')return gloveMesh(eq);if(!s&&n==='Ball')return ballMesh();return s?skinMesh(n,s,c=>({geo:merge(kit.props[n],c),parts:kit.props[n].map(m=>[m.material.name,m.geometry.attributes.position.count])}),eq):new THREE.Mesh(propGeo(n),mat)}
export {mat as charMat,kit};
