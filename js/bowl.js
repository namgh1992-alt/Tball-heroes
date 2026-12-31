// 파울 지역과 홈 뒤를 감싸는 2층 관중석. 작은 부품 몇 가지를 규칙에 따라 수천 번 찍어(인스턴싱) 구장마다 다른 모습을 만듦. (단위 m)
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {wallR} from './stadium.js';
import {Q} from './quality.js';
import {yard} from './yard.js';
import {kidGeo,kidMat} from './kids.js';
const PI=Math.PI,V=THREE.Vector3,rng=s=>()=>(s=(s*16807)%2147483647)/2147483647,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(x,a,b)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const M=new THREE.Matrix4(),P=new V(),QQ=new THREE.Quaternion(),S=new V(),EU=new THREE.Euler(),C=new THREE.Color();
/** 둘레의 자리. a: 외야 끝 .84 → 홈 뒤 π, o: 뒤로 물러난 거리 */
const R0=a=>43.4-8*sm(a,1.15,2.5),at=(s,a,o,y)=>{const r=R0(a)+o;return [s*Math.sin(a)*r,y,-Math.cos(a)*r]};
const A1=PI;

const tint=(g,c)=>{C.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
const bx=(w,h,d,x=0,y=0,z=0,c='#fff',rx=0,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return tint(g,c)},cy=(r1,r0,h,seg,x,y,z,c='#fff')=>{const g=new THREE.CylinderGeometry(r1,r0,h,seg);g.translate(x,y,z);return tint(g,c)};
const mg=L=>mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g));
const W=3.3;   // 벽 한 칸 너비
/** 뒷벽 한 칸. 앞면(+z)이 운동장 쪽 */
const FACE={
 arch(c,c2,h){const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,h);s.lineTo(-W/2,h);s.closePath();for(const [y,k] of [[.5,3.4],[5.3,3.0]]){const p=new THREE.Path();p.moveTo(-.98,y);p.lineTo(-.98,y+k-.98);p.absarc(0,y+k-.98,.98,PI,0,true);p.lineTo(.98,y);p.closePath();s.holes.push(p)}const g=tint(new THREE.ExtrudeGeometry(s,{depth:.42,bevelEnabled:false,curveSegments:6}),c);const L=[g,bx(W,.26,.62,0,h,.2,c2),bx(W,.20,.56,0,4.75,.2,c2),bx(W,h-.6,.06,0,h/2,-.12,'#5a4636')];for(const y of [3.9,8.3])L.push(bx(.34,.5,.52,0,y-.02,.2,c2));return mg(L)},
 glass(c,c2,h){const L=[bx(W,h,.08,0,h/2,0,'#ffcf8a')];for(const x of [-W/2,-W/6,W/6])L.push(bx(.12,h,.26,x,h/2,.06,c));for(let y=0;y<=h;y+=h/5)L.push(bx(W,.11,.24,0,y,.06,c));L.push(bx(W,.5,.4,0,h,.1,c2));return mg(L)},
 truss(c,c2,h){const L=[bx(W,1.1,.14,0,4.6,0,c2),bx(W,.9,.14,0,h-.4,0,c2)];for(const x of [-W/2])L.push(bx(.24,h,.24,x,h/2,0,c));const d=Math.hypot(W,3.4);for(const y of [2.2,7.4]){L.push(bx(d,.11,.11,0,y,0,c,0,Math.atan2(3.4,W)),bx(d,.11,.11,0,y,0,c,0,-Math.atan2(3.4,W)))}return mg(L)},
 wood(c,c2,h){const L=[];for(let i=0;i<6;i++)L.push(bx(W/6-.05,h,.12,-W/2+W/12+i*W/6,h/2,0,i%2?c:c2));for(const y of [1.6,5,h-.5])L.push(bx(W,.24,.24,0,y,.1,c2));return mg(L)},
 wall(c,c2,h){const L=[bx(W,h,.5,0,h/2,0,c),bx(W,.3,.7,0,h*.55,0,c2)];for(const x of [-1.1,.55])L.push(bx(1.0,.95,.5,x,h+.45,0,c));for(const x of [-.9,.9])L.push(bx(.34,1.5,.1,x,h*.76,.24,'#3a3026'));return mg(L)},
 column(c,c2,h){const L=[bx(W,h,.1,0,h/2,-.5,c2),bx(W,.7,1.1,0,h+.1,-.05,c),bx(W,.3,1.3,0,h+.55,-.05,c)];for(const x of [-W/4,W/4])L.push(cy(.34,.42,h-.6,10,x,h/2-.1,.2,c),bx(.98,.28,.98,x,.2,.2,c),bx(.92,.24,.92,x,h-.36,.2,c));return mg(L)},
 lattice(c,c2,h){const L=[bx(W,h,.08,0,h/2,-.06,'#f3e6c8')];for(const x of [-W/2,0])L.push(bx(.26,h,.26,x,h/2,.02,c));for(const y of [.6,2.6,4.8,7,9,h-.2])L.push(bx(W,.14,.2,0,y,.02,c));for(let i=0;i<4;i++)L.push(bx(.10,1.8,.12,-W/2+.45+i*.8,h-1.3,.02,c2));return mg(L)}};
/** 구장마다의 모습: seat 1층 의자, up 2층 의자, row 색이 다른 한 줄, face 뒷벽, roof 지붕 */
export const BOWL=[
 {seat:['#24357c','#2c3f8e'],up:['#24357c','#2c3f8e'],row:[1,4,'#7a4fb0'],face:['arch','#a65a3c','#e8dfc8'],roof:['tile','#4a525e','#8e3b2a'],fas:'#20347c',step:'#cfc8b8'},
 {seat:['#7d5a3c','#6d4c32'],up:['#2f6b52','#285c46'],face:['glass','#4a3626','#8a5a34'],roof:['gable','#6b4a31','#3f2d20'],fas:'#2f5a45',step:'#a98a66'},
 {seat:['#b03a30','#a3342b'],up:['#2f6b3c','#357545'],one:'#e5372a',face:['truss','#2a5f36','#2c6b3c'],roof:['flat','#2f6b3c','#f2efe2'],fas:'#244b22',step:'#8f9a88',ivy:1},
 {seat:['#1c8ca8','#1a7f99'],up:['#e0a93a','#d59c2c'],face:['arch','#dcb67a','#1c8ca8'],roof:['awning','#f7efdd','#1c8ca8'],fas:'#1c5f78',step:'#dcc08a',bridge:'#f2c230'},
 {seat:['#5b4bb5','#5143a6'],up:['#cfd3ee','#b9bfe4'],face:['truss','#dfe3f2','#8f84d0'],roof:['wave','#e6e9f6','#b8bfe0'],fas:'#43379a',step:'#cfcbe6',ivy:2},
 {seat:['#d9772b','#cc6d24'],up:['#1f6f5c','#1a6251'],face:['truss','#e6e2d6','#1f6f5c'],roof:['panel','#f0ece0','#d9772b'],fas:'#173f35',step:'#d8cbb0'},
 {seat:['#2f5a42','#28503a'],up:['#2f5a42','#28503a'],row:[0,0,'#d9772b'],face:['arch','#a8482f','#fbe9d0'],roof:['flat','#3f4a44','#7c1f17'],fas:'#5a1f16',step:'#b7a08c'},
 {seat:['#2d5fae','#28559c'],up:['#e0b860','#d3a94e'],a0:1.06,face:['wall','#d9be92','#2d5fae'],roof:['awning','#2d4e8a','#e8cf9e'],fas:'#24406f',step:'#d9be92',ivy:1},
 {seat:['#3f6d99','#38628b'],up:['#dfeaf3','#c9d9e6'],face:['wood','#6a5648','#4e3f35'],roof:['gable','#f2f7fb','#6a5648'],fas:'#2f4a66',step:'#b9c6d2'},
 {seat:['#b3263e','#a52038'],up:['#3f9a86','#378b79'],face:['lattice','#a8283a','#2f8a78'],roof:['tile','#2f8a78','#b3263e'],fas:'#7a1a2a',step:'#cbd9d0'},
 {seat:['#f0c24a','#e9b83c'],up:['#4fb0c9','#e88f4a'],face:['column','#f4f0e6','#d8e2ea'],roof:['zig','#f4f0e6','#5aa9cf'],fas:'#2f6fa8',step:'#e6e0d2'}];
export function bowl(K,Pk,ix){const {G}=K,o=BOWL[ix],v=Q.v,q=rng(17+ix*31),half=v.crowd<.5,N1=7,N2=6,H=12.2,chunks=5,A0=o.a0||.845;
  const std=(e={})=>new THREE.MeshStandardMaterial({roughness:.82,vertexColors:true,...e}),mStep=new THREE.MeshStandardMaterial({color:o.step,roughness:.95}),mSeat=std({roughness:.5}),mPpl=std({roughness:.9}),mFace=std(),mRoof=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.55,side:THREE.DoubleSide}),mLed=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.6});
  const gStep=new THREE.BoxGeometry(1,1,1),sw=half?.98:.50,gSeat=mg([bx(sw,.07,.40,0,.40,.02),bx(sw,.46,.06,0,.66,-.20,'#fff',-.14),bx(.07,.36,.28,-sw*.42,.19,0,'#6d7480')]),gBody=mg([tint(new THREE.CapsuleGeometry(.155,.24,1,6).translate(0,.72,-.02),'#ffffff'),bx(.30,.13,.36,0,.47,.12,'#8d94a4')]),gHead=mg([tint(new THREE.SphereGeometry(.17,7,5).translate(0,1.08,0),'#ffffff')]),gHair=mg([tint(new THREE.SphereGeometry(.185,7,3,0,6.3,0,1.45).translate(0,1.10,-.02),'#ffffff')]);
  const gFace=FACE[o.face[0]](o.face[1],o.face[2],H),crowdC=[Pk.crowd[0],Pk.crowd[0],Pk.crowd[1],'#ffffff','#e5484d','#4f7fe0','#f2c14e'],skin=['#F8D0AC','#F3C39B','#E5B58C','#C98F5E','#A9714A'],hair=['#25232d','#33272a','#4a3024','#7c4a2c'];
  const put=(g,m,L,cast)=>{if(!L.length)return;const e=new THREE.InstancedMesh(g,m,L.length);L.forEach((a,i)=>{QQ.setFromEuler(EU.set(a[4]||0,a[3]||0,a[5]||0,'YXZ'));M.compose(P.set(a[0],a[1],a[2]),QQ,a[6]?S.set(...a[6]):S.set(1,1,1));e.setMatrixAt(i,M);if(a[7])e.setColorAt(i,C.set(a[7]))});e.receiveShadow=!Q.low;e.castShadow=!!cast;e.computeBoundingSphere();G.add(e);return e};
  yard(G,at,Q.low||half,q);let oneDone=false;
  for(const s of [-1,1])for(let c=0;c<chunks;c++){const a0=A0+(A1-A0)*c/chunks,a1=A0+(A1-A0)*(c+1)/chunks,seat=[],step=[],body=[],head=[],hairL=[],face=[],roof=[],led=[],ry=a=>-s*a;   // 운동장(가운데)을 바라봄
    const row=(deck,k,off,y)=>{const n=Math.max(1,Math.round((a1-a0)*(R0((a0+a1)/2)+off)/3.1));for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n,w=(a1-a0)/n*(R0(a)+off+.6)*1.012,[x,,z]=at(s,a,off,0),h=deck?.72:y;step.push([x,deck?y-.36:y/2,z,ry(a),0,0,[w,h,1.02]])}
      const p=half?1.04:.56,m=Math.floor((a1-a0)*(R0((a0+a1)/2)+off)/p);for(let i=0;i<m;i++){const a=a0+(a1-a0)*(i+.5)/m,sec=Math.floor((a-A0)*7.5),ed=((a-A0)*7.5)%1;if(ed<.055)continue;const [x,,z]=at(s,a,off+.02,0);let col=(deck?o.up:o.seat)[deck&&ix===10?(sec%2):(i>>2)%2];if(o.row&&o.row[0]===deck&&o.row[1]===k)col=o.row[2];if(o.one&&!oneDone&&deck&&k===2&&s>0&&c===0&&i>m*.6){col=o.one;oneDone=true}seat.push([x,y,z,ry(a),0,0,0,col]);
        if(q()<(deck?.40:.56)*(half?.75:1)*v.crowd){const r=ry(a)+(q()-.5)*.5,z2=[x+(q()-.5)*.08,y+(q()<.12?.28:0),z];body.push([...z2,r,0,0,[q()<.5&&0?-1:1,.92+q()*.16,1]])}}};
    for(let k=0;k<N1;k++)row(0,k,1.2+k*1.0,1.0+k*.44);
    for(let k=0;k<N2;k++)row(1,k,6.4+k*1.0,6.1+k*.58);
    // 칸마다: 뒷벽, 2층 앞 띠, 1층 앞 벽, 기둥, 지붕
    const nf=Math.round((a1-a0)*(R0((a0+a1)/2)+13)/W);for(let i=0;i<nf;i++){const a=a0+(a1-a0)*(i+.5)/nf,w=(a1-a0)/nf*(R0(a)+13.2)/W*1.01,[x,,z]=at(s,a,13.2,0);face.push([x,0,z,ry(a),0,0,[w,1,1]]);
      const w2=(a1-a0)/nf*(R0(a)+6.4)*1.012,[x2,,z2]=at(s,a,5.72,0);led.push([x2,5.95,z2,ry(a),0,0,[w2,.95,.16],i%6===2?Pk.wall.t:o.fas]);const w3=(a1-a0)/nf*(R0(a)+.7)*1.012,[x3,,z3]=at(s,a,.46,0);led.push([x3,.62,z3,ry(a),0,0,[w3,1.24,.18],o.fas]);led.push([x3,1.27,z3,ry(a),0,0,[w3,.09,.26],Pk.wall.t]);
      if(i%3===1){const [x4,,z4]=at(s,a,8.6,0);led.push([x4,3.0,z4,ry(a),0,0,[.34,6.0,.34],o.face[1]])}
      // 지붕
      const [rk,rc,rc2]=o.roof,wr=(a1-a0)/nf*(R0(a)+10.4)*1.015,pt=(of,y,d,t,col,rx=0,rz=0,ww=wr)=>{const [X,,Z]=at(s,a,of,0);roof.push([X,y,Z,ry(a),rx,rz,[ww,t,d],col])},Y=H+2.0;
      if(rk==='flat'){pt(9.9,Y,7.4,.22,rc,.06);pt(6.3,Y+.22,.3,.62,rc2)}
      if(rk==='tile'){pt(8.2,Y+.3,4.4,.2,rc,.34);pt(12.3,Y+.3,4.4,.2,rc,-.34);pt(6.1,Y-.45,.26,.30,rc2);for(const e of [-.33,0,.33]){const [X,,Z]=at(s,a+e*(a1-a0)/nf,8.2,0);roof.push([X,Y+.44,Z,ry(a),.34,0,[.16,.13,4.4],rc])}pt(10.2,Y+1.1,.4,.34,rc)}
      if(rk==='gable'){pt(8.4,Y+.9,5.2,.24,rc,.48);pt(12.2,Y+.9,4.4,.24,rc,-.48);pt(6.1,Y-.30,.3,.42,rc2);if(i%2)pt(8.4,Y+.72,5.2,.26,rc2,.48,0,.3)}
      if(rk==='awning')pt(9.3,Y-.1,7.0,.10,(i+c)%2?rc:rc2,.20+.05*Math.sin(i*2));
      if(rk==='wave'){for(let e=0;e<3;e++)pt(6.9+e*2.4,Y+.5+Math.sin(e*2.1+.4)*.42,2.5,.12,e%2?rc2:rc,[.28,-.06,-.30][e]);pt(5.8,Y+.25,.22,.22,rc2)}
      if(rk==='panel'){pt(9.6,Y+.9,8.6,.28,(i>>1)%2?rc:rc2,.10);if(i%2)for(const e of [0,1,2])pt(6.6+e*2.8,Y+.2,.16,1.2,'#8d97a4',e%2?.7:-.7,0,.16);pt(5.4,Y+.45,.24,.30,'#8d97a4')}
      if(rk==='zig')for(const e of [-1,1]){const a_=a+e*(a1-a0)/nf*.25,[X,,Z]=at(s,a_,9.3,0);roof.push([X,Y+.15,Z,ry(a_),.03,e*.62,[wr*.62,.12,7.4],e>0?rc:rc2])}
      if(i%3===1){const [x5,,z5]=at(s,a,12.4,0);led.push([x5,H+1,z5,ry(a),0,0,[.24,2.4,.24],o.face[1]])}}
    put(gStep,mStep,step);put(gSeat,mSeat,seat);{const g=kidGeo(),k=new Float32Array(body.length);for(let i=0;i<k.length;i++)k[i]=q()*12|0;g.setAttribute('aK',new THREE.InstancedBufferAttribute(k,1));put(g,kidMat(),body)}put(gFace,mFace,face);put(gStep,mRoof,roof);put(gStep,mLed,led)}
  // 조명탑: 다리 네 개와 가로대, 전구
  {const T=[],B=[],lt=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,1.46,1.32)}),st=new THREE.MeshStandardMaterial({color:ix===4||ix===8||ix===10?'#e8ecf2':ix===2?'#2a5f36':'#6d7684',roughness:.45,metalness:.4});for(const s of [-1,1])for(const a of [A0+.015,1.45,2.15]){const [x,,z]=at(s,a,15.4,0),r=-s*a,cx=Math.cos(r),sx=Math.sin(r),pt=(u,y,d)=>[x+u*cx+d*sx,y,z-u*sx+d*cx];for(const u of [-1,1])for(const d of [-1,1]){const p=pt(u*.8,12,d*.8);T.push([...p,r,-d*.03,u*.03,[.20,24,.20]])}for(let k=0;k<9;k++){const p=pt(0,2+k*2.6,k%2?.75:-.75);T.push([...p,r,0,k%2?.95:-.95,[2.5,.10,.10]]);T.push([...pt(0,1+k*2.6,.8),r,0,0,[1.7,.09,.09]])}T.push([...pt(0,25.6,0),r,.18,0,[7.2,3.4,.25]]);for(let i=0;i<(half?10:21);i++){const n=half?5:7;B.push([...pt(-2.9+(i%n)*(5.8/(n-1)),24.6+(i/n|0)*(half?1.9:1.0),.26),r,.18])}}put(gStep,st,T);put(new THREE.CircleGeometry(.34,half?6:12),lt,B)}
  // 담쟁이: 외야 담장(1)이나 바깥벽(2)을 잎으로 덮음
  if(o.ivy&&!half){const g=new THREE.PlaneGeometry(.34,.34,1,1);g.rotateZ(.78);const L=[],n=Math.round((o.ivy===1?2600:3000)*v.crowd),gc=['#2f6b2c','#3f8a38','#5aa84a','#285a26','#77b356'];for(let i=0;i<n;i++){if(o.ivy===1){const t=(q()-.5)*1.54,r=wallR(cl(t,-.785,.785))-.07-q()*.10,top=1.22-Math.pow(q(),1.5)*(.55+.42*Math.sin(t*23)+.25*Math.sin(t*61)),y=Math.max(.05,top);L.push([Math.sin(t)*r,y,-Math.cos(t)*r,-t+(q()-.5)*.9,(q()-.5)*.8,q()*6,[.7+q()*.7,.7+q()*.7,1],gc[q()*5|0]])}else{const s=q()<.5?-1:1,a=.86+q()*.9,[x,,z]=at(s,a,12.7,0);L.push([x,1+Math.pow(q(),.8)*(8+3*Math.sin(a*19)),z,-s*a+(q()-.5)*.9,(q()-.5)*.8,q()*6,[2,2,1],gc[q()*5|0]])}}put(g,new THREE.MeshStandardMaterial({color:'#fff',roughness:.8,side:THREE.DoubleSide}),L)}
  // 강을 건너는 트러스 다리
  if(o.bridge){const L=[],n=26,p=i=>{const u=i/n;return [22+u*78,6+Math.sin(u*PI)*3,-96+u*44]};for(const d of [-1.9,1.9])for(let i=0;i<n;i++){const a=p(i),b=p(i+1),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),r=-Math.atan2(dz,dx),nx=-dz/len*d,nz=dx/len*d,h=i=>4.4+3.6*Math.abs(Math.sin(i/n*PI*3)),mid=(y)=>[(a[0]+b[0])/2+nx,y,(a[2]+b[2])/2+nz],e=Math.atan2(b[1]-a[1],len);L.push([...mid((a[1]+b[1])/2),r,0,e,[len*1.04,.55,.35]]);const ya=a[1]+h(i),yb=b[1]+h(i+1);L.push([...mid((ya+yb)/2),r,0,Math.atan2(yb-ya,len),[Math.hypot(len,yb-ya)*1.03,.42,.34]]);L.push([a[0]+nx,(a[1]+ya)/2,a[2]+nz,r,0,0,[.22,ya-a[1],.22]]);const k=i%2,y0=k?ya:a[1],y1=k?b[1]:yb;L.push([...mid((y0+y1)/2),r,0,Math.atan2(y1-y0,len),[Math.hypot(len,y1-y0),.18,.18]]);if(d>0)L.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,0,e,[len*1.04,.25,4]])}for(const u of [.33,.67]){const a=p(u*n);L.push([a[0],a[1]/2,a[2],0,0,0,[2.4,a[1],3.4]])}put(gStep,new THREE.MeshStandardMaterial({color:o.bridge,roughness:.5}),L)}}
