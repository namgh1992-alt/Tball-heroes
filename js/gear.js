// 선수 시트에 맞춘 차림: 옷 무늬(코드로 그린 그림), 소품(코드로 만든 입체), 머리·모자 색. 뼈대와 동작은 건드리지 않음
const NQZ={heart:.023,star:.024,bolt:.025,wing:.025};
import * as THREE from 'three';
import {tactile} from './quality.js';
import {GEAR,HC2,SK2} from './gearlist.js';
import {markOn,sweatGeo} from './wear.js';
export {GEAR};
const PI=Math.PI,D2=PI/180,C3=h=>new THREE.Color(h);
const HCEN=new THREE.Vector3(0,1.1036,-.0050);
// ---------- 색: a 팀 색, b 둘째 색, w 흰색, 그 밖에는 색 이름 그대로
const NAMED={w:'#F7F1E4',k:'#2B2E38',y:'#F4BC3C',g:'#5FA544',G:'#2F6B3A',r:'#D9402F',o:'#EE8A2E',p:'#F39BB4',s:'#8CC8EE',n:'#8A5A34',N:'#5B3A26',v:'#7A5BB8',c:'#F4E7CB',e:'#BFC5CC',t:'#2F9C98',l:'#C9BCF0'};
let CA,CB;
// 시트에 그려진 유니폼 색과 신발 색. 팀 색을 그대로 쓰면 조명 때문에 밝게 보여서 옷감용 색을 따로 둠
const CLOTH={'#20296A':'#262e66','#F2C14E':'#f2b93f','#2F7D5B':'#1f6048','#E9F2E4':'#efe8cf','#58A83B':'#3f8230','#F4E3B2':'#f3e3bd','#1C8CA8':'#157489','#F0B93A':'#f2b632','#5B4BB5':'#4f3aa8','#DDE3FF':'#d3c9f3','#D9772B':'#e2721d','#1F6F5C':'#1d6350','#C8372D':'#b72f28','#FBE9D0':'#f7e6cb','#2D4E8A':'#263f7c','#C9A46A':'#dbab5e','#3F5E78':'#41597f','#CDE4F2':'#b5d3ec','#B3263E':'#a02a42','#7FC4B2':'#7fb8a4','#F5F1E3':'#f5e8cd','#C99A2E':'#d2931f'};
const SHOE=[['b','b','#4A4C55','b'],['a','c','c','c'],['a','a','c','c'],['a','b','c','c'],['a','a','w','w'],['b','b','c','c'],['a','a','c','c'],['a','a','c','c'],['a','a','w','w'],['a','a','c','c'],['b','b','c','c']];const tok=t=>t==='a'?CA:t==='b'?CB:NAMED[t]||t;
// 머리카락 두 번째 색: 어디부터 물들일지
const smo=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const TINT={shave:(x,y,z)=>Math.max(smo(Math.abs(x),.15,.19)*(1-smo(y,1.20,1.24)),smo(-z,.13,.17)*(1-smo(y,1.12,1.17))),wild:(x,y,z)=>Math.max(1-smo(y,1.0,1.10),smo(-z,.20,.34)*(1-smo(y,1.18,1.34)),smo(Math.abs(x),.26,.36)*(1-smo(y,1.14,1.28))),hem:(x,y,z)=>1-smo(y+Math.abs(x)*.0,.93,1.0),tip2:(x,y,z)=>smo(Math.abs(x),.20,.23)*(1-smo(y,1.08,1.14)),side:(x,y,z)=>smo(Math.abs(x),.17,.20)*(1-smo(Math.abs(x),.25,.27))*smo(z,.02,.08)*(1-smo(y,1.12,1.18)),pony:(x,y,z)=>smo(Math.hypot(x,y-1.10,z),.29,.33)*(1-smo(y,1.06,1.24)),fire:(x,y,z)=>smo(-z+Math.abs(x)*.3-(y-1.1)*.25,-.03,.05),low:(x,y,z)=>1-smo(y,.98,1.12),tip:(x,y,z)=>Math.max(smo(-z,.36,.46)*0,smo(Math.hypot(x,(y-1.08)*(y<1.08?.75:1),z),.31,.38)),streak:(x,y,z)=>smo(x,-.135,-.12)*(1-smo(x,-.075,-.06))*smo(z,-.05,.05),streak2:(x,y,z)=>smo(Math.abs(x),.215,.235)*(Math.sin(x*70+z*90)>.35?1:0),braid:(x,y,z)=>smo(-z,.17,.20)*(Math.sin((y+Math.abs(x)*.6)*52)>.15?1:0)};
export const tintOf=g=>{if(!g.tint||g.tint==='lock')return null;const c=C3(g.tc),f=TINT[g.tint];return(x,y,z,o)=>o.lerp(c,f(x,y,z))};
export function resolve(g,l,uni){CA=CLOTH[uni.a]||uni.a;CB=CLOTH[uni.b]||uni.b;const sh=SHOE[uni.m]||['a','a','c','c'],sc=i=>C3(tok(sh[i])),a=C3(CA),b=C3(CB),W=C3('#ffffff'),asa=uni.m===0,h=C3(HC2[g.id]||l.hc),skin=g.id?C3(l.skin).lerp(C3(SK2[g.id]),.7):C3(l.skin),white=uni.a.toUpperCase()==='#F5F1E3';skin.lerp(C3('#ffe9d2'),.07);const T=(k,d)=>g[k]!==undefined?C3(tok(g[k])):d;
  const pants=C3(g.pants||'#F4F2F3');
  const c={hair:h,hair_dark:h.clone().multiplyScalar(.72),skin,team_main:a,team_sub:b,strap:b.clone().lerp(W,.18),pants,cuff:pants,ear:skin.clone().multiply(C3('#FBE2D4')),freckle:skin.clone().multiplyScalar(.6),nose:skin.clone().multiply(C3('#ffeae2')),lip:skin.clone().multiply(C3('#8a5038')),crease:skin.clone().multiply(C3('#d9ab95')),iris:C3(g.eye||'#4a2616'),iris2:C3(g.eye2||'#74421f'),lash:C3('#1c100d'),
    patch:T('patch',C3('#26324c')),patchr:T('patchr',C3('#6f86a8')),trim:T('trim',b),stripe:T('stripe',asa||uni.m===5||uni.m===7?b:a),sock:T('sock',a),shoe:T('shoe',sc(0)),shoe2:T('shoe2',asa?b.clone().lerp(W,.12):sc(3)),mid:T('mid',sc(2)),sole:T('sole',C3('#3C3F4A')),toe:T('toe',sc(1)),trimS:T('trimS',b),stripe2:T('stripe2',a),rand:g.randc?C3(g.randc):asa?b:T('mid',sc(2)),hair2:g.tint==='lock'?C3(g.tc):h,under:T('under',skin),tr2:T('tr2',b),
    hatA:T('hA',a),hatB:T('hB',b),hatC:T('hC',b),hatP:T('hP',a),pom:T('pom',C3('#F3EADA')),tie:T('tie',b),earA:T('hE',T('hA',a)),earC:T('hI',T('hC',b)),wire:T('wire',C3('#C9CCD2')),glass:T('glass',C3('#9fd3ea'))};
  c.hem=g.hem!==undefined?C3(tok(g.hem)):c.trim;c.heel=g.heel!==undefined?C3(tok(g.heel)):c.shoe;c.hatT=g.hT!==undefined?C3(tok(g.hT)):c.hatB;c.hatP=g.hP!==undefined?c.hatP:c.hatA;c.hatQ=g.hQ!==undefined?C3(tok(g.hQ)):c.hatA;c.hatR=g.hR!==undefined?C3(tok(g.hR)):c.hatA;if(g.tr)c.team_sub=T('tr',b);if(g.brow)c.hair_dark=T('brow');return c}
// ---------- 옷 펼친 그림: 몸통은 한 바퀴, 소매는 바깥쪽이 가운데
const CIR=.80,TY0=.468,TH=.340,SW=.36,SH=.30,TW=768,PM=TW/CIR,THT=Math.round((TH+SH)*PM);
const SX=h=>(h?SW+.03:0)*PM;const SG={};
function sleeveAxes(kit){const J=n=>new THREE.Vector3().setFromMatrixPosition(kit.inv[kit.bones.indexOf(n)].clone().invert());const s=[];for(const q of ['L','R']){const a=J('upper_arm'+q),b=J('hand'+q),d=b.clone().sub(a).normalize(),sx=Math.sign(a.x),o=new THREE.Vector3(sx,0,0).addScaledVector(d,-sx*d.x).normalize(),f=new THREE.Vector3(0,0,1).addScaledVector(d,-d.z).normalize();s.push({a,d,o,f,sx})}return s}
export function shirtGeo(kit,short){const pn=short?'TopS':'Top',sk_=pn+(kit.lo?'_':'');if(SG[sk_])return SG[sk_];const AX=sleeveAxes(kit),m=kit.parts[pn][0].geometry.toNonIndexed(),p=m.attributes.position,n=p.count,uv=new Float32Array(n*2),j=m.attributes.skinIndex,w=m.attributes.skinWeight,arm=kit.bones.map(b=>/^(upper_arm|forearm)/.test(b));
  const v=new THREE.Vector3(),at=(i)=>{let s=0;for(let e=0;e<4;e++)if(arm[j.getComponent(i,e)])s+=w.getComponent(i,e);return s};
  for(let i=0;i<n;i+=3){const sl=(at(i)+at(i+1)+at(i+2))/3>.42,cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
    if(sl){const h=cx>0?0:1,A=AX[h].sx===Math.sign(cx)?AX[h]:AX[1-h];const T=[];for(let e=0;e<3;e++){v.fromBufferAttribute(p,i+e).sub(A.a);T.push([Math.atan2(v.dot(A.f),v.dot(A.o)),v.dot(A.d)])}
      for(let e=1;e<3;e++){if(T[e][0]-T[0][0]>PI)T[e][0]-=2*PI;if(T[0][0]-T[e][0]>PI)T[e][0]+=2*PI}
      const sg=cx>0?-1:1; // 겉에서 볼 때 글자가 뒤집히지 않게
      T.forEach(([a,t],e)=>{const X=SX(cx>0?0:1)+Math.min(1,Math.max(0,.5+sg*a/(2*PI)))*SW*PM,Y=(TH+Math.min(SH-.002,Math.max(.002,t+.03)))*PM;uv[(i+e)*2]=X/TW;uv[(i+e)*2+1]=1-Y/THT})}
    else{const U=[];for(let e=0;e<3;e++){v.fromBufferAttribute(p,i+e);U.push([(Math.atan2(v.x,v.z)/(2*PI)+.25+1)%1,v.y])}for(let e=1;e<3;e++){if(U[e][0]-U[0][0]>.5)U[e][0]-=1;if(U[0][0]-U[e][0]>.5)U[e][0]+=1}
      U.forEach(([u,y],e)=>{uv[(i+e)*2]=u;uv[(i+e)*2+1]=1-Math.min(TH-.002,Math.max(.002,TY0+TH-y))*PM/THT})}}
  const g=new THREE.BufferGeometry();for(const k of ['position','normal','skinIndex','skinWeight'])g.setAttribute(k,m.attributes[k]);const cc=m.attributes.color;if(cc)g.setAttribute('color',cc);g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return SG[sk_]=g}
// ---------- 무늬 붓: 가로세로 -50~50 칸
const Q=(x,d,f,s,lw=5)=>{const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p)}if(s){x.strokeStyle=s;x.lineWidth=lw;x.stroke(p)}};
const dot=(x,X,Y,r,f,s,lw=4)=>{x.beginPath();x.arc(X,Y,r,0,7);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=lw;x.stroke()}};
const ell=(x,X,Y,a,b,f,r=0)=>{x.beginPath();x.ellipse(X,Y,a,b,r,0,7);x.fillStyle=f;x.fill()};
const spin=(x,n,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i*2*PI/n);f(i);x.restore()}};
export const MO={
 sun(x,c,d){dot(x,0,0,19,c);spin(x,12,i=>Q(x,i%2?'M-4-26L0-40L4-26Z':'M-5-25L0-49L5-25Z',c));if(d)dot(x,0,0,11,null,d,3)},
 sunrise(x,c,d){Q(x,'M-22 14A22 22 0 0 1 22 14Z',c);for(let i=0;i<7;i++){x.save();x.translate(0,14);x.rotate((i-3)*.48);Q(x,'M-4-28L0-48L4-28Z',c);x.restore()}Q(x,'M-48 32Q-30 14-14 26Q4 8 20 24Q34 14 48 32',null,c,5);if(d)Q(x,'M-14 8Q0-8 14 8',null,d,3)},
 sunface(x,c,d){MO.sun(x,c);dot(x,0,0,14,d||'#fff6d8');dot(x,-5,-2,2.4,c);dot(x,5,-2,2.4,c);Q(x,'M-5 4Q0 9 5 4',null,c,2.4)},
 calendar(x,c,d){dot(x,0,0,46,null,c,5);dot(x,0,0,33,null,c,4);dot(x,0,0,16,c);spin(x,8,()=>Q(x,'M-5-34L0-45L5-34Z',c));spin(x,8,()=>{x.rotate(.39);dot(x,0,-24,4,c)});if(d)dot(x,0,0,8,d)},
 swirl(x,c){Q(x,'M-46 6Q-20-14 6-6Q30 2 26-20Q20-38 4-30Q-6-22 4-14',null,c,7);Q(x,'M-40 24Q-6 8 16 20Q38 30 38 12Q34 0 24 6',null,c,7);Q(x,'M-22 40Q0 30 18 40',null,c,6)},
 wind(x,c){Q(x,'M-44-10H14Q34-10 34-26Q32-40 18-38Q8-34 12-26',null,c,7);Q(x,'M-32 8H30Q46 8 44 24Q40 36 28 32',null,c,7);Q(x,'M-44 26H8',null,c,7)},
 spiral(x,c){x.beginPath();for(let a=0;a<15;a+=.2)x.lineTo(Math.cos(a)*a*3,Math.sin(a)*a*3);x.strokeStyle=c;x.lineWidth=6;x.stroke()},
 storm(x,c,d){for(const [r,a] of [[44,0],[32,1.6],[19,3.4]]){x.beginPath();x.arc(0,0,r,a,a+4.4);x.strokeStyle=r===32?d||c:c;x.lineWidth=7;x.stroke()}dot(x,0,0,6,c)},
 cloud(x,c,d){Q(x,'M-34 16A15 15 0 0 1-30-14A20 20 0 0 1 6-24A17 17 0 0 1 32-8A13 13 0 0 1 34 16Z',d||null,c,5)},
 rain(x,c){for(const [a,b] of [[-28,-26],[-4,-34],[20,-26],[-18,2],[6,-4],[30,2],[-28,28],[-4,24],[20,30]])Q(x,`M${a+4} ${b-7}L${a-4} ${b+8}`,null,c,5)},
 drop(x,c,d){Q(x,'M0-46Q28-6 26 14A26 26 0 0 1-26 14Q-28-6 0-46Z',c);if(d)Q(x,'M-12 14A13 13 0 0 0 0 28',null,d,5)},
 drops(x,c,d){for(const [a,b,s] of [[-30,-20,.3],[4,-34,.32],[32,-10,.3],[-16,8,.34],[18,18,.3],[-34,34,.26],[0,40,.24]]){x.save();x.translate(a,b);x.scale(s,s);MO.drop(x,c,d);x.restore()}},
 wave(x,c){Q(x,'M-50 10Q-36-26-10-20Q12-14 6 2Q-2 10-8 0',null,c,7);Q(x,'M0 14Q18-20 40-10Q52-2 44 10Q36 14 34 6',null,c,7);Q(x,'M-48 28Q-24 14 0 28T48 28',null,c,6)},
 bolt(x,c,d){Q(x,'M10-50L-26 6H-4L-14 50L28-10H4L22-50Z',c,d,4)},
 leaf(x,c,d){Q(x,'M0-48Q34-14 0 44Q-34-14 0-48Z',c);Q(x,'M0-34V50M0-10L12-20M0 8L14-4M0-10L-12-20M0 8L-14-4',null,d||'#ffffff90',3.5)},
 twig(x,c,d){Q(x,'M-34 40Q0 10 30-42',null,c,5);for(const [X,Y,r] of [[-20,14,-1.2],[-8,30,1.9],[0,-6,-1.0],[14,12,2.1],[16,-28,-.7],[30,-10,2.3]]){x.save();x.translate(X,Y);x.rotate(r);x.scale(.32,.32);MO.leaf(x,d||c,'#ffffff70');x.restore()}},
 clover(x,c){for(const a of [0,2.09,4.19]){x.save();x.rotate(a);Q(x,'M0 0Q-28-14-14-34Q-4-42 0-30Q4-42 14-34Q28-14 0 0Z',c);x.restore()}Q(x,'M0 0Q4 24 14 44',null,c,5)},
 oak(x,c,d){Q(x,'M0-46Q14-42 12-28Q30-30 26-12Q40-6 26 8Q30 24 8 24L0 48L-8 24Q-30 24-26 8Q-40-6-26-12Q-30-30-12-28Q-14-42 0-46Z',c);Q(x,'M0-30V44',null,d||'#fff9',4)},
 flower(x,c,d){spin(x,5,()=>ell(x,0,-24,15,20,c));dot(x,0,0,12,d||'#F4BC3C')},
 tulip(x,c,d){Q(x,'M0 46V6M0 34Q-24 30-22 12M0 34Q24 30 22 12',null,d||'#5FA544',5);Q(x,'M-18-34Q-10-26 0-42Q10-26 18-34Q24 4 0 8Q-24 4-18-34Z',c)},
 vine(x,c,d){Q(x,'M-48 18Q-24-22 0 6T48-14',null,c,5);[[-30,-14],[-8,16],[12,-14],[34,10]].forEach(([a,b],i)=>{x.save();x.translate(a,b);x.scale(.3,.3);i%2?MO.flower(x,d||c,c):(x.rotate(i),MO.leaf(x,c));x.restore()})},
 paw(x,c){ell(x,0,16,24,19,c);ell(x,-30,-8,9,13,c,-.4);ell(x,-11,-24,10,14,c);ell(x,11,-24,10,14,c);ell(x,30,-8,9,13,c,.4)},
 claw(x,c){for(const a of [-20,0,20])Q(x,`M${a-6}-40Q${a+14} 0 ${a-6} 42`,null,c,7)},
 foot3(x,c){Q(x,'M0 44V-8M0 4L-26-30M0 4L26-30M0-8V-44',null,c,9)},
 up(x,c){Q(x,'M0-46L30-8H12V44H-12V-8H-30Z',c)},
 ways(x,c){spin(x,4,()=>Q(x,'M0-6V-36M-12-28L0-44L12-28',null,c,7))},
 star(x,c){Q(x,'M0-46L13-15L46-13L20 8L29 41L0 22L-29 41L-20 8L-46-13L-13-15Z',c)},
 star8(x,c,d){for(const k of [0,1]){x.save();x.rotate(k*PI/4);spin(x,4,()=>Q(x,`M-9-12L0-${k?38:49}L9-12Z`,c));x.restore()}dot(x,0,0,13,c);dot(x,0,0,6,d||'#fff')},
 stars(x,c){for(const [a,b,s] of [[-28,-26,.3],[22,-32,.24],[2,0,.36],[34,14,.24],[-26,26,.28],[14,38,.22]]){x.save();x.translate(a,b);x.scale(s,s);MO.star(x,c);x.restore()}},
 moon(x,c){Q(x,'M14-44A44 44 0 1 0 40 20A34 34 0 1 1 14-44Z',c)},
 phases(x,c){[-38,-13,13,38].forEach((X,i)=>{x.save();x.translate(0,X);x.scale(.25,.25);if(i===1)dot(x,0,0,40,c);else if(i===3)dot(x,0,0,38,null,c,14);else MO.moon(x,c);x.restore()})},
 ridge(x,c){Q(x,'M-50 24L-26-12L-14 4L4-28L22 2L32-10L50 24',null,c,6)},
 pine(x,c,d){Q(x,'M0-46L22-14H12L30 12H14L34 36H-34L-14 12H-30L-12-14H-22Z',c);Q(x,'M-5 36H5V48H-5Z',d||c)},
 flame(x,c,d){Q(x,'M4-48Q34-16 28 14Q26 44 0 46Q-28 44-28 14Q-26-4-12-18Q-8-6-2-6Q8-22 4-48Z',c);if(d)Q(x,'M2 0Q18 14 12 30Q8 40 0 40Q-14 38-12 24Q-8 12 2 0Z',d)},
 gear(x,c){spin(x,8,()=>Q(x,'M-8-30L-6-46H6L8-30Z',c));dot(x,0,0,24,null,c,16)},
 grain(x,c){Q(x,'M0 48V-20',null,c,4);for(let i=0;i<5;i++)for(const s of [-1,1])ell(x,s*11,-24+i*13,6,10,c,s*.6);ell(x,0,-38,6,11,c)},
 grains(x,c){[-30,0,30].forEach((a,i)=>{x.save();x.translate(a,i%2?-4:6);x.rotate((i-1)*.2);x.scale(.62,.8);MO.grain(x,c);x.restore()})},
 fish(x,c,d){Q(x,'M-34 0Q-8-28 26-4L46-20V20L26 4Q-8 28-34 0Z',c);dot(x,-20,-4,4,d||'#fff');Q(x,'M-6-12Q2 0-6 12M8-10Q14 0 8 10',null,d||'#fff',3)},
 knot(x,c){for(const [a,b] of [[-15,-11],[15,-11],[0,15]])dot(x,a,b,22,null,c,6);dot(x,0,-2,42,null,c,4)},
 braidk(x,c){Q(x,'M-50-10Q-25 24 0 0T50 10M-50 10Q-25-24 0 0T50-10',null,c,6);for(const a of [-26,26])dot(x,a,0,5,c)},
 dog(x,c,d){Q(x,'M-30-34L-8-22H10L32-34L30-4Q28 26 12 34Q0 42-12 34Q-28 26-30-4Z',c);dot(x,-11,-2,4,d||'#fff');dot(x,11,-2,4,d||'#fff');ell(x,0,16,7,5,d||'#fff')},
 horse(x,c){Q(x,'M-20 46Q-26 6-6-18L-8-42L6-30Q26-26 34 2L22 12Q12 4 4 6Q8 24 16 46Z',c)},
 bird(x,c,d){Q(x,'M-46-4L-26-18Q-10-26 2-10Q18-40 46-40Q38-4 14 14Q-4 28-22 14Q-30 4-46-4Z',c);dot(x,-22,-8,3.5,d||'#fff')},
 raven(x,c){MO.bird(x,c,'#cfe');Q(x,'M10 14L30 34L4 24Z',c)},
 butterfly(x,c,d){for(const s of [-1,1]){ell(x,s*22,-14,20,18,c,s*-.5);ell(x,s*17,18,14,15,d||c,s*.5)}Q(x,'M0-30V32M0-28L-10-42M0-28L10-42',null,'#3b2a2a',5)},
 corn(x,c,d){ell(x,0,-6,17,38,c);for(let j=-3;j<3;j++)for(const a of [-7,0,7])dot(x,a,j*10,3,'#fff8');Q(x,'M0 48Q-34 30-22-10Q-10 16 0 34Q10 16 22-10Q34 30 0 48Z',d||'#5FA544')},
 snake(x,c,d){Q(x,'M-46 20Q-36-20-14 0T14 4T36-18',null,c,13);dot(x,38,-22,11,c);dot(x,41,-25,3.5,'#fff');for(const a of [-32,-12,6])dot(x,a,a===-12?0:2,3.5,d||'#fff')},
 steps(x,c){Q(x,'M-46 36V20H-32V4H-18V-12H-6V-30H6V-12H18V4H32V20H46V36Z',c);Q(x,'M0-20V36',null,'#ffffffa0',7)},
 book(x,c,d){Q(x,'M0-20Q-22-34-42-24V28Q-22 18 0 32Q22 18 42 28V-24Q22-34 0-20Z',c);Q(x,'M0-20V32M-32-10L-10-6M-32 4L-10 8M10-6L32-10M10 8L32 4',null,d||'#fff',4)},
 tiles(x,c,d){for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.fillStyle=(i+j)%2?c:d||c;x.fillRect(-46+i*24-(j%2)*4,-46+j*24,20,20)}},
 dragon(x,c,d){Q(x,'M-40 34Q-44 0-16-2Q10-4 4 16Q0 30 16 26Q36 20 28-8L40-16L26-22L22-38L10-26Q-8-26-20-18',null,c,9);dot(x,24,-17,3,d||'#fff')},
 scale(x,c){Q(x,'M0-40V36M-18 40H18M-34-26H34M-34-26L-46 6M-34-26L-22 6M34-26L22 6M34-26L46 6',null,c,5);Q(x,'M-48 6H-20Q-24 20-34 20Q-44 20-48 6ZM20 6H48Q44 20 34 20Q24 20 20 6Z',c)},
 wing(x,c,d){Q(x,'M-44-24Q0-46 44-30Q36-14 24-12Q28 0 12 2Q14 14-4 14Q-6 26-24 22Q-40 4-44-24Z',c);Q(x,'M-30-16Q0-26 30-24M-24-4Q-4-12 14-8M-20 8Q-10 2 0 4',null,d||'#fff9',4)},
 furrow(x,c){for(const a of [-30,-10,10,30])Q(x,`M-46 ${a+8}Q-20 ${a-10} 0 ${a}T46 ${a-6}`,null,c,5)},
 wedge(x,c){for(const [a,b,r] of [[-28,-26,0],[4,-26,0],[32,-22,1.57],[-28,10,1.57],[4,12,0],[30,18,0]]){x.save();x.translate(a,b);x.rotate(r);Q(x,'M-9-10H9L2 0V18H-2V0Z',c);x.restore()}},
 handsun(x,c,d){MO.sun(x,c);dot(x,0,0,14,d||'#fff');Q(x,'M-6 8V-4M-2 8V-8M2 8V-8M6 8V-4',null,c,3.4)},
 snow(x,c){spin(x,6,()=>Q(x,'M0 0V-46M0-26L-13-38M0-26L13-38',null,c,5.5))},
 house(x,c,d){Q(x,'M0-42L44-4H32V38H-32V-4H-44Z',c);Q(x,'M0 34Q-16 30-12 12Q-4 14 0-4Q14 10 12 22Q10 32 0 34Z',d||'#F4BC3C')},
 bubbles(x,c){for(const [a,b,r] of [[-24,20,16],[14,-4,20],[-14,-26,10],[34,28,9],[34,-36,7],[2,38,7]]){dot(x,a,b,r,null,c,4.5);dot(x,a-r*.35,b-r*.35,r*.16,c)}},
 sprout(x,c,d){Q(x,'M0 44Q-2 10 0-8',null,c,6);Q(x,'M0-6Q-8-36-42-32Q-36-2 0-6Z',c);Q(x,'M0-10Q6-44 42-42Q38-8 0-10Z',d||c)},
 seeds(x,c){for(const [a,b,r] of [[-30,-20,.5],[0,-34,-.4],[28,-14,.9],[-12,4,-.7],[18,18,.3],[-30,30,1.1],[4,40,-.2]])ell(x,a,b,6,10,c,r)},
 lyre(x,c){Q(x,'M-14 40H14M-10 40Q-46 10-24-34Q-30-46-40-40M10 40Q46 10 24-34Q30-46 40-40M-26-24H26M-8-24V34M0-24V34M8-24V34',null,c,5)},
 pot(x,c,d){Q(x,'M-34-8H34Q40 34 0 38Q-40 34-34-8Z',c);Q(x,'M-42-10H42',null,c,8);Q(x,'M-12-20Q-20-30-10-40M8-20Q0-30 10-42',null,d||c,5)},
 drum(x,c,d){dot(x,0,0,40,d||null,c,7);dot(x,0,0,22,null,c,4);spin(x,3,()=>Q(x,'M0 0Q12-4 10-16Q0-22-4-12',c))},
 rabbit(x,c,d){ell(x,-11,-28,8,20,c,-.15);ell(x,11,-28,8,20,c,.15);ell(x,0,12,28,25,c);dot(x,-10,8,3.6,d||'#5B3A26');dot(x,10,8,3.6,d||'#5B3A26');dot(x,0,17,3,'#F39BB4')},
 apple(x,c,d){Q(x,'M0-18Q-34-34-38 4Q-34 44 0 38Q34 44 38 4Q34-34 0-18Z',c);Q(x,'M0-18Q0-34 6-42',null,'#5B3A26',5);Q(x,'M6-30Q14-48 32-42Q26-26 6-30Z',d||'#5FA544')},
 weave(x,c){for(let j=0;j<5;j++)for(let i=0;i<5;i++){x.fillStyle=c;(i+j)%2?x.fillRect(-46+i*19,-42+j*19,16,6):x.fillRect(-41+i*19,-46+j*19,6,16)}},
 rune(x,c){Q(x,'M-34-36V36M-34-30L-14-12M-34-8L-14 10M4-36V36M4-10L24-30M4-10L24 12M40-34V36',null,c,6)},
 check(x,c){for(let j=0;j<6;j++)for(let i=0;i<6;i++)if((i+j)%2){x.fillStyle=c;x.fillRect(-48+i*16,-48+j*16,16,16)}},
 rainbow(x){['#E2554B','#F19A3E','#F6D04B','#6DB65B','#4E9BD8','#8464C0'].forEach((c,i)=>{x.beginPath();x.arc(0,24,46-i*6.4,PI,0);x.strokeStyle=c;x.lineWidth=6.6;x.stroke()})},
 stitch(x,c){for(let i=0;i<5;i++)Q(x,`M-42 ${-36+i*18}H-26M-14 ${-36+i*18}H4M16 ${-36+i*18}H34`,null,c,5)},
 xst(x,c){Q(x,'M-30-30L30 30M30-30L-30 30',null,c,10)},
 river(x,c,d){for(const [o,k] of [[-22,c],[-8,d||c],[6,c],[20,d||c]])Q(x,`M${o}-50Q${o+26}-24 ${o} 0T${o} 50`,null,k,6)},
 target(x,c,d){dot(x,0,0,42,null,c,8);dot(x,0,0,24,null,d||c,8);dot(x,0,0,9,c)},
 chev(x,c){for(const a of [-26,-4,18])Q(x,`M-28 ${a}L0 ${a+20}L28 ${a}`,null,c,8)},
 spots(x,c,d){for(const [a,b,r] of [[-28,-30,11],[10,-34,9],[34,-10,10],[-8,-4,12],[-34,14,9],[18,18,11],[-12,34,10],[38,38,7]]){x.beginPath();x.ellipse(a,b,r,r*.8,a,.5,5.6);x.strokeStyle=c;x.lineWidth=6;x.stroke();dot(x,a,b,2.6,d||c)}},
 pearls(x,c){for(let i=0;i<7;i++)dot(x,-42+i*14,Math.sin(i/6*PI)*22-10,6,c)},
 ski(x,c){for(const a of [-12,12])Q(x,`M${a-10} 48Q${a+16} 10 ${a} -12T${a+6}-48`,null,c,5)},
 zig(x,c){Q(x,'M-50 8L-33-10L-16 8L0-10L16 8L33-10L50 8',null,c,7)},
 rings(x,c){for(const r of [10,24,38])dot(x,0,0,r,null,c,5)},
 path(x,c,d){Q(x,'M-40 44Q-44 14-10 12Q24 10 14-10Q4-26 34-40',null,c,6);for(const [a,b] of [[-40,40],[-8,12],[34,-40]])dot(x,a,b,7,d||c)},
 tail(x,c){Q(x,'M-40 30Q-30-20 0-10Q26 0 40-30Q44 10 14 24Q-14 34-40 30Z',c)},
 bark(x,c){for(const a of [-30,-10,12,32])Q(x,`M${a}-46Q${a+10}-16 ${a-3} 2T${a+4} 46`,null,c,5);ell(x,2,2,6,10,c)},
 arrows8(x,c){spin(x,8,()=>Q(x,'M0-14V-40M-8-32L0-46L8-32',null,c,5));dot(x,0,0,7,c)},
 rosette(x,c,d){dot(x,0,0,44,null,c,5);spin(x,6,()=>Q(x,'M0 0Q-16-22 0-42Q16-22 0 0Z',null,d||c,4))},
 strip(x,c){x.fillStyle=c;x.fillRect(-7,-60,14,120)},
 strips(x,c){for(const a of [-20,-4,12]){x.fillStyle=c;x.fillRect(a,-60,8,120)}},
 harp(x,c){for(let i=0;i<4;i++)Q(x,`M-50 ${20+i*9}Q-10 ${26+i*8} 14 ${-8+i*6}T34-50`,null,c,4)},
 sweep2(x,c){Q(x,'M-60 30Q0 30 60-10V6Q0 46-60 46Z',c);Q(x,'M-60 56Q0 56 60 22V30Q0 66-60 64Z',c)},
 vest(x,c){for(const s of [-1,1])for(const o of [0,9,18])Q(x,`M${s*(14+o)}-50Q${s*(34+o)}-14 ${s*(16+o)} 14Q${s*(8+o)} 34 ${s*(26+o)} 52`,null,c,4)},
 xpatch(x,c){Q(x,'M-34-20H20V28H-34Z',null,c,4);for(let i=0;i<5;i++)Q(x,`M${-30+i*12}-26V-14M${-30+i*12} 22V34M-40 ${-16+i*10}H-28M14 ${-16+i*10}H26`,null,c,3.5)},
 checks(x,c){for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i+j)%2){x.fillStyle=c;x.fillRect(-50+i*25,-50+j*25,25,25)}},
 wall(x,c){[[1,6],[2,4],[3,3],[4,2]].forEach(([r,n],q)=>{for(let i=0;i<n;i++){x.fillStyle=c;x.fillRect((i-n/2)*17+1,38-q*15,15,12)}});x.fillRect(-7,-22,14,12)},
 track(x,c){for(const s of [-1,1])Q(x,`M${s*4}-10Q${s*18}-6 ${s*14} 18Q${s*4} 16 ${s*4}-10Z`,c);dot(x,-9,28,4,c);dot(x,9,28,4,c)},
 reeds(x,c){for(const a of [-20,-4,12])Q(x,`M${a-14} 44Q${a-4} 0 ${a+16}-44Q${a+10} 6 ${a-6} 46Z`,c)},
 snakeS(x,c,d){Q(x,'M26-34Q-24-44-20-14Q-14 6 12 8Q34 14 24 34Q6 50-26 36',null,d||c,20);Q(x,'M26-34Q-24-44-20-14Q-14 6 12 8Q34 14 24 34Q6 50-26 36',null,c,11);dot(x,28,-34,12,c);dot(x,32,-37,3,'#333')},
 hound(x,c){Q(x,'M-50 8L-34-2L-10-6L16-14L22-26L30-20L46-18L44-10L30-6L26 8L42 20L38 24L18 14L-8 14L-28 28L-46 26L-44 21L-32 18L-26 8L-40 12Z',c)},
 horse2(x,c){Q(x,'M-50-8Q-34-10-26-4Q0-12 14-8Q20-26 30-28L32-34L36-28L48-18L44-12L34-14Q32 0 26 8L42 16L38 20L18 14Q0 12-10 10L-30 24L-34 20L-24 6Q-34 4-50-8Z',c);Q(x,'M-46 34H-10M4 34H44',null,c,4)},
 curls(x,c){Q(x,'M-40-10Q-20-44 10-26Q24-8 4-4Q-10-6-4-16',null,c,9);Q(x,'M-24 34Q0 4 28 18Q38 34 20 38Q8 34 14 26',null,c,9)},
 tally(x,c){Q(x,'M-34-14H34M-34 14H34M-14-34V34M14-34V34',null,c,12)},
 hornsun(x,c){dot(x,0,-10,15,c);Q(x,'M-38-24Q-36 26 0 28Q36 26 38-24Q22 6 0 8Q-22 6-38-24Z',c)},
 ringd(x,c,d){dot(x,0,0,44,c);dot(x,0,0,29,null,d,12);dot(x,0,0,10,d)},
 ringds(x,c){spin(x,8,()=>{dot(x,0,-34,12,c);dot(x,0,-34,6,'#a9a0dd')})},
 kernel(x,c){for(let j=0;j<6;j++)for(let i=0;i<6;i++){dot(x,-42+i*17,-42+j*17,7.4,'#ffdf6a',c,2.4)}},
 handup(x,c){for(let i=0;i<9;i++){x.save();x.translate(0,12);x.rotate((i-4)*.52+Math.PI);Q(x,'M-3-30L0-46L3-30Z',c);x.restore()}dot(x,0,14,16,c);for(const [a,b,r] of [[-9,-20,-.1],[-3,-26,0],[3,-26,0],[9,-20,.1]]){x.save();x.translate(a,4);x.rotate(r);x.fillStyle=c;x.fillRect(-2.6,b,5.2,24);x.restore()}Q(x,'M-14 10L-24-4L-18-6L-8 6Z',c)},
 serpent(x,c,d){Q(x,'M-34-14Q-44 26-6 30Q30 32 42 20Q50 40 16 44Q-58 46-46-12Q-34-40 4-34Q22-34 34-22L20-16L4-18Q-26-22-34-14Z',c);Q(x,'M-30 10Q-20 32 14 32M-40-6Q-34-26-6-26',null,d,3);dot(x,16,-27,3,'#223');Q(x,'M-2-34L-12-46M8-34L6-48',null,d,5)},
 dash(x,c){for(let i=0;i<7;i++)Q(x,`M${-46+i*14} ${-34+i*11}l8 6`,null,c,4.5)},
 rings1(x,c){dot(x,0,0,34,null,c,12)},
 eagle(x,c,d){Q(x,'M-30 44L-24 30L-36 28L-28 16L-40 6L-28-2Q-26-34 4-36Q34-34 38-8L48 6Q48 20 38 18L30 8Q16 12 16 26L4 22L2 38L-10 28L-14 44Z',d||'#fff',c,5);Q(x,'M22-10Q36-14 48 6Q48 20 38 18L30 8Q22 6 22-10Z',c);Q(x,'M6-18L24-12',null,c,5);dot(x,14,-9,4,c)},
 pome(x,c,d){Q(x,'M-14-34L-20-50L-6-42L0-52L6-42L20-50L14-34Z',c);dot(x,0,6,41,c);dot(x,0,6,32,d||'#f6c9a8');for(const [a,b] of [[-12,-12],[2,-16],[15,-10],[-20,2],[-7,0],[7,-2],[20,4],[-14,14],[0,12],[14,16],[-6,26],[7,27]])ell(x,a,b+2,6,8,'#c8202e',a*.03)},
 blossom(x,c,d){spin(x,5,()=>{Q(x,'M0-4Q-26-18-14-40Q-6-48 0-40Q6-48 14-40Q26-18 0-4Z',c,'#d9c79c',2.5)});dot(x,0,0,9,d||'#F0B93A')},
 wingl(x,c,d){const P=t=>[44-86*t,-40+74*t*t],N=8;for(let i=N;i>=0;i--){const t=i/N*.92,[a,b]=P(t),L=36+20*Math.sin(t*2.6);x.save();x.translate(a,b);x.rotate(-.35+t*1.15);Q(x,`M-9-4Q-12 ${L*.7} 2 ${L}Q15 ${L*.75} 10-4Z`,d||'#fff',c,3.6);x.restore()}Q(x,'M46-44Q0-40-44 36',null,c,6);for(let i=1;i<8;i++){const [a,b]=P(i/8*.8);x.save();x.translate(a,b+3);Q(x,'M-7 0Q0 12 7 2',null,c,3);x.restore()}},
 wings2(x,c,d){for(const k of [1,-1]){x.save();x.scale(k*.56,.62);x.translate(48,0);MO.wingl(x,c,d);x.restore()}},
 hearth(x,c,d){Q(x,'M0-42L42-4H31V40H-31V-4H-42Z',null,c,7);Q(x,'M2-14Q22 4 20 18Q18 36 0 36Q-18 36-20 18Q-20 8-10 0Q-8 8-3 8Q4 0 2-14Z',c);Q(x,'M0 14Q9 20 7 27Q5 33 0 33Q-7 33-7 26Q-6 20 0 14Z',d||'#F2C36A')},
 slash3(x,c){Q(x,'M-40-6Q0-14 34-44Q14-4-40-6Z',c);Q(x,'M-50 20Q4 10 46-28Q22 22-50 20Z',c);Q(x,'M-28 40Q14 30 46-2Q28 42-28 40Z',c)},
 owlf(x,c,d){Q(x,'M-40-42Q-20-34 0-34Q20-34 40-42Q42-20 36 6Q26 32 0 40Q-26 32-36 6Q-42-20-40-42Z',d||'#f7ecd4',c,5);Q(x,'M-34-30Q-8-26 0-2Q8-26 34-30',null,c,6);dot(x,-17,-4,11,'#fff',c,4);dot(x,17,-4,11,'#fff',c,4);dot(x,-16,-4,5,'#3a2a20');dot(x,16,-4,5,'#3a2a20');Q(x,'M-6 4H6L0 18Z',c)},
 olive2(x,c){for(const k of [-1,1]){x.save();x.scale(k,1);Q(x,'M2 26Q34 22 46-18',null,c,4);for(const [a,b,r] of [[12,24,.3],[14,34,2.1],[26,17,.1],[30,26,1.9],[38,4,-.1],[42,12,1.6],[46,-20,.5]]){x.save();x.translate(a,b);x.rotate(r);Q(x,'M0 2Q-9-8 0-20Q9-8 0 2Z',c);x.restore()}x.restore()}},
 suncol(x,c){for(let i=0;i<7;i++){x.save();x.translate(0,-6);x.rotate((i-3)*.5);Q(x,'M-2.5-26L0-44L2.5-26Z',c,c,2);x.restore()}Q(x,'M-22-4A22 22 0 0 1 22-4Z',null,c,4.5);Q(x,'M-24 0H24',null,c,5);for(let i=-3;i<=3;i++)Q(x,`M${i*7-1.8} 4L${i*6.4} ${48-Math.abs(i)*7}L${i*7+1.8} 4Z`,c,c,1.6)},
 wavec(x,c){for(const k of [-1,1]){x.save();x.translate(k*21,-14);x.scale(k*.9,.9);Q(x,'M-24 26Q-22-22 8-24Q30-22 26-2Q20 12 8 4Q4-6 12-8Q0-14-6 2Q-8 18 4 26Z',c);x.restore()}for(const o of [18,36])Q(x,`M-50 ${o+4}Q-28 ${o-14} 0 ${o}T50 ${o-6}V${o}Q24 ${o+16} 0 ${o+7}T-50 ${o+9}Z`,c)},
 shieldb(x,c,d){Q(x,'M-34-30Q0-44 34-30Q36 14 0 44Q-36 14-34-30Z',c);Q(x,'M-22-21Q0-31 22-21Q22 10 0 30Q-22 10-22-21Z',d||'#f7ecd4');Q(x,'M-11-12Q0-17 11-12Q11 6 0 17Q-11 6-11-12Z',c)},
 moonup(x,c){Q(x,'M-34-24A36 36 0 1 0 34-24A28 28 0 1 1-34-24Z',c)},
 wl2(x,c){for(const o of [-12,12])Q(x,`M-50 ${o}Q-40 ${o-11}-30 ${o}T-10 ${o}T10 ${o}T30 ${o}T50 ${o}`,null,c,5)},
 cuneif(x,c){for(const [a,b,k] of [[0,-24,1.1],[-16,16,.9],[16,16,.9]]){x.save();x.translate(a,b);x.scale(k,k);Q(x,'M0-18L16 16H6L0 4L-6 16H-16Z',c);x.restore()}Q(x,'M-6 34H22V40H-6Z',c)},
 sunx(x,c){dot(x,0,0,20,c);spin(x,4,i=>Q(x,'M-3-24Q-8-32 0-36Q8-32 3-24Z M-2-37L0-50L2-37Z',c))},
 ovals(x,c){dot(x,0,0,38,null,c,6);dot(x,0,0,26,null,c,6);dot(x,0,0,14,null,c,6);dot(x,0,0,4,c)},
 disk(x,c){dot(x,0,0,44,c)},
 hare(x,c,d){Q(x,'M-44 22Q-34 16-26 8Q-24-10-4-12Q10-14 18-20Q14-44 26-46Q30-34 27-24Q42-22 44-10Q40 0 28 0Q26 8 36 16L46 20Q36 26 26 18Q18 14 14 12Q2 16-8 14Q-22 22-32 28Q-44 34-44 22Z',c,d,2.5);dot(x,33,-13,2.6,'#7a2030');dot(x,-30,8,5,c,d,2)},
 wisp(x,c){Q(x,'M-48 10Q-40-8-24 0Q-14 8-22 14Q-28 14-28 8M-20 12Q0 20 14 8Q28-2 46 8',null,c,7)},
 hexm(x,c){const K=['#e0a23c','#4f8f8c','#d9793c','#5f9ab0','#c9b48a','#e0b85a','#7a9a8c'];[[0,0],[27,15],[-27,15],[27,-16],[-27,-16],[0,31],[0,-31]].forEach(([a,b],i)=>{x.beginPath();for(let k=0;k<6;k++)x.lineTo(a+Math.cos(k*PI/3)*17,b+Math.sin(k*PI/3)*17);x.closePath();x.fillStyle=K[i];x.fill();x.strokeStyle='#4a3a3a';x.lineWidth=3;x.stroke()})},
 crack(x,c){Q(x,'M-40-14L-16-22L-2-12L22-26L42-18M-34 24L-18 12L-2 26L20 14L40 24M22-26L16-6L20 14',null,c,4);for(const [a,b,r] of [[-28,-18,0],[-9,-17,.9],[10,-19,0],[32,-22,.6],[-26,18,1.2],[-10,19,.2],[9,20,1.2],[30,19,.4],[18,-2,1.5]]){x.save();x.translate(a,b);x.rotate(r);Q(x,'M0-8V8',null,c,4);x.restore()}},
 sprig(x,c,d){Q(x,'M0 46V-20',null,d||c,4);for(const [y,r] of [[-14,.75],[8,.85],[28,.95]])for(const k of [-1,1]){x.save();x.translate(0,y);x.rotate(k*r);Q(x,'M0 2Q-12-14 0-32Q12-14 0 2Z',c);x.restore()}Q(x,'M0-14Q-11-28 0-48Q11-28 0-14Z',c)},
 ginkgo(x,c,d){Q(x,'M0 44Q2 24 0 12',null,d||'#5FA544',5);Q(x,'M0 14Q-44 12-44-14Q-34-32-18-28Q-8-36 0-26Q8-36 18-28Q34-32 44-14Q44 12 0 14Z',c);Q(x,'M0 12L-24-16M0 12L-8-20M0 12L8-20M0 12L24-16',null,'#b9861f',2)},
 gwave(x,c,d){const B='#2f6d94',D='#1f4a72';Q(x,'M-50 34Q-40 0-14-14Q10-34 38-26Q50-20 46-6Q30-12 20-4Q8 8 14 20Q30 32 50 22V40H-50Z',B);Q(x,'M-46 36Q-34 10-12-2Q4-12 16-12Q2 2 4 20Q8 34 26 38Z',D);Q(x,'M-34 34Q-24 14-6 4M-20 36Q-14 22-2 14',null,'#7fb4cc',4);Q(x,'M-22-10Q-4-36 20-40Q44-42 50-22Q52-8 42 0Q42-8 36-8Q34 2 26 2Q28-8 20-10Q12-8 12-2Q6-12-2-12Q-8-12-12-6Q-12-14-22-10Z',c);for(const [a,b] of [[-34,-22],[-20,-34],[48,14],[36,10]])dot(x,a,b,3,c);Q(x,'M-50 40Q-28 24-6 36T40 32Q50 30 50 30V44H-50Z',c)},
 fwave(x,c,d){for(const [o,k,w] of [[-16,'#f0842c',12],[2,'#f6d9a8',9],[18,'#d9502a',12],[31,'#f0a23c',6]])Q(x,`M-50 ${o-4}Q-32 ${o-26}-12 ${o-4}Q6 ${o+18} 24 ${o}Q38 ${o-14} 50 ${o+4}`,null,k,w)},
 peb(x,c,d){for(const [a,b,w,h,r] of [[-3,-40,9,7,.2],[7,-24,11,8,-.2],[-5,-8,12,9,.15],[6,8,13,9,-.1]])ell(x,a,b,w,h,c,r);for(const [a,b] of [[-20,-28],[22,-36],[-22,-8],[24,-6]])dot(x,a,b,2.4,c);for(const [w,h] of [[20,6],[35,11],[49,16]]){x.beginPath();x.ellipse(0,30,w,h,0,0,7);x.strokeStyle=w===35?d||c:c;x.lineWidth=4;x.stroke()}},
 bagua(x,c){x.rotate(PI/8);[7,3,5,1,0,4,2,6].forEach((q,i)=>{x.save();x.rotate(i*PI/4);for(let k=0;k<3;k++){const y=-47+k*9,w=15-k*2.4;x.fillStyle=c;if(q>>k&1)x.fillRect(-w,y,w*2,6);else{x.fillRect(-w,y,w-2,6);x.fillRect(2,y,w-2,6)}}x.restore()});x.rotate(-PI/8);dot(x,0,0,15,null,c,3.5)},
 sunrun(x,c,d){Q(x,'M-50 44Q0 38 30-6L40 2Q14 48-50 44Z',c);Q(x,'M-50 33Q-6 28 22-12L28-8Q0 38-50 38Z',d||'#f6c766');Q(x,'M-36 48Q18 46 42 4L47 8Q26 50-36 50Z',d||'#f6c766');x.save();x.translate(26,-24);x.scale(.46,.46);spin(x,12,i=>Q(x,i%2?'M-4-26L0-42L4-26Z':'M-5-25L0-52L5-25Z','#f2b93c'));dot(x,0,0,24,'#f6c33c','#d98a24',4);x.restore()},
 dashes(x,c){for(let i=-3;i<=3;i++){x.save();x.translate(i*14,Math.abs(i)*-5.5+10);x.rotate(-i*.2);Q(x,'M0-9V9',null,c,7);x.restore()}},
 cloudc(x,c,d){Q(x,'M-46 16Q-50-2-32-4Q-30-24-10-24Q10-26 14-10Q28-18 36-4Q50 0 46 16Z',c,d||'#d9c7a0',3);Q(x,'M-18 6Q-22-8-8-10Q4-8 0 2Q-6 6-8 0M20 8Q18-2 28-2',null,d||'#d9c7a0',3.5)},
 owl(x,c){dot(x,0,0,36,c)}};
/** 띠 무늬: 단 둘레나 소매 둘레에 이어 그림. w 너비, h 높이(점), 왼쪽 위가 원점 */
const BD={
 mtn(x,w,h,c,d){for(const [o,k,l] of [[0,.95,.55],[.5,.72,.0]]){const n=6,q=w/n;for(let i=-1;i<=n;i++){const X=(i+o)*q,H=h*(i%2?k:k*.8);x.beginPath();x.moveTo(X,h+2);x.lineTo(X+q*.38,h-H*.66);x.lineTo(X+q*.52,h-H);x.lineTo(X+q*.7,h-H*.6);x.lineTo(X+q*1.1,h+2);x.fillStyle=c;x.fill();x.strokeStyle=d||'#5e1426';x.lineWidth=h*.035;x.stroke()}}},
 wave(x,w,h,c,d){const n=Math.round(w/h/1.3),s=w/n;x.beginPath();x.moveTo(0,h);for(let i=0;i<n;i++){const X=i*s;x.quadraticCurveTo(X+s*.1,h*.1,X+s*.55,h*.12);x.quadraticCurveTo(X+s*.9,h*.2,X+s*.72,h*.5);x.quadraticCurveTo(X+s*.72,h*.8,X+s,h*.72)}x.lineTo(w,h);x.fillStyle=c;x.fill();if(d){x.strokeStyle=d;x.lineWidth=h*.08;x.stroke()}},
 flame(x,w,h,c,d){for(const [k,q] of [[c,1],[d,.6]]){if(!k)continue;const n=Math.round(w/h/.75),s=w/n;x.beginPath();x.moveTo(0,h);for(let i=0;i<n;i++){const t=h*(1-q*(i%2?.72:1));x.bezierCurveTo(i*s+s*.1,h*.6,i*s+s*.45,h*.55,i*s+s*.55,t);x.bezierCurveTo(i*s+s*.72,h*.5,i*s+s*.9,h*.7,i*s+s,h*.86)}x.lineTo(w,h);x.fillStyle=k;x.fill()}},
 cloud(x,w,h,c){const n=Math.round(w/h/1.1),s=w/n;x.fillStyle=c;x.beginPath();for(let i=0;i<=n;i++){x.moveTo(i*s,h);x.arc(i*s,h*.72,s*(i%2?.52:.66),0,7)}x.fill();x.fillRect(0,h*.72,w,h*.28)},
 zig(x,w,h,c){const n=Math.round(w/h/1.1),s=w/n;x.beginPath();for(let i=0;i<=n*2;i++)x.lineTo(i*s/2,i%2?h*.15:h*.85);x.strokeStyle=c;x.lineWidth=h*.2;x.stroke()},
 teeth(x,w,h,c){const n=Math.round(w/h),s=w/n;x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.moveTo(i*s,h);x.lineTo(i*s+s/2,0);x.lineTo(i*s+s,h);x.fill()}},
 grass(x,w,h,c){const n=Math.round(w/h*2.4),s=w/n;x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.moveTo(i*s-s*.2,h);x.quadraticCurveTo(i*s+s*.4,h*.5,i*s+s*(i%2?.9:.2),(i%3)*h*.18);x.quadraticCurveTo(i*s+s*.8,h*.6,i*s+s*1.1,h);x.fill()}},
 scales(x,w,h,c){const r=h/4,n=Math.round(w/(2*r)),s=w/n;x.strokeStyle=c;x.lineWidth=r*.22;for(let j=0;j<5;j++)for(let i=-1;i<=n;i++){x.beginPath();x.arc(i*s+(j%2)*s/2+s/2,j*r,s*.5,0,PI);x.stroke()}},
 brick(x,w,h,c){const r=h/4,n=Math.round(w/(r*2.3)),s=w/n;x.strokeStyle=c;x.lineWidth=r*.16;for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*r);x.lineTo(w,j*r);x.stroke();if(j<4)for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*s+(j%2)*s/2,j*r);x.lineTo(i*s+(j%2)*s/2,j*r+r);x.stroke()}}},
 tiles(x,w,h,c,d){const n=Math.round(w/h),s=w/n;for(let i=0;i<n;i++){x.fillStyle=i%2?c:d||c;x.fillRect(i*s+s*.1,h*.1,s*.8,h*.8)}},
 step(x,w,h,c){const n=Math.round(w/h/1.5),s=w/n;x.fillStyle=c;for(let i=0;i<n;i++){x.fillRect(i*s+s*.05,h*.66,s*.9,h*.34);x.fillRect(i*s+s*.2,h*.33,s*.6,h*.34);x.fillRect(i*s+s*.35,0,s*.3,h*.34)}},
 rainbow(x,w,h){['#E2554B','#F19A3E','#F6D04B','#6DB65B','#4E9BD8','#8464C0'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,h*i/6,w,h/6+1)})},
 folk(x,w,h,c,d){x.fillStyle=c;x.fillRect(0,0,w,h);const n=Math.round(w/h/.8),s=w/n;for(let i=0;i<n;i++){x.save();x.translate(i*s+s/2,h/2);x.scale(h/130,h/130);i%2?MO.flower(x,d,c):Q(x,'M0-36L26 0L0 36L-26 0Z',null,d,9);x.restore()}},
 diamond(x,w,h,c,d){x.fillStyle=d||c;x.globalAlpha=.9;x.fillRect(0,0,w,h);x.globalAlpha=1;const n=Math.round(w/h/1.05),s=w/n;x.strokeStyle=c;x.lineWidth=h*.1;for(let i=0;i<n;i++){const X=i*s+s/2;x.beginPath();x.moveTo(X,h*.12);x.lineTo(X+s*.42,h/2);x.lineTo(X,h*.88);x.lineTo(X-s*.42,h/2);x.closePath();x.stroke();dot(x,X,h/2,h*.12,c)}},
 crop(x,w,h,c,d){x.fillStyle='#5B3A26';x.fillRect(0,h*.78,w,h*.22);const n=Math.round(w/h/.62);for(let i=0;i<n;i++){x.save();x.translate((i+.5)*w/n,h*.42);x.scale(h/130*.9,h/130);x.save();x.translate(0,20);Q(x,'M0 34Q-26 24-24-2Q-6 8 0 34Q6 8 24-2Q26 24 0 34Z',d);x.restore();MO.grain(x,c);x.restore()}},
 curl(x,w,h,c,d){const n=Math.round(w/h/1.5),s=w/n;for(let i=0;i<n;i++){x.save();x.translate(i*s+s/2,h/2);x.scale(h/104,h/104);MO.wave(x,i%2?c:d||c);x.restore()}},
 meadow(x,w,h,c,d){const n=Math.round(w/h/.9),s=w/n;for(let i=0;i<n;i++){x.save();x.translate(i*s+s/2,h/2);x.scale(h/100,h/100);if(i%2)MO.flower(x,c,'#F4BC3C');else MO.sprout(x,d);x.restore()}},
 basket(x,w,h,c,d){x.fillStyle=d;x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,0,w,h*.14);x.fillRect(0,h*.86,w,h*.14);x.strokeStyle=c;x.lineWidth=h*.15;const n=Math.round(w/h/.55),s=w/n;x.save();x.beginPath();x.rect(0,h*.14,w,h*.72);x.clip();for(let i=-1;i<=n;i++){x.beginPath();x.moveTo(i*s,h*.9);x.lineTo(i*s+s*1.2,h*.1);x.moveTo(i*s,h*.1);x.lineTo(i*s+s*1.2,h*.9);x.stroke()}x.restore()},
 line(x,w,h,c){x.fillStyle=c;x.fillRect(0,0,w,h)},
 lines(x,w,h,c){x.fillStyle=c;for(const a of [0,.4,.8])x.fillRect(0,h*a,w,h*.18)},
 dots(x,w,h,c){const n=Math.round(w/h),s=w/n;for(let i=0;i<n;i++)dot(x,i*s+s/2,h/2,h*.36,c)},
 vine(x,w,h,c,d){const n=Math.round(w/h/1.4),s=w/n;x.strokeStyle=c;x.lineWidth=h*.1;x.beginPath();x.moveTo(0,h/2);for(let i=0;i<n;i++)x.quadraticCurveTo(i*s+s/2,i%2?h*1.1:-h*.1,i*s+s,h/2);x.stroke();for(let i=0;i<n;i++){x.save();x.translate(i*s+s/2,h*(i%2?.72:.28));x.scale(h/130,h/130);MO[i%2?'flower':'leaf'](x,i%2?d||c:c);x.restore()}},
 weave(x,w,h,c){const r=h/4,n=Math.round(w/r);x.fillStyle=c;for(let j=0;j<4;j++)for(let i=0;i<n;i++)(i+j)%2?x.fillRect(i*w/n,j*r+r*.35,r*.95,r*.3):x.fillRect(i*w/n+r*.35,j*r,r*.3,r*.95)},
 feather(x,w,h,c,d){const r=h/3,n=Math.round(w/r/1.1),s=w/n;for(let j=2;j>=0;j--)for(let i=-1;i<=n;i++){const X=i*s+(j%2)*s/2;x.beginPath();x.moveTo(X,j*r-r*.3);x.lineTo(X,j*r+r*.5);x.quadraticCurveTo(X+s/2,j*r+r*1.7,X+s,j*r+r*.5);x.lineTo(X+s,j*r-r*.3);x.fillStyle=j%2?c:d||c;x.fill();x.strokeStyle='#0002';x.lineWidth=2;x.stroke()}},
 rain(x,w,h,c,d){const n=Math.round(w/h/.42);for(let i=0;i<n;i++){x.save();x.translate((i+.5)*w/n,h*[.25,.62,.42,.8][i%4]);x.scale(h/330,h/330);MO.drop(x,i%2?c:d||c);x.restore()}},
 pine(x,w,h,c){const n=Math.round(w/h/.8);for(let i=0;i<n;i++){x.save();x.translate((i+.5)*w/n,h*.5);const k=h/100*(i%2?.8:1);x.scale(k,k);x.translate(0,i%2?12:0);MO.pine(x,c);x.restore()}},
 grain(x,w,h,c){const n=Math.round(w/h/.6);for(let i=0;i<n;i++){x.save();x.translate((i+.5)*w/n,h*.5);x.scale(h/100,h/100);MO.grain(x,c);x.restore()}},
 rays(x,w,h,c){const n=Math.round(w/h/.5),s=w/n;x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.moveTo(i*s+s*.1,0);x.lineTo(i*s+s*.5,h*(i%2?.7:1));x.lineTo(i*s+s*.9,0);x.fill()}},
 ribbonrow(x,w,h,c,d){BD.zig(x,w,h,c);BD.dots(x,w,h*.4,d||c)},
 aurora(x,w,h,c,d){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c+'00');g.addColorStop(.6,c);g.addColorStop(1,d||c);x.fillStyle=g;x.beginPath();x.moveTo(0,h);for(let i=0;i<=24;i++)x.lineTo(i*w/24,h*(.28+.24*Math.sin(i*1.3)));x.lineTo(w,h);x.fill()}};
let MIM=null;const mim=()=>MIM||(MIM=(()=>{const i=new Image();i.src=new URL('../art/mark.webp',import.meta.url).href;return i})());
export function shirtTex(n,g,col,m){
  const c=document.createElement('canvas');c.width=TW;c.height=THT;const x=c.getContext('2d'),CC=t=>t===undefined?undefined:tok(t),sty=k=>'#'+col[k].getHexString();x.lineCap=x.lineJoin='round';
  const TT=TH*PM,yT=b=>(TH-.075-(TH-.115)*b)*PM+0,U=a=>((a/360+.25)%1+1)%1*TW;   // b: 0 단 위, 1 목 아래
  const SL=g.short?.155:.24,base=()=>{x.setTransform(1,0,0,1,0,0);x.fillStyle=sty('team_main');x.fillRect(0,0,TW,THT);
    if(g.sl)for(const [w,k] of Object.entries(g.sl))for(const h of w==='LR'?[0,1]:[w==='L'?0:1]){const K=Array.isArray(k)?k:[k],gd=x.createLinearGradient(0,TT,0,THT-30);K.forEach((q,i)=>gd.addColorStop(K.length>1?i/(K.length-1):0,tok(q)));x.fillStyle=gd;x.fillRect(SX(h)-6,TT,SW*PM+12,THT-TT)}
    if(g.yoke){const [b,k]=g.yoke;x.fillStyle=tok(k);x.fillRect(0,0,TW,yT(b))}
    if(g.vest){x.fillStyle=tok(g.vest);x.fillRect(0,0,TW,TT)}
    if(g.half){const [k0,k1]=g.half;x.fillStyle=tok(k1);x.fillRect(U(0),0,TW*.25,TT);x.fillRect(0,0,0,0)}
    for(const [p,z,b,h,c1,c2] of g.bands||[]){const H=h*.01*PM;if(z==='T'){x.setTransform(1,0,0,1,0,yT(b)-H);BD[p](x,TW,H,CC(c1),CC(c2))}else for(const q of z==='LR'?[0,1]:[z==='L'?0:1]){x.save();x.setTransform(1,0,0,1,SX(q),TT+(.03+b*SL)*PM-H/2);x.beginPath();x.rect(0,-2,SW*PM,H+4);x.clip();BD[p](x,SW*PM,H,CC(c1),CC(c2));x.restore()}}
    const put=(k,X,Y,s,r,c1,c2,f)=>{x.setTransform(1,0,0,1,0,0);x.save();x.translate(X,Y);if(g.px&&Y<TT)x.scale(g.px,1);x.rotate(r*D2);x.scale(s*(f?-1:1),s);x.lineCap=x.lineJoin='round';if(MO[k])MO[k](x,CC(c1),CC(c2));x.restore()};
    for(const [k,z,a,b,s,c1,c2,r=0] of g.pats||[]){const S=s*(z==='T'?1.15:1.1)*.01*PM/100;if(z==='T'){const X=U(a),Y=yT(b);put(k,X,Y,S,r,c1,c2);if(X<S*60)put(k,X+TW,Y,S,r,c1,c2);if(X>TW-S*60)put(k,X-TW,Y,S,r,c1,c2)}else for(const h of z==='LR'?[0,1]:[z==='L'?0:1]){const X=SX(h)+(.5+(h?1:-1)*a/360)*SW*PM,Y=TT+(.03+b*SL)*PM;put(k,X,Y,S,h&&z==='LR'?-r:r,c1,c2,h&&z==='LR')}}
    if(g.mk!==0&&!(g.pats||[]).some(p=>p[1]==='T'&&Math.abs(p[2])>110)&&MIM&&MIM.complete&&MIM.naturalWidth){x.setTransform(1,0,0,1,0,0);const k=m,im=MIM,w=im.naturalWidth/4,h=im.naturalHeight/3,[a,b,s]=g.mk||(g.id?[180,.80,6.5]:[32,.66,11]),S=s*.01*PM;x.drawImage(im,(k%4)*w,(k/4|0)*h,w,h,U(a)-S/2,yT(b)-S/2,S,S)}
    if(g.uf){x.setTransform(1,0,0,1,0,0);g.uf(x,{TW,TT,PM,U,yT,SX,SW,THT})}
    // 천의 결
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=.05;x.fillStyle='#000';for(let i=0;i<THT;i+=5)x.fillRect(0,i,TW,1.5);x.globalAlpha=1};
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=THREE.RepeatWrapping;
  mim();base();if(!(MIM.complete&&MIM.naturalWidth)&&g.mk!==0)MIM.addEventListener('load',()=>{base();t.needsUpdate=true},{once:true});
  return tactile(new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.82,metalness:0,envMapIntensity:.85}),{k:1.25,s:310})}
// ---------- 입체 소품. 앞면이 +z, 위가 +y, 크기 1 = 1 cm
const gem=(g,m)=>{if(m)g.applyMatrix4(m);return g},M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
const Sp=(r,m,a=10,b=7)=>gem(new THREE.SphereGeometry(r,a,b),m),To=(R,r,m,a=6,b=18,arc=PI*2)=>gem(new THREE.TorusGeometry(R,r,a,b,arc),m),Cy=(a,b,h,m,n=10)=>gem(new THREE.CylinderGeometry(a,b,h,n),m),Co=(r,h,m,n=10)=>gem(new THREE.ConeGeometry(r,h,n),m);
const Tb=(p,r,m,n=12,k=6)=>gem(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),n,r,k,false),m);
const Ex=(pts,d,m,bv=.18)=>{const s=new THREE.Shape();if(typeof pts==='function')pts(s);else pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return gem(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:8}),m)};
const pol=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const lf=(l,w)=>s=>{s.moveTo(0,0);s.quadraticCurveTo(w,l*.45,0,l);s.quadraticCurveTo(-w,l*.45,0,0)};
const IT={
 flower:()=>[...pol(5,i=>[Sp(1.25,M4(Math.sin(i*1.257)*1.45,Math.cos(i*1.257)*1.45,.3,0,0,0,1,1,.5)),0]),[Sp(.9,M4(0,0,.8,0,0,0,1,1,.7)),1]],
 leaf:()=>[[Ex(lf(5,2.6),.25),0],[Tb([[0,0,.45],[0,2.4,.5],[0,4.6,.4]],.12),1]],
 leaves:()=>[...[-.9,0,.9].map((a,i)=>[Ex(lf(i===1?5:4,2.2),.25,M4(0,0,i===1?.3:0,0,0,a)),i===1?0:1])],
 twig:()=>[[Tb([[-1,-3,0],[0,0,.4],[1.4,4,.2]],.28),1],...[[-.8,-1.6,-1.2],[.2,-.6,1.2],[.1,1,-.9],[1,2,1],[1.4,3.6,0]].map(([x,y,r])=>[Ex(lf(3,1.7),.2,M4(x,y,.1,.3,0,r)),0])],
 wreath:()=>[],
 star:()=>[[Ex(pol(10,i=>{const r=i%2?1.3:3,a=i*PI/5;return[Math.sin(a)*r,Math.cos(a)*r]}),.5),0]],
 star8:()=>[[Ex(pol(16,i=>{const r=i%2?1.4:i%4?2.6:3.4,a=i*PI/8;return[Math.sin(a)*r,Math.cos(a)*r]}),.45),0],[Sp(.8,M4(0,0,.7)),1]],
 sun:()=>[[Cy(2.1,2.1,.7,M4(0,0,.3,PI/2),18),0],...pol(10,i=>[Co(.6,1.5,M4(Math.sin(i*PI/5)*3,Math.cos(i*PI/5)*3,.3,0,0,-i*PI/5),5),0])],
 disc:()=>[[Cy(2.6,2.6,.6,M4(0,0,.3,PI/2),20),0],[Cy(1.9,1.9,.3,M4(0,0,.65,PI/2),18),1]],
 moon:()=>[[Ex(s=>{s.absarc(0,0,2.9,-1.9,1.3,true);s.absarc(1.25,.25,2.2,1.75,-2.25,false)},.45),0]],
 berries:()=>[[Sp(1.1,M4(-1,-.6,.6)),0],[Sp(1.1,M4(1,-.5,.6)),0],[Sp(1.1,M4(0,-1.9,.8)),0],[Ex(lf(3,1.6),.2,M4(-.2,.2,.2,0,0,.9)),1],[Ex(lf(3,1.6),.2,M4(.2,.2,.2,0,0,-.9)),1]],
 sprout:()=>[[Tb([[0,-.5,0],[.2,2,0],[0,3.8,0]],.35),0],[Ex(lf(4.6,3),.3,M4(0,3.6,0,.25,0,-1.05)),0],[Ex(lf(4,2.8),.3,M4(0,3.6,0,.25,0,1.1)),0]],
 bell:()=>[[Sp(1.5),0],[To(1.5,.18,M4(0,0,0,PI/2)),1],[Sp(.35,M4(0,-1.4,.3)),1]],
 bells:()=>[[Sp(1.35,M4(-1.3,0,0)),0],[Sp(1.35,M4(1.3,0,0)),0],[To(1.35,.16,M4(-1.3,0,0,PI/2)),1],[To(1.35,.16,M4(1.3,0,0,PI/2)),1]],
 feather:()=>[[Ex(lf(7,2.7),.2),0],[Tb([[0,-1.2,.3],[.1,3,.42],[0,6.6,.3]],.16),1]],
 feathers:()=>[-.55,0,.55].flatMap((a,i)=>[[Ex(lf(i===1?7:5.8,2.4),.2,M4(0,0,i===1?.25:0,0,0,a)),i===1?0:1]]),
 pouch:()=>[[Sp(3,M4(0,-1.4,1.2,0,0,0,1,1.05,.62),14,10),0],[To(1.5,.35,M4(0,1.1,1.1,PI/2,0,0,1,.7,1)),1],[Co(1.7,1.6,M4(0,1.9,1.1,PI,0,0,1,1,.65)),0],[Sp(.6,M4(0,.4,2.6)),1]],
 bag:()=>[[gem(new THREE.BoxGeometry(5.4,4.4,2,2,2,1),M4(0,-1,1)),0],[gem(new THREE.BoxGeometry(5.7,2,2.3),M4(0,.4,1.05)),1],[Sp(.5,M4(0,-.7,2.3)),2]],
 bottle:()=>[[Cy(1.7,1.7,5,M4(0,-1,1.6),14),0],[Sp(1.7,M4(0,1.5,1.6,0,0,0,1,.6,1)),0],[Cy(.8,.8,1.2,M4(0,2.8,1.6)),1],[Cy(1.75,1.75,1.1,M4(0,-1,1.6),14),1]],
 scroll:()=>[[Cy(1.5,1.5,6.4,M4(0,0,1.4,0,0,PI/2),14),0],...[-3.4,3.4].map(a=>[Cy(.7,.7,.9,M4(a,0,1.4,0,0,PI/2)),1]),[To(1.55,.28,M4(0,0,1.4,0,PI/2)),1]],
 ladle:()=>[[Tb([[0,3,.4],[0,0,.5],[0,-2.2,.5]],.32),0],[gem(new THREE.SphereGeometry(1.5,12,6,0,PI*2,PI/2,PI/2),M4(0,-2.6,1.2)),0],[To(1.5,.2,M4(0,-2.6,1.2,PI/2)),0]],
 lyre:()=>[[Tb([[-.3,-2.6,.3],[-2.4,-1,.3],[-1.9,1.6,.3],[-2.6,2.8,.3]],.38),0],[Tb([[.3,-2.6,.3],[2.4,-1,.3],[1.9,1.6,.3],[2.6,2.8,.3]],.38),0],[Tb([[-2,1.5,.3],[2,1.5,.3]],.28),0],...[-.7,0,.7].map(a=>[Cy(.09,.09,3.8,M4(a,-.4,.3),5),1])],
 beads:()=>[],
 beak:()=>[[Co(2.6,6,M4(0,-1,2.6,2.0,0,0,1,1,.8),12),0],[Sp(.35,M4(-1,.6,2.6)),1],[Sp(.35,M4(1,.6,2.6)),1]],
 ibis:()=>[[Tb([[0,1.6,-1],[0,1.8,2.4],[0,1,5.4]],1.5,null,8,9),1],[Tb([[0,1.1,5],[0,-.6,8.4],[0,-3.4,10.6]],1.05,null,9,8),0],[Sp(1.5,M4(0,1.6,-1)),1],[Sp(1.05,M4(0,-3.4,10.6)),0]],
 eye1:()=>[[Cy(1.7,1.7,.5,M4(0,0,.2,PI/2),16),0],[Cy(1.0,1.0,.5,M4(0,0,.45,PI/2),14),1],[Sp(.3,M4(.4,.4,.75)),0]],
 eyes:()=>[-3.2,3.2].flatMap(a=>[[Cy(1.7,1.7,.5,M4(a,0,.3,PI/2),16),0],[Cy(1.05,1.05,.5,M4(a,0,.5,PI/2),14),1]]),
 jackal:()=>[[Ex(s=>{s.moveTo(-1.8,0);s.quadraticCurveTo(-2.4,6,0,11);s.quadraticCurveTo(2.4,6,1.8,0)},1.2),0],[Ex(s=>{s.moveTo(-1,0);s.quadraticCurveTo(-1.2,5,0,8.4);s.quadraticCurveTo(1.2,5,1,0)},.4,M4(0,0,1.3),.05),1]],
 horn:()=>[[Tb([[0,-.4,0],[1.6,1.6,0],[2.4,4,0],[1.6,6,0]],1,null,12,8),0],[Sp(1,M4(1.6,6,0,0,0,0,.6)),1]],
 hornsun:()=>[[Tb([[-1.4,0,.3],[-3.6,2,.3],[-3.2,5,.3]],.55),0],[Tb([[1.4,0,.3],[3.6,2,.3],[3.2,5,.3]],.55),0],[Cy(2,2,.7,M4(0,2.7,.3,PI/2),18),1]],
 hornneck:()=>[[Tb([[-2.6,1.6,0],[-1.6,-1,.6],[.6,-1.6,.8],[2.4,-.2,.5]],.75),0],[Co(1.1,1.5,M4(-2.9,2.2,0,0,0,.6),10),1]],
 buckle:()=>[[gem(new THREE.BoxGeometry(6,4.2,.9),M4(0,0,.4)),0],[gem(new THREE.BoxGeometry(4,2.4,.5),M4(0,0,.8)),1],[Ex([[.5,1],[-.9,0],[-.1,0],[-.5,-1],[.9,.1],[.1,.1]],.2,M4(0,0,1),.05),0]],
 corn:()=>[[Sp(1.5,M4(0,1,.8,0,0,0,1,2,1),12,9),0],[Ex(lf(4.6,2.4),.2,M4(0,-2.4,.6,0,0,.5)),1],[Ex(lf(4.6,2.4),.2,M4(0,-2.4,1.1,0,0,-.5)),1]],
 yarn:()=>[[Sp(2.2,M4(0,0,1.4),14,10),0],...[0,1,2].map(i=>[To(2.2,.2,M4(0,0,1.4,i*.9,i*.7)),1]),[Tb([[1.6,-1.4,1.6],[2.4,-3,1.4],[1.2,-4.6,1.4]],.2),0]],
 sticks:()=>[-.5,.5].flatMap(a=>[[Cy(.42,.42,9,M4(a*1.5,0,.8,0,0,a),8),0],[Sp(.8,M4(a*1.5-Math.sin(a)*4.5,Math.cos(a)*4.5,.8)),1]]),
 pin:()=>[[Cy(.32,.22,11,M4(0,0,0,0,0,.9),8),0],[Sp(1,M4(-4.4,3.4,0)),1]],
 pencil:()=>[[Cy(.5,.5,7,M4(0,0,.6),8),0],[Co(.5,1.2,M4(0,-4.1,.6,PI),8),1],[Cy(.55,.55,.8,M4(0,3.8,.6),8),2]],
 bearface:()=>[[Sp(2.4,M4(0,0,.8,0,0,0,1,.95,.8),14,10),0],[Sp(1,M4(-1.8,1.8,.6)),0],[Sp(1,M4(1.8,1.8,.6)),0],[Sp(1.15,M4(0,-.6,2.2,0,0,0,1,.8,.7)),1],[Sp(.35,M4(-.9,.5,2.5)),2],[Sp(.35,M4(.9,.5,2.5)),2],[Sp(.4,M4(0,-.3,3)),2]],
 catface:()=>[[Sp(2.4,M4(0,0,.8,0,0,0,1,.9,.7),14,10),0],[Co(1.1,2,M4(-1.4,2.2,.8,0,0,.3),4),0],[Co(1.1,2,M4(1.4,2.2,.8,0,0,-.3),4),0],[Sp(.35,M4(-.9,.2,2.4)),1],[Sp(.35,M4(.9,.2,2.4)),1]],
 rabbit:()=>[[Sp(2,M4(0,0,1,0,0,0,1,.95,.7),12,9),0],[Sp(.7,M4(-.8,2.8,.8,0,0,.15,1,2.6,.8)),0],[Sp(.7,M4(.8,2.8,.8,0,0,-.15,1,2.6,.8)),0],[Sp(.3,M4(-.7,.2,2.3)),1],[Sp(.3,M4(.7,.2,2.3)),1]],
 ear:()=>[[Sp(2.6,M4(0,1.6,0,0,0,0,1,1,.55),14,10),0],[Sp(1.6,M4(0,1.5,1,0,0,0,1,1,.45),12,8),1]],
 catear:()=>[[Ex([[-2.8,0],[0,5.4],[2.8,0]],.9,null,.4),0],[Ex([[-1.5,.4],[0,3.6],[1.5,.4]],.2,M4(0,0,1.2),.1),1]],
 gear:()=>[[Ex(pol(32,i=>{const r=(i%4<2)?3.2:2.4,a=i*PI/16;return[Math.sin(a)*r,Math.cos(a)*r]}),.7,null,.12),0],[Cy(1.2,1.2,.6,M4(0,0,.8,PI/2),14),1]],
 bolt:()=>[[Ex([[.8,4],[-2,-.4],[-.3,-.4],[-1,-4],[2.2,.7],[.4,.7],[1.8,4]],.4),0]],
 butterfly:()=>[-1,1].flatMap(s=>[[Sp(1.6,M4(s*1.6,.9,.3,0,s*.4,s*-.5,1,.85,.25)),0],[Sp(1.2,M4(s*1.3,-1.1,.3,0,s*.4,s*.5,1,.9,.25)),1]]).concat([[Sp(.4,M4(0,0,.5,0,0,0,1,4,1)),2]]),
 bird:()=>[[Sp(1.7,M4(0,0,1,0,0,0,1.15,.9,.7)),0],[Sp(1.1,M4(1.4,1.2,1)),0],[Co(.45,1.1,M4(2.7,1.2,1,0,0,-PI/2),6),1],[Ex(lf(3.4,1.9),.2,M4(-1,0,1.9,0,0,1.9)),2]],
 tag:()=>[[Cy(1.6,1.6,.4,M4(0,-1.4,.6,PI/2),16),0],[To(.7,.16,M4(0,.7,.6)),1]],
 staff:()=>[[Cy(.35,.35,6.4,M4(0,-2.4,.7),7),0],[To(1,.32,M4(0,1.6,.7)),0],[To(.6,.14,M4(0,3,.7)),1]],
 brush:()=>[[Cy(.35,.35,6,M4(0,0,.6),8),0],[Co(.7,2,M4(0,-4,.6,PI),8),1]],
 quill:()=>[[Cy(.18,.22,9,M4(0,0,.4),6),1],[Ex(lf(5.4,2),.2,M4(0,-.4,.3)),0]],
 pom:()=>[[Sp(2.2,null,12,8),0],...pol(14,i=>{const z=1-2*(i+.5)/14,r=Math.sqrt(1-z*z);return[Sp(.9,M4(Math.sin(i*2.4)*r*1.8,Math.cos(i*2.4)*r*1.8,z*1.8),6,5),0]})],
 tuft:()=>[-.6,-.2,.25,.65].map((a,i)=>[Co(1.3,i%3?7.5:6,M4(Math.sin(a)*3,2.6,0,0,0,-a),7),0]),
 zip:()=>[[Ex(s=>{s.moveTo(0,1);s.quadraticCurveTo(1.6,-1.4,0,-2.4);s.quadraticCurveTo(-1.6,-1.4,0,1)},.6,M4(0,-1,.6)),0],[To(.5,.15,M4(0,.6,.8)),1]],
 whisk2:()=>[-.34,0,.34].map(a=>[Ex([[-1.7,a*3-.16+a],[1.7,a*3-.12],[1.7,a*3+.12],[-1.7,a*3+.16+a]],.02,null,0),0]),
 whisk:()=>[-1,1].flatMap(s=>[-.35,0,.35].map(a=>[Cy(.1,.05,3.4,M4(s*2.2,a*3,.1,0,0,PI/2+s*a),4),0])),
 patch:()=>[[Cy(2.8,2.8,.3,M4(0,0,.1,PI/2),18),0],[Sp(1,M4(0,-.4,.4,0,0,0,1.2,.9,.4)),1],...[-1.2,0,1.2].map(a=>[Sp(.45,M4(a,.9-Math.abs(a)*.25,.4)),1])],
 snowclip:()=>[...pol(3,i=>[Cy(.22,.22,5.6,M4(0,0,.4,0,0,i*PI/3),6),0]),[Sp(.6,M4(0,0,.5)),0]],
 fishc:()=>[[Sp(1.4,M4(0,0,.6,0,0,0,1.8,1,.5)),0],[Ex([[2,0],[3.8,1.4],[3.8,-1.4]],.4,M4(0,0,.4)),0],[Sp(.3,M4(-1.5,.3,1.3)),1]],
 lunch:()=>[[gem(new THREE.BoxGeometry(5,3.6,2),M4(0,-1,1)),0],[To(1.3,.3,M4(0,.9,1),6,12,PI),1]],
 ridge:()=>[[Tb([[-5,-1,.5],[-3.4,1.4,.5],[-2,.2,.5],[0,2.4,.55],[1.6,.6,.5],[3,1.8,.5],[5,-.8,.5]],.28,null,24,5),0],[Tb([[-5,-1.8,.45],[-3.4,.6,.45],[-2,-.6,.45],[0,1.6,.5],[1.6,-.2,.45],[3,1,.45],[5,-1.6,.45]],.22,null,24,5),1]],
 dropg:()=>[[Sp(1.7,M4(0,-.5,.6,0,0,0,1,1,.6)),0],[Co(1.5,2.6,M4(0,1.3,.6,0,0,0,1,1,.6),12),0],[Sp(.5,M4(-.6,-.2,1.5)),1]],
 rib2:()=>[[Sp(1.3,M4(0,0,.5)),0],[Ex([[-.9,0],[.6,0],[1.2,-7],[.2,-14],[-1.6,-13]],.25,M4(-.6,0,.2,0,0,-.06),.08),0],[Ex([[-.8,0],[.8,0],[1.9,-6],[2.6,-11],[.6,-12]],.25,M4(.8,0,.5,0,0,.08),.08),0]],
 bow:()=>[[Sp(.9,M4(0,0,.7)),0],[Sp(1.5,M4(-1.8,.3,.5,0,0,.3,1.2,.8,.5)),0],[Sp(1.5,M4(1.8,.3,.5,0,0,-.3,1.2,.8,.5)),0],[Ex([[-.5,0],[.5,0],[-.8,-3.6],[-2,-3]],.3,M4(-.3,-.3,.2)),0],[Ex([[-.5,0],[.5,0],[2,-3],[.8,-3.6]],.3,M4(.3,-.3,.2)),0]],
 zigz:()=>[[Tb([[-1,5,.2],[1,3.4,.3],[-1,1.8,.3],[1,.2,.3],[-1,-1.4,.3],[1,-3,.3],[-1,-4.6,.2]],.38,null,36,5),0]],
 halfsun:()=>[[Sp(1.7,M4(0,-1.2,0,0,0,0,1,1,.45)),0],...[-1.2,-.8,-.4,0,.4,.8,1.2].map(a=>[Co(.45,2,M4(Math.sin(a)*3.1,-1.2+Math.cos(a)*3.1,.2,0,0,-a),6),0])],
 tassel:()=>[[Sp(.7,M4(0,1.6,.5)),1],[Co(1.2,3.6,M4(-.9,-.6,.5,0,0,-.18),8),0],[Co(1.2,3.6,M4(.9,-.6,.5,0,0,.18),8),1]],
 minib:()=>[...pol(4,i=>[Sp(1.05-i*.08,M4(i%2?.25:-.25,-i*1.35,0,0,0,i%2?.4:-.4,1,1.1,.9),8,6),0]),[Cy(.75,.75,.6,M4(0,-5.2,0),8),1],[Sp(.9,M4(0,-6.2,0,0,0,0,1,1.2,1),8,6),1]],
 bead:()=>[[Sp(1.3,M4(0,0,.5),9,7),0]],
 marigold:()=>[...pol(9,i=>[Sp(1.0,M4(Math.sin(i*.698)*1.9,Math.cos(i*.698)*1.9,.4,0,0,0,1,1,.7),7,5),0]),...pol(6,i=>[Sp(.85,M4(Math.sin(i*1.047)*1.05,Math.cos(i*1.047)*1.05,1.1,0,0,0,1,1,.7),7,5),1]),[Sp(.8,M4(0,0,1.7),7,5),0]],
 hornpin:()=>[[Tb([[-1.6,1.2,.5],[-2,-.4,.7],[-.4,-1.6,.8],[1.4,-.8,.7],[1.7,.5,.5]],.62,null,14,7),0]],
 flamelet:()=>[[Ex(s=>{s.moveTo(0,-2);s.quadraticCurveTo(2.2,-.5,.6,2.6);s.quadraticCurveTo(-.2,.8,-1.4,1.2);s.quadraticCurveTo(-1.8,-1,0,-2)},.2,null,.08),0]],
 swirlb:()=>[[Tb(pol(14,i=>{const a=i*.62,r=.35+i*.19;return[Math.cos(a)*r,Math.sin(a)*r,.55-i*.012]}),.34,null,40,5),0]],
 blades:()=>[-.42,-.12,.2,.5].map((a,i)=>[Ex(lf(i%2?3.4:2.6,.9),.1,M4(i*.9-1.4,-1.2,.1,0,0,-a),.06),i%2]),
 scalesc:()=>[[Tb([[-2.2,0,.4],[2.2,0,.4]],.2),0],[Tb([[0,1,.4],[0,-2.6,.4]],.2),0],...[-2.2,2.2].flatMap(a=>[[Co(1.1,1.8,M4(a,-1,.4),4),1],[gem(new THREE.SphereGeometry(1.2,9,5,0,PI*2,PI/2,PI/2),M4(a,-1.8,.4)),0]])],
 buckle2:()=>[[gem(new THREE.BoxGeometry(5.2,4,.8),M4(0,0,.4)),1],...[-1,1].flatMap(s=>[[Tb([[-1.7,-1.2*s,1],[1.7,1.2*s,1]],.42),0],[Tb([[-2.5,1.8*s,.9],[2.5,1.8*s,.9]],.36),0],[Tb([[2.5*s,-1.8,.9],[2.5*s,1.8,.9]],.36),0]])],
 lens:()=>[[Cy(2.7,2.7,.35,M4(0,0,.2,PI/2),20),0],[To(2.7,.28,M4(0,0,.2),6,22),1],[Tb([[2.6,.6,.1],[5.4,2.2,-1.6],[7.6,3.6,-5]],.22),1]],
 mistle:()=>[-.9,-.3,.3,.9].map(a=>[Ex(lf(4.4,1.7),.2,M4(0,.4,.2,0,0,PI+a)),0]).concat([[Sp(.6,M4(-.5,.5,1)),1],[Sp(.6,M4(.6,.3,1)),1],[Sp(.6,M4(0,1.1,.9)),1]]),
 applebag:()=>[[Sp(2.7,M4(0,-1,1.2,0,0,0,1,.95,.6),14,10),0],[Sp(1.5,M4(-.7,-1,2.4,0,0,0,1,1,.35)),1],[Sp(1.5,M4(.7,-1,2.4,0,0,0,1,1,.35)),1],[Ex(lf(1.8,1),.2,M4(0,.6,2.4,0,0,-.7)),1]],
 xs:()=>[[Tb([[-1,-1,.3],[1,1,.3]],.3),0],[Tb([[-1,1,.3],[1,-1,.3]],.3),0]],
 paint:()=>[[Ex([[-1.6,.25],[1.6,.35],[1.6,-.3],[-1.6,-.4]],.02,null,0),0]],
 wing3:()=>[[Ex(s=>{s.moveTo(-1.6,-2.4);s.quadraticCurveTo(1.6,-3,2.2,-.6);s.quadraticCurveTo(3.4,-.4,3.2,1.2);s.quadraticCurveTo(4.4,1.6,3.8,3.2);s.quadraticCurveTo(4.6,4,3.4,5.6);s.quadraticCurveTo(-.6,4.4,-1.8,1.4);s.quadraticCurveTo(-2.4,-.6,-1.6,-2.4)},.5,null,.25),0],[Tb([[-.6,-1,1],[.8,-.8,1.05],[1.9,-.2,1]],.16),1],[Tb([[-.6,.4,1],[1.2,.8,1.05],[2.7,1.5,1]],.16),1],[Tb([[-.2,1.8,1],[1.6,2.4,1.05],[3.2,3.4,1]],.16),1]],
 lionf:()=>[[Sp(2.5,M4(0,0,.5,0,0,0,1.05,1,.6),14,10),0],[Sp(1,M4(-2,2,.4,0,0,0,1,1,.6)),0],[Sp(1,M4(2,2,.4,0,0,0,1,1,.6)),0],[Sp(.55,M4(-2,2,1)),1],[Sp(.55,M4(2,2,1)),1],[Sp(1.1,M4(-.6,-.8,1.6,0,0,0,1,.75,.6)),2],[Sp(1.1,M4(.6,-.8,1.6,0,0,0,1,.75,.6)),2],[Sp(.5,M4(0,0,2.1,0,0,0,1.3,.8,.7)),1],[Tb([[-1.6,.7,1.7],[-1,.95,1.85],[-.5,.6,1.9]],.16),1],[Tb([[1.6,.7,1.7],[1,.95,1.85],[.5,.6,1.9]],.16),1],[Tb([[-1,-1.4,1.9],[0,-1.1,2.1],[1,-1.4,1.9]],.14),1]],
 wavep:()=>[[Tb([[-3,-.5,.5],[-1.6,.6,.7],[0,-.4,.8],[1.6,.6,.7],[3,-.3,.5]],.62,null,18,7),0]],
 petal:()=>[[Ex(lf(4.4,2.6),.5,M4(0,0,0),.22),0]],
 laur:()=>[[Ex(lf(3.2,1.7),.3,null,.18),0]],
 towel:()=>{const P=[[-9,5.4],[-4,5.7],[1,5.2],[3.4,3.6],[4.4,.8],[4.1,-2.4],[2,-4.9],[-2,-5.7],[-7,-5.4]],c=new THREE.CatmullRomCurve3(P.map(([y,z])=>new THREE.Vector3(0,y,z))),N=26,W=3.4,v=[],ix=[];for(const [o,a,b,k] of [[0,0,1,0],[.12,.05,.075,1],[.12,.095,.12,1],[.12,.9,.925,1],[.12,.945,.97,1]]){const st=v.length?0:0,V=[],I=[],M=k?2:N,n0=0;for(let i=0;i<=M;i++){const t=a+(b-a)*i/M,p=c.getPoint(t),d=c.getTangent(t),nx=-d.z,ny=d.y,n=new THREE.Vector3(0,d.z,-d.y).normalize();if(n.dot(new THREE.Vector3(0,p.y+4,p.z))<0)n.negate();for(const q of [0,1])for(let j=0;j<=4;j++){const u=(j/4*2-1),h=(q?.75:0)+o*(q?1:-.0);V.push(u*W*(k?1.012:1),p.y+n.y*h,p.z+n.z*h)}}const R=10;for(let i=0;i<M;i++){for(let j=0;j<4;j++){const A=i*R+j,B=A+R;I.push(A+5,A+6,B+5,A+6,B+6,B+5,A,B,A+1,A+1,B,B+1)}for(const j of [0,4]){const A=i*R+j,B=A+R;j?I.push(A,B,A+5,B,B+5,A+5):I.push(A,A+5,B,B,A+5,B+5)}}for(const i of [0,M])for(let j=0;j<4;j++){const A=i*R+j;i?I.push(A,A+5,A+1,A+1,A+5,A+6):I.push(A,A+1,A+5,A+1,A+6,A+5)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();v.push([g,k])}return v},
 sash:()=>[-1,1].flatMap(k=>[[[-1,0],[0,0],[1.4,.6]],[[-1.6,-.4],[-1,-1.6],[.6,-2.6]]].map((q,j)=>{const P=j?[[1,-1,-6.4],[6,-.6,-8],[10.5,-2.6,-7],[14.5,-5,-6],[18,-5,-5.4],[20.4,-3,-5]]:[[1,2,-6.4],[6,3.6,-8.6],[11,4,-8],[15.5,1.8,-7],[19.5,1,-6.2],[22.4,3.4,-5.8]],c=new THREE.CatmullRomCurve3(P.map(([a,b,z])=>new THREE.Vector3(a*k,b,z))),N=26,V=[],I=[];for(let i=0;i<=N;i++){const t=i/N,p=c.getPoint(t),d=c.getTangent(t),up=new THREE.Vector3(-d.y*k*.5,1,.55).normalize(),n=d.clone().cross(up).normalize(),w=1.75*(1-.75*Math.max(0,(t-.7)/.3)**2)*(.7+.3*Math.min(1,t*5));for(let e=0;e<8;e++){const a=e*PI/4,x=Math.cos(a)*w,y=Math.sin(a)*.42;V.push(p.x+up.x*x+n.x*y,p.y+up.y*x+n.y*y,p.z+up.z*x+n.z*y)}}for(let i=0;i<N;i++)for(let e=0;e<8;e++){const A=i*8+e,B=i*8+(e+1)%8;I.push(A,B,A+8,B,B+8,A+8)}for(let e=1;e<7;e++){I.push(0,e+1,e);I.push(N*8,N*8+e,N*8+e+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return[g,0]})),
 leafbrim:()=>{const N=18,Mv=8,V=[],I=[],C=[];const f=(t,u)=>{const w=5.4*Math.pow(Math.sin(PI*Math.min(1,.06+t*.94)),.72)*(1-.12*t),x=-9.5+22*t,y0=1.6*Math.sin(t*PI)*.6+(t-.4)*4.2,z=5.6-Math.pow((t-.42)*2,2)*3.6;return[x,y0+w/5.4*(-u*u*.9-Math.max(0,u)*1.4+(u<0?-u*2.0:0)),z+u*w]};for(let i=0;i<=N;i++)for(let j=0;j<=Mv;j++)V.push(...f(i/N,j/Mv*2-1));const n0=V.length/3;for(let i=0;i<=N;i++)for(let j=0;j<=Mv;j++){const p=f(i/N,j/Mv*2-1);V.push(p[0],p[1]-.55,p[2])}const R=Mv+1;for(let i=0;i<N;i++)for(let j=0;j<Mv;j++){const A=i*R+j;I.push(A,A+1,A+R,A+1,A+R+1,A+R);I.push(n0+A,n0+A+R,n0+A+1,n0+A+1,n0+A+R,n0+A+R+1)}for(let i=0;i<N;i++)for(const j of [0,Mv]){const A=i*R+j,B=A+R;j?I.push(A,n0+A,B,B,n0+A,n0+B):I.push(A,B,n0+A,B,n0+B,n0+A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const at=(t,u)=>{const p=f(t,u);p[1]+=.12;return p};return[[g,0],[Tb(pol(10,i=>at(.02+i*.106,0)),.24,null,24,5),1],...pol(6,i=>[Tb([at(.12+i*.13,0),at(.19+i*.13,.45),at(.25+i*.125,.86)],.14,null,8,4),1]),...pol(6,i=>[Tb([at(.12+i*.13,0),at(.19+i*.13,-.45),at(.25+i*.125,-.86)],.14,null,8,4),1])]},
 compass:()=>[[Cy(2.5,2.5,.8,M4(0,0,.4,PI/2),22),0],[Cy(2,2,.3,M4(0,0,.85,PI/2),20),1],[Ex([[0,1.6],[.4,0],[0,-1.6],[-.4,0]],.15,M4(0,0,1,0,0,-.6),.04),2],[Sp(.3,M4(0,0,1.2)),0],[Cy(.4,.4,.7,M4(0,2.8,.4)),0]],
 balance:()=>[[Cy(.28,.28,5.2,M4(0,-1.4,.6),7),0],[Sp(.6,M4(0,1.3,.6)),0],[Tb([[-3,.1,.6],[-1.4,.7,.6],[0,.5,.6],[1.4,.7,.6],[3,.1,.6]],.26,null,14,6),0],[Cy(.9,1.1,.5,M4(0,-4,.6),12),0],[To(.7,.2,M4(0,2.4,.6)),0],...[-3,3].flatMap(a=>[[Tb([[a,.1,.6],[a-1.2,-2.2,.6]],.1,null,3,4),0],[Tb([[a,.1,.6],[a+1.2,-2.2,.6]],.1,null,3,4),0],[gem(new THREE.SphereGeometry(1.45,12,5,0,PI*2,PI/2,PI/2),M4(a,-2.2,.6,0,0,0,1,.7,1)),0],[To(1.45,.16,M4(a,-2.2,.6,PI/2)),0]])],
 earcuff:()=>[[Tb([[-.3,3.4,.4],[1,2.4,.8],[1.2,.2,1],[.4,-1.8,.9],[-1,-2.6,.8],[-1.8,-1.6,.8],[-1.1,-.8,.8]],.85,null,22,8),0],[Sp(.85,M4(-.3,3.4,.4)),0],[Sp(.85,M4(-1.1,-.8,.8)),0]],
 birdb:()=>[[Sp(2,M4(0,0,1.4,.25,0,0,1.25,.62,1.35),14,10),0],[Sp(1.9,M4(0,-.7,1.1,.3,0,0,1.05,.4,1.1),12,8),1]],
 stylus:()=>[[Cy(.72,.62,5,M4(0,-1.4,.6),9),1],[Cy(.85,.85,1,M4(0,1.2,.6),9),2],[Co(.8,4.4,M4(0,3.8,.6),5),0]],
 bowk:()=>[[Sp(1.1,M4(0,0,1.2,0,0,0,1,1,.8)),0],...[-1,1].flatMap(k=>[[Sp(1.9,M4(k*2.4,.6,.8,0,0,k*.3,1.25,.8,.55)),0],[Ex([[-.9,0],[.9,0],[1.5,-6],[-1.3,-5.4]],.4,M4(k*.9,-.4,.5,0,0,k*.22),.2),0]])],
 muff:()=>[[Sp(5.0,M4(0,0,1.4,0,0,0,1,1.12,.66),16,12),0],[To(4.4,.5,M4(0,0,.4,0,0,0,1,1.12,1),6,20),1]],
 gogg:()=>[-1,1].flatMap(k=>[[To(3.5,.95,M4(k*4.3,0,.4,0,k*.34,0,1.12,.92,1),8,22),0],[Sp(3.3,M4(k*4.3,0,.2,0,k*.34,0,1.12,.92,.3),16,8),1],[Sp(.7,M4(k*4.3-1.2,1.2,1.15,0,k*.34,0,1.5,.8,.25),8,6),2]]).concat([[Cy(.8,.8,2,M4(0,.2,1.1,0,0,PI/2),8),0]]),
 btn:()=>[[Cy(.95,.95,.4,M4(0,0,.25,PI/2),14),0],[To(.82,.13,M4(0,0,.42),5,14),1],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[Sp(.12,M4(a*.26,b*.26,.5),5,4),1])],
 cube:()=>[[gem(new THREE.BoxGeometry(2,2,2),M4(0,0,1,.4,.6)),0]]};
export const itemGeo=k=>IT[k];
const IG={};
function igeo(k){return IG[k]||(IG[k]=(IT[k]||(()=>[]))().map(([g,c])=>{if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}return{g,c}}))}
const ro=new THREE.Vector3(),rd=new THREE.Vector3(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),hp=new THREE.Vector3();
const ray=new THREE.Ray();
function cast(ms,o,t){rd.copy(t).sub(o).normalize();ray.set(o,rd);let best=1e9,bn=null;for(const m of ms){const p=m.geometry.attributes.position,ix=m.geometry.index;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();if(!ray.intersectsSphere(m.geometry.boundingSphere))continue;for(let i=0;i<ix.count;i+=3){v1.fromBufferAttribute(p,ix.getX(i));v2.fromBufferAttribute(p,ix.getX(i+1));v3.fromBufferAttribute(p,ix.getX(i+2));if(ray.intersectTriangle(v1,v2,v3,false,hp)){const d=hp.distanceTo(o);if(d<best)best=d}}}
  return best<1e9?o.clone().addScaledVector(rd,best):null}
/** 소품이 닿은 면을 찾음: 자리, 방향, 뼈 비율. near 안의 삼각형만 봄 */
function patch(ms,c,R){const T=[];for(const m of ms){const a=m.geometry.attributes,p=a.position,ix=m.geometry.index;if(!a.skinIndex)continue;for(let i=0;i<ix.count;i+=3){const A=ix.getX(i);if(Math.abs(p.getX(A)-c.x)>R||Math.abs(p.getY(A)-c.y)>R||Math.abs(p.getZ(A)-c.z)>R)continue;T.push([a,A,ix.getX(i+1),ix.getX(i+2)])}}return T}
const uvw=new THREE.Vector3();
function hitP(T,o,dir){ray.set(o,dir);let best=1e9,r=null;for(const t of T){const p=t[0].position;v1.fromBufferAttribute(p,t[1]);v2.fromBufferAttribute(p,t[2]);v3.fromBufferAttribute(p,t[3]);if(ray.intersectTriangle(v1,v2,v3,false,hp)){const d=hp.distanceTo(o);if(d<best){best=d;THREE.Triangle.getBarycoord(hp,v1,v2,v3,uvw);const e=uvw.x>uvw.y?(uvw.x>uvw.z?1:3):uvw.y>uvw.z?2:3;r={p:hp.clone(),a:t[0],i:t[e]}}}}return r}
const FLATI=new Set(['ridge','sun','star','star8','bolt','moon','xs','zigz','paint','snowclip','leaf','leaves','twig','flamelet','swirlb','fishc','eye1','eyes','bird','butterfly','patch','zip','whisk','whisk2','rabbit','flower','lens']);
/** 붙인 소품 q를 면 T에 맞춤. d: 바깥쪽 */
function conform(q,T,c,d,flat){const p=q.attributes.position,ji=q.attributes.skinIndex,sw=q.attributes.skinWeight,nd=d.clone().negate(),o=new THREE.Vector3();const h0=hitP(T,c.clone().addScaledVector(d,.06),nd);if(!h0)return;const cp=(i,h)=>{for(let e=0;e<4;e++){ji.setComponent(i,e,h.a.skinIndex.getComponent(h.i,e));sw.setComponent(i,e,h.a.skinWeight.getComponent(h.i,e))}};
  for(let i=0;i<p.count;i++){let h=h0;if(flat){o.fromBufferAttribute(p,i);const lift=o.clone().sub(c).dot(d);o.addScaledVector(d,.07-lift);const k=hitP(T,o,nd);if(k&&Math.abs(k.p.clone().sub(c).dot(d))<.06){h=k;p.setXYZ(i,k.p.x+d.x*(lift+.001),k.p.y+d.y*(lift+.001),k.p.z+d.z*(lift+.001))}}cp(i,h)}if(flat)q.computeVertexNormals()}
const cylR=.02;
/** 무늬 조각의 앞면이 바깥을 보게 */
function face1(q,out){const p=q.attributes.position,I=q.index.array,n=new THREE.Vector3();v1.fromBufferAttribute(p,I[0]);v2.fromBufferAttribute(p,I[1]).sub(v1);v3.fromBufferAttribute(p,I[2]).sub(v1);n.crossVectors(v2,v3);if(n.dot(v2.set(...out(v1.x,v1.y,v1.z)))<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+2];I[i+2]=t}q.computeVertexNormals()}
/** 소품 자리 잡기. [이름, 자리, 각도, 높이, 크기, 돌림, 색1, 색2, 색3, 띄움]
 *  자리: h 머리(각도, 위로 각도) · c 몸통(각도, 높이m) · wl/wr 손목 둘레 · nk 목 둘레 · sl/sr 어깨 */
export function place(g,colors,body,kit){const out=[];if(!g.items)return out;const bi=n=>kit.bones.indexOf(n),J=n=>new THREE.Vector3().setFromMatrixPosition(kit.inv[bi(n)].clone().invert());const ms=[...body,...kit.parts[g.short?'TopS':'Top']];let fit_=null;
  const add=(geo,ci,cols,M,bone)=>{const q=geo.clone();q.applyMatrix4(M);if(M.determinant()<0){const a=q.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+2];a[i+2]=t}}const n=q.attributes.position.count,ji=new Uint16Array(n*4),w=new Float32Array(n*4);for(let i=0;i<n;i++){ji[i*4]=bone;w[i*4]=1}q.setAttribute('skinIndex',new THREE.BufferAttribute(ji,4));q.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));if(fit_)conform(q,fit_.T,fit_.c,fit_.d,fit_.f);const h=(q=>q==='hair'?'#'+colors.hair.getHexString():tok(q))(cols[ci]??cols[0]??'b'),k='#i'+h;if(!colors[k])colors[k]=C3(h);out.push({geometry:q,material:{name:k}})};
  const frame=(pos,nr,roll,s)=>{const z=nr.clone().normalize(),y=new THREE.Vector3(0,1,0).addScaledVector(z,-z.y);if(y.lengthSq()<.02)y.set(0,0,-1).addScaledVector(z,z.z);y.normalize();const x=y.clone().cross(z);const m=new THREE.Matrix4().makeBasis(x,y,z).setPosition(pos);m.multiply(new THREE.Matrix4().makeRotationZ(roll*D2));return m.multiply(new THREE.Matrix4().makeScale(s*.017,s*.017,s*.017))};
  for(const it of g.items){const [k,w,a=0,b=0,s=1,r=0,c1,c2,c3,off=0]=it,cols=[c1,c2,c3];
    if(w==='h'){const e=b*D2,d=new THREE.Vector3(Math.sin(a*D2)*Math.cos(e),Math.sin(e),Math.cos(a*D2)*Math.cos(e)),o=HCEN.clone().addScaledVector(d,1),h=(k==='laur'&&cast(kit.parts['Hat_'+g.hat]||[],o,HCEN))||cast(ms,o,HCEN)||HCEN.clone().addScaledVector(d,.28);h.addScaledVector(d,off*.01-.003);for(const q of igeo(k))add(q.g,q.c,cols,frame(h,k==='jackal'||k==='ear'||k==='catear'||k==='sprout'||k==='horn'||k==='hornsun'||k==='tuft'||k==='halfsun'&&0?new THREE.Vector3(d.x*.25,0,1):d,r,s),bi('head'))}
    else if(w==='c'){const d=new THREE.Vector3(Math.sin(a*D2),0,Math.cos(a*D2)),t=new THREE.Vector3(0,b,0),h=cast(ms,t.clone().addScaledVector(d,1),t)||t.clone().addScaledVector(d,.12);h.addScaledVector(d,off*.01-.003);const y=b;const bn=y>.66?'chest':y>.56?'spine':'hips';fit_={T:patch(ms,h,.16),c:h.clone(),d,f:FLATI.has(k)};for(const q of igeo(k))add(q.g,q.c,cols,frame(h,d,r,s),bi(bn));fit_=null}
    else if(w==='wl'||w==='wr'||w==='al'||w==='ar'){const L=w[1].toUpperCase(),el=J('forearm'+L),wr=J('hand'+L),sh=J('upper_arm'+L),up=w[0]==='a',p0=up?sh:el,p1=up?el:wr,ax=p1.clone().sub(p0).normalize(),p=p0.clone().lerp(p1,b),bone=bi((up?'upper_arm':'forearm')+L),m=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1).addScaledVector(ax,-ax.z).normalize(),new THREE.Vector3(),ax);{const X=new THREE.Vector3().setFromMatrixColumn(m,0),Y=ax.clone().cross(X);m.makeBasis(X,Y,ax).setPosition(p)}
      const R=up?.056:b>.75?.036:.041;
      if(k==='sweat'){const R1=(b>.75?.040:.043)+(g.short?0:.008);add(sweatGeo(R1,NQZ[it[9]]&&b>.85?.064:.056),0,cols,m,bone);
        // 무늬는 손등 바깥쪽에서 바로 보이게
        const o=new THREE.Vector3(p.x<0?-1:1,0,.35),X=new THREE.Vector3().setFromMatrixColumn(m,0),Y=new THREE.Vector3().setFromMatrixColumn(m,1),a0=Math.atan2(o.dot(Y),o.dot(X)),z=NQZ[it[9]]||.0185;const q=markOn(it[9],(x,y,l)=>{const t=a0+x*z/R1,e=R1+l*.8;return[Math.cos(t)*e,Math.sin(t)*e,-y*z+(b>.85?.005:0)]});face1(q,(x,y)=>[x,y,0]);add(q,1,cols,m,bone)}
      else if(k==='band'){const g2=[[To(R,.0085*s,null,8,20),0],[To(R,.0085*s,M4(0,0,.013*s),8,20),0],...(c2?[[To(R+.003,.0045*s,M4(0,0,.0065*s),6,20),1]]:[])];for(const [q,c] of g2)add(q,c,cols,m,bone)}
      else if(k==='sleeve'){for(let i=0;i<4;i++)add(To(.0395-i*.0012,.010,M4(0,0,-.030+i*.020),6,18),0,cols,m,bone)}
      else if(k==='beads'){const n=12;for(let i=0;i<n;i++){const t=i*2*PI/n;add(Sp(.0085*s,M4(Math.cos(t)*R,Math.sin(t)*R,0),7,5),i%2?1:0,cols,m,bone)}}
      else if(k==='ruff'){for(let j=0;j<2;j++)for(let i=0;i<11;i++){const t=(i+j*.5)*2*PI/11;add(Sp(.016*s,M4(Math.cos(t)*R*1.06,Math.sin(t)*R*1.06,j*.016),6,5),j&&c2?1:0,cols,m,bone)}}
      else if(k==='grass'){for(let i=0;i<14;i++){const t=i*2*PI/14;const q=Ex(lf(4.4,1.3),.1,M4(0,0,0,0,0,0,.01),.05);if(!q.index)q.setIndex([...Array(q.attributes.position.count).keys()]);q.applyMatrix4(new THREE.Matrix4().makeRotationX(PI/2+(i%2?.25:.05)));q.applyMatrix4(new THREE.Matrix4().makeRotationZ(t-PI/2).setPosition(Math.cos(t)*R*1.18,Math.sin(t)*R*1.18,-.01));add(q,i%2,cols,m,bone)}}
      else{ // 팔에 붙는 작은 장식: a 각도(0 바깥)
        const X=new THREE.Vector3(Math.sign(p.x),0,0).addScaledVector(ax,-ax.x*Math.sign(p.x)).normalize(),Z=new THREE.Vector3(0,0,1).addScaledVector(ax,-ax.z).normalize(),d=X.multiplyScalar(Math.cos(a*D2)).addScaledVector(Z,Math.sin(a*D2)),h=p.clone().addScaledVector(d,(up?.054:R)+off*.01);for(const q of igeo(k))add(q.g,q.c,cols,frame(h,d,r,s),bone)}}
    else if(w==='nk'){const n=k==='wool'?18:k==='fur'?16:14,y0=b||.790,R=a||.092,ch=bi('chest');
      if(k==='knit'){for(let j=0;j<2;j++){const q=To(R,.017*s,M4(0,y0+j*.018,.004,PI/2-.1,0,0,1.12,1,1),7,24);add(q,j,cols,new THREE.Matrix4(),ch)}}
      else for(let i=0;i<n;i++){const t=i*2*PI/n,p=new THREE.Vector3(Math.sin(t)*R*1.12,y0-.012*Math.max(0,Math.cos(t)),Math.cos(t)*R),d=new THREE.Vector3(Math.sin(t),0,Math.cos(t));
        if(k==='wool'||k==='fur')add(Sp(.022*s,M4(p.x,p.y,p.z),8,6),c2&&i%2?1:0,cols,new THREE.Matrix4(),ch);
        else for(const q of igeo(k))add(q.g,q.c,i%2&&c3?[c3,c2]:cols,frame(p,d.clone().setY(.35),r||180,s),ch)}}
    else if(k==='belt'){ // 허리띠: 바지 둘레를 따라 두르고 앞에 버클
      const HM=body.filter(m=>/^(pants|cuff|team_main)$/.test(m.material.name)).concat(kit.parts.TopS),N=40,P=[],I=[],y0=.489;for(let i=0;i<=N;i++){const t=i*2*PI/N;for(const [dy,u] of [[-.015,.001],[-.012,.007],[.012,.007],[.015,.001]]){const o=new THREE.Vector3(0,y0+dy,-.005),d=new THREE.Vector3(Math.sin(t),0,Math.cos(t)),h=cast(HM,o.clone().addScaledVector(d,1),o)||o.clone().addScaledVector(d,.13);h.addScaledVector(d,u);P.push(h.x,h.y,h.z)}}for(let i=0;i<N;i++)for(let j=0;j<3;j++){const A=i*4+j;I.push(A,A+4,A+1,A+1,A+4,A+5)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();add(q,0,cols,new THREE.Matrix4(),bi('hips'));
      const z=P[2]+.009;for(const [w2,h2,x,y] of [[.040,.006,0,.014],[.040,.006,0,-.014],[.006,.034,-.018,0],[.006,.034,.018,0],[.018,.004,.006,0]])add(gem(new THREE.BoxGeometry(w2,h2,.006),M4(x,y0+y,z)),1,cols,new THREE.Matrix4(),bi('hips'))}
    else if(k==='brimedge'){const m=(kit.parts.Hat_cap||[]).find(m=>m.material.name==='hatC');if(m){const p=m.geometry.attributes.position,B=new Map();for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),k2=Math.round(Math.atan2(X,Z-.12)*9),r=Math.hypot(X,Z-.12);if(!B.has(k2)||r>B.get(k2)[0])B.set(k2,[r,X,p.getY(i),Z])}const L=[...B.entries()].filter(([a])=>Math.abs(a)<=15).sort((a,b)=>a[0]-b[0]).map((e,i,A)=>{const n=A.slice(Math.max(0,i-1),i+2).map(q=>q[1]);return[1,2,3].map(j=>n.reduce((s,q)=>s+q[j],0)/n.length)});if(L.length>5)add(Tb(L,.0098,null,48,7),0,cols,new THREE.Matrix4(),bi('head'))}}
    else if(k==='shoemark'){const P=kit.parts.Shoes||[],S=P.filter(m=>/^(shoe|heel|toe)$/.test(m.material.name)),so=P.find(m=>m.material.name==='sole'),n=it[9],z={base:.031,wave:.043,cloud:.040,flower:.045,dot:.045,star:.046,bolt:.047,wing:.050}[n]||.036,yc=n==='wave'?.094:.092;for(const L of ['L','R']){const sx=Math.sign(J('foot'+L).x),A=so.geometry.attributes.position;let c=0,mx=0,mz=0,xz=0,zz=0;for(const q of [0,1])for(let i=0;i<A.count;i++){const x=A.getX(i),Z=A.getZ(i);if(x*sx<0)continue;if(!q){c++;mx+=x;mz+=Z}else{xz+=(x-mx/c)*(Z-mz/c);zz+=(Z-mz/c)**2}}mx/=c;mz/=c;
      const f=new THREE.Vector3(xz/zz,0,1).normalize(),d=new THREE.Vector3(f.z*sx,0,-f.x*sx),c0=new THREE.Vector3(mx,0,mz).addScaledVector(f,-.052);let ld=.05;
      const q=markOn(n,(x,y,l)=>{const o=c0.clone().addScaledVector(f,-x*z).setY(yc+y*z),h=cast(S,o.clone().addScaledVector(d,.4),o);if(h)ld=h.clone().sub(o).dot(d);return o.addScaledVector(d,ld+l*(n==='dot'?2.4:1.3)).toArray()});face1(q,()=>d.toArray());add(q,0,cols,new THREE.Matrix4(),bi('foot'+L))}}
    else if(k==='hatmark'){const S=kit.parts.Hat_cap.filter(m=>/^hat[APQR]$/.test(m.material.name)),z={flag:.052,sun:.054,star:.070,bolt:.074,crown:.072,leaf:.076}[it[9]]||.047,c=new THREE.Vector3(0,1.13,-.03),R0=.265,q=markOn(it[9],(x,y,l)=>{const a=x*z/R0,e=.74+y*z/R0,d=new THREE.Vector3(Math.sin(a)*Math.cos(e*.6),Math.sin(e),Math.cos(a)*Math.cos(e)).normalize(),h=cast(S,c.clone().add(d),c)||c.clone().addScaledVector(d,.262);return h.addScaledVector(d,l).toArray()});face1(q,()=>[0,.5,1]);add(q,0,cols,new THREE.Matrix4(),bi('head'))}
    else if(k==='sockb'){const L=b,kn=J('shin'+L),an=J('foot'+L);for(const t of [.70,.84]){const p=kn.clone().lerp(an,t);add(To(.051,.0075,M4(p.x,p.y,p.z+.002,PI/2,0,0,1,1.05,1),6,18),t>.8&&cols.length>1?1:0,cols,new THREE.Matrix4(),bi('shin'+L))}}
    else if(k==='hring'){const [tl,hw,mid=0]=a,HM=r&1?ms.filter(m=>/^ha(ir|t)/.test(m.material.name)):(kit.parts[g.brim===0?'Hat_dome':'Hat_'+(g.hat||'beanie')]||[]).concat(g.hat==='bear'||g.hat==='cat'?kit.parts.Hat_beanie||[]:[]),full=hw>=179,LF=c3==='L',up=g.hat==='beanie'||g.hat==='bear'||g.hat==='cat'?.010:.005,N=full?(r&1?34:48):Math.max(8,Math.round(hw/3.5)),P=[],I=[],R4=new THREE.Matrix4().makeRotationX(-tl*D2),E=s*1.75,K=[-1,-.75,0,.75,1],D=[],R=[];
      for(let i=0;i<=N;i++){const az=(mid-hw+2*hw*i/N)*D2;D.push(K.map(q=>{const e=(b+q*E)*D2;return new THREE.Vector3(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e)).applyMatrix4(R4)}));R.push(K.map((q,j)=>{const h=cast(HM,HCEN.clone().addScaledVector(D[i][j],1),HCEN);return h?h.distanceTo(HCEN):0}))}
      for(const q of R)for(let j=0;j<5;j++)if(!q[j])q[j]=Math.max(...q)||.29; // 울퉁불퉁한 면에서도 끊기지 않게 둘레 이웃의 바깥값으로 고름
      const at=(i,j)=>R[full?(i+N)%N:Math.min(N,Math.max(0,i))][j];for(let i=0;i<=N;i++){const m=K.map((_,j)=>{const v=[-2,-1,0,1,2].map(o=>at(i+o,j));return Math.max(at(i,j),(Math.max(...v)*2+v.reduce((x,y)=>x+y)/5)/3)}),mx=(m[1]+m[2]+m[3])/3;K.forEach((q,j)=>{const r=(j%4?Math.max(m[j],mx-.004)+up:m[j]-.004),d=D[i][j];P.push(HCEN.x+d.x*r,HCEN.y+d.y*r,HCEN.z+d.z*r)})}
      for(let i=0;i<N;i++)for(let j=0;j<4;j++){const A=i*5+j;I.push(A,A+5,A+1,A+1,A+5,A+6)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();if(c1!=='no')add(q,0,cols,new THREE.Matrix4(),bi('head'));
      if(LF){const V=i=>new THREE.Vector3(P[i*15+6],P[i*15+7],P[i*15+8]),sd=Math.sign(r&2?-1:1),st=Math.max(1,Math.round(12.5/(2*hw/N)));for(let i=1;i<N-1;i+=st){const a=V(i),t=V(Math.min(N,i+1)).sub(V(i-1)).normalize().multiplyScalar(sd),n=D[i][2].clone(),z=n.addScaledVector(t,-n.dot(t)).normalize();for(const o of [-1,1]){const y=t.clone().applyAxisAngle(z,o*.78),x=y.clone().cross(z),m=new THREE.Matrix4().makeBasis(x,y,z).setPosition(a.clone().addScaledVector(z,.001)),w=.017*1.12;m.multiply(new THREE.Matrix4().makeScale(w,w,w));for(const g2 of igeo('laur'))add(g2.g,1,cols,m,bi('head'))}}}}
    else if(k==='xz'){const [tl,az]=a,HM=kit.parts.Hat_beanie,R4=new THREE.Matrix4().makeRotationX(-tl*D2),W2=360/22/2,at=(z,e)=>{const d=new THREE.Vector3(Math.sin(z*D2)*Math.cos(e*D2),Math.sin(e*D2),Math.cos(z*D2)*Math.cos(e*D2)).applyMatrix4(R4),h=cast(HM,HCEN.clone().addScaledVector(d,1),HCEN)||HCEN.clone().addScaledVector(d,.3);return h.addScaledVector(d,.003).toArray()};add(Tb([at(az-W2,b-3.6),at(az-W2/2,b),at(az,b+3.6),at(az+W2/2,b),at(az+W2,b-3.6)],.0065*s,null,6,5),0,cols,new THREE.Matrix4(),bi('head'))}
    else if(k==='strap'){for(const s of [-1,1])add(Tb([[s*.232,1.11,.03],[s*.222,1.0,.06],[s*.15,.895,.13],[0,.858,.165]],.007,null,18,5),0,cols,new THREE.Matrix4(),bi('head'))}
    else if(k==='cord'){add(Tb([[-.075,.80,.055],[-.05,.75,.105],[0,.715,.118],[.05,.75,.105],[.075,.80,.055]],.0045,null,18,5),0,cols,new THREE.Matrix4(),bi('chest'))}
    else if(w==='x'){const [px,py,pz,nx,ny,nz]=a,h=new THREE.Vector3(px,py,pz),d=new THREE.Vector3(nx,ny,nz),F=frame(h,d,r,s);if(c3==='m')F.multiply(new THREE.Matrix4().makeScale(-1,1,1));for(const q of igeo(k))add(q.g,q.c,cols,F,bi(b))}
    else if(w==='sl'||w==='sr'){const L=w[1].toUpperCase(),sh=J('upper_arm'+L),sx=Math.sign(sh.x),d=new THREE.Vector3(sx*Math.cos(b*D2)*Math.cos(a*D2),Math.sin(b*D2),Math.sin(a*D2)*Math.cos(b*D2)),h=sh.clone().addScaledVector(d,.054+off*.01);for(const q of igeo(k))add(q.g,q.c,cols,frame(h,d,r*sx,s),bi('upper_arm'+L))}}
  return out}
