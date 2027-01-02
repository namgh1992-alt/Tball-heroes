// 우승 트로피: 받은 그림(앞, 옆, 뒤, 비스듬히)의 비율대로 코드로 만든 입체. 전체 높이 1
// hs 타자 트로피 = 히어로즈 시리즈 우승, reg 별 트로피 = 정규시즌 우승
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const MT={gold:()=>new THREE.MeshStandardMaterial({color:'#ffc838',metalness:.38,roughness:.26,emissive:'#a86200',emissiveIntensity:.40}),navy:()=>new THREE.MeshStandardMaterial({color:'#26346e',roughness:.42,metalness:.1}),blue:()=>new THREE.MeshStandardMaterial({color:'#1c55c4',roughness:.36,metalness:.12}),white:()=>new THREE.MeshStandardMaterial({color:'#fffaf2',roughness:.5}),red:()=>new THREE.MeshStandardMaterial({color:'#ee4038',roughness:.55})};
/** 손으로 잡는 목: 받침 위 NB에서 NB+NL까지 */
export const NB=.274,NL=.115;
class Kit{constructor(){this.L={};this.dy=0}
  add(m,g,p,r,s){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const o=new THREE.Object3D();if(p)o.position.copy(p);if(r)o.rotation.set(...r);if(s)Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.updateMatrix();g.applyMatrix4(o.matrix);if(this.dy)g.translate(0,this.dy,0);(this.L[m]=this.L[m]||[]).push(g);return g}
  done(){const G=new THREE.Group();for(const k in this.L){const m=new THREE.Mesh(mergeGeometries(this.L[k]),MT[k]());m.castShadow=true;G.add(m)}return G}}
/** 가운데가 솟은 별 */
function star(R,r,d){const a=[],P=i=>{const q=i%2?r:R,t=PI/2+i*PI/5;return [Math.cos(t)*q,Math.sin(t)*q,0]},N=10;for(let i=0;i<N;i++){const A=P(i),B=P((i+1)%N);a.push(0,0,d,...A,...B,0,0,-d,...B,...A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g}
/** 두 점을 잇는 둥근 막대. 양 끝 굵기가 다를 수 있음 */
function limb(K,m,a,b,ra,rb=ra){const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(rb,ra,l,18,1,true),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),e=new THREE.Euler().setFromQuaternion(q);K.add(m,g,a.clone().add(b).multiplyScalar(.5),[e.x,e.y,e.z]);K.add(m,new THREE.SphereGeometry(ra,18,12),a);K.add(m,new THREE.SphereGeometry(rb,18,12),b)}
/** 리본: 곡선을 따라 납작한 띠를 이음. w 너비, t 두께(끝으로 갈수록 가늘게) */
function band(K,m,pts,w,t,{n=44,taper=[.25,.25],face=null,closed=false}={}){const c=new THREE.CatmullRomCurve3(pts,closed),P=[],I=[],S=10;for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),T=c.getTangent(u),F=(face?face(p,u):V(0,0,1)).clone().normalize(),W=T.clone().cross(F).normalize(),D=W.clone().cross(T).normalize(),k=Math.min(1,taper[0]+(1-taper[0])*Math.min(1,u*5),taper[1]+(1-taper[1])*Math.min(1,(1-u)*5));
    for(let j=0;j<S;j++){const a=j/S*2*PI,cx=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6,sy=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6;P.push(...p.clone().addScaledVector(W,cx*w/2*k).addScaledVector(D,sy*t/2).toArray())}}
  for(let i=0;i<n;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S,d=a+S,e=b+S;I.push(a,b,d,b,e,d)}for(const r of [0,n])for(let j=1;j<S-1;j++)r?I.push(r*S,r*S+j,r*S+j+1):I.push(0,j+1,j);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // 바깥을 보게 맞춤
  const q=g.attributes.position,nn=g.attributes.normal,m0=V(0,0,0);for(let j=0;j<S;j++)m0.add(V().fromBufferAttribute(q,(n>>1)*S+j));m0.multiplyScalar(1/S);let s=0;for(let j=0;j<S;j++)s+=V().fromBufferAttribute(q,(n>>1)*S+j).sub(m0).dot(V().fromBufferAttribute(nn,(n>>1)*S+j));if(s<0){g.setIndex(I.reduce((o,_,i)=>(i%3===0&&o.push(I[i],I[i+2],I[i+1]),o),[]));g.computeVertexNormals()}K.add(m,g)}
function ball(K,p,r,ry=0){K.add('white',new THREE.SphereGeometry(r,32,24),p);const M=new THREE.Matrix4().makeRotationY(ry);for(const s of [-1,1]){const at=u=>{const y=u*.90,x=s*(.44+.26*y*y),z=Math.sqrt(Math.max(.02,1-x*x-y*y));return V(x,y,z).multiplyScalar(r*1.005)},C=[];for(let i=0;i<=16;i++)C.push(at(-1+i/8).applyMatrix4(M).add(p));K.add('red',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C),30,r*.022,5));
    for(let i=1;i<9;i++){const u=-.95+i*.211,a=at(u),b=at(u+.06),d=V(s*.17,.10,0).multiplyScalar(r),h=[a.clone().sub(d),a,a.clone().add(V(s*.17,-.10,0).multiplyScalar(-r)).add(V(s*.34*r,0,0))];for(const e of [V(-s*.15,.09,0),V(s*.15,.09,0)]){const x=a.clone().add(e.multiplyScalar(r)).normalize().multiplyScalar(r*1.012).applyMatrix4(M).add(p),y=a.clone().applyMatrix4(M).add(p);limb(K,'red',y,x,r*.03,r*.024)}}}}
/** 받침: 남색 단과 금띠, 앞면의 별과 월계수 */
function base(K){const el=.80,ring=(m,pr)=>K.add(m,new THREE.LatheGeometry(pr.map(([x,y])=>new THREE.Vector2(x,y)),48),null,null,[1,1,el]);
  ring('navy',[[0,0],[.262,0],[.27,.008],[.27,.046],[.262,.054],[0,.054]]);ring('gold',[[0,.052],[.250,.052],[.257,.060],[.257,.078],[.248,.090],[0,.090]]);ring('navy',[[0,.088],[.236,.088],[.232,.10],[.208,.222],[.200,.234],[0,.234]]);ring('gold',[[0,.232],[.172,.232],[.182,.240],[.182,.262],[.172,.274],[0,.274]]);
  const f=(x,y)=>{const r=.236-(y-.088)*.19;return V(x,y,Math.sqrt(Math.max(0,r*r-x*x))*el)},tl=-.17;
  K.add('gold',star(.053,.024,.022),f(0,.158).add(V(0,0,.002)),[tl,0,0]);
  for(const s of [-1,1]){const g=u=>f(s*(.082+.062*u+.0*u*u),.118+.082*u*u+.012*u);for(let i=0;i<4;i++){const u=.12+i*.27,p=g(u),a=Math.atan2(g(u+.05).y-p.y,(g(u+.05).x-p.x)*s);for(const q of i===3?[0]:[-1,1]){const t=a+q*.75,c=p.clone().add(V(s*Math.cos(t)*.017,Math.sin(t)*.017,.001));K.add('gold',new THREE.SphereGeometry(1,12,8),c,[tl,s*.45,s>0?t:PI-t],[.019,.0095,.008])}}}}
function neck(K){K.add('gold',new THREE.LatheGeometry([[.125,0],[.095,.012],[.066,.03],[.058,.055],[.062,.082],[.085,.103],[.125,NL+.012],[0,NL+.014]].map(([x,y])=>new THREE.Vector2(x,NB-.004+y)),40));K.dy=NL}
function batter(){const K=new Kit();base(K);neck(K);
  // 아래에서 비틀려 올라가는 금빛 기둥
  band(K,'gold',[V(-.02,.262,0),V(.03,.34,-.02),V(.05,.44,-.03),V(.03,.54,-.04)],.21,.11,{taper:[1,.5]});band(K,'gold',[V(-.12,.285,.02),V(.0,.300,.085),V(.12,.35,.06),V(.20,.45,-.01)],.075,.045,{taper:[.3,.2],face:(p)=>V(p.x*.9,.35,1)});
  // 뒤판과 C자 테두리
  const cx=.018,cy=.675,ell=(rx,ry,a0,a1,z,n=14)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return V(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry,z)});
  K.add('navy',new THREE.SphereGeometry(1,36,20),V(cx,cy,-.055),null,[.215,.225,.030]);K.add('gold',new THREE.SphereGeometry(1,36,20),V(cx,cy,-.072),null,[.222,.235,.030]);
  band(K,'gold',[...ell(.262,.268,.42*PI,1.28*PI,-.02),V(-.12,.43,.01),V(-.02,.385,.04)],.046,.060,{taper:[.5,.3]});band(K,'blue',[...ell(.218,.226,.16*PI,1.20*PI,-.018)],.050,.042,{taper:[.5,.3]});band(K,'gold',[...ell(.262,.262,.02*PI,.46*PI,-.03)],.026,.050,{taper:[.6,.6]});
  // 오른쪽 위에서 몸을 감고 왼쪽 아래로 내려오는 띠 세 줄
  const sw=(o,z)=>[V(.255+o*.3,.70+o*.3,-.03),V(.245+o*.6,.60,.01+z),V(.17+o*.8,.475-o*.6,.055+z),V(.05+o*.5,.375-o,.085+z),V(-.10,.318-o*.6,.055+z)],fc=p=>V(p.x*1.1,.15,1);
  band(K,'blue',sw(0,0),.062,.040,{face:fc});band(K,'white',sw(.040,.002),.026,.042,{face:fc});band(K,'gold',sw(.066,.0),.030,.048,{face:fc});band(K,'gold',sw(-.046,.006),.026,.044,{face:fc});
  // 타자
  const g='gold';K.add(g,new THREE.SphereGeometry(.101,32,22),V(.020,.752,.055));K.add(g,new THREE.SphereGeometry(.082,24,18),V(.046,.718,.060));K.add(g,new THREE.SphereGeometry(1,28,14),V(.098,.742,.068),[.05,0,-.16],[.066,.014,.070]);K.add(g,new THREE.SphereGeometry(.026,16,12),V(.010,.718,.142),null,[1,1.2,.6]);
  limb(K,g,V(.018,.640,.045),V(.025,.535,.035),.060,.052);K.add(g,new THREE.SphereGeometry(.062,20,14),V(.030,.520,.03));
  limb(K,g,V(.065,.628,.07),V(.060,.580,.115),.030,.026);limb(K,g,V(.060,.580,.115),V(-.040,.588,.125),.026,.024);limb(K,g,V(-.035,.630,.06),V(-.075,.585,.105),.030,.025);limb(K,g,V(-.075,.585,.105),V(-.050,.602,.125),.025,.024);
  K.add(g,new THREE.SphereGeometry(.029,16,12),V(-.046,.590,.130));K.add(g,new THREE.SphereGeometry(.027,16,12),V(-.060,.612,.126));K.add(g,new THREE.SphereGeometry(.019,14,10),V(-.030,.566,.128));limb(K,g,V(-.035,.573,.128),V(-.100,.650,.112),.011,.016);limb(K,g,V(-.100,.650,.112),V(-.165,.728,.096),.019,.029);
  limb(K,g,V(.005,.512,.045),V(-.055,.445,.075),.050,.042);limb(K,g,V(-.055,.445,.075),V(-.092,.392,.070),.041,.032);K.add(g,new THREE.SphereGeometry(1,16,12),V(-.108,.368,.085),[0,0,.25],[.046,.024,.032]);limb(K,g,V(.055,.512,.035),V(.118,.440,.045),.050,.042);limb(K,g,V(.118,.440,.045),V(.140,.390,.030),.040,.032);
  // 공과 꼭대기 별
  K.add('gold',new THREE.TorusGeometry(.090,.013,12,40),V(.205,.805,.022),[0,.15,0]);K.add('gold',new THREE.SphereGeometry(1,28,18),V(.203,.805,.0),null,[.094,.094,.05]);ball(K,V(.208,.805,.032),.083,.12);K.add('gold',star(.104,.046,.046),V(.005,.915,.018),[0,0,.05]);return K.done()}
function starT(){const K=new Kit();base(K);neck(K);
  band(K,'gold',[V(0,.262,0),V(0,.33,0),V(0,.43,0)],.15,.10,{taper:[1,1],n:12});
  // 뾰족한 별 판: 금테 안에 남색
  const Q=[[0,.935],[.060,.800],[.120,.765],[.232,.690],[.150,.600],[.175,.455],[.060,.420],[0,.400]],shape=(k,dy)=>{const s=new THREE.Shape(),c=.62;[...Q,...Q.slice(1,-1).reverse().map(([x,y])=>[-x,y])].forEach(([x,y],i)=>{const a=x*k,b=c+(y-c)*k+dy;i?s.lineTo(a,b):s.moveTo(a,b)});s.closePath();return s};
  const ex=(s,d,b)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});K.add('navy',ex(shape(1.03,0),.030,.006),V(0,0,-.036));K.add('gold',ex(shape(.99,0),.052,.007),V(0,0,-.046));K.add('navy',ex(shape(.82,.002),.010,.003),V(0,0,.014));
  // 엇갈린 배트
  for(const s of [-1,1]){limb(K,'gold',V(-s*.06,.52,.018),V(s*.075,.705,.030),.018,.026);limb(K,'gold',V(s*.075,.705,.030),V(s*.158,.818,.036),.030,.041)}
  K.add('gold',new THREE.CylinderGeometry(.146,.146,.07,44),V(0,.612,.030),[PI/2,0,0]);K.add('gold',new THREE.TorusGeometry(.139,.014,12,48),V(0,.612,.066));ball(K,V(0,.612,.090),.129);
  for(const s of [-1,1])K.add('gold',star(.068,.030,.030),V(s*.180,.478,.050),[0,s*.15,s*-.12]);
  // 공 아래에서 엇갈리는 띠
  const fc=p=>V(p.x*1.2,.1,1);for(const s of [1,-1]){const z=s>0?.012:0,X=(o,w,m,t=.036)=>band(K,m,[V(-s*.205,.318+o*.9,.0+z),V(-s*.12,.352+o,.062+z),V(0,.408+o,.090+z),V(s*.12,.462+o,.072+z),V(s*.185,.520+o,.03+z)],w,t,{face:fc,taper:[.9,.3]});X(0,.052,'blue');X(-.036,.026,'white',.038);X(.034,.022,'gold',.042);X(-.058,.020,'gold',.042)}
  return K.done()}
export const trophy=k=>k==='reg'?starT():batter();
