// 런다운(주자 몰이): 두 베이스 사이에 갇힌 주자를 양쪽 야수가 공을 주고받으며 잡음
import * as THREE from 'three';
import {BASE} from './stadium.js';
import {ST,f,clamp,RUNK} from './rules.js';
const V3=THREE.Vector3,L=14,R=Math.random,lerp=(a,b,t)=>a+(b-a)*t;
/** 주자 길 위의 자리(d) → 운동장. off는 주로 안쪽으로 비켜 선 거리 */
const on=(b,d,off=0)=>{const a=BASE[b],c=BASE[b+1],t=d/L,x=lerp(a[0],c[0],t),z=lerp(a[1],c[1],t),l=Math.hypot(c[0]-a[0],c[1]-a[1]);let nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;if(nx*(0-x)+nz*(-9.9-z)<0){nx=-nx;nz=-nz}return [x+nx*off,z+nz*off]};
const BN=k=>k===4?'홈':k+'루';
const along=(b,x,z)=>{const a=BASE[b],c=BASE[b+1];return ((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/(L*L)*L};
export const rundown={
  canRd(r,k,q){return !this.scenario&&!r.forced&&!r.must&&!r.award&&!this.awarding&&r.b>=1&&r.b<4&&r.d>1.6&&r.d<L-1.6&&(k===r.b+1||k===r.b)&&!!this.cover[k===r.b+1?r.b:r.b+1]&&this.cover[k===r.b+1?r.b:r.b+1]!==q&&!(this.last&&!this.three&&this.br.out)},
  /** r 주자, k 공이 온 베이스, q 공을 가진 야수 */
  startRd(r,k,q){const o=k===r.b+1?r.b:r.b+1,c=this.cover[o];for(const w of [q,c]){w.role='rd';w.rx=w.x;w.rz=w.z;w.rv=0}
    r.rd=true;r.back=false;r.moving=true;r.to=r.b+1;const D=k===r.b+1?-1:1;   // 공 반대쪽으로 달아남
    this.rd={r,b:r.b,F:[k===r.b?q:c,k===r.b?c:q],h:k===r.b?0:1,dir:D,v:0,n:0,t0:this.lt,press:false,turn:this.lt+this.senT(r),want:null};
    // 비는 베이스를 채울 사람
    const S=this.F.filter(w=>w.role==='sup'||w.role==='back');for(const e of [r.b,r.b+1]){const b=BASE[e],s=S.filter(w=>!w.rdb).sort((a,c)=>Math.hypot(a.x-b[0],a.z-b[1])-Math.hypot(c.x-b[0],c.z-b[1]))[0];if(s&&Math.hypot(s.x-b[0],s.z-b[1])<16){s.rdb=1;s.role='back';s.fast=true;const p=on(r.b,e===r.b?-1.2:L+1.2,1.1);s.bx=p[0];s.bz=p[1]}}
    this.log.rd=(this.log.rd||0)+1;this.ui.call('런다운!');this.ui.toast(this.isUs()?`주자가 ${BN(r.b)}와 ${BN(r.b+1)} 사이에 갇혔어요! 달려갈 베이스를 눌러요.`:`${BN(r.b)}와 ${BN(r.b+1)} 사이에 주자를 가뒀어요! 받을 친구와 가까워지면 던져요.`,this.isUs()?'warn':'good');if(!this.isUs())this.ui.auto('런다운 수비',q.q.p.n);
    this.ui.rundown&&this.ui.rundown(this,true);const m=on(r.b,L/2);this.camTo([m[0]*.72,7.4,m[1]*.5+7.5],[m[0],.4,m[1]],34,3.4)},
  senT(r){return clamp(.40-r.q.st[ST.sen]*.0024,.12,.4)},
  /** 학생이 던지기 단추를 누름 */
  rdThrow(){if(!this.rd||this.isUs()||this.dead)return false;this.rd.press=true;this.rd.pressT=this.lt;return true},
  /** 주자를 앞뒤로 (공격 때) */
  rdGo(d){const D=this.rd;if(!D||!this.isUs())return;const nw=d!==D.dir&&(D.want!==d||D.turn<0);D.want=d;if(d!==D.dir){D.turn=this.lt+this.senT(D.r)*.35;D.quick=this.lt+.6;if(nw)this.rdFeint(d)}else D.turn=-1},
  /** 지금 방향을 바꾸면 얼마나 좋은 때인지. t 2 아주 좋음, 1 좋음, 0 보통. d 바꿀 방향, q 속일 수비수.
   *  공을 든 수비수가 바짝 쫓아올 때 그 옆으로 되돌아 빠지기, 또는 공이 날아가는 동안 받을 수비수 앞에서 되돌아서기 */
  rdCue(){const D=this.rd;if(!D||this.dead||this.lt<(D.beat||0)||this.lt<(D.fnT||0))return null;const r=D.r;
    if(this.ball.mode==='held'){const q=D.F[D.h],p=along(D.b,q.x,q.z),g=Math.abs(p-r.d),d=p>r.d?1:-1;if(d===D.dir||this.lt<(D.go||0))return null;return {t:g>=1.25&&g<=2.35?2:g>1.0&&g<=3.3?1:0,d,q}}
    if(this.ball.mode==='rd'){const q=this.ball.rcv,p=along(D.b,q.x,q.z),d=p>r.d?-1:1,l=this.ball.t1-this.lt;if(d===D.dir)return null;return {t:l<=.26?2:l<=.48?1:0,d,q}}return null},
  /** 벗겨낼 확률: 타이밍(아주 좋음 70%, 좋음 42%)을 바탕으로 주자의 주루센스·스피드·집중과 수비수의 수비반응·포구를 견줌. 되풀이할수록 수비수가 읽음 */
  rdFeintP(c){const D=this.rd,s=D.r.q.st,v=c.q.st,run=s[ST.sen]*.45+s[ST.spd]*.35+s[ST.foc]*.2,def=v[ST.rea]*.6+v[ST.cat]*.4;return c.t?clamp([0,.42,.70][c.t]+(run-def)*.005-(D.fn||0)*.12,c.t===2?.38:.18,c.t===2?.90:.66):0},
  rdFeint(d){const D=this.rd,c=this.rdCue();if(!c||c.d!==d)return;const p=this.rdFeintP(c);D.fnT=this.lt+.5;if(!c.t)return;D.fn=(D.fn||0)+1;const L0=this.log.fe||(this.log.fe=[0,0]);L0[0]++;const r=D.r,q=c.q;D.turn=this.lt+.03;D.quick=this.lt+.8;
    if(R()>=p){this.ui.toast(c.t===2?`좋은 때였지만 ${q.q.p.n} 선수가 속지 않았어요!`:'조금 어긋났어요. 수비수가 바로 앞까지 왔을 때 바꿔 봐요!','warn');return}
    L0[1]++;D.beat=this.lt+(c.t===2?1.25:.90);D.bq=q;D.bd=along(D.b,q.x,q.z);D.bs=Math.sign(r.d-D.bd)||1;D.b0=this.lt;D.tag=0;if(this.ball.mode==='rd')D.beat=Math.max(D.beat,this.ball.t1+(c.t===2?.95:.65));r.sx0=this.lt;   // 수비수는 가던 쪽으로 쏠리고, 주자는 베이스 길 안에서 옆으로 비켜 지나감
    q.c.play('stop',{fade:.06,force:true});q.busy=.4;q.c.express('wow',1);r.q.c.express('joy',1.2);this.hold=Math.max(this.hold||0,this.calm?0:.10);this.fx.bits(9,new V3(r.x,.08,r.z),['#d9a46c','#f0cf9c','#c98a58'],{s:1.8,up:1.5,d:.5});this.snd.whoosh();this.snd.good();this.addCheer(8);
    this.ui.auto(c.t===2?'완벽한 방향 전환':'방향 전환 성공',r.q.p.n);this.ui.toast(`${q.q.p.n} 선수를 벗겨냈어요! 그대로 달려요!`,'good')},
  rdStep(dt){const D=this.rd,r=D.r,H=D.F[D.h],O=D.F[1-D.h],hs=D.h?1:-1;   // hs: 공이 앞쪽(1) 베이스에 있으면 주자는 뒤로
    if(r.out||r.home)return this.endRd('out');
    const vr=this.vOf(r)*(1-Math.min(.18,D.n*.045)),held=this.ball.mode==='held',go=D.beat&&this.lt<D.beat+.9?1.08:1;   // 벗겨낸 뒤에는 잠깐 더 빠름
    // ---- 주자
    const pH=along(D.b,H.x,H.z),pO=along(D.b,O.x,O.z);let want=D.want;
    if(want===null||this.isUs()&&this.fast)want=held?(D.h?-1:1):D.dir;   // 공에서 멀어지는 쪽
    if(!held&&(!this.isUs()||D.want===null)&&this.ball.mode==='rd')want=D.h?1:-1;   // 공이 날아가면 던진 쪽으로 되돌아섬
    if(want!==D.dir){if(!(D.turn>=0))D.turn=this.lt+this.senT(r);if(this.lt>=D.turn){D.dir=want;D.turn=-1}}else D.turn=-1;
    const ac=dt*(this.lt<(D.quick||0)?27:17);D.v+=clamp(D.dir*vr*go-D.v,-ac,ac);r.d+=D.v*dt;r.moving=true;
    // ---- 태그
    const near=Math.abs(pH-r.d),beat=this.lt<(D.beat||0)&&D.bq===H;if(held&&near<.95&&!D.tag&&!beat){D.tag=this.lt+.10;H.c.face2(r.x-H.x,r.z-H.z);H.c.play('tag',{fade:.05,force:true});H.busy=.55}
    if(D.tag&&this.lt>=D.tag){D.tag=0;if(near<1.25||R()<.4){this.box.rdOut(D.F);this.endRd('out');if(!this.isUs())this.addCheer(14);this.out(r,'런다운 태그 아웃');this.ui.toast(this.isUs()?'주자가 사이에서 태그됐어요.':'런다운 성공! 주자를 몰아서 잡았어요!',this.isUs()?'bad':'good');this.snd.cheer(.9);return}}
    // ---- 살아남음
    if(r.d<=.15){r.d=0;return this.endRd('back')}if(r.d>=L-.15){r.d=0;r.b++;r.arr=this.lt;return this.endRd('go')}
    // ---- 공 가진 야수는 주자에게, 받을 야수는 베이스 앞에
    const vh=f.run(H.st[ST.spd])*RUNK*(1.02+D.n*.07),vo=f.run(O.st[ST.spd])*RUNK;const tgt=on(D.b,r.d-Math.sign(r.d-pH)*.45,.42);
    H.rx=tgt[0];H.rz=tgt[1];H.rv=held&&this.lt>(D.go||0)?vh*(D.bq===H?.85:1):0;if(beat){const s=this.lt-D.b0<.32,e=on(D.b,D.bd+D.bs*1.6,.42);H.rx=e[0];H.rz=e[1];H.rv=s?vh*.6:0}
    const ob=D.h?0:L,stand=on(D.b,ob+(D.h?1:-1)*Math.min(3.2,1.2+D.n*.7),.55);O.rx=stand[0];O.rz=stand[1];O.rv=vo*.9;
    if(this.ball.mode==='rd'){if(this.lt>=this.ball.t1)this.rdCatch();return}
    if(!held)return;if(D.press&&D.pressT!==undefined&&this.lt-D.pressT>.45)D.press=false;   // 받기 직전에 누른 것도 잠깐 기억
    // ---- 앞 주자가 움직이면 그쪽이 먼저
    const lead=this.runners.filter(q=>!q.out&&!q.home&&q!==r&&q.b>r.b&&q.to>q.b&&q.d>1).sort((a,b)=>b.b-a.b)[0];
    if(this.dirSel&&!this.isUs()){const k=this.dirSel;if(this.targetAt(k)){this.endRd('stop');this.dirSel=k;return}this.dirSel=null;D.press=true}
    if(lead&&(this.isUs()||D.n>0)){const o=this.options().find(o=>o.k===lead.b+1);if(o&&o.p>.7&&R()<dt*(this.isUs()?3*this.book:1.4)){this.endRd('stop');this.dirSel=lead.b+1;this.auto2=true;if(!this.isUs())this.ui.toast('앞 주자가 뛰어요! 먼저 잡아요.','warn');return}}
    // ---- 던지기: 받을 야수와 주자가 알맞게 가까워졌을 때
    const g=Math.abs(pO-r.d),best=2.6+vr*.42,to=D.dir===(D.h?-1:1),us=!this.isUs();if(this.lt<(D.go||0)+.12||D.beat&&this.lt<D.beat+.6)return;   // 벗겨진 수비수는 바로 던지지 못함
   
    if(us?D.press||to&&g<1.7:to&&g<best*(1+(1-this.book)*(R()-.5)))this.rdToss(g,best,us&&D.press);D.press=false},
  rdToss(g,best,pressed){const D=this.rd,H=D.F[D.h],O=D.F[1-D.h],p=H.c.wpos('S_ball'),d=Math.hypot(O.x-H.x,O.z-H.z),v=f.throwV(H.st[ST.thr])*.82;
    H.c.g.rotation.y=Math.atan2(O.x-H.x,O.z-H.z);H.c.play('toss',{fade:.05,force:true,speed:1.5});H.busy=.35;this.snd.whoosh();
    const w=(f.wild(H.st[ST.tac])*.42+.012)*(1.3-O.st[ST.cat]*.006)*(1+D.n*.12);if(!this.isUs()&&pressed)this.ui.auto(Math.abs(g-best)<1.3?'딱 좋은 때 던지기':g>best?'조금 이른 송구':'조금 늦은 송구',H.q.p.n);
    this.ball={mode:'rd',p0:p.clone(),p1:new V3(O.x,1,O.z),t0:this.lt+.10,t1:this.lt+.10+d/v,arc:.12+d*.02,rcv:O,thr:H,wild:R()<w};D.n++;D.h=1-D.h;D.tag=0},
  rdCatch(){const D=this.rd,B=this.ball,q=B.rcv,T=B.thr;
    if(B.wild){this.box.err(T,false);this.fx.drop(this.ballM.position);this.snd.thud();this.ui.toast(this.isUs()?'공이 빠졌어요! 지금 달려요!':'공이 옆으로 빠졌어요. 얼른 주워요!',this.isUs()?'good':'bad');const r=D.r,a=R()*6.28;this.endRd('stop');r.to=r.b+1;r.back=false;this.errUp=q.q.side;this.loosen(q,[q.x,q.z],[q.x+Math.cos(a)*2.4,q.z+Math.sin(a)*2.4],.5,1.15);this.dead=false;return}
    this.snd.catch();this.holder=q;this.ball={mode:'held'};this.box.touch(q);this.gT=this.lt;this.readyAt=this.lt+.15;D.go=this.lt+.10;q.c.play('receive',{fade:.06,force:true});q.busy=.16;
    // 던진 사람은 주자를 비켜 베이스 쪽으로
    const e=D.h?D.b:D.b+1,s=this.F.find(w=>w.rdb&&Math.hypot(w.x-BASE[e][0],w.z-BASE[e][1])<2.6),pT=along(D.b,T.x,T.z),far=Math.abs(pT-(D.h?0:L));if(s&&far>3.4){s.rdb=0;s.role='rd';s.rx=s.x;s.rz=s.z;D.F[1-D.h]=s;T.role='back';T.fast=true;T.rdb=1;const p=on(D.b,D.h?-1.2:L+1.2,1.1);T.bx=p[0];T.bz=p[1];if(!this.isUs())this.ui.auto('던지고 뒤로 돌아가기',T.q.p.n)}},
  endRd(why){const D=this.rd;if(!D)return;this.rd=null;const r=D.r;r.rd=false;r.moving=false;r.back=false;r.lead=0;for(const q of this.F){q.rdb=0;if(q.role==='rd')q.role='back';q.bx=q.x;q.bz=q.z}
    for(const e of [0,1]){const q=D.F[e];q.role='cover';q.base=D.b+e;this.cover[D.b+e]=q}
    this.ui.rundown&&this.ui.rundown(this,false);this.camLive();r.to=r.b;
    if(why==='stop'){if(r.d>L/2)r.to=r.b+1;else r.back=true}
    if(why==='back'||why==='go'){this.call('세이프!','ump_safe');this.ui.toast(this.isUs()?(why==='go'?'빠져나가서 다음 베이스까지 갔어요!':'무사히 돌아왔어요!'):'주자가 빠져나갔어요. 다음엔 더 가까이 몰고 던져요.',this.isUs()?'good':'warn');if(r.b===4){r.home=true;this.runEv.push({r,t:this.lt});this.homeRunner(r)}}
    if(!this.holder){if(this.ball.mode==='rd'){this.holder=this.ball.rcv;this.ball={mode:'held'}}}
    this.readyAt=this.lt+.2;this.noThrow=false;this.asked=false;this.gT=this.lt;if(this.isUs()&&this.holder&&why!=='stop')this.aiThrow()}};
