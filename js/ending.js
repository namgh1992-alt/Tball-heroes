// 경기가 끝난 뒤의 장면. 이기면 줄 서서 악수, 세리머니, 하이파이브. 지면 여기저기 주저앉아 고개를 저음
import * as THREE from 'three';
import {clipLen} from './chars.js';
import {PALM,palms,palmPos} from './palm.js';
const SKIN=.024;   // 손바닥 두께의 반
const V3=THREE.Vector3,R=Math.random,PI=Math.PI,REACH={};
/** 악수·하이파이브 때 오른손이 앞(d)과 옆(l)으로 뻗은 거리 */
export {REACH,reach};function reach(c,n,at){if(REACH[n])return REACH[n];const g=c.g,p=g.position.clone(),r=g.rotation.y;c.mixer.stopAllAction();c.act=null;c.play(n,{fade:0,force:true,at});c.mixer.update(0);g.position.set(0,0,0);g.rotation.y=0;g.updateMatrixWorld(true);if(PALM[n]){palms(c);g.updateMatrixWorld(true);const h=palmPos(c),o={d:h.z+SKIN,l:-h.x,y:h.y};g.position.copy(p);g.rotation.y=r;g.updateMatrixWorld(true);c.mixer.stopAllAction();c.act=null;c.name='';return REACH[n]=o}const h=c.wpos('hand.R'in c.bone?'hand.R':'handR',new V3()),b=c.bone.S_ball?c.wpos('S_ball',new V3()):h;const o={d:(h.z+b.z)/2,l:-(h.x+b.x)/2,y:(h.y+b.y)/2};g.position.copy(p);g.rotation.y=r;g.updateMatrixWorld(true);c.mixer.stopAllAction();c.act=null;c.name='';return REACH[n]=o}
/** 상대 h 앞에서 손이 꼭 맞닿는 자리. u는 바라보는 쪽 */
export const meet=(c,n,at,h,u)=>{const r=reach(c,n,at);return {x:h.x-2*u[0]*r.d+2*u[1]*r.l,z:h.z-2*u[1]*r.d-2*u[0]*r.l,cx:h.x-u[0]*r.d+u[1]*r.l,cz:h.z-u[1]*r.d-u[0]*r.l,y:r.y}};
export const ending={
  /** 경기 끝: 기록은 바로 저장하고, 결과판은 장면이 끝난 뒤에 보여 줌 */
  finish(){if(this.done)return;this.done=true;this.over=true;if(this.fast||this.scenario||this.noEnd||!this.ui.hold)return this.onEnd(this);this.ui.hold(true);this.finale(this.winner());this.onEnd(this)},
  finale(w){
    this.clearPlay();this.phase='end';this.tm=[];this.F=[];this.benchers=[];this.runners=[];this.ball={mode:'gone'};this.ballM.visible=false;this.batM.visible=false;this.sel.visible=this.spot.visible=this.arrow.visible=false;this.lines.clear();this.glow.T.length=0;this.slow=1;this.hold=0;this.tee.visible=false;this.ump.g.visible=false;
    this.ui.aim(this,false);this.ui.ending&&this.ui.ending(()=>this.skipEnd());const [A,B]=this.team;this.eMv=[];this.et=0;for(const q of [...A,...B]){const c=q.c;c.g.visible=true;c.prop({glove:false,bat:false});c.g.position.y=0;c.play('idle',{at:R()*3,force:true})}
    if(w===1)this.loseScene(A,B);else this.winScene(A,B,w)},
  /** 뛰어서 (x,z)로 간 다음 fn */
  eGo(q,x,z,v,fn){this.eMv=this.eMv.filter(m=>m.q!==q);this.eMv.push({q,x,z,v,fn})},
  endStep(dt){this.et+=dt;const L=this.eMv;this.eMv=[];for(const m of L){const c=m.q.c,p=c.g.position,dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz),s=m.v*dt;if(d<=s||d<.02){p.x=m.x;p.z=m.z;m.fn&&m.fn(c)}else{let ax=0,az=0;if(this.free&&d>.6)for(const o of this.free.L)if(o!==m.q){const u=p.x-o.c.g.position.x,w=p.z-o.c.g.position.z,e=Math.hypot(u,w);if(e<.95&&e>.01){const k=(.95-e)*2.2,g=(dx*w-dz*u)>0?1:-1;ax+=u/e*k-dz/d*g*k*-.6;az+=w/e*k+dx/d*g*k*-.6}}p.x+=dx/d*s+ax*dt;p.z+=dz/d*s+az*dt;if(d>.25)c.face2(dx,dz,Math.min(1,dt*12));c.play(c.eRun&&m.v>2.6?'wave_run':m.v>2.6?'run':'jog',{speed:Math.max(.7,Math.min(1.4,m.v/4.6)),fade:.12});this.eMv.push(m)}}
    for(const t of this.eTurn||[])if(!L.some(m=>m.q.c===t.c&&this.eMv.includes(m)))t.c.face2(t.x,t.z,Math.min(1,dt*10));this.freeStep(dt);if(this.endCam)this.endCam(this.et)},
  eLook(c,x,z){this.eTurn=(this.eTurn||[]).filter(t=>t.c!==c);this.eTurn.push({c,x,z})},
  winScene(A,B,w){
    const n=Math.min(A.length,B.length),gz=1.02,z0=-2.4,h=reach(A[0].c,'shake',.3),_g=(reach(A[0].c,'five',.47),reach(A[0].c,'ten',.46),reach(A[0].c,'low5',.46),reach(A[0].c,'bump',.46),h.k||(h.d+=.075,REACH.bump.d+=.05,h.k=1)),W=(t,fn)=>this.wait(t,fn),joy=(c,t=30)=>c.express('joy',t);
    // 1. 두 줄로 마주 서서 인사
    const X=.95;for(let i=0;i<n;i++){const z=z0-i*gz,a=A[i],b=B[i];this.eLook(a.c,1,0);this.eLook(b.c,-1,0);a.c.at(-5.2-R()*1.6,z+R()-.5,PI/2);b.c.at(5.2+R()*1.6,z+R()-.5,-PI/2);this.eGo(a,-X,z,4.4,c=>c.play('idle',{at:R()*3}));this.eGo(b,X,z+2*h.l,4.4,c=>c.play('idle',{at:R()*3}))}
    this.eTurn=[];this.camTo([-2.9,2.35,1.9],[.25,.62,-5.6],44,2.2);this.ui.toast('두 줄로 서서 서로 인사해요.','info');
    W(1.75,()=>{for(let i=0;i<n;i++){this.eLook(A[i].c,1,0);this.eLook(B[i].c,-1,0);A[i].c.play('bow',{force:true,fade:.2});B[i].c.play('bow',{force:true,fade:.2})}});
    // 2. 악수. 한 칸씩 옮겨 다음 친구와도
    const shake=(k,t)=>{W(t,()=>{for(let i=0;i<n;i++){const j=(i+k)%n,z=z0-j*gz;this.eLook(A[i].c,1,0);const far=Math.abs(A[i].c.g.position.z-z)>3;this.eGo(A[i],-h.d,z,far?7.5:1.9,c=>{c.play('shake',{force:true,at:0,fade:.16});joy(c)});if(!k)this.eGo(B[i],h.d,z+2*h.l,1.9,c=>{c.play('shake',{force:true,at:0,fade:.16});joy(c,6)});else W(.35,()=>B[i].c.play('shake',{force:true,at:0,fade:.16}))}})};
    shake(0,3.25);W(3.7,()=>{this.ui.toast(w===0?'"좋은 경기였어!" "고마워!"':'"정말 팽팽했어!" "다음에 또 하자!"','good');this.snd.cheer(.45);this.camTo([-2.3,1.75,.35],[.15,.66,-4.1],42,1.5)});
    shake(1,5.7);W(5.7,()=>this.camTo([2.75,2.15,1.5],[-.15,.62,-4.9],42,2.0));
    // 3. 상대는 손뼉 치며 물러나고, 우리 팀은 모여서 세리머니
    const T=8.0;W(T,()=>{for(let i=0;i<n;i++)this.eGo(B[i],5.6+(i%2)*1.0,-5.2-i*.85,4.2,c=>{this.eLook(c,-1,.35);c.play('clap',{at:R()*.3})});
      const P=this.eSpots(n,1.02);for(let i=0;i<n;i++)this.eGo(A[i],P[i][0],P[i][1],4.6,c=>{this.eLook(c,-P[i][0]*.12,1);c.play('ready',{fade:.15})});this.camTo([0,1.75,2.5],[0,.85,-4.2],43,2.2)});
    let t0=T+1.75;if(w===0){W(t0,()=>{this.call('이겼다!','cheer');this.stadium.crowd.hype=1;this.snd.cheer(1);A.forEach((q,i)=>{q.c.play('pump',{force:true,at:0,fade:.12});joy(q.c)})});
      for(let k=0;k<7;k++)W(t0+.25+k*.55,()=>{const x=(k*1.9)%5.2-2.6;this.fx.cheer(new V3(x,1.6+R()*.8,-4.6-R()),1.9+R(),.8);this.stadium.crowd.hype=1});
      W(t0+.55,()=>this.stadium.celebrate&&this.stadium.celebrate());
      W(t0+1.85,()=>A.forEach((q,i)=>q.c.play(['cheer','pump','cheer','wave','cheer'][i%5],{force:true,at:(i%3)*.12,fade:.15})));W(t0+2.3,()=>this.camTo([1.5,1.35,1.3],[-.1,.9,-4.3],42,1.5));t0+=3.6}
    // 4. 저마다 관중석 쪽으로 달려가 인사하고, 마주치는 친구와 마음대로 하이파이브
    W(t0,()=>{this.free={L:A.slice(0,n),t:0,five:h=>this.ePair(...h)};this.stadium.crowd.hype=1;this.snd.cheer(.8);this.ui.toast('관중석에 인사하고 와요. 응원 고마워요!','good');
      this.camTo([.6,2.5,4.4],[0,2.0,-9],50,1.6);
      const S=[-1,0,1,-1,1,0,-1,1,0,0].slice(0,n).sort(()=>R()-.5);A.slice(0,n).forEach((q,i)=>{const k=S[i],x=k*(3.6+R()*1.6)+(R()-.5)*2.6,z=-6.2-R()*3.6-(k?0:1.2);q.fr={busy:9,side:k};W(R()*.55,()=>{this.eGo(q,x,z,4.2+R()*1.2,c=>this.eGreet(q));q.c.eRun=R()<.55})})});
    W(t0+1.6,()=>{for(let k=0;k<5;k++)W(k*.5,()=>{this.fx.cheer(new V3((R()-.5)*9,1.8+R(),-8-R()*3),1.6+R(),.8);this.stadium.crowd.hype=1})});
    // 관중 쪽에서 본 얼굴
    W(t0+3.1,()=>this.camTo([-3.4,1.7,-11.8],[.6,.95,-6.2],46,30));
    W(t0+5.0,()=>{this.ui.toast('하이파이브!','good');for(const q of this.free.L)q.fr.busy=R()*.9;this.free.on=true;this.camTo([2.6,2.0,.6],[0,.8,-6],46,30)});
    W(t0+8.0,()=>this.camTo([-3.2,1.7,-.4],[.3,.75,-5.6],44,1.6));W(t0+10.6,()=>{this.camTo([0,1.9,2.4],[0,.95,-5.2],46,1.5)});
    W(t0+11.6,()=>{this.free.wrap=true;this.stadium.crowd.hype=1;this.snd.cheer(.7)});W(t0+13.2,()=>this.skipEnd())},
  /** 관중에게 인사: 두 손 흔들기, 손 흔들기, 꾸벅, 하트, 폴짝 */
  eGreet(q){const c=q.c,k=q.fr.side,back=this.free.on?1:-1;this.eLook(c,k*.95+(R()-.5)*.5,back*(k?.75:1));const L=['wave_both','wave','bow','heart','hop','wave_both','cheer'],a=L[R()*L.length|0],b=L[R()*L.length|0];c.play(a,{force:true,at:a==='bow'?0:R()*.4,fade:.15});c.express('joy',30);
    q.fr.busy=1.2+R()*1.3;this.wait(1.15+R()*.4,()=>{if(q.fr.with||this.eMv.some(m=>m.q===q))return;c.play(b,{force:true,at:0,fade:.18})})},
  /** 두 친구가 가운데서 만나 하이파이브 */
  ePair(a,b){const T=R()<.4?'five':R()<.5?'ten':R()<.55?'low5':'bump',r=REACH[T],pa=a.c.g.position,pb=b.c.g.position,used=this.free.L.filter(q=>q!==a&&q!==b);let x=(pa.x+pb.x)/2,z=(pa.z+pb.z)/2,bs=-9;
    for(let i=0;i<14;i++){const X=Math.max(-4.6,Math.min(4.6,(pa.x+pb.x)/2+(R()-.5)*3.4)),Z=Math.max(-8.6,Math.min(-3.4,(pa.z+pb.z)/2+(R()-.35)*3)),s=Math.min(3,...used.map(q=>{const m=this.eMv.find(m=>m.q===q);return Math.hypot((m?m.x:q.c.g.position.x)-X,(m?m.z:q.c.g.position.z)-Z)}))-Math.hypot(X-(pa.x+pb.x)/2,Z-(pa.z+pb.z)/2)*.15;if(s>bs){bs=s;x=X;z=Z}}
    // 마주 보는 방향: 온 쪽에서 그대로 만남
    let ux=pb.x-pa.x,uz=pb.z-pa.z;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;if(Math.abs(ux)<.35){ux=ux<0?-.7:.7;uz=uz<0?-.71:.71}
    const L=T==='ten'?0:r.l,vx=uz,vz=-ux;let k=0;   // 오른손끼리 맞닿게 옆으로 비켜 섬
    a.fr.with=b;b.fr.with=a;a.fr.busy=b.fr.busy=99;const go=()=>{if(++k<2)return;this.eLook(a.c,ux,uz);this.eLook(b.c,-ux,-uz);const rep=R()<.3?2:1;for(let j=0;j<rep;j++)this.wait(.10+j*.62,()=>{const at=j?.18:0;a.c.play(T,{force:true,at,fade:.1});b.c.play(T,{force:true,at,fade:.1});a.c.express('joy',20);b.c.express('joy',20);
        this.wait(.47-at,()=>{const p=a.c.g.position,q=b.c.g.position;this.snd.catch();this.fx.sprite('pop',new V3((p.x+q.x)/2,r.y,(p.z+q.z)/2),T==='ten'?1:.75,.24,{grow:.6})})});
      this.wait(.95+(rep-1)*.62,()=>{for(const q of [a,b]){q.fr.last=q===a?b:a;q.fr.with=null;q.fr.busy=.05+R()*.5;if(R()<.35){q.fr.side=(R()*3|0)-1;this.eGreet(q)}}})};
    const s=-L,d=r.d;const wait=c=>{c.play(R()<.5?'hop':'ready',{fade:.12});go()};
    this.eGo(a,x-ux*d-vx*s,z-uz*d-vz*s,4+R()*1.2,c=>{this.eLook(c,ux,uz);wait(c)});this.eGo(b,x+ux*d+vx*s,z+uz*d+vz*s,4+R()*1.2,c=>{this.eLook(c,-ux,-uz);wait(c)})},
  /** 할 일이 없는 친구끼리 짝을 지음 */
  freeStep(dt){const F=this.free;if(!F||!F.on)return;for(const q of F.L)q.fr.busy-=dt;const I=F.L.filter(q=>q.fr.busy<=0&&!q.fr.with);
    if(F.wrap){for(const q of I){const p=q.c.g.position;q.fr.busy=2+R()*1.5;q.fr.side=(R()*3|0)-1;this.eGreet(q)}return}
    while(I.length>1){const a=I.splice(R()*I.length|0,1)[0],pa=a.c.g.position;let j=-1,bd=99;I.forEach((b,i)=>{const p=b.c.g.position,d=Math.hypot(p.x-pa.x,p.z-pa.z)+(b===a.fr.last?6:0)+R()*2.5;if(d<bd){bd=d;j=i}});this.ePair(a,I.splice(j,1)[0])}
    if(I.length&&I[0].fr.busy<-1){I[0].fr.side=(R()*3|0)-1;this.eGreet(I[0])}},
  eSpots(n,s){const a=Math.ceil(n/2),P=[];for(let i=0;i<n;i++){const r=i<a?0:1,c=r?n-a:a,j=r?i-a:i,u=j-(c-1)/2;P.push([u*s*(r?1.05:1),-3.7-r*1.15-Math.abs(u)*.12])}return P},
  loseScene(A,B){
    const K=['down_knee','down_prone','down_sit','down_back','down_bow','down_crouch','down_lean','down_knee','down_prone','down_sit'],P=[[-.55,-2.9,.25],[1.35,-3.4,-.75],[-2.25,-3.7,.55],[.35,-5.0,.35],[-1.35,-5.5,.9],[2.75,-4.9,-.45],[-3.55,-5.4,.6],[1.75,-6.7,-.3],[-2.5,-7.3,.9],[3.7,-7.1,-.6]];
    A.forEach((q,i)=>{const [x,z,ry]=P[i%10],c=q.c;c.at(x+(R()-.5)*1.2,z-1.6-R(),ry);c.express('sad',99);c.play('sad',{force:true,fade:.2});this.eGo(q,x,z,1.25,c=>{c.play('sad',{force:true,fade:.2})});this.wait(1.5+((i*7)%10)*.17,()=>{this.eMv=this.eMv.filter(m=>m.q!==q);this.eLook(c,Math.sin(ry),Math.cos(ry));c.play(K[i%K.length],{force:true,at:0,fade:.38})})});
    B.forEach((q,i)=>{const c=q.c;c.at(-3.4+(i%5)*1.25+(i>4?.6:0),-13.2-(i>4?1.3:0),0);c.express('joy',99);c.play(i%3===2?'pump':'cheer',{force:true,at:R()*.8})});
    this.snd.soft&&this.snd.soft();this.camTo([-2.6,1.9,1.7],[.1,.45,-4.9],42,1.5);this.wait(.2,()=>this.ui.toast('아쉽다… 정말 열심히 했는데.','info'));
    this.wait(3.2,()=>this.camTo([-1.1,1.15,.15],[.5,.35,-4.6],40,.8));this.wait(6.2,()=>this.camTo([2.7,1.6,.6],[-.5,.4,-5.2],42,.8));
    this.wait(7.0,()=>this.ui.toast('"괜찮아, 끝까지 잘했어. 다음에 다시 해 보자!"','good'));
    // 주장이 먼저 일어나 친구에게 손을 내밂
    this.wait(7.4,()=>{const a=A[2%A.length],b=A[0];a.c.express('grin',30);const p=b.c.g.position;this.eGo(a,p.x-.98,p.z+.42,1.9,c=>{this.eLook(c,1,-.3);c.play('shake',{force:true,at:0,loop:true,fade:.25})});this.eLook(b.c,-.9,.45);b.c.express('grin',30)});
    this.wait(10.8,()=>this.skipEnd())},
  /** 장면을 마치고 결과판 보여 주기. 뒤에서는 선수들이 계속 움직임 */
  skipEnd(){if(this.shown)return;this.shown=true;this.ui.hold(false)}
};
