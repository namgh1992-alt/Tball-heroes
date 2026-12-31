// 타격과 포구의 이펙트, 연출 카메라. 경기 계산에는 영향을 주지 않는다.
import * as THREE from 'three';
import {wallR} from './stadium.js';
const V=THREE.Vector3,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-(1-t)**3;
const tex=(f,n=256)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// 그린 이펙트: 여덟 장이 이어지는 흙먼지·섬광, 공 꼬리 네 가지
const AL=new THREE.TextureLoader(),art=n=>{const t=AL.load(new URL('../art/'+n+'.webp',import.meta.url).href,()=>{t.ok=true});t.colorSpace=THREE.SRGBColorSpace;return t};
const AN={dust:{t:art('dust'),r:118/320},cheer:{t:art('cheer'),r:1}};
/** 경기 전에 그래픽 장치로 미리 보낼 그림 */
export const fxTex=()=>[...Object.values(AN).map(a=>a.t)].filter(t=>t.ok).concat(Object.values(texs()));
let TX=null;const texs=()=>TX||(TX={
  star:tex((x,n)=>{const c=n/2;x.translate(c,c);const S=(k,r0,r1,f)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<k*2;i++){const a=i/(k*2)*6.283,j=i%2?r0:r1*(i%4?1:.72);x.lineTo(Math.cos(a)*j,Math.sin(a)*j)}x.closePath();x.fill()};S(11,46,124,'#ffb21e');S(11,36,100,'#ffe45c');S(11,26,70,'#ffffff')}),
  pop:tex((x,n)=>{const c=n/2;x.translate(c,c);x.lineCap='round';for(let i=0;i<12;i++){const a=i/12*6.283,r0=i%2?74:62,r1=i%2?100:122;x.lineWidth=i%2?7:11;x.strokeStyle=i%2?'#ffe45c':'#ffffff';x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);x.stroke()}}),
  ring:tex((x,n)=>{const c=n/2,g=x.createRadialGradient(c,c,c*.62,c,c,c*.98);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n)}),
  soft:tex((x,n)=>{const c=n/2,g=x.createRadialGradient(c,c,0,c,c,c);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n)},64)});
export class FX{
  constructor(group,low){this.g=new THREE.Group();group.add(this.g);this.low=low;const X=texs();this.sp=[];
    for(let i=0;i<24;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:X.soft,transparent:true,depthWrite:false,fog:false}));s.visible=false;s.renderOrder=8;this.g.add(s);this.sp.push({s,t:9,d:1})}
    const n=this.N=low?90:220;this.im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({fog:false}),n);this.im.frustumCulled=false;this.im.renderOrder=7;const h=new THREE.Matrix4().makeScale(0,0,0);this.P=[];const w=new THREE.Color('#fff');for(let i=0;i<n;i++){this.im.setMatrixAt(i,h);this.im.setColorAt(i,w);this.P.push({t:9,d:1,p:new V(),v:new V()})}this.g.add(this.im);this.k=0;this.c=new THREE.Color();this.o=new THREE.Object3D();this.live=0}
  sprite(kind,p,size,d,o={}){const e=this.sp.find(q=>q.t>=q.d)||this.sp[0],m=e.s.material;e.fr=null;e.ra=1;e.s.center.set(.5,.5);m.map=TX[kind];m.color.set(o.c||'#ffffff');m.depthTest=o.depth??false;m.rotation=o.rot??R()*6.28;e.s.position.copy(p);Object.assign(e,{t:-(o.wait||0),d,size,a:o.a??1,grow:o.grow??1});e.s.visible=false;return e}
  /** 튀는 조각: 불꽃, 흙, 잔디, 색종이 */
  bits(n,p,cols,o={}){if(this.low)n=Math.ceil(n*.45);for(let i=0;i<n;i++){const e=this.P[this.k];this.im.setColorAt(this.k,this.c.set(cols[R()*cols.length|0]));this.k=(this.k+1)%this.N;const a=R()*6.28,s=(o.s??3)*(.4+R()*.8);e.p.copy(p);e.v.set(Math.cos(a)*s,(o.up??2)*(.4+R()*.9),Math.sin(a)*s);if(o.dir)e.v.addScaledVector(o.dir,(o.f??4)*(.5+R()*.7));e.t=-(o.wait||0);e.d=(o.d??.55)*(.7+R()*.6);e.g=o.g??9;e.z=(o.z??.05)*(.6+R()*.8);e.len=o.len??1;e.spin=o.spin?R()*9:0}this.im.instanceColor.needsUpdate=true}
  hit(p,dir,k){const f=clamp(k,0,1);if(this.L)this.L.burst(p,.55+f*.95,.22+f*.18,f>.8?'#ffd98a':'#fff0c4',f>.8?'#ff5a1e':'#ffb04a',f);else{this.sprite('star',p,.5+f*.75,.12+f*.07,{grow:.35});this.sprite('ring',p,.9+f*1.9,.26+f*.12,{grow:1,a:.85,c:f>.8?'#ffd23f':'#ffffff'})}this.bits(8+f*26|0,p,['#fff6c8','#ffd23f','#ff9a2e'],{dir,s:2.2+f*2.6,f:3+f*8,up:2.4,d:.34+f*.22,len:5.5,z:.012});this.bits(5+f*6|0,new V(p.x,.06,p.z),['#c98a58','#e0b083'],{s:1.4+f,up:1.8,d:.5})}
  /** 여덟 장짜리 그림을 차례로 보여 줌. 그림이 아직 없으면 false */
  anim(kind,p,size,d,o={}){if(kind==='flash'){if(!this.L)return false;this.L.burst(p,size*1.5,d*1.25);return true}const A=AN[kind];if(!A.t.ok)return false;const e=this.sprite('soft',p,size,d,{rot:0,grow:0,...o}),K=e.tx||(e.tx={});if(!K[kind]){const t=K[kind]=A.t.clone();t.repeat.set(.25,.5);t.needsUpdate=true}e.s.material.map=K[kind];e.fr=K[kind];e.ra=A.r;if(kind==='dust')e.s.center.set(.5,.08);return true}
  /** 흙먼지: 미끄러질 때, 공이 흙에 튈 때 */
  /** 응원 고리: 별과 음표가 둘레로 퍼짐 */
  cheer(p,size=3.2,d=.8){return this.anim('cheer',p,size,d,{a:1})}
  dust(x,z,size,d=.55){return this.anim('dust',new V(x,.02,z),size,d,{depth:true,a:.95})}
  miss(p){this.sprite('ring',p,.9,.3,{a:.5});this.bits(5,p,['#ffffff','#dfe9f5'],{s:1.2,up:.8,d:.35,g:2})}
  catch(p,big){if(this.L)this.L.burst(p,big?1.9:.85,big?.5:.26,big?'#ffe9a8':'#fff6dc',big?'#ffb03c':'#bfe2ff',big?.75:.12);else{this.sprite('pop',p,big?2.5:1.35,big?.34:.24,{grow:.55});this.sprite('soft',p,big?1.5:.8,.2,{a:.75,c:'#fff2b8'})}if(big){this.bits(18,p,['#ffd23f','#ffffff','#7fd6ff'],{s:2.6,up:3,d:.6,z:.05,spin:1})}else this.bits(5,p,['#fff2c8','#e9c9a0'],{s:1.2,up:1,d:.3})}
  drop(p){this.sprite('ring',p,1,.3,{a:.6,c:'#ffb0a0'});this.bits(9,p,['#d9a878','#c08a5c'],{s:1.7,up:2,d:.5})}
  bounce(x,z,dirt,k){const p=new V(x,.07,z);this.bits(4+k*8|0,p,dirt?['#c58553','#dca878','#b0713f']:['#5fae48','#7cc85e','#4b9038'],{s:.8+k*1.2,up:1.2+k*1.8,d:.5,z:.045,spin:1});if(dirt&&this.dust(x,z,1.1+k*1.5))return;this.sprite('soft',p,.7+k*.7,.42,{a:.5,c:dirt?'#d9a878':'#bfe0a4',depth:true})}
  out(p){this.sprite('ring',p,3,.4,{a:.75,c:'#ff6b57'})}
  homer(p){for(let i=0;i<4;i++){const q=new V(p.x+(i-1.5)*8,10+R()*5,p.z-1-R()*3);this.sprite('ring',q,11,.8,{a:.6,wait:.15+i*.32,c:['#ffd23f','#ff7ad1','#7fd6ff','#8be08b'][i]});this.bits(52,q,['#ffd23f','#ff6f91','#7fd6ff','#8be08b','#ffffff'],{s:9,up:6,d:2,g:5,z:.42,wait:.15+i*.32,spin:1})}}
  update(dt){for(const e of this.sp){if(e.t>=e.d){if(e.s.visible)e.s.visible=false;continue}e.t+=dt;if(e.t<0)continue;const k=clamp(e.t/e.d,0,1),s=e.size*(1-e.grow+e.grow*ease(k));e.s.visible=k<1;e.s.scale.set(s,s*e.ra,1);if(e.fr){const i=Math.min(7,k*8|0);e.fr.offset.set(i%4*.25,i<4?.5:0);e.s.material.opacity=e.a}else e.s.material.opacity=e.a*(k<.35?1:1-(k-.35)/.65)}
    let act=0;const o=this.o;for(let i=0;i<this.N;i++){const e=this.P[i];if(e.t>e.d+.1)continue;act=1;e.t+=dt;if(e.t<0)continue;const k=e.t/e.d;if(k>=1){o.scale.set(0,0,0);e.t=9}else{e.v.y-=e.g*dt;e.p.addScaledVector(e.v,dt);if(e.p.y<.03){e.p.y=.03;e.v.multiplyScalar(.4)}const s=e.z*(1-k*k);o.position.copy(e.p);if(e.len>1){o.up.set(0,1,0);o.lookAt(e.p.x+e.v.x,e.p.y+e.v.y,e.p.z+e.v.z);o.scale.set(s,s,s*e.len*3)}else{o.rotation.set(e.spin*k*2,e.spin*k*3,e.spin);o.scale.set(s,s*(e.spin?.35:1),s)}}o.updateMatrix();this.im.setMatrixAt(i,o.matrix)}if(act||this.was)this.im.instanceMatrix.needsUpdate=true;this.was=act}
  dispose(){this.g.removeFromParent();this.im.geometry.dispose();this.im.material.dispose();this.im.dispose();for(const e of this.sp){e.s.material.dispose();for(const k in e.tx||{})e.tx[k].dispose()}}
}
/** 연출 카메라. m=경기. 돌려주는 값: 세기 w(0~1), 자리 p, 보는 곳 l, 시야각 f */
export class Shots{
  constructor(){this.p=new V();this.l=new V();this.w=0;this.f=38;this.on=null;this.A=new V();this.B=new V()}
  want(m){const b=m.ballM.position,us=m.isUs(),A=this.A,B=this.B;
    if(us&&m.phase==='aim'&&m.aim.down)return A.set(.95,1.55,4.3),B.set(-.25,.9,-3),{n:'load',w:.30*m.aim.pow/100+.06,f:35,k:5};
    if(us&&m.phase==='swing'||us&&m.phase==='live'&&m.lt<.13)return A.set(1.35,.92,3.5),B.set(-.18,.88,.2),{n:'bat',w:.62,f:37,k:15};
    if(m.phase!=='live'||!m.fl||!m.ball)return null;if(m.lt<.2)this.hA=null;const h=m.pr&&m.pr.h,H=m.maxH||0,cd=h&&m.lt<m.gT0+.7&&m.gT0>0;
    // 공 잡는 장면
    if(h&&(cd||m.ball.mode==='path'&&h.kind!=='loose'&&h.t-m.lt<.72&&h.t>.6)){const sp=h.kind==='slide'||h.kind==='jump'||h.kind==='over'||h.air&&m.isFly;const free=us||m.type===undefined&&h.air&&m.snap.length===0||m.caught&&m.snap.length===0;const w=(free?(sp?.92:.42):sp?.13:.06);const l=Math.hypot(h.x,h.z)||1,ux=-h.x/l,uz=-h.z/l,s=h.x>0?-1:1,D=sp?3.7:6.2;
      A.set(h.x+ux*D-uz*s*1.9,sp?1.55:2.4,h.z+uz*D+ux*s*1.9);B.set(h.x,cd?1.05:lerp(1.1,Math.min(b.y,4),.45),h.z);return {n:'catch',w,f:sp?38:42,k:w>.5?9:4}}
    // 크게 뜬 공 뒤쫓기
    if(us&&(m.fl.hr||H>4.2)&&m.ball.mode==='path'&&m.lt>.2){const P=m.fl.P,e=P[Math.min(P.length-1,(m.ball.i|0)+14)],dx=e[0]-b.x,dz=e[2]-b.z,l=Math.hypot(dx,dz)||1;if(l>.4){this.dx=dx/l;this.dz=dz/l}
      // 홈런: 공 바로 뒤에 붙어 넓은 시야로 따라가다가, 담장을 넘을 즈음 돌리줌으로 물러남. 강한 타구는 돌리줌만
      const hr=m.fl.hr,wd=wallR(clamp(Math.atan2(b.x,-b.z),-.78,.78)),gone=Math.hypot(b.x,b.z)/wd,zt=hr?clamp((gone-.5)/.45,0,1):(m.hitK||0)>.8?clamp((m.lt-.3)/1.5,0,1):0,q=zt*zt*(3-2*zt),D0=hr?2.3:6.2,H0=hr?.72:.50,on=hr||zt>0,D=on?lerp(D0,hr?8.5:15,q):8.5,f=on?2*Math.atan(D0*H0/D)*57.3:50,L=lerp(hr?9:7,3.5,q),up=hr?lerp(.32,1.3,q):1.6;
      if(hr){if(gone>.93&&this.hA){A.copy(this.hA);B.set(b.x,Math.max(b.y,6.5),b.z);return {n:'hrball',w:.97,f:lerp(f,40,clamp((gone-.93)*3,0,1)),k:7}}A.set(b.x-(this.dx||0)*D,Math.max(1.2,b.y*lerp(.96,.74,q)+up),b.z-(this.dz??-1)*D);B.set(b.x+(this.dx||0)*L,b.y*lerp(.90,.92,q)+.2,b.z+(this.dz??-1)*L);(this.hA||(this.hA=new V())).copy(A);if(this.hA.y<8)this.hA.y=8;return {n:'hrball',w:.97,f,k:7}}
      A.set(b.x-(this.dx||0)*D,Math.max(2.4,b.y*.72+1.6),b.z-(this.dz??-1)*D);B.set(b.x+(this.dx||0)*L,b.y*lerp(.62,.86,q)+.4,b.z+(this.dz??-1)*L);return {n:'chase',w:.88,f,k:4.2}}
    if(m.awarding&&(m.fl.hr||m.fl.gd)&&m.hc&&m.hc[0]&&m.hrT>(m.fl.hr?.75:.1)&&m.hrT<2.35){const q=m.hc[0],l=Math.hypot(q.x,q.z)||1,ux=q.x/l,uz=q.z/l;A.set(q.x-ux*3.3-uz*2.3,1.75,q.z-uz*3.3+ux*2.3);B.set(q.x,1.1,q.z);return {n:'ohno',w:.95,f:40,k:6}}
    if(m.fl.hr&&m.awarding&&m.hrT<2.3){const p=m.fl.P[Math.min(m.fl.P.length-1,m.ff?m.ff.i:1e9)];A.set(p[0]*.35,5,p[2]*.35);B.set(p[0],8.5,p[2]);return {n:'hr',w:.9,f:52,k:2.6}}
    return null}
  step(m,dt,calm){const s=calm?null:this.want(m);if(s){if(this.w<.02||!this.on){this.p.copy(this.A);this.l.copy(this.B);this.f=s.f}else{let k=1-Math.exp(-(s.n===this.on?10:s.n==='catch'?9:s.n==='hrball'?8:5)*dt);if(s.n==='hrball'&&s.n===this.on)k=1-Math.exp(-22*dt);this.p.lerp(this.A,k);this.l.lerp(this.B,k);this.f=lerp(this.f,s.f,k)}this.on=s.n}
    const t=s?s.w:0,k=s?s.k:3.2;this.w+=(t-this.w)*(1-Math.exp(-k*dt));if(!s&&this.w<.01){this.w=0;this.on=null}return this.w}
}
