// 받은 소품 그림대로 만든 나무, 산울타리, 화단, 긴 의자, 물통 상자, 공 통, 티. (단위 m)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Bag,vc} from './detail.js';
const PI=Math.PI,V=THREE.Vector3,C=new THREE.Color(),CD=new THREE.Color('#4f9a2a'),CL=new THREE.Color('#9ed850');
const col=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){f(p.getX(i),p.getY(i),p.getZ(i),C);a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
/** 둥근 비늘잎 한 장: 위쪽이 붙고 아래쪽이 둥글게 들림 */
const scale=(low)=>{const g=new THREE.SphereGeometry(1,low?5:7,low?3:4);g.scale(1,1.15,.30);return g};
const leafAt=(P,N,s,t)=>{const g=scale(leafAt.low);const z=N.clone(),y=new V(0,1,0).addScaledVector(z,-z.y);if(y.lengthSq()<.01)y.set(1,0,0);y.normalize();const x=y.clone().cross(z),m=new THREE.Matrix4().makeBasis(x,y,z);g.rotateX(-t);g.scale(s,s,s);g.applyMatrix4(m);g.translate(P.x,P.y,P.z);return g};
const shade=(g,lo,hi)=>col(g,(x,y,z,c)=>c.copy(CD).lerp(CL,Math.min(1,Math.max(0,(y-lo)/(hi-lo)))));
const memo={};
/** 비늘잎으로 덮은 공 (반지름 1) */
export function leafBall(low){const k='b'+!!low;if(memo[k])return memo[k];leafAt.low=low;const L=[new THREE.SphereGeometry(.90,low?8:12,low?6:8)],rows=low?[[1.25,1],[.72,6],[.12,8],[-.48,7],[-1.0,4]]:[[1.35,1],[.95,6],[.50,10],[.05,12],[-.42,11],[-.85,8],[-1.2,4]];rows.forEach(([e,n],r)=>{for(let i=0;i<n;i++){const a=(i+(r%2)*.5)*2*PI/n,N=new V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));const g=leafAt(N.clone().multiplyScalar(.92),N,low?.40:.31,.22);L.push(g)}});
  const g=mergeGeometries(L.map(q=>q.toNonIndexed()));shade(g,-1,1);return memo[k]=g}
/** 산울타리 한 토막: 너비 2, 높이 .9, 깊이 .8 */
export function hedgeGeo(low){const k='h'+!!low;if(memo[k])return memo[k];leafAt.low=true;const L=[new THREE.BoxGeometry(1.86,.84,.66).translate(0,.42,0)];const n=low?5:8;for(const s of [-1,1])for(let r=0;r<3;r++)for(let i=0;i<n;i++)L.push(leafAt(new V(-.92+(i+.5+(r%2)*.4)*1.84/n,.16+r*.27,s*.34),new V(0,.1,s).normalize(),low?.22:.155,.2));for(const s of [-1,1])for(let r=0;r<3;r++)for(let i=0;i<3;i++)L.push(leafAt(new V(s*.94,.16+r*.27,-.24+i*.24),new V(s,.1,0).normalize(),.16,.2));for(let i=0;i<n;i++)for(const z of [-.18,.18])L.push(leafAt(new V(-.88+(i+.5)*1.76/n,.85,z),new V(0,1,z).normalize(),low?.2:.15,.1));
  const g=mergeGeometries(L.map(q=>q.toNonIndexed()));shade(g,-.1,1);return memo[k]=g}
/** 벽돌 화단: 너비 2 */
export function bedGeo(low){const k='f'+!!low;if(memo[k])return memo[k];const L=[],add=(g,c)=>{col(g,(x,y,z,o)=>o.set(c));L.push(g.index?g.toNonIndexed():g)};
  add(new THREE.BoxGeometry(1.9,.18,.52).translate(0,.10,0),'#6b4428');const br=['#c2a583','#b59673','#cbb08e'];for(let i=0;i<6;i++)for(const s of [-1,1])add(new THREE.BoxGeometry(.325,.24,.13).translate(-.83+i*.332,.12,s*.29),br[(i+(s>0?1:0))%3]);for(const s of [-1,1])for(const z of [-.13,.13])add(new THREE.BoxGeometry(.13,.24,.25).translate(s*1.0,.12,z),br[z>0?0:2]);
  ['#e0413c','#f6c92f','#f08bb4','#8b5cc9','#fbfaf5'].forEach((c,i)=>{const x=-.74+i*.37,z=i%2?.07:-.07;add(new THREE.CylinderGeometry(.018,.022,.34,5).translate(x,.36,z),'#3f8a2c');for(const s of [-1,1]){const l=new THREE.SphereGeometry(1,5,3);l.scale(.13,.035,.055);l.rotateZ(s*.55);l.translate(x+s*.11,.29,z);add(l,'#4fa036')}for(let p=0;p<5;p++){const a=p*2*PI/5+PI/2,q=new THREE.SphereGeometry(.062,low?4:6,low?3:4);q.scale(1,1,.6);q.translate(x+Math.cos(a)*.078,.60+Math.sin(a)*.078,z);add(q,c)}const m=new THREE.SphereGeometry(.052,6,4);m.translate(x,.60,z+.03);add(m,c==='#f6c92f'?'#f09a2a':'#f8c62e');const m2=new THREE.SphereGeometry(.052,6,4);m2.translate(x,.60,z-.03);add(m2,'#f8c62e')});
  return memo[k]=mergeGeometries(L.map(g=>{g.deleteAttribute('uv');return g}))}
/** 밑이 벌어진 나무 줄기 (높이 1) */
export const trunkGeo=()=>memo.t||(memo.t=new THREE.LatheGeometry([[.36,0],[.27,.07],[.21,.2],[.185,.5],[.17,.8],[.2,1]].map(p=>new THREE.Vector2(...p)),10));
/** 대기석 물건: 등받이 의자, 물통 상자, 공 통. S는 Bag, 안쪽(-z)이 운동장 */
export function dugout(S,w=6.4){const wd=['#c98a45','#bd7d3a','#d2954f'],gy='#5f6267';for(let i=0;i<3;i++)S.box(w,.055,.135,0,.455,-.16+i*.15,wd[i]);for(let i=0;i<2;i++)S.box(w,.135,.05,0,.66+i*.17,.265+i*.022,wd[2-i],{rx:.12});for(const x of [-w/2+.35,0,w/2-.35]){S.box(.09,.44,.10,x,.22,-.18,gy);S.box(.09,.86,.10,x,.43,.31,gy,{rx:.10});S.box(.09,.09,.55,x,.39,.05,gy);for(const y of [.66,.83])S.ball([.028,.028,.018],x,y,.232+(y>.7?.022:0),'#b7bbc0',{seg:7})}}
export function crate(S,x,z){const c='#c98a45',c2='#b97a38';for(const s of [-1,1]){for(const y of [.10,.24])S.box(.92,.12,.035,x,y,z+s*.17,y>.2?c:c2);S.box(.035,.36,.34,x+s*.46,.20,z,c);S.box(.05,.05,.12,x+s*.462,.33,z,'#7a4d22');for(const e of [-1,1])for(const y of [.10,.24])S.ball([.018,.018,.012],x+e*.40,y,z+s*.19,'#b7bbc0',{seg:6})}S.box(.88,.03,.32,x,.05,z,c2);
  ['#3f86dc','#df4a44','#f6c92f','#3f9a45','#8b5cc9'].forEach((k,i)=>{const X=x-.34+i*.17;S.cyl(.062,.062,.27,X,.20,z,k,{seg:10});S.cyl(.045,.062,.05,X,.36,z,k,{seg:10});S.cyl(.05,.055,.05,X,.40,z,'#4a4e57',{seg:10});S.cyl(.018,.024,.05,X,.45,z,'#4a4e57',{seg:8})})}
export function bucket(S,x,z){S.cyl(.24,.19,.36,x,.18,z,'#2f7fd8',{seg:18});S.cyl(.262,.262,.05,x,.355,z,'#2a72c8',{seg:18});for(let i=0;i<12;i++){const a=PI*i/11,r=.275;S.ball([.018,.018,.018],x+Math.cos(a)*r,.33-Math.sin(a)*.20,z-.10-Math.sin(a)*.12,'#f2f2ef',{seg:5})}S.box(.14,.045,.045,x,.13,z-.225,'#f6f6f3');[[0,0,.41],[.12,.05,.39],[-.12,.05,.39],[.02,-.13,.39],[.0,.13,.38],[.05,.02,.48]].forEach(([a,b,y])=>{S.ball(.072,x+a,y,z+b,'#fbfbf8',{seg:9});for(const [u,v] of [[.03,.05],[-.035,.045],[0,.066]])S.ball(.012,x+a+u,y+v,z+b-.045,'#c9cbcf',{seg:4})})}
/** 티: 네모난 받침, 두 겹 기둥과 조임 나사, 나팔 모양 컵. 공이 놓이는 높이 .685 */
export function teeModel(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#34363b',roughness:.62}),add=(q,x,y,z,rx=0,rz=0)=>{const o=new THREE.Mesh(q,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o)};
  const s=new THREE.Shape(),w=.22,r=.07;s.moveTo(-w+r,-w);s.lineTo(w-r,-w);s.quadraticCurveTo(w,-w,w,-w+r);s.lineTo(w,w-r);s.quadraticCurveTo(w,w,w-r,w);s.lineTo(-w+r,w);s.quadraticCurveTo(-w,w,-w,w-r);s.lineTo(-w,-w+r);s.quadraticCurveTo(-w,-w,-w+r,-w);
  add(new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.012,bevelSize:.02,bevelSegments:3,curveSegments:6}),0,.014,0,-PI/2);
  add(new THREE.LatheGeometry([[.17,.030],[.08,.048],[.046,.062],[.044,.10],[.036,.102],[.034,.36],[.042,.362],[.042,.385],[.025,.388],[.024,.52],[.030,.522],[.030,.545],[.026,.55],[.030,.60],[.046,.672],[.048,.685],[.040,.685],[.026,.66]].map(p=>new THREE.Vector2(...p)),22),0,0,0);
  add(new THREE.CylinderGeometry(.010,.010,.04,8),.052,.335,0,0,PI/2);add(new THREE.CylinderGeometry(.024,.024,.022,10),.078,.335,0,0,PI/2);return g}
const mk=()=>vc({roughness:.72});
/** 파울 지역 둘레의 산울타리와 화단. put(기하, 자리들) */
export function yard(G,at,low,q){const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new V(0,1,0),H=[],B=[];for(const s of [-1,1])for(let i=0;i<(low?12:20);i++){const a=.96+i*(low?.123:.0735);if(a>2.42)break;const [x,,z]=at(s,a,-1.0,0),e=[x,0,z,-s*a+0];(i%4===2?B:H).push(e)}
  const inst=(g,L)=>{const e=new THREE.InstancedMesh(g,mk(),L.length);L.forEach((a,i)=>{Q.setFromAxisAngle(U,a[3]);e.setMatrixAt(i,M.compose(new V(a[0],a[1],a[2]),Q,new V(1.18,1.05,1.1)))});e.castShadow=!low;e.receiveShadow=true;e.computeBoundingSphere();G.add(e)};inst(hedgeGeo(low),H);inst(bedGeo(low),B)}
