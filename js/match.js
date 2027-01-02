// 티볼 경기 진행
import {teeModel} from './yard.js';
import * as THREE from 'three';
import {Character,propGeo,propMesh,charMat,clipLen} from './chars.js';
import {D,BASE,wallR} from './stadium.js';
import {ST,f,clamp,POS10,POS6,flight,fairFoul,intercept,attempt,attemptG,attemptGap,attemptL,QRE,catchP,TIMING,gradeV,hrP,shortOf,effPow,aimErr,GREEN,hands,MOVE,recommend,stateName,RUNK,REACT} from './rules.js';
import {Box} from './stat.js'; import {CV,HARD,chooseCatch,settle} from './catch.js';
import {shiftAt,oppShift,tend,tendText,shiftName,gap,legal,CHANCE} from './shift.js';
import {oppHit,press} from './oppbat.js';
import {rundown} from './rundown.js';
import {ending} from './ending.js'; import {homer} from './homer.js';
import {pass,Blobs,Q as QL} from './quality.js';
import {FX,Shots} from './fx.js';
import {Glow} from './glow.js';
const V3=THREE.Vector3,L14=14,R=Math.random;
// 내야: 이 거리 안의 송구는 더 빠르게 주고받음
const INF=20.5,QK=1.13,OFQ=1.35;
/** 외야수가 바로 앞의 루로 던질 때: 3루 쪽 외야→3루, 가운데 외야→2루, 1루 쪽 외야→1루는 힘껏 곧게 던져 더 빠름 */
const front=(k,x,z)=>{if(Math.hypot(x,z)<22||z>0)return false;const a=Math.atan2(x,-z);return k===(a<-.24?3:a>.24?1:2)};
const lerp=(a,b,t)=>a+(b-a)*t;
export const BN=['홈','1루','2루','3루','홈'];

/** 가장 먼저 닿는 차례. 뜬공은 거의 같은 때 닿으면 더 가까운 사람이 먼저 */
const nearFirst=L=>{L.sort((a,b)=>a.h.t-b.h.t||a.h.d-b.h.d);const t0=L[0].h.t;if(L[0].h.air){const c=L.filter(x=>x.h.air&&x.h.t<t0+.22&&['fly','over'].includes(x.h.kind)).sort((a,b)=>a.h.d-b.h.d)[0];if(c)L.sort((a,b)=>(b===c)-(a===c))}return L};
/** 담장 안쪽으로 (m: 담장에서 띄울 거리) */
const inPark=(x,z,m=.55)=>{const r=Math.hypot(x,z),w=wallR(clamp(Math.atan2(x,-z),-Math.PI/4,Math.PI/4))-m;return r>w&&z<0?[x*w/r,z*w/r]:[x,z]};
/** 공 (hx,hz) 뒤로 k미터. 담장이 가까워 자리가 모자라면 튕겨 나올 공에 대비해 비스듬히 앞에 섬 */
const behind=(hx,hz,k,side=0)=>{const l=Math.hypot(hx,hz)||1,ux=hx/l,uz=hz/l,p=inPark(hx+ux*k,hz+uz*k,1.3);if(Math.hypot(p[0],p[1])-l>=Math.min(2.2,k))return p;const s=(side||(hx>0?-1:1))>0?1:-1;return inPark(hx-ux*2.2-uz*s*3.0,hz-uz*2.2+ux*s*3.0,1.3)};
/** 넘어지거나 무릎을 꿇는 동작: 다 일어설 때까지 남은 시간 */
const DOWNS=new Set(['dive','dive_l','dive_r','knee','slide','block']);
const upLeft=q=>{const c=q.c;return DOWNS.has(c.name)&&c.act?Math.max(0,(clipLen(c.name)-.10-c.act.time)/(c.act.timeScale||1)):0};
export class Match{
  /** cfg:{us,them:{name,uni,players[]},innings,n,db,assist:0~2,book:정석비율,early,ui,snd,recMode,stadium,scene,camera,light,firstBat,scenario} */
  constructor(cfg){
    Object.assign(this,cfg);this.t=0;this.phase='idle';this.speed=1;this.slow=1;
    this.ez=this.three&&!this.scenario?(this.n===6?.10:.30+clamp(((this.lv||50)-50)*.006,0,.22)):0;this.score=[Array(this.innings).fill(null),Array(this.innings).fill(null)];this.inn=0;this.half=0;this.order=[0,0];this.carry=[[],[]];
    this.log={hits:0,outs:0,dp:0,hr:0,rec:[0,0],bat:0,bk:0,look:0};this.hist={};this.warnBat=0;this.dead=false;
    this.g=new THREE.Group();this.scene.add(this.g);
    this.chars=new Map();const mk=(p,uni)=>{const c=new Character(p,uni);this.g.add(c.g);c.g.visible=false;c.castLow();return c};
    this.team=[this.us,this.them].map(t=>t.players.map(p=>({p,st:p.st,c:mk(p,t.uni)})));for(const q of this.team[0])if(q.p.au&&!this.low)q.c.g.add(halo(q.p.au));
    this.ump=mk({ty:'만능형',look:{hair:'short',hc:'#25232d',hat:'cap',ext:'none',trail:null,skin:'#E5B58C'}},{a:'#2c2f3a',b:'#9aa3b5'});
    this.ballM=propMesh('Ball',this.ballSk);this.ballM.castShadow=true;this.ballM.scale.setScalar(1.25);this.g.add(this.ballM);
    this.batM=propMesh('Bat');this.batM.castShadow=true;this.batM.visible=false;this.g.add(this.batM);
    const tee=teeModel();tee.position.set(0,0,.75);this.g.add(tee);this.tee=tee;
    // 공 꼬리, 낙하 표시, 방향 화살표, 추천선
    this.glow=new Glow(this.g,QL.t);
    const ring=(r0,r1,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.05;m.visible=false;m.renderOrder=5;this.g.add(m);return m};
    this.spot=ring(.55,.75,'#ff4d4d');this.sel=ring(.42,.56,'#ffd23f');this.baseRing=[1,2,3,4].map(()=>ring(.55,.78,'#ffd23f'));
    this.arrow=new THREE.Group();this.dots=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.16,20),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.95,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=5;this.arrow.add(m);this.dots.push(m)}this.g.add(this.arrow);this.arrow.visible=false;
    this.lines=new THREE.Group();this.g.add(this.lines);this.dust=[];const dg=new THREE.SphereGeometry(.1,8,6);for(let i=0;i<26;i++){const m=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({color:'#dcb489',transparent:true,roughness:1,depthWrite:false}));m.visible=false;this.g.add(m);this.dust.push({m,t:9})}
    this.cam={p:new V3(0,8,16),l:new V3(0,1,-10),f:40,tp:new V3(),tl:new V3(),tf:40,k:3};this.camera.position.copy(this.cam.p);
    this.fx=new FX(this.g,this.low);this.fx.L=this.glow;this.shot=new Shots();this.gT0=0;this.hrT=9;this.trC=null;
    this.aim={dir:0,h:.25,pow:0,down:false,pt:0};this.cheer=0;this.cheerN=0;this.defN=0;this.once={};this.perk=this.perk||{};for(const t of this.team)for(const q of t){q.b0=q.st;q.side=t===this.team[0]?0:1;if(q.p.sk==='만 가지 재주'){const m=q.st.slice();const i=m.indexOf(Math.min(...m));m[i]+=6;q.b0=q.st=m}}
  }
  // ---------- 기술과 응원
  has(q,n){return q&&q.p&&q.p.sk===n}
  teamHas(s,n){return this.team[s].some(q=>q.p.sk===n)}
  skill(q,n){if(q.side===0)this.ui.skill&&this.ui.skill(n,q.p.n)}
  addCheer(v,q){if(this.over)return;const t=(q||this.team[0][0]);this.cheer=clamp(this.cheer+v*(.7+this.avgTem()/160),0,100);this.ui.cheer&&this.ui.cheer(this)}
  avgTem(){return this.team[0].reduce((a,q)=>a+q.b0[ST.tem],0)/this.team[0].length+(this.teamHas(0,'따뜻한 한 끼')?4:0)}
  /** 수비 응원: 다음 세 타자 동안 우리 야수의 수비 능력이 오름 */
  useDefCheer(){if(this.cheer<100||this.defN>0||this.scenario)return false;this.cheer=0;this.defN=3;this.defUp=this.teamHas(0,'첫 임금의 부름')?1.25:1;this.defNow=this.phase==='live'||this.phase==='x';this.snd.cheer(1);if(this.stadium.crowd)this.stadium.crowd.hype=1;
    this.F.forEach((q,i)=>{this.fx.cheer(new V3(q.x,.95,q.z),2.3,.8+(i%3)*.08);q.c.express('joy',1.4)});for(const q of this.F)q.st=this.fieldStats(q);this.ui.cheer&&this.ui.cheer(this);return true}
  useCheer(){if(!this.isUs())return this.useDefCheer();if(this.cheer<100||this.cheerN>0)return false;if(this.bq&&this.bq.c.g.visible){const p=this.bq.c.g.position;this.fx.cheer(new V3(p.x,.95,p.z),3.4,.95)}this.cheer=0;this.cheerN=3;this.cheerUp=5+(this.teamHas(0,'첫 임금의 부름')?3:0);this.snd.cheer(1);this.stadium.crowd.hype=1;for(const q of this.benchers||[])if(q.side===0)q.c.play('cheer');if(this.phase==='aim')this.bq.st=this.batStats(this.bq);this.ui.cheer&&this.ui.cheer(this);return true}
  batStats(q){const s=q.b0.slice(),n=q.p.sk,on=this.runners.length;const up=(i,v)=>{s[i]=Math.min(110,s[i]+v);if(this.skT!==this.batter+'/'+this.half+'/'+this.inn+n){this.skT=this.batter+'/'+this.half+'/'+this.inn+n;this.skill(q,n)}};
    if(n==='하늘의 한 방'&&on>=2)up(0,8);if(n==='한 방 준비'&&!this.strikes)up(0,6);if(n==='살아남기'&&this.strikes===2)up(1,8);if(n==='담장 바라보기'&&on)up(0,6);if(n==='콕 찌르기')up(1,8);if(n==='끝까지 달리기'&&this.last)up(3,10);
    if(n==='별똥별 스윙'&&!this.once['s'+q.p.n])up(2,45);
    if(this.beat&&this.beat.side===q.side&&this.beat.q!==q)s[2]+=5;if(this.capt===this.inn&&q.side===0)for(let i=0;i<10;i++)s[i]+=2;
    if(q.side===0&&this.cheerN>0)for(let i=0;i<10;i++)s[i]+=this.cheerUp;return s}
  fieldStats(q){const s=q.q.b0.slice(),n=q.q.p.sk,d=q.q.side;const fit=q.q.p.fit||1;for(const i of [5,6,7,8])s[i]*=fit;if(n==='긴 팔 송구'&&/익수|견수/.test(q.pos))s[7]+=8;if(n==='뒤로 달리기'&&/익수|견수/.test(q.pos))s[5]+=10;if(n==='재빠른 손')s[5]+=12;if(n==='매의 눈')s[6]+=5;if(this.errUp===d&&this.teamHas(d,'칸텔레의 노래'))for(const i of [2,6,8])s[i]+=6;if(this.capt===this.inn&&d===0)for(let i=0;i<10;i++)s[i]+=2;if(d===0&&this.defN>0){const u=this.defUp||1;s[5]+=12*u;s[6]+=12*u;s[7]+=8*u;s[8]+=8*u;s[3]+=6*u;s[2]+=5*u}return s}
  // ---------- 진행
  get bat(){return this.half}  get fld(){return 1-this.half}
  start(){this.scI=0;this.scRes=[];this.box=new Box(this,this.resume&&this.resume.box);if(this.resume)return this.restore(this.resume);this.half=this.startHalf||0;this.beginHalf()}
  /** 이어 하기용 기록. adv=1이면 지금 타자는 끝난 것으로 적음 */
  snapshot(adv=0){const ix=(s,L)=>L.map(r=>[this.team[s].indexOf(r.q),r.b]),o=this.order.slice();if(adv)o[this.bat]=(o[this.bat]+1)%this.n;
    return {inn:this.inn,half:this.half,batter:this.batter+adv,outs:this.outs,runs:this.runs,strikes:adv?0:this.strikes||0,runners:ix(this.bat,this.runners.filter(r=>!r.out&&!r.home&&!r.batter||adv)),carry:[ix(0,this.carry[0]),ix(1,this.carry[1])],order:o,score:this.score.map(a=>a.slice()),
      log:{...this.log,rec:this.log.rec.slice(),bat:this.log.bat+adv},cheer:this.cheer,cheerN:this.cheerN,defN:this.defN||0,defUp:this.defUp||1,cheerUp:this.cheerUp||0,once:{...this.once},capt:this.capt,errUp:this.errUp,lob:this.lob,warnBat:this.warnBat,shift:this.shift,hist:this.hist,box:this.box.pack(),beat:this.beat?[this.beat.side,this.team[this.beat.side].indexOf(this.beat.q)]:null}}
  keepNow(adv){if(this.scenario||this.practice||this.over||!this.onSave)return;this.onSave(this.snapshot(adv))}
  restore(s){const un=(d,L)=>L.map(([i,b])=>({q:this.team[d][i],b}));for(const k of ['inn','half','batter','outs','runs','order','score','log','cheer','cheerN','cheerUp','defN','defUp','once','capt','errUp','lob','warnBat','shift','hist'])if(s[k]!=null)this[k]=JSON.parse(JSON.stringify(s[k]));
    this.carry=[un(0,s.carry[0]),un(1,s.carry[1])];this.beat=s.beat?{side:s.beat[0],q:this.team[s.beat[0]][s.beat[1]]}:null;this.keepK=s.strikes;this.resumed=true;this.beginHalf(un(this.half,s.runners));this.ui.cheer&&this.ui.cheer(this)}
  beginHalf(back){
    const B=this.team[this.bat],F=this.team[this.fld];if(!back){this.batter=0;this.outs=0;this.runs=0}
    this.runners=(back||this.carry[this.bat]).map(r=>({...r,b:r.b}));
    for(const q of [...B,...F])q.c.g.visible=false;
    const map=this.n===6?POS6:POS10,ks=Object.keys(map);this.F=[];
    // 수비 위치
    if(this.n===6){const want=ks.slice(),pool=F.slice();this.F=want.map(k=>{let i=pool.findIndex(q=>(q.pos||q.p.pos)===k);if(i<0)i=pool.findIndex(q=>k==='본루수'?0:/익수|견수/.test(k)===/익수|견수/.test(q.pos||q.p.pos));if(i<0)i=0;const q=pool.splice(i,1)[0];return this.mkF(q,k,map[k])})}
    else this.F=F.map((q,i)=>this.mkF(q,q.p.slot||ks[i],map[q.p.slot||ks[i]]));
    this.bench();this.ui.half(this,!!back);this.ui.cheer&&this.ui.cheer(this);if(!back)this.score[this.bat][this.inn]=0;this.hud();
    this.phase='half';this.wait(this.fast?.4:1.6,()=>this.nextBatter());
    this.camTo([0,17,25],[0,0,-13],40,1.6);
  }
  mkF(q,pos,home){q.c.g.visible=true;q.c.prop({glove:true,bat:false});q.c.at(home[0],home[1]);q.c.g.position.y=0;q.c.face2(-home[0],-home[1]);q.c.play('ready',{at:R()});return {q,c:q.c,st:q.st,pos,home,x:home[0],z:home[1],role:'idle',busy:0}}
  bench(){ // 벤치: 다음 타자와 응원하는 친구들
    const B=this.team[this.bat],o=this.order[this.bat];for(const q of B)q.c.g.visible=false;
    for(const r of this.runners)this.showRunner(r);
    const free=[];for(let k=1;k<=3;k++){const q=B[(o+k)%this.n];if(!this.runners.some(r=>r.q===q))free.push(q)}
    free.forEach((q,i)=>{q.c.g.visible=true;q.c.prop({glove:false,bat:false});const x=7.6+i*1.15,z=1.9+i*.78;q.c.at(x,z);q.c.face2(-x,-z-3);q.c.play(i===0?'idle':'clap',{at:R()});q.c.g.position.y=0});this.benchers=free;
    this.ump.g.visible=true;this.ump.at(-2.9,2.6);this.ump.face2(2.9,-3.2);this.ump.play('idle');
  }
  showRunner(r){const c=r.q.c;c.g.visible=true;c.prop({glove:false,bat:false});const [x,z]=BASE[r.b];r.x=x;r.z=z;r.d=0;r.to=r.b;r.out=false;c.at(x+(r.b===1?.25:r.b===3?-.25:0),z-.1);const n=BASE[r.b+1];c.face2(n[0]-x,n[1]-z);c.play('ready',{at:R()});c.g.position.y=0}
  nextBatter(){
    if(this.over)return;
    this.clearPlay();this.strikes=this.keepK||0;this.keepK=0;this.keepNow(0);
    if(!this.scenario&&(this.three?this.outs>=3||this.batter>=this.n*2:this.batter>=this.n))return this.endHalf();
    this.last=!this.three&&this.batter===this.n-1;const sc=this.scenario&&this.scenario[this.scI];
    if(sc){this.last=!!sc.last;this.runners=(sc.runners||[]).map((b,i)=>({q:this.team[this.bat][(this.order[this.bat]+this.n-1-i)%this.n],b}));this.ui.step&&this.ui.step(sc,this.scI,this.scenario.length)}
    this.bq=this.team[this.bat][this.order[this.bat]%this.n];this.bench();if(this.isUs()&&!sc&&!this.resumed)this.oSh=oppShift(this.bq,this.hist[this.order[0]%this.n],this.lv);
    const c=this.bq.c;c.g.visible=true;c.prop({glove:false,bat:true});c.g.position.y=0;this.placeBatter();
    if(this.snd.mood)this.snd.mood(this.last||this.three&&this.outs===2);if(this.last&&!sc)this.ui.toast(this.isUs()?'이닝의 마지막 타자예요. 1루까지 꼭 살아야 해요!':'상대의 마지막 타자! 1루에서 잡으면 득점이 모두 무효예요.','warn');
    const rs=this.resumed;this.resumed=false;
    if(!sc&&!rs&&this.ui.between&&this.ui.between(this,()=>this.address()))return;
    this.address();
  }
  isUs(){return this.bat===0}
  placeBatter(){const c=this.bq.c;c.at(-.78,1.0);c.g.rotation.y=Math.PI/2;c.play('bat_ready',{fade:.15});this.ballM.visible=true;this.ballM.position.set(0,.74,.75);this.ballM.rotation.set(.4,.3,0);this.tee.visible=true}
  address(){
    this.placeBatter();this.ball={mode:'tee'};this.keep=null;this.keepNow(0);this.bq.st=this.batStats(this.bq);this.hud();const sc=this.scenario&&this.scenario[this.scI];this.fieldersHome();
    if(sc&&sc.auto){this.phase='opp';this.arrow.visible=false;this.camTo([1.25,2.15,5.7],[-.35,1.05,-6],36,4);if(sc.auto.early)return this.wait(1.2,()=>this.swing(sc.auto));
      return this.wait(.8,()=>{this.call('플레이!','ump_play');this.wait(sc.auto.idle?1.2:.9,()=>sc.auto.idle?this.strike("'플레이' 뒤 10초가 지났어요."):this.swing(sc.auto))})}
    if(this.isUs()){
      this.phase='aim';this.playCalled=false;this.clock=10;this.aim.pow=0;this.aim.pt=0;this.aim.down=false;this.arrow.visible=true;
      this.camTo([1.25,2.15,5.7],[-.35,1.05,-6],36,4);this.ui.aim(this,true);
      this.wait(this.fast?.05:.75,()=>{this.call('플레이!','ump_play');this.playCalled=true;this.ui.play(this)});
    }else{
      this.phase='opp';this.arrow.visible=false;this.camTo([0,10.4,13.6],[0,0,-10.5],41,3);this.ui.defend(this,null);
      this.wait(this.fast?.05:1.6,()=>{this.call('플레이!','ump_play');this.wait(this.fast?.05:.75,()=>this.oppSwing())});
    }
  }
  call(t,clip){this.ump.play(clip||'ump_play',{force:true,fade:.08});this.snd.say(t);if(clip!=='ump_play')this.ui.call(t)}
  fieldersHome(){const sh=this.scenario?null:this.isUs()?this.oSh:this.shift;for(const q of this.F){[q.hx,q.hz]=shiftAt(q.pos,q.home,sh);q.role='home'}this.moveT=.9;this.hole=null;this.holeOk=true}
  /** 상대가 자리를 바꾸는 간격(초). 상대가 강할수록 짧음 */
  movePer(){return clamp(3-((this.lv||50)-45)*.036,1.3,3)}
  /** 공격 때: 상대 수비가 자리를 바꿈. 가끔은 두 사람 사이가 크게 벌어짐 */
  shuffle(){const base=shiftAt,keep=this.hole;this.oSh=oppShift(this.bq,this.hist[this.order[0]%this.n],this.lv);for(const q of this.F)[q.hx,q.hz]=base(q.pos,q.home,this.oSh);this.hole=null;
    const p=this.holeOk?this._hp??clamp(.36-((this.lv||50)-45)*.004,.16,.36)+(this.dz||0)*.14:0;this.holeOk=false;if(R()<p){const hi=R()<.42,L=this.F.filter(q=>q.pos!=='본루수'&&/익수|견수/.test(q.pos)===hi).sort((a,b)=>Math.atan2(a.hx,-a.hz)-Math.atan2(b.hx,-b.hz)),i=R()*(L.length-1)|0;
      L.forEach((q,j)=>{const a=j<=i?-1:1,k=(hi?3.6:2.0)*(j===i||j===i+1?1:.45);[q.hx,q.hz]=legal(q.pos,q.hx+a*k,q.hz)});this.hole={hi}}}
  wide(h){return gap(this,h)}
  /** 정말 기회인 틈만 돌려줌 */
  /** 기회: 타석마다 가끔 한 번 생기고, 생기면 10초 동안 그 자리에 그대로 */
  chance(){if(this.scenario||!this.hole)return null;const g=gap(this,this.hole.hi?.5:0);return g.w>=CHANCE[g.hi?1:0]*.7?g:null}
  /** 빈 곳으로 친 공을 옆 야수가 미리 읽고 달려감. 스피드·반응·집중이 높을수록, 뒤쪽 팀일수록 잘 읽음 */
  readHole(dir){const g=this.chance();this.inHole=!!g&&dir>g.a-5&&dir<g.b+5;if(!this.inHole)return;const at=q=>Math.atan2(q.x,-q.z)*57.3,L=this.F.filter(q=>q.pos!=='본루수'&&/익수|견수/.test(q.pos)===g.hi).sort((a,b)=>Math.abs(at(a)-dir)-Math.abs(at(b)-dir)).slice(0,2);let n=0;
    for(const q of L){const s=q.st,m=(s[ST.spd]+s[ST.rea]+s[ST.foc])/3,p=clamp(.40+(m-45)*.012+((this.lv||50)-45)*.003,.15,.85)*(1-(this.dz||0)*.5);if(R()<p){const t=s.slice();t[ST.spd]=Math.min(165,t[ST.spd]+72);t[ST.rea]=Math.min(140,t[ST.rea]+45);q.st=t;n++}}
    this.readN=n;if(n&&!this.fast)this.ui.toast('수비가 빈 곳을 읽고 달려가요!','warn')}
  setShift(k,my){this.shift=k==='my'?{k,my}:{k};if(this.phase==='opp'||this.phase==='half')this.fieldersHome()}
  // ---------- 타격
  press(){if(this.phase!=='aim')return;if(!this.playCalled){if(this.early){this.phase='x';this.aim.pow=60;return this.doSwing(true)}return}this.aim.down=true;this.aim.pt=0;this.snd.tick&&this.snd.tick()}
  release(){if(this.phase!=='aim'||!this.aim.down)return;this.aim.down=false;this.phase='x';this.doSwing(false)}
  doSwing(early){this.ui.aim(this,false);this.arrow.visible=false;if(this.has(this.bq,'10초의 고수')&&this.clock<=5){this.bq.st[1]+=8;this.skill(this.bq,'10초의 고수')}this.once['s'+this.bq.p.n]=1;const s=this.bq.st,a=this.aim;if(this.has(this.bq,'천둥 스윙')&&a.pow>=GREEN[0]&&a.pow<=GREEN[1]){this.boost=1.04;this.skill(this.bq,'천둥 스윙')}let err=(R()+R()-1)*f.aim(s[ST.acc]);err*=aimErr(a.pow);if(!early&&!this.fast&&!this.scenario||this.scenario&&a.pow>GREEN[1]){if(a.pow>GREEN[1])this.ui.toast('초록을 넘겼어요. 방향이 흔들리고 멀리 못 가요.','warn');else if(a.pow>=GREEN[0])this.ui.toast('초록에 딱! 겨눈 곳으로 힘 있게 날아가요.','good')}this.swing({dir:a.dir+err,h:a.h,pow:a.pow,early})}
  oppSwing(){
    const s=this.bq.st,sc=this.scenario&&this.scenario[this.scI];let dir,h,pow;
    if(sc){({dir,h,pow}=sc)}else{
      const o=oppHit(this);({dir,h,pow}=o);dir+=(R()+R()-1)*f.aim(s[ST.acc])*.5;this.kind=o.kind;
    }
    this.swing({dir,h,pow});
  }
  swing(o){
    const c=this.bq.c;c.play('swing',{fade:.05,force:true});c.express('focus',.8);this.phase='swing';this.sw=o;
    this.wait(.215,()=>this.contact(o));
  }
  contact(o){
    const miss=o.h>.93?'tee':o.h<-.93?'air':null;
    if(miss)this.fx.miss(new V3(0,miss==='tee'?.5:.98,.75));
    if(o.pow<20&&!o.early&&!miss){this.snd.bat(.15);this.roll(o);return this.strike('번트는 스트라이크예요. 끝까지 힘껏 휘둘러요!')}
    if(miss){this.snd.bat(miss==='tee'?.12:0);return this.strike(miss==='tee'?'공 대신 티를 쳤어요. 헛스윙과 같아요.':'공 위로 지나갔어요. 헛스윙!')}
    const elev=clamp(12+o.h*44,-9,56),v=f.ballV(effPow(o.pow),this.bq.st[ST.pow]);const eff=(this.boost||1)*v*(this.scenario?1:gradeV(this.bq.p.gr??0,o.pow,o.h))*(1-Math.max(0,Math.abs(o.h-.2)-.45)*.35);
    const bst=(this.boost||1)>1;this.boost=1;this.hitDir=o.dir;if(this.isUs()&&!this.practice){const k=this.order[0]%this.n;(this.hist[k]=this.hist[k]||[]).push(Math.round(o.dir));if(this.hist[k].length>4)this.hist[k].shift()}this.fl=flight(o.dir,elev,eff);if(this.fl.hr&&!this.scenario&&!this.practice){this.log.hrT=(this.log.hrT||0)+1;if(R()>=hrP(this.bq.st,this.bq.p.gr??0,o.pow,o.h,bst?.06:0))this.fl=shortOf(o.dir,elev,eff)}{const l=this.fl.land,P=this.fl.P,q=P[l>0?l:P.length-1];this.hitFar=Math.hypot(q[0],q[2])}this.snd.bat(clamp(eff/22,.4,1));const pw=clamp((eff-7)/15,0,1),a=o.dir*Math.PI/180;this.hitK=pw;this.shake=this.calm?0:.03+pw*.10;this.hold=.03+pw*.085;this.maxH=Math.max(...this.fl.P.map(p=>p[1]));this.fx.hit(new V3(0,.78,.72),new V3(Math.sin(a),clamp(elev/45,.05,.8),-Math.cos(a)),pw);this.ui.impact&&this.ui.impact(this,pw);
    if(o.early){this.live(true);return}
    this.live(false);
  }
  roll(o){this.ball={mode:'path',i:0};this.fl=flight(o.dir,-3,4);this.softRoll=true}
  strike(msg,foul){
    const sc0=this.scenario&&this.scenario[this.scI];if(sc0&&sc0.auto){this.phase='x';this.call(foul?'파울!':'스트라이크!','ump_out');this.result={k:true};this.wait(1.3,()=>{this.softRoll=false;this.settleBatter(null)});return}
    this.strikes++;this.phase='x';const two=this.strikes>=3;
    this.snd.whistle&&this.snd.soft();
    if(two){this.call('아웃!','ump_out');this.ui.toast(foul?'2스트라이크 뒤 파울은 아웃이에요!':msg+' 스트라이크 3개, 아웃!','bad');this.bq.c.express('sad',2);this.outs++;this.box.so();this.result={out:true,k:true};this.keepNow(1);this.hud();if(this.scenario)this.scMiss=true;this.wait(this.fast?.1:1.7,()=>this.settleBatter(null))}
    else{this.keepNow(0);this.call(foul?'파울!':'스트라이크!','ump_out');this.ui.toast(msg,'warn');this.hud();this.wait(this.fast?.1:1.5,()=>{this.softRoll=false;this.clearPlay(true);this.address()})}
  }
  // ---------- 인플레이
  live(early){
    this.phase='live';this.lt=0;this.goT=-9;this.hm=0;this.hmN=0;this.deep=0;this.gT0=0;this.hrT=0;this.softRoll=false;this.ball={mode:'path',i:0};this.early1=early;this.dirSel=null;this.asked=false;this.throws=[];this.firstTo=null;this.events=[];this.runEv=[];this.overthrown=false;this.dead=false;
    this.batOut=false;this.caught=false;this.settle=0;this.first=true;this.rd=null;this.box.clear();
    this.startBases={};this.runners.forEach(r=>this.startBases[r.b]=1);this.snap=this.runners.map(r=>({q:r.q,b:r.b}));
    for(const q of this.F)q.st=this.fieldStats(q);this.errUp=undefined;this.inHole=false;if(this.isUs()&&!this.scenario&&!this.practice)this.readHole(this.hitDir);
    // 주자
    const br={q:this.bq,b:0,to:1,d:-f.start(this.bq.st[ST.sen])*f.run(this.bq.st[ST.spd])-1.2,batter:true,forced:true,max:1};this.br=br;
    const occ=[0,0,0,0];this.runners.forEach(r=>occ[r.b]=1);
    for(const r of this.runners){r.from=r.b;r.d=0;r.forced=r.b===1||(r.b===2&&occ[1])||(r.b===3&&occ[1]&&occ[2]);r.delay=f.start(r.q.st[ST.sen]);r.back=false}
    // 수비: 가장 빨리 닿는 야수
    const {hr,gd}=this.fl;let L=this.F.map(q=>({q,h:intercept(this.fl,q.x,q.z,q.st,this.ed)}));
    L=nearFirst(L);
    this.chain=L;this.setPrimary(0);this.att=null;
    if(!this.isUs()&&!this.scenario&&!early&&!hr&&!gd){const h0=L[0].h,hard=h0.air&&(h0.kind==='slide'||h0.kind==='jump');
      if((!h0.air||hard)&&this.fl.land>0){let b=null;for(const q of this.F){const t=attempt(this.fl,q.x,q.z,q.st,this.ed);if(t&&(!b||t.diff<b.diff))b={...t,q}}
        if(b&&b.t>=.72){const G=this.F.map(q=>({q,h:intercept(this.fl,q.x,q.z,q.st,this.ed,1)})).sort((x,y)=>x.h.t-y.h.t);L[0].q.role='idle';const own=G.find(x=>x.q===b.q);if(own.h.t<=G[0].h.t+.12)G.sort((x,y)=>(y===own)-(x===own));this.chain=G;this.setPrimary(0);b.p=catchP(b.q.st,b.diff)*(1-this.dzU*.25);this.att=b;this.box.pb.att=b.q}}}
    // 라인드라이브: 낮고 빠르게 날아오는 공에 내야수가 몸을 던짐. 실패하면 원래 잡으려던 선수가 이어서 쫓아감
    if(!this.isUs()&&!this.scenario&&!early&&!hr&&!gd&&!(this.att&&this.att.t>.62&&this.att.diff<.35)&&this.fl.land>0){const c0=L[0],ok0=c0.h.air&&!['slide','jump'].includes(c0.h.kind)&&Math.hypot(c0.h.x,c0.h.z)<24;let b=null;
      if(!ok0)for(const q of this.F){if(Math.hypot(q.x,q.z)>25)continue;const t=attemptL(this.fl,q.x,q.z,q.st,this.ed);if(t&&t.t>=.48&&(!b||t.diff<b.diff))b={...t,q}}
      if(b&&!(this.att&&this.att.diff<=b.diff)){L[0].q.role='idle';if(this.pr)this.pr.q.role='idle';const air=c0.h.air&&c0.q!==b.q&&Math.hypot(c0.h.x,c0.h.z)>=24;this.chain=air?L.filter(x=>x.q!==b.q):this.F.map(q=>({q,h:intercept(this.fl,q.x,q.z,q.st,this.ed,1)})).sort((x,y)=>x.h.t-y.h.t);this.setPrimary(0);b.p=catchP(b.q.st,b.diff)*(1-this.dzU*.25);this.att=b;this.box.pb.att=b.q}}
    // 빠르게 빠져나가는 땅볼: 내야수가 몸을 날려 볼 수 있음
    if(!this.isUs()&&!this.scenario&&!early&&!hr&&!gd&&!this.att&&this.pr&&!this.pr.h.air){const h0=this.pr.h,R0=Math.hypot(h0.x,h0.z);let b=null;
      if(R0>21){for(const q of this.F){if(Math.hypot(q.x,q.z)>25)continue;for(const t of [attemptGap(this.fl,q.x,q.z,q.st,this.ed),attemptG(this.fl,q.x,q.z,q.st,this.ed)])if(t&&t.t<h0.t+.01&&t.t>=(t.quick?.56:.85)&&(!b||t.diff<b.diff-(b.gap&&!t.gap?.12:0)))b={...t,q}}}
      else if(h0.kind==='slide'||h0.d>1.8&&h0.m<.22&&h0.spd>8&&R()<.7)b={i:h0.i,t:h0.t,kind:'slide',diff:clamp(.28+(h0.d-1.8)*.10+(h0.spd-9)*.03-h0.m*.8,.15,.8),x:h0.x,y:h0.y,z:h0.z,d:h0.d,gnd:1,...(h0.d>2.1&&h0.spd>9.5&&!/익수|견수/.test(this.pr.q.pos)?{gap:1,quick:1}:{}),q:this.pr.q};
      if(b&&b.t>=(b.quick?.56:.85)&&Math.abs(b.x)<-b.z-.3){if(b.q===this.pr.q){const G=this.F.filter(q=>q!==b.q).map(q=>({q,h:intercept(this.fl,q.x,q.z,q.st,this.ed,Math.max(b.i+3,2))})).sort((x,y)=>x.h.t-y.h.t);this.chain=G;this.pr.q.role='idle';this.setPrimary(0)}b.p=catchP(b.q.st,b.diff)*(1-this.dzU*.25);this.att=b;this.box.pb.att=b.q}}
    this.ff=fairFoul(this.fl,this.pr&&!hr?this.pr.h.i:1e9);
    if(hr||gd){this.pr=null}
    const h=this.pr&&this.pr.h;this.willFly=!!(h&&h.air)||!!this.att&&!this.att.gnd;
    const P=this.fl.P,maxY=Math.max(...P.map(p=>p[1]));this.isFly=this.willFly&&maxY>2.6;
    // 주자 출발 결정
    for(const r of this.runners){
      const deep=h?Math.hypot(h.x,h.z):50;
      if(this.fl.hr||gd){r.to=r.b+1;continue}
      if(this.three&&!this.scenario&&this.outs===2&&(r.forced||this.isFly)){r.to=r.b+1;continue}
      if(this.isFly){r.tag=r.b===3?deep>25:(r.b===2&&deep>31);r.lead=r.tag?0:Math.min(4,1.6*h.t);r.to=r.b;continue}
      if(this.willFly){r.lead=1.2;r.to=r.b;continue}
      if(r.forced){r.to=r.b+1;continue}
      const outf=deep>21,right=h&&h.x>-2;
      if(outf||(r.b===2&&right&&h&&h.t>.9)||(r.b===3&&h&&(h.t>1.7||deep>19)))r.to=r.b+1;else{r.lead=r.b===3?2.6:2;r.to=r.b}
    }
    this.runners.push(br);
    this.assign();if(hr||gd)this.chaseWall();this.keepDive();
    if(this.isUs()){this.ui.running(this,true)}else{this.ui.defend(this,'ask')}
    if(this.isUs()&&!this.fast)this.camPend=.24;else this.camLive();
    this.camQ=0;if(this.att&&this.att.quick&&!this.fast&&!this.isUs()){const a=this.att;this.camQ=1;this.camTo([a.x*.45,6.6,Math.min(-1,a.z*.35)+5.5],[a.x*.86,.4,a.z*.92],38,4.2)}
    if(this.stadium.crowd)this.stadium.crowd.hype=Math.min(1,.35+(maxY>5?.4:0));
  }
  /** 몸을 날리기 알맞은 때까지 남은 시간(초). 단추의 원이 이때 딱 맞게 줄어듦 */
  /** 담장을 넘어갈 공: 가까운 외야수 둘이 담장까지 끝까지 쫓아감 */
  chaseWall(){const P=this.fl.P,e=P[Math.max(0,P.length-50)],t=Math.atan2(e[0],-e[2]),w=wallR(clamp(t,-Math.PI/4,Math.PI/4));this.hc=this.F.filter(q=>/익수|견수/.test(q.pos)).sort((a,b)=>Math.hypot(a.x-e[0],a.z-e[2])-Math.hypot(b.x-e[0],b.z-e[2])).slice(0,2);
    this.hc.forEach((q,i)=>{const s=q.x<e[0]?-1:1,a=t+(i?s*.085:0),r=w-(i?2.6:.85);q.role='hr';q.hrT=[Math.sin(a)*r,-Math.cos(a)*r];q.sad=0})}
  attLeft(){const a=this.att;return a&&!a.used&&this.phase==='live'&&this.ball.mode==='path'?a.t-.24-this.lt:null}
  /** 눈 깜짝할 사이에 오는 타구는 누를 때까지 천천히 보여 줌 */
  attSlow(){const a=this.att;return !!(a&&a.quick&&!this.fast&&!this.isUs()&&this.phase==='live'&&this.ball.mode==='path'&&this.lt<a.t+(a.used?.12:-.02))}
  /** 학생이 잡기 단추(스페이스)를 누름 */
  tryCatch(){const l=this.attLeft();if(l===null||l>.75)return false;const a=this.att;a.used=true;a.e=-l;const T=TIMING.findIndex(t=>Math.abs(l)<=t[0]);a.tm=T;let p=catchP(a.q.st,a.diff);p=T===0?Math.max(.94,p):T===1?p*.72:p*.22;if(this.has(a.q.q,'튼튼 글러브'))p=Math.min(.97,p+.05);
    const late=this.lt>a.t-.05;if(late)p*=.4;a.ok=R()<p;const i=late?Math.min(this.fl.P.length-1,(this.lt*60|0)+3):a.i,q=this.fl.P[i],c=a.q;
    this.pr={q:c,h:{i,t:Math.max(i/60,this.lt+.05),kind:a.kind,m:0,air:i<this.fl.land||this.fl.land<0,x:q[0],y:q[1],z:q[2],d:Math.hypot(q[0]-c.x,q[2]-c.z),spd:9,ln:a.ln,gap:a.gap}};this.pr.att=a;if(late)a.ok=false;if(a.gnd||c.role!=='ball'){c.role='ball';this.assign()}if(a.gnd){if(a.ok)this.ff={i,fair:true,why:'touch'}}else this.isFly=true;this.snd.whoosh();this.ui.act&&this.ui.act(this,'tried',a);return true}
  /** 몸을 날리지 않은 공이 땅에 떨어짐: 주자들이 다시 뜀 */
  attDrop(){this.isFly=this.willFly=false;for(const r of this.runners)if(!r.out&&!r.home){if(r.forced)r.to=r.b+1;r.tag=false}this.reRun()}
  /** 도전 단추가 뜬 선수가 공 담당이 아니면, 단추가 끝날 때까지 몸을 날릴 자리로 감 */
  keepDive(){const a=this.att;if(a&&!a.used&&a.q.role!=='ball'&&a.q.role!=='dive'){a.role0=a.q.role;a.q.role='dive'}}
  /** 지금 이 순간 가장 먼저 닿는 야수를 다시 찾아 공 담당을 바꿈 (0.1초마다) */
  rechase(){const p=this.pr,B=this.ball;if(!p||this.scenario||p.att||p.v||p.anim||p.miss||this.phase!=='live'||!(B.mode==='path'||B.mode==='loose')||this.lt<(this.rcT||0))return;this.rcT=this.lt+.1;const left=p.h.t-this.lt;if(left<.4)return;
    const lt=this.lt,busy=q=>q.busy>.15||q.role==='dive'||q.role==='rd',vel=q=>f.run(q.st[ST.spd])*RUNK;let b=null;
    if(B.mode==='path'){const from=Math.max(2,Math.ceil(B.i)+3);if(from>=this.fl.P.length-2&&p.h.i<from)return;
      for(const q of this.F){if(busy(q)||p.h.air&&q===p.q)continue;const re=REACT+this.ed-q.st[ST.rea]*.004,h=intercept(this.fl,q.x,q.z,q.st,Math.max(this.ed,lt-re+this.ed),p.h.air?from:Math.max(from,this.fl.land>0?this.fl.land+2:0));
        if(!!h.air!==!!p.h.air||h.t<lt+.3)continue;const k=h.t+(q===p.q?0:q.role==='cover'?.45:p.h.air?.3:.12);if(!b||k<b.k)b={q,h,k}}}
    else{const e=[B.x1,B.z1],T=B.T||.5;for(const q of this.F){if(busy(q)||q===p.q)continue;for(let t=Math.max(lt+.3,B.t0+.4);t<p.h.t;t+=.05){const u=clamp((t-B.t0)/T,0,1),x=lerp(B.x0,e[0],u),z=lerp(B.z0,e[1],u);if(Math.hypot(q.x-x,q.z-z)-.5<=(t-lt)*vel(q)){const k=t+(q.role==='cover'?.8:.12);if(!b||k<b.k)b={q,k,h:{i:1,t,kind:'loose',m:1,air:false,x,y:.05,z,d:1}};break}}}}
    if(!b||b.k>=p.h.t-.03||b.q===p.q&&b.h.t>p.h.t-.12)return;
    if(b.q===p.q){p.h=b.h;p.wp=undefined}else{const o=p.q;this.pr={q:b.q,h:b.h};o.role='back';o.bk=false;o.look=null;b.q.role='ball';b.q.bk=false;b.q.called=false;this.log.sw=(this.log.sw||0)+1}
    if(B.mode==='path')this.ff=fairFoul(this.fl,b.h.i);this.assign();this.keepDive()}
  setPrimary(k){this.prK=k;const c=this.chain[k];this.pr=c||null;if(c){c.q.role='ball';c.done=false}}
  assign(){ // 베이스 커버와 뒤 받치기
    const F=this.F.filter(q=>!this.pr||q!==this.pr.q),pref={1:['1루수','2루수','본루수'],2:['제2유격수','2루수','제1유격수','제1중견수'],3:['3루수','제1유격수','좌익수'],4:['본루수','1루수','3루수']};
    this.cover={};const used=new Set();
    const ord=this.pr&&/제2유격수|제1유격수/.test(this.pr.q.pos)&&this.n===10?{...pref,2:['2루수','제2유격수','제1유격수','제1중견수']}:pref;
    for(const b of [1,4,2,3]){let q=ord[b].map(p=>F.find(x=>x.pos===p&&!used.has(x))).find(Boolean);if(!q)q=F.filter(x=>!used.has(x)).sort((a,c)=>Math.hypot(a.x-BASE[b][0],a.z-BASE[b][1])-Math.hypot(c.x-BASE[b][0],c.z-BASE[b][1]))[0];if(q){used.add(q);this.cover[b]=q;q.role='cover';q.base=b}}
    const h=this.pr&&this.pr.h,deep=h?Math.hypot(h.x,h.z):0;for(const q of F)if(!used.has(q)){q.role='back';q.fast=false;if(h){const l=deep||1,of=deep>21&&/익수|견수/.test(q.pos),dq=Math.hypot(h.x-q.x,h.z-q.z)||1,k=of?clamp(1-3.2/dq,0,dq<26?1:.7):.55;q.fast=of;[q.bx,q.bz]=inPark(lerp(q.x,h.x+h.x/l*(of?1.5:5),k),lerp(q.z,h.z+h.z/l*(of?1.5:5),k),1.3)}}
    this.relay=null;
    if(h&&deep>25){ // 중계 선수
      const c=F.filter(q=>q.role==='back'&&!/익수|견수/.test(q.pos)).sort((a,b)=>Math.hypot(a.x-h.x*.55,a.z-h.z*.55)-Math.hypot(b.x-h.x*.55,b.z-h.z*.55))[0];if(c){c.role='relay';c.bx=h.x*.55;c.bz=h.z*.55;this.relay=c}}
    // 공 뒤 백업: 공을 잡는 야수의 뒤로 한 명이 끝까지 달려감
    if(h){const l=deep||1,k=4.5,n0=F.filter(q=>q.role==='back').sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0],[px,pz]=behind(h.x,h.z,k,n0?-h.z/l*(n0.x-h.x)+h.x/l*(n0.z-h.z):0),c=F.filter(q=>q.role==='back').sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz))[0];if(c){c.bx=px;c.bz=pz;c.fast=true;c.bb=true}
      const lead=this.runners.filter(r=>!r.batter).sort((a,b)=>b.b-a.b)[0];this.backBase(deep<22||!lead?(deep<22?1:2):lead.b>=2?4:3,h)}
  }
  /** 송구 백업: 받는 야수의 뒤, 공이 날아오는 줄 위에 서기 */
  backBase(k,from){const b=BASE[k],l=Math.hypot(b[0]-from.x,b[1]-from.z)||1,x=b[0]+(b[0]-from.x)/l*5.5,z=Math.min(5,b[1]+(b[1]-from.z)/l*5.5);
    for(const q of this.F)if(q.role==='sup')q.role='back';
    const c=this.F.filter(q=>q.role==='back'&&q!==this.holder&&!(q.bb&&this.ball.mode==='path')).sort((a,c)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(c.x-x,c.z-z))[0];if(c&&Math.hypot(c.x-x,c.z-z)<27){c.role='sup';c.sup=k;c.bx=x;c.bz=z}}
  camLive(){const h=this.pr?this.pr.h:{x:this.fl.P.at(-1)[0],z:this.fl.P.at(-1)[2]};const far=Math.hypot(h.x,h.z);
    if(far>26)this.camTo([h.x*.18,13+far*.07,13.5-far*.10],[h.x*.45,0,h.z*.52-2],43,2.6);else this.camTo([h.x*.12,11.2,12.2],[h.x*.18,0,-10.4],41,3)}
  runnerXZ(r){const a=BASE[r.b],b=BASE[Math.min(4,r.b+1)],t=clamp(r.d/L14,-.2,1.25);return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)]}
  vOf(r){let s=r.q.st[ST.spd];const n=r.q.p.sk;if(r.b>=1&&n==='바람 타기')s+=5;if(r.b>=1&&r.batter&&n==='폭풍 질주')s+=8;if(n==='곧장 지나가기')s+=3;let v=f.run(s)*(1+this.ez*.16);if(r.back&&n==='귀신같은 귀루')v*=1.15;if(r.batter&&this.last)v*=1.02;return v}
  timeTo(r){return (L14-r.d)/this.vOf(r)}
  ballTimeTo(k,from,extra=0){const h=this.holder?this.holder:null,p=from||(h?[h.x,h.z]:this.pr?[this.pr.h.x,this.pr.h.z]:[0,-20]),st=(h||this.pr&&this.pr.q||this.F[0]).st,d=Math.hypot(BASE[k][0]-p[0],BASE[k][1]-p[1]);return extra+this.travel(st,d,front(k,p[0],p[1]))}
  /** 송구 시간. 어깨가 닿는 거리(f.reach)를 넘으면 중계하거나 땅에 튀겨 늦어짐 */
  travel(st,d,fr){const t=d/f.throwV(st[ST.thr])/(fr?OFQ:d<=INF?QK:1),o=d-f.reach(st[ST.thr]);if(d<=24||o<=0)return t;const bn=t*1.1+.12+o*.06;return this.relay?Math.min(bn,t+f.relay(this.link(this.relay))):bn}
  link(q){return hands(q.st)*.8+q.st[ST.tem]*.2}   // 연계: 포구·수비반응이 좋을수록 빠르고 팀워크가 조금 도움
  /** 지금 공이 k루에 도착할 것으로 보이는 시간 */
  eta(k){let w=0;if((this.ball.mode==='path'||this.ball.mode==='loose')&&this.pr)w=Math.max(0,this.pr.h.t-this.lt)+f.gather(hands(this.pr.q.st))*(Math.hypot(this.pr.h.x,this.pr.h.z)<24?.53:.62);else if(this.ball.mode==='held')w=Math.max(0,(this.readyAt||0)-this.lt)+.15;else if(this.ball.mode==='throw'){if(this.ball.to===k)return this.ball.t1-this.lt;if(this.rd)return .55+this.ballTimeTo(k,[this.ball.p1.x,this.ball.p1.z]);const b=BASE[this.ball.to]||[0,-20];return this.ball.t1-this.lt+.65+this.ballTimeTo(k,b)}return w+this.ballTimeTo(k)}
  /** 중계 선수와 본루수의 판단력. 양 팀 모두 모든 시즌에서 가장 높게: 습관이나 눈대중 실수가 없음 */
  cutIQ(){return 1}
  /** j루로 던졌을 때 아웃을 잡을 확률. 일찍 닿으면 주자를 사이에 가둬 런다운으로 이어짐 */
  cutP(t,T,q,j,e=0){const m=t.tr-T+e,r=t.r;if(t.force)return clamp(.5+m/.5,0,.97);if(m<.06)return clamp(.06+m*.5,0,.10);
    if(m<.34)return clamp((m-.04)*4.2,.08,.80);const at=r.back?r.d:r.d+this.vOf(r)*T;return r.b>=1&&this.canRd({...r,d:clamp(at,1.7,L14-1.7)},j,q)?(at<1.6?.52:.84):.55}
  /** 중계 선수 q가 w초 뒤에 던질 때 가장 좋은 베이스. 앞 주자를 잡을 만하면 앞 주자, 어려우면 잡을 확률이 높고 가까운 주자,
   *  아무도 못 잡으면 뒤 주자가 더 못 가게 앞을 막음. {j,p,t,hold} */
  cutBest(q,k,w){const d=j=>Math.hypot(BASE[j][0]-q.x,BASE[j][1]-q.z),far=j=>Math.max(0,d(j)-f.reach(q.st[ST.thr])),T=j=>w+d(j)/f.throwV(q.st[ST.thr])+far(j)*.06,ok=j=>this.cover[j]&&this.cover[j]!==q,C=[],A=this.runners.filter(r=>!r.out&&!r.home&&!r.rd),ld=A.slice().sort((a,b)=>(b.b*L14+b.d)-(a.b*L14+a.d))[0],near=j=>.10*(1-Math.min(1,d(j)/32));
    for(const j of [1,2,3,4]){if(!ok(j))continue;const t=this.targetAt(j);if(t){const p=this.cutP(t,T(j),q,j);C.push({j,t,p,s:p+near(j)+(t.r===ld&&p>=.45&&!(this.three&&this.outs===2)?.30:0)})}
      // 베이스를 지나쳐 멀리 나온 주자: 뒤 베이스로 던져 몰기
      const r=A.find(r=>r.b===j&&r.b<4&&r.d>2.4&&(r.back||r.to===r.b));if(r&&!(t&&t.r===r)){const p=clamp(.10+(r.d/this.vOf(r)-T(j))*.9,0,.55);C.push({j,t:{r},p,s:p+near(j)})}}
    const at=C.filter(c=>c.j===k).sort((a,b)=>b.p-a.p)[0];C.sort((a,b)=>b.s-a.s);const b=C.find(c=>c.p>=.10);
    if(b)return {...b,p0:at?at.p:0};
    const r=A.filter(r=>r.to===r.b&&r.b>=1&&r.b<3||r.to>r.b&&r.b<3&&r!==ld).sort((a,b)=>b.b-a.b).find(r=>ok(r.b+1));
    return r&&r.b+1!==k?{j:r.b+1,t:{r},p:0,hold:1,p0:at?at.p:0}:{j:k,p:at?at.p:0,p0:at?at.p:0}}
  /** 공을 받은 순간의 판단. 손으로 옮겨 쥐는 동안에도 recut이 계속 다시 봄 */
  cutPlay(q,k){if(this.scenario||this.last&&!this.three)return k;const L=this.log.cut||(this.log.cut={n:0,ch:0,rd:0,hold:0,re:0,air:0});L.n++;const b=this.cutBest(q,k,Math.max(.22,f.relay(this.link(q))));this.cutB=b;return b.j}
  /** 던지기 직전까지 주자를 보고 목표를 바꿈 */
  recut(B){if(B.fix||!B.cut||this.scenario||this.last&&!this.three)return;const left=B.t0-this.lt,q=B.from;
    if(left>.09){const b=this.cutBest(q,B.to,left);if(b.j!==B.to){const c=this.cutB;if(b.hold?(c&&c.p<.10):(b.p>b.p0+.10)){const d=Math.hypot(BASE[b.j][0]-q.x,BASE[b.j][1]-q.z);B.to=b.j;B.rcv=this.cover[b.j];B.p1.set(BASE[b.j][0],1,BASE[b.j][1]);B.t1=B.t0+d/f.throwV(q.st[ST.thr])+Math.max(0,d-f.reach(q.st[ST.thr]))*.06+B.pen;B.arc=.35+d*.035;this.cutB=b;this.log.cut.re++}}else if(b.t)this.cutB=b;return}
    B.fix=1;this.backBase(B.to,q);if(B.to!==B.cut)this.cutSay(q)}
  cutSay(q){const b=this.cutB,L=this.log.cut,us=!this.isUs();if(!b||!b.t)return;L.ch++;const r=b.t.r,to=BN[b.j]+(b.j===4?'으':'');
    if(b.hold){L.hold++;if(this.runners.some(x=>!x.out&&!x.home&&x.b>r.b&&x.to>x.b))this.ui.toast(`앞 주자는 늦었어요. ${r.b}루 주자가 더 못 가게 ${to}로 던져요.`,us?'good':'warn');return}
    const rd=!b.t.force&&b.p>.5;if(rd)L.rd++;this.ui.toast(`중계 선수가 끊었어요! 앞 주자 대신 ${to}로 던져 가까운 주자를 잡으려 해요!`,us?'good':'warn');if(us)this.ui.auto(rd?'중계 끊고 런다운':'중계 끊고 가까운 주자',q.q.p.n)}
  /** 한 번에 길게 던진 공도, 앞 주자가 늦었으면 길목의 중계 선수가 끊음. 끊을지(true) */
  airCut(B,m){const q=this.relay;if(B.seen||B.relay||B.from||B.wild||!q||q===B.thr||q===B.rcv||this.scenario||this.last&&!this.three)return false;const dx=B.p1.x-B.p0.x,dz=B.p1.z-B.p0.z,l=Math.hypot(dx,dz);if(l<24)return false;
    const u=((q.x-B.p0.x)*dx+(q.z-B.p0.z)*dz)/(l*l),t=(this.lt-B.t0)/(B.t1-B.t0);if(t<u)return false;B.seen=1;const X=B.p0.x+dx*u,Z=B.p0.z+dz*u;if(u<.15||u>.85||Math.hypot(q.x-X,q.z-Z)>1.9||m.y>2.7)return false;
    const c=this.targetAt(B.to),p=c?this.cutP(c,B.t1-this.lt,B.rcv||q,B.to):0;if(p>=.30)return false;const b=this.cutBest(q,B.to,Math.max(.22,f.relay(this.link(q))));return b.j!==B.to&&!b.hold&&b.p>p+.15}
  // 주자 움직임
  runnersStep(dt){
    const list=this.runners.filter(r=>!r.out&&!r.home).sort((a,b)=>(b.b*L14+b.d)-(a.b*L14+a.d));
    for(let i=0;i<list.length;i++){
      const r=list[i],v=this.vOf(r),ah=list[i-1];if(r.rd)continue;
      if(r.delay>0){r.delay-=dt;continue}
      if(this.dead&&!r.award){if(!r.moving){continue}}
      let want=r.to;
      if(r.to>r.b||r.d<0){ // 앞으로
        r.d+=v*dt;r.moving=true;
        if(r.d>=L14){ // 베이스 도착
          r.b++;r.d=0;if(r.b===4){r.home=true;this.runEv.push({r,t:this.lt});this.snd.cheer(.5);r.q.c.express('joy',2);this.homeRunner(r);continue}
          r.arr=this.lt;r.forced=false;
          if(r.to<=r.b){r.to=r.b;if(this.goMore(r,ah))r.to=r.b+1;else{r.moving=false;r.over=(r.batter&&r.b===1)?1.6:.0}}
        }
      }else if(r.back){r.d-=v*dt;r.moving=true;if(r.d<=0){r.d=0;r.back=false;r.moving=false;r.ret=true}}
      else{ // 대기, 살짝 앞에서 보기
        const L=r.lead||0;if(this.ball.mode==='path'&&!this.dead){if(r.d<L){r.d=Math.min(L,r.d+v*.55*dt);r.moving=r.d<L}}else if(r.d>0&&r.to===r.b&&!this.caught){if(r.lead&&!r.look&&(this.ball.mode==='throw'||this.ball.mode==='windup'||this.ball.mode==='held'&&!this.throws.length&&this.lt-this.gT<1.5))r.moving=false;else r.back=true}
        else r.moving=false;
        if(!this.dead&&r.b<4&&!r.back&&!this.isFly&&this.lt-(r.arr||-9)<.9&&this.goMore(r,ah))r.to=r.b+1;
      }
      if(r.over>0)r.over-=dt;
    }
    for(const r of this.runners){if(r.out)continue;const c=r.q.c;if(r.home)continue;const [x,z]=this.runnerXZ(r);let px=x,pz=z;if(r.sx0!==undefined){const u=(this.lt-r.sx0)/.62;if(u>=0&&u<1&&r.b<4&&r.b>0){const a=BASE[r.b],b=BASE[r.b+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=Math.sin(u*Math.PI)*.8;let ox=-(b[1]-a[1])/l,oz=(b[0]-a[0])/l;if(ox*-x+oz*(-9.9-z)>0){ox=-ox;oz=-oz}px+=ox*s;pz+=oz*s}else r.sx0=undefined}   // 페인트: 베이스 길에서 0.8m까지만 비켜 감(0.9m를 벗어나면 아웃)
      if(r.over>0){const k=Math.sin((1.6-r.over)/1.6*Math.PI)*2.6;px+=k*Math.SQRT1_2;pz-=k*Math.SQRT1_2}
      if(r.batter&&r.b===0&&r.d<0){const k=clamp((r.d+3)/3,0,1);px=lerp(-.78,px,k);pz=lerp(1.0,pz,k)}
      const dx=px-(r.x??px),dz=pz-(r.z??pz);r.x=px;r.z=pz;c.g.position.x=px;c.g.position.z=pz;const sp=Math.hypot(dx,dz)/Math.max(dt,.001);
      if(r.batter&&this.lt<.5)continue;
      if(sp>.5){c.face2(dx,dz,Math.min(1,dt*14));c.play(sp>2.6?'run':'jog',{speed:clamp(sp/4.6,.7,1.5)})}else if(c.name==='run'||c.name==='jog'){c.play('stop',{fade:.1});r.stopT=.5}else if(c.name!=='stop'&&c.name!=='cheer'&&c.name!=='sad')c.play('ready')}
  }
  homeRunner(r){const c=r.q.c;c.play('cheer');setTimeout(()=>{},0);r.hx=2.2+this.runEv.length*.7;c.at(BASE[0][0]+.6*this.runEv.length,1.2);this.fx.cheer(new V3(c.g.position.x,1.0,1.2),2.8,.85);this.hud()}
  /** 이 타구로 갈 수 있는 가장 먼 베이스. 내야 타구는 한 베이스, 외야로 빠지면 두 베이스, 아주 깊으면 타자만 세 베이스 */
  maxBase(r){if(this.fl.hr||this.awardTo||r.award)return 4;const deep=this.pr?Math.max(this.deep||0,Math.hypot(this.pr.h.x,this.pr.h.z)):45,slip=this.overthrown||this.errUp!==undefined;if(!this.pr||this.first)this.deep=deep;let n=deep<23?1:2;if(r.batter&&deep>35)n=3;if(slip)n=Math.max(2,n);return Math.min(4,(r.batter?0:r.from??r.b)+n)}
  goMore(r,ah){ // 한 베이스 더?
    if(this.dead||r.b>=4||r.tagOnly)return false;if(this.fl.hr||this.awardTo&&r.b<this.awardTo)return true;if(this.fl.gd)return false;
    if(ah&&ah.b===r.b+1&&ah.to===ah.b)return false;if(ah&&ah.b===r.b&&ah!==r)return false;
    const far=r.b+1-(r.batter?0:r.from??r.b)>1;if(r.b+1>this.maxBase(r))return false;
    const tr=(L14-r.d)/this.vOf(r),tb=this.eta(r.b+1);let safe=.42;const s=r.q.st[ST.sen];safe+=(50-s)*.004;
    if(this.isUs()){if(this.order1==='go')safe-=.45;if(this.order1==='stop')return false}else safe+=(R()-.5)*.5*(1-this.book);
    if(!this.scenario&&r.b>=1){r.bold??=R()<clamp(.30-(s-40)*.003,.10,.34);if(r.bold&&(!this.isUs()||this.order1==='go'))safe-=.62}   // 욕심내는 주자
    if(this.ball.mode==='throw'&&this.ball.to===r.b+1)return false;
    if(far)safe=Math.max(safe,.12);   // 두 베이스째부터는 살 수 있을 때만
    return tr+safe<tb;
  }
  /** 멈춰 있던 주자들이 다시 판단 */
  reRun(){const L=this.runners.filter(r=>!r.out&&!r.home).sort((a,b)=>(b.b*L14+b.d)-(a.b*L14+a.d));L.forEach((r,i)=>{if(r.to===r.b&&r.b>0&&!this.caught&&this.goMore(r,L[i-1])){r.to=r.b+1;r.back=false}})}
  /** 공격: 더 가기, 멈추기를 누른 순간 바로 따름. 더 가기는 잠깐 기억해 두고 기회가 나면 뜀 */
  runOrder(o){if(this.phase!=='live'||!this.isUs())return;this.order1=o;this.goT=o==='go'?this.lt:-9;if(this.dead)return;if(o==='go')return this.pushGo();if(this.fl.hr||this.awarding||this.awardTo)return;
    for(const r of this.runners){if(r.out||r.home||r.rd||r.b<1||r.must||r.award||r.forced&&r.b===r.from||r.to<=r.b||r.back)continue;if(r.d<L14*.45){r.to=r.b;r.back=r.d>.05}}}
  pushGo(){if(this.isFly||this.willFly||this.caught||this.dead)return;const L=this.runners.filter(r=>!r.out&&!r.home).sort((a,b)=>(b.b*L14+b.d)-(a.b*L14+a.d));L.forEach((r,i)=>{if(r.rd||r.must||r.b<1||r.b>3)return;if((r.back||r.to===r.b)&&this.goMore(r,L[i-1])){r.to=r.b+1;r.back=false}})}
  /** 견제할 주자: 꼭 가지 않아도 되는데 앞을 노리는 주자 */
  lookable(k){if(this.caught)return null;return this.runners.filter(r=>!r.out&&!r.home&&!r.batter&&!r.forced&&r.b>=1&&r.to===r.b&&r.b+1!==k&&!r.look).sort((a,b)=>b.b-a.b)[0]||null}
  /** 다른 베이스로 던지는 틈에 뛰기. 견제당한 주자는 못 뜀 */
  breakOn(k){const B=this.ball,L=this.runners.filter(r=>!r.out&&!r.home).sort((a,b)=>(b.b*L14+b.d)-(a.b*L14+a.d));L.forEach((r,i)=>{const ah=L[i-1];
      if(r.forced||r.look||r.b<1||r.to!==r.b||r.b+1===k||this.caught||this.fl.hr||ah&&ah.b===r.b+1&&ah.to===ah.b)return;const q=B.rcv;if(!q)return;const a=BASE[k],b=BASE[r.b+1],tr=(L14-Math.max(0,r.d))/this.vOf(r)+f.start(r.q.st[ST.sen])*.5,tb=B.t1-this.lt+.3+f.gather(hands(q.st))*.22+Math.hypot(a[0]-b[0],a[1]-b[1])/f.throwV(q.st[ST.thr]);
      let safe=.02+(50-r.q.st[ST.sen])*.004;if(this.isUs()){if(this.order1==='stop')return;if(this.order1==='go')safe-=.4}else {safe+=(R()-.3)*.5*(1-this.book);if(r.bold)safe-=.3}
      if(r.b+1>this.maxBase(r))return;if(r.b+1-(r.from??0)>1)safe=Math.max(safe,.15);
      if(tr+safe<tb){r.to=r.b+1;r.back=false;if(!this.isUs())this.ui.toast(`${BN[r.b]} 주자가 송구하는 틈에 뛰어요!`,'warn')}})}
  tagUp(){for(const r of this.runners){if(r.out||r.batter||r.home)continue;const far=this.pr?Math.hypot(this.pr.h.x,this.pr.h.z):20;
      if(r.d<=.05&&r.tag){const tr=L14/this.vOf(r)+.1,tb=this.eta(r.b+1);let s=.25;if(this.isUs()&&this.order1==='go')s=-.2;if(this.isUs()&&this.order1==='stop')s=9;if(tr+s<tb){r.to=r.b+1;r.tagged=true}}
      else if(r.d>0){r.to=r.b;r.back=true;r.must=true}}}
  out(r,why){if(r.out)return;r.out=true;this.box.out(r,why);r.why=why;{const [ox,oz]=this.runnerXZ(r);if(!/뜬공 아웃/.test(why))this.fx.out(new V3(ox,.8,oz))}this.outs++;this.playOuts=(this.playOuts||0)+1;r.q.c.express('sad',2.4);r.q.c.play('sad',{fade:.2});if(r.batter)this.batOut=true;
    // 밀림 해제
    if(r.batter)this.runners.forEach(q=>q.forced=false);else for(const q of this.runners)if(!q.out&&q.b>r.b&&!q.batter)q.forced=false;
    if(this.three&&!this.scenario&&this.outs>=3&&!this.third)this.third={force:/포스|뜬공|귀루/.test(why)||(r.batter&&r.b===0),n:this.runEv.length};this.call('아웃!','ump_out');this.snd.out();if(!this.isUs()){this.stadium.crowd.hype=1;for(const q of this.F)if(R()<.4)q.c.express('joy',1.4)}
    this.events.push({k:'out',r,why});this.ui.tag(why,r);this.hud()}
  // ---------- 수비 진행
  fieldStep(dt){
    this.rechase();
    for(const q of this.F){
      let tx=q.hx??q.home[0],tz=q.hz??q.home[1],v=f.run(q.st[ST.spd])*RUNK,stop=.1;
      if(this.phase==='live'||this.phase==='rec'){
        if(q.role==='rd'){tx=q.rx??q.x;tz=q.rz??q.z;v=q.rv??0;stop=.04}
        else if(q===this.holder){if(q.drift&&this.lt-this.gT0<q.drift[3]&&!this.walk){const k=dt*q.drift[2]*(1-(this.lt-this.gT0)/q.drift[3]);q.x+=q.drift[0]*k;q.z+=q.drift[1]*k}tx=q.x;tz=q.z;if(this.walk){tx=this.walk[0];tz=this.walk[1]}}
        else if(q.role==='ball'&&this.pr&&q===this.pr.q){const A=this.att&&!this.att.gnd&&!this.att.used&&this.lt<this.att.t?this.att:null;
          if(!A&&!this.pr.miss&&this.pr.v===undefined&&this.pr.h.kind!=='loose'){const h0=this.pr.h,l0=h0.t-this.lt,far=h0.kind==='jump'&&this.pr.wp===null&&!q.bk;if(l0<(far?1.0:h0.kind==='slide'?.55:.62)){const c=chooseCatch(h0,q.x,q.z,this.incoming(h0),l0,!!this.pr.wp||q.bk,this.pr.chase);if(c||l0<.5)this.pr.v=c;if(c)this.pr.h=settle(h0,this.fl.P,this.fl.land,c.gy)}}
          const V=!A&&this.pr.v||null,h=A?{...this.pr.h,kind:'wait',air:false,x:A.x,z:A.z,t:A.t}:this.pr.h,left=h.t-this.lt;tx=h.x;tz=h.z;const d=Math.hypot(tx-q.x,tz-q.z);const l=Math.hypot(h.x,h.z)||1;const off=h.kind==='slide'?.95:h.kind==='wait'?1.15:.38;const ux=(q.x-tx)/(d||1),uz=(q.z-tz)/(d||1);if(V){tx+=V.ox;tz+=V.oz}else if(d>.01){tx+=ux*off;tz+=uz*off}
          const re=this.att&&this.att.quick&&this.att.q===q?QRE(q.st):REACT+this.ed-q.st[ST.rea]*.004;if(this.lt<re*.8)v=0;else{const dd=Math.hypot(tx-q.x,tz-q.z);const deepBack=!V&&!this.pr.chase&&dd>1.4&&((h.x-q.x)*h.x+(h.z-q.z)*h.z)/l>3;v=left>.02?deepBack?v*1.05:clamp(dd/left*1.06,0,v*(V&&this.pr.anim&&HARD.has(V.c)?1.9:1.35)):v*1.6}
          // 뒤로 넘어가는 공: 앞쪽에 먼저 가 있다가, 공을 보며 뒷걸음질
          if(!V&&h.air&&h.kind!=='slide'&&this.pr.chase===undefined&&left<2.6){const l2=Math.hypot(h.x,h.z)||1,o=((h.x-q.x)*h.x+(h.z-q.z)*h.z)/l2;this.pr.chase=h.kind!=='over'&&!A&&o>2.0&&o>d*.6&&d/Math.max(.3,left)>1.7&&R()<.72;if(this.pr.chase)this.pr.wp=null}
          if(!V&&!this.pr.chase&&h.air&&(h.kind==='jump'||h.kind==='fly')){const l2=Math.hypot(h.x,h.z)||1,ox=h.x/l2,oz=h.z/l2,rx=h.x-q.x,rz=h.z-q.z,o=rx*ox+rz*oz,e=Math.hypot(rx,rz),J=h.kind==='jump';
            if(J&&this.pr.wp===undefined){const A=[h.x-ox*1.5,h.z-oz*1.5],a=Math.hypot(A[0]-q.x,A[1]-q.z);this.pr.wp=e>2.0&&a<Math.max(0,left-1.15)*f.run(q.st[ST.spd])*RUNK?A:null}
            if(this.pr.wp&&left>1.05){tx=this.pr.wp[0];tz=this.pr.wp[1];v=this.lt<re*.8?0:f.run(q.st[ST.spd])*RUNK;q.bk=false}
            else{const ok=o>e*(J?.3:.55)&&e<(J?2.6:3.4)&&e>.25&&left<1.5;q.bk=ok&&(q.bk||left<(J?1.05:1.3));if(q.bk){const tg=J?.05:.30;tx=h.x-ox*tg;tz=h.z-oz*tg;v=this.lt<re*.8?0:clamp(Math.hypot(tx-q.x,tz-q.z)/Math.max(.06,left),0,3.4)}}
          }else q.bk=false;
          if(V){if(left<V.tc+.16)q.look=V.f}else if(!A&&!this.pr.chase&&h.air&&h.kind!=='slide'&&h.kind!=='over'&&left<.75&&!q.bk){const [ix,iz]=this.incoming(h);q.look=[ix,iz]}
          if(V&&!this.pr.anim&&left<V.tc){this.pr.anim=true;const at=clamp(V.tc-left,0,V.tc-.04);q.look=V.f;q.c.play(V.c,{fade:.10,force:true,at});q.busy=clipLen(V.c)-at-.30;if(/^(dive|knee|slide)/.test(V.c)){this.puff(q.x,q.z,8);this.snd.slide()}else if(/leap|jump/.test(V.c))this.puff(q.x,q.z,3)}
          if(!this.pr.anim&&!A&&!V){const lead={scoop:.24,runscoop:.24,backhand:.22,slide:.24,block:.22,jump:.36,fly:.24,over:9,loose:.24}[h.kind];if(left<lead){this.pr.anim=true;const cl={scoop:'scoop',runscoop:'scoop',backhand:'backhand',slide:'slide',block:'block',jump:'jump_back',fly:'catch_fly',over:'over',loose:'scoop'}[h.kind];if(cl!=='over'){if(cl!=='slide'&&cl!=='backhand')q.look=this.incoming(h);else if(cl==='slide'){const [ix,iz]=this.incoming(h),l=Math.hypot(h.x-q.x,h.z-q.z)||1;q.look=[(h.x-q.x)/l*1.4+ix*.6,(h.z-q.z)/l*1.4+iz*.6]}q.c.play(cl,{fade:.09,force:true});q.busy=clipLen(cl)-(h.kind==='slide'?.25:.35);if(h.kind==='slide'){this.puff(q.x,q.z,8);this.snd.slide()}}}}
          else if(this.isFly&&left>.4&&Math.hypot(tx-q.x,tz-q.z)<.3&&!q.called&&left<1.6){q.called=true;q.c.play(left>.8?'call':'look_up',{fade:.15,force:true});this.ui.tag('내 공!',{q:{c:q.c}})}
        }
        else if(q.role==='hr'){[tx,tz]=q.hrT;v*=1.12;if(this.lt<REACT)v=0;if(this.awarding){if(!q.sad){q.sad=1;q.hs=this.lt+(q===this.hc[0]?.12:.40)}if(this.lt<q.hs)v*=.45;else{tx=q.x;tz=q.z;if(q.sad===1){q.sad=2;const b=this.fl.P[this.fl.P.length-1];q.c.face2(b[0]-q.x,b[2]-q.z);q.c.play('oh_no',{force:true,at:0,fade:.16});q.c.express('sad',3.2);q.busy=2.7}else if(this.lt>q.hs+.8)q.c.face2(-q.x,-q.z,Math.min(1,dt*5))}}}
        else if(q.role==='dive'){const a=this.att;if(!a||a.used||this.lt>a.t+.05||this.ball.mode!=='path'){q.role=a&&a.role0||'back';if(q.role==='idle')q.role='back'}else{const d=Math.hypot(a.x-q.x,a.z-q.z)||1,re=a.quick?QRE(q.st):REACT+this.ed-q.st[ST.rea]*.004;tx=a.x+(q.x-a.x)/d*1.0;tz=a.z+(q.z-a.z)/d*1.0;v=this.lt<re*.8?0:clamp(Math.hypot(tx-q.x,tz-q.z)/Math.max(.05,a.t-.2-this.lt),0,v*1.2)}}
        else if(q.role==='cover'){const b=BASE[q.base];const k=q.base===1?[.15,-.25]:q.base===4?[.05,-.35]:q.base===2?[0,-.32]:[-.15,-.25];tx=b[0]+k[0];tz=b[1]+k[1];if(this.lt<.35)v=0}
        else if(q.role==='back'||q.role==='relay'||q.role==='sup'){if(q.bx!==undefined){tx=q.bx;tz=q.bz;if(q.role==='back'&&!q.fast)v*=.8}if(this.lt<.4)v=0}
      }else v*=this.phase==='aim'?1.25:.95;
      [tx,tz]=inPark(tx,tz);const dx=tx-q.x,dz=tz-q.z,d=Math.hypot(dx,dz);q.busy-=dt;
      // 넘어진 채로는 움직이지 않음: 그 자리에서 다 일어선 다음에
      const act=this.phase==='live'||this.phase==='rec',lay=upLeft(q),dash=act&&this.ball.mode==='path'&&(q.role==='ball'||q.role==='dive');if(lay>0&&!dash){v=0;q.busy=Math.max(q.busy,lay)}
      if(act){if(q.busy>.1&&(q.role==='back'||q.role==='sup'))v=0}
      else{if(q.busy>0){v=0;if(q.fc)q.c.face2(q.fc[0],q.fc[1],Math.min(1,dt*13))}
        else{q.fc=null;if(d>stop&&d>.5){ // 제자리에서 먼저 돌아선 다음 달려서 돌아옴
          let a=Math.atan2(dx,dz)-q.c.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>.5){v=0;q.c.g.rotation.y+=Math.sign(a)*Math.min(Math.abs(a),dt*6.5);q.c.play('jog',{fade:.14,speed:.75});q.tn=1}}}}if(q.look){if(this.phase!=='live'||q.role!=='ball'||this.ball.mode==='held')q.look=null;else q.c.face2(q.look[0],q.look[1],Math.min(1,dt*13))}
      if(d>stop&&v>0){const s=Math.min(d,v*dt);q.x+=dx/d*s;q.z+=dz/d*s;if(q.busy<=0){const sp=s/dt;const bk=q.role==='ball'&&q.bk&&this.phase==='live',ov=act&&q.role==='ball'&&this.pr&&((this.pr.h.kind==='over'||this.pr.chase)&&this.pr.h.t-this.lt<1.9||this.pr.v&&/^over/.test(this.pr.v.c)&&this.pr.v.m[0]*this.incoming(this.pr.h)[0]+this.pr.v.m[1]*this.incoming(this.pr.h)[1]<-.2);if(q.look);else if(bk){const b=this.ballM.position;q.c.face2(b.x-q.x,b.z-q.z,Math.min(1,dt*14))}else q.c.face2(dx,dz,Math.min(1,dt*12));const far=!bk&&!ov&&(q.role==='ball'||q.role==='hr')&&this.phase==='live'&&this.ball.mode==='path'&&this.ballM.position.y>1.6&&(this.fl.land<0||this.ball.i<this.fl.land)&&dx*q.x+dz*q.z>d*Math.hypot(q.x,q.z)*.45;const un=!far&&!ov&&q.role==='ball'&&this.isFly&&this.pr&&this.pr.h.air&&this.pr.h.t-this.lt<1.5&&sp>1;q.c.play(bk?'back':ov||far?'over_look':un?'under':sp>2.4?'run':'jog',{speed:bk?clamp(sp/1.9,.75,1.7):clamp(sp/4.6,.7,1.5),fade:.14})}}
      else if(q.tn)q.tn=0;
      else if(q.busy<=0){const b=this.ballM.position;const c=q.c;if(this.phase==='live'){c.face2(b.x-q.x,b.z-q.z,Math.min(1,dt*9));if(q.role==='relay'&&q!==this.holder)c.play('relay',{fade:.2});else if(c.name!=='look_up'&&c.name!=='call')c.play('ready',{fade:.18})}else{c.face2(-q.x,-q.z,Math.min(1,dt*6));c.play('ready',{fade:.2})}}
      [q.x,q.z]=inPark(q.x,q.z,.45);q.c.g.position.x=q.x;q.c.g.position.z=q.z;
    }
  }
  /** 공이 날아오는 쪽(야수가 볼 방향) */
  incoming(h){const P=this.fl.P,i=Math.min(P.length-1,h.i|0),a=P[Math.max(0,i-14)],b=P[i],x=a[0]-b[0],z=a[2]-b[2],l=Math.hypot(x,z);return l>.05?[x/l,z/l]:[-h.x,-h.z]}
  gather(){ // 공 잡는 순간
    const {q,h}=this.pr,st=q.st;const V=this.pr.v&&CV[this.pr.v.c],F1=MOVE[h.kind],mv=V?V[8]:F1[0],fancy=!!V&&HARD.has(this.pr.v.c);let pd=this.ez*.12+clamp(f.drop(st[ST.cat])*F1[1],.015,.6);if(this.scenario&&this.scenario[this.scI]&&this.scenario[this.scI].sure)pd=0;const at=this.pr.att;if(at){pd=at.ok?0:1;this.box.pb.tries.push([q,at.ok]);if(at.ok){this.ui.toast(`${at.ln?'라인드라이브를 낚아챘어요! '+(V?V[8]:'점프 캐치'):at.gap?'빠지는 공 슬라이딩 캐치':V?V[8]:F1NAME[h.kind]} 성공! ${TIMING[at.tm][2]}`,'good');this.addCheer(8+at.diff*14)}}if(this.isUs()&&!this.fast)pd+=(1-this.book)*.05;if(!at&&h.air&&['slide','jump','over'].includes(h.kind))this.box.pb.tries.push([q,null]);
    if(this.has(q.q,'튼튼 글러브')&&(h.spd>13||h.kind==='block')&&pd>.02){pd/=2;this.skill(q.q,'튼튼 글러브')}this.move=mv;if(this.first&&!this.isUs())this.ui.auto(mv,q.q.p.n);
    let pz=null;if(!at&&!this.scenario&&!this.practice){pz=press(this.bq.st,st,h);const near=Math.hypot(h.x,h.z)<24&&!h.air;pd+=pz.hard+(near?pz.fast*.6:0)}
    const fair=fairXZ2(h);
    if(R()<pd){ // 놓침
      this.err=(this.err||0)+1;this.errUp=q.q.side;this.addCheer(this.teamHas(0,'괜찮아!')?16:8);this.fx.drop(this.ballM.position);this.snd.thud();this.ui.toast(this.isUs()?'수비가 공을 놓쳤어요! 계속 달려요!':at?`${TIMING[at.tm][2]}. 몸을 날렸지만 공이 뒤로 빠졌어요!`:q.q.p.n+(pz&&pz.hard>.035?' 앞으로 온 타구가 너무 세서 놓쳤어요. 다시 주워요!':'의 글러브에서 공이 빠졌어요. 다시 주워요!'),this.isUs()?'good':'warn');if(!at&&!['slide','jump','over','loose'].includes(h.kind))this.box.err(q,this.first&&!h.air||h.air);else this.box.tryMiss(q);q.c.express('wow',1);
      if(this.ff&&!this.ff.fair&&(this.ff.i<=h.i+1&&!h.air||at))return this.foul();
      const thru=at||h.spd>8&&!h.air&&h.kind!=='block'&&R()<.45,l=Math.hypot(h.x,h.z)||1,a=R()*6.28,w=at?2.6+at.diff*3.4+R()*1.2:thru?3.5+R()*3:.8+R()*1.4;this.isFly=false;this.willFly=false;const nx=h.x+(thru?h.x/l:Math.cos(a))*w,nz=h.z+(thru?h.z/l:Math.sin(a))*w;
      this.loosen(q,[h.x,h.z],[nx,nz],thru?.9:.5,(at?1.5:.95)+(thru?w*.24:0));if(at){q.busy=1.05;this.ff={i:0,fair:true,why:'touch'}}
      this.runners.forEach(r=>{if(!r.out&&!r.home&&r.forced)r.to=r.b+1;r.tag=false});this.first=false;this.reRun();return;
    }
    {const big=['slide','jump','over'].includes(h.kind)||h.air&&this.isFly;this.gT0=h.kind==='loose'?0:this.lt;this.fx.catch(this.ballM.position,big);if(h.kind!=='loose'){this.box.first(q);this.hold=Math.max(this.hold||0,big?.09:.03);if(!this.calm)this.shake=big?.05:.015}}
    this.snd.catch();this.stadium.crowd.hype=Math.max(this.stadium.crowd.hype,h.kind==='slide'||h.kind==='jump'||h.kind==='over'?1:.3);
    this.holder=q;q.bk=false;{const l=Math.hypot(h.x,h.z)||1;q.drift=V?V[5]?[...this.pr.v.m,V[5],V[6]]:null:h.kind==='jump'?[h.x/l,h.z/l,1.5,.34]:null}this.ball={mode:'held'};q.c.express(h.kind==='slide'||h.kind==='jump'||fancy?'joy':'focus',1);if(!V&&h.kind==='jump')this.move=CV.jump_back[8];
    if(h.air){
      if(this.early1){this.call('아웃!','ump_out');this.out(this.br,'선언 전에 친 공도 잡히면 아웃');return this.finishSoon(true)}
      this.caught=true;this.out(this.br,'뜬공 아웃');
      if(this.last){this.ui.toast('마지막 타자의 뜬공 아웃! 이번 타구의 진루와 득점은 무효예요.','info')}
      this.tagUp();
    }else if(!this.ff.fair)return this.foul();
    else if(this.early1)return this.earlyStrike();
    const g=f.gather(hands(st))*(h.kind==='slide'?1.25:h.kind==='scoop'?.8:h.kind==='fly'?.75:.95);this.readyAt=this.lt+g*(Math.hypot(q.x,q.z)<24?.60:.72);if(V)this.readyAt=Math.max(this.readyAt,this.lt+V[7]*clamp(1-(hands(st)-50)*.005,.75,1.08));this.gT=this.lt;
    // 추천 수비용 상황
    const far=Math.hypot(h.x,h.z);if(this.gx===undefined){this.type=h.air?3:far>22.5?2:(h.t>1.75||this.fl.P.length>0&&this.sw.pow<48)?1:0;this.gx=h.x;this.gz=h.z}
    this.first=false;
    if(this.isUs())this.aiThrow();
  }
  /** 흐른 공: 원래 야수와 뒤를 받치던 야수 가운데 먼저 닿는 사람이 주움. q가 없으면 백업만 */
  loosen(q,p,e,T,own){e=inPark(e[0],e[1],.6);if(q&&own){const l=upLeft(q);if(l>0)own=Math.max(own,l+.12+Math.max(0,Math.hypot(q.x-e[0],q.z-e[1])-.6)/(f.run(q.st[ST.spd])*RUNK))}const reach=(k)=>.12+Math.max(0,Math.hypot(k.x-e[0],k.z-e[1])-.5)/(f.run(k.st[ST.spd])*RUNK);let c=q,t=q?own:99;
    for(const k of this.F)if(k!==q&&(k.role==='back'||k.role==='sup')){const u=Math.max(T,reach(k));if(u<t-.1){t=u;c=k}}
    if(c!==q){this.log.bk++;if(q){q.role='back';q.bx=q.x;q.bz=q.z}this.ui.toast(`백업 플레이! ${c.q.p.n} 선수가 뒤에서 공을 막았어요.`,this.isUs()?'warn':'good');if(!this.isUs()){this.ui.auto('백업 플레이',c.q.p.n);this.addCheer(6)}c.role='ball'}
    this.fl={P:[[p[0],.3,p[1]],[e[0],.05,e[1]]],land:0};this.pr={q:c,h:{i:1,t:this.lt+t,kind:'loose',m:1,air:false,x:e[0],y:.05,z:e[1],d:1}};this.ball={mode:'loose',x0:p[0],z0:p[1],x1:e[0],z1:e[1],t0:this.lt,T};return c}
  foul(){this.box.clear();this.dead=true;this.phase='x';this.ui.defend(this,null);this.ui.running(this,false);this.ui.stopRun&&this.ui.stopRun();this.runners=this.snap.map(s=>({q:s.q,b:s.b}));for(const r of this.runners)this.showRunner(r);this.bq.c.play('idle');
    const c=this.ff&&this.ff.why==='circle';this.strike(c?'타자 서클 안에서 멈춘 공은 파울이에요.':'파울이에요. 스트라이크가 하나 늘어요.',true)}
  earlyStrike(){this.box.clear();this.dead=true;this.runners=this.snap.map(s=>({q:s.q,b:s.b}));for(const r of this.runners)this.showRunner(r);this.ui.running(this,false);this.strike("심판이 '플레이'를 외치기 전에 쳤어요. 진루는 무효!")}
  /** 던질 수 있는 곳별 예상: p=아웃 가능성 */
  options(){const h=this.holder;const O=[];for(const k of [1,2,3,4]){const r=this.targetAt(k);if(!r)continue;const d=Math.hypot(BASE[k][0]-h.x,BASE[k][1]-h.z);const tb=Math.max(0,this.readyAt-this.lt)+(d<2.6?d/4.5:.16+this.travel(h.st,d,front(k,h.x,h.z)));const m=r.tr-tb-(r.force?0:.18);O.push({k,m,r,tb,p:clamp(.5+m/.5,0,1)})}return O}
  targetAt(k){ // k루에서 잡을 수 있는 주자
    for(const r of this.runners){if(r.out||r.home||r.rd)continue;
      if(r.b+1===k&&r.to>r.b&&(r.moving||r.delay>0||r.d<=0))return {r,tr:Math.max(0,r.delay||0)+this.timeTo(r),force:r.forced};
      if(r.back&&r.b===k&&r.must)return {r,tr:r.d/this.vOf(r),force:true,ret:true}}
    return null}
  /** 상대 수비의 눈대중(초). 어려운 상대일수록 실제와 거의 같음 */
  /** 첫 두 시즌에는 우리가 칠 때 상대 수비가 늦게 움직이고, 빈 곳이 자주 생김. 0~1 */
  get dzU(){return this.isUs()?this.dz||0:0}
  get ed(){return this.ez+this.dzU*.20}
  misjudge(){return (R()+R()-1)*(1-this.book)*3.4}
  /** 앞 주자를 잡을 수 없으면, 뛰고 있는 다른 주자 앞 베이스로 던져 가둠. 가둘 베이스를 돌려줌 */
  trapAt(exact){if(this.caught&&!this.runners.some(r=>!r.out&&!r.home&&!r.must&&r.to>r.b)||this.scenario||this.last&&!this.three&&!this.br.out)return null;
    const M=this.runners.filter(r=>!r.out&&!r.home&&!r.rd&&(r.to>r.b&&(r.moving||r.d>0)||r.back&&r.d>3)).sort((a,b)=>b.b*L14+b.d-a.b*L14-a.d);if(!M.length)return null;const e=()=>exact?0:this.misjudge(),A=this.options(),ld=M[0],lo=A.find(o=>o.r.r===ld);
    if(lo&&lo.m+e()>-.05)return null;   // 앞 주자를 잡을 만함
    const h=this.holder,C=[];for(const r of M){if(r.forced||r.must||r.b<1||r.b>3||r===ld&&lo&&!r.back)continue;const k=r.back?r.b:r.b+1,o=A.find(o=>o.r.r===r&&o.k===k);let m;if(o)m=o.m;else{const d=Math.hypot(BASE[k][0]-h.x,BASE[k][1]-h.z);m=(r.back?r.d:L14-r.d)/this.vOf(r)-Math.max(0,this.readyAt-this.lt)-.16-this.travel(h.st,d,front(k,h.x,h.z))-.18}
      const at=r.back?r.d-this.vOf(r)*.5:r.d+this.vOf(r)*.5;if(at>.8&&at<L14-1.4&&m+e()>.05)C.push({k,m,r})}
    if(!C.length)return null;C.sort((a,b)=>b.m-a.m);return C[0]}
  aiThrow(){ // 상대 수비의 판단
    {const t=this.trapAt();if(t){this.dirSel=t.k;this.auto2=true;this.look=false;if(!this.fast&&this.trapT!==t.r){this.trapT=t.r;this.ui.toast(`상대가 앞 주자 대신 ${t.r.b}루에서 뛴 주자를 가두려고 해요!`,'warn')}return}}
    const v={4:4,3:2.3,2:2.0,1:1.8};const O=this.options().filter(o=>o.p>.12);let k=null;if(this.three&&this.outs===2&&O.length&&R()<this.book+.1){O.sort((a,b)=>b.p-a.p);this.dirSel=O[0].k;this.auto2=true;return}if(this.last&&R()<this.book+.1&&(this.caught||O.some(o=>o.k===1&&o.p>.25))){this.dirSel=this.caught?null:1;this.auto2=!this.caught;return}
    if(O.length){O.forEach(o=>o.s=o.p*v[o.k]+(o.k!==1&&o.r.force&&o.p>.6&&O.some(q=>q.k===1)?.5:0));O.sort((a,b)=>b.s-a.s);k=R()<this.book?O[0].k:O[R()*O.length|0].k}
    else{const lead=this.runners.filter(r=>!r.out&&!r.home&&r.to>r.b).sort((a,b)=>b.b-a.b)[0];if(Math.hypot(this.holder.x,this.holder.z)>20)k=lead?Math.min(4,lead.b+1):2;else if(R()>this.book&&lead)k=lead.b+1}
    this.dirSel=k;this.auto2=true;{const o=O.find(o=>o.k===k);this.look=!!(o&&(k===1||k===2)&&this.lookable(k)&&o.m>f.look(this.holder.st[ST.rea])+.06&&R()<this.book)}}
  choose(k){ // 학생: 공을 보낼 방향
    if(this.phase!=='live'||this.isUs()||this.dead)return;this.dirSel=k;if(this.firstTo===null&&!this.throws.length)this.wantTo=k;this.ui.defend(this,'set',k);this.snd.tick()}
  heldStep(dt){
    const h=this.holder;if(this.walk){const d=Math.hypot(this.walk[0]-h.x,this.walk[1]-h.z);if(d<.35){const k=this.walkTo;this.walk=null;this.arrive(k,h,true)}return}
    if(this.lt<this.readyAt)return;
    if(this.lookQ){const Q=this.lookQ;if(!Q.b&&this.lt>Q.t-.16){Q.b=1;h.c.play('ready',{fade:.12})}if(this.lt<Q.t)return;this.lookQ=null;return this.throwTo(Q.k)}
    const k=this.dirSel;if(k){this.dirSel=null;this.asked=false;this.hm=0;return this.throwTo(k)}
    if(this.hm&&this.homeNext(h))return;
    if(!this.isUs()){ // 고르기를 기다림
      const mov=this.runners.some(r=>!r.out&&!r.home&&(r.to>r.b||r.back));if(mov&&!this.asked){this.asked=true;this.askT=0;this.ui.defend(this,'ask')}
      if(this.asked){this.askT+=dt/Math.max(.05,this.slow);if(this.askT>3.4+(this.perk.calm?2:0)){this.asked=false;this.noThrow=true}}
      if(!mov)this.noThrow=true}
    else if(this.auto2){this.auto2=false}
    else if(this.lt>(this.thk||0)&&!this.rd&&!this.dead){this.thk=this.lt+.35;const t=this.trapAt();if(t){this.dirSel=t.k;this.auto2=true}}
  }
  /** 본루수가 홈에서 공을 받은 뒤: 서 있지 않고 곧바로 다음 주자를 봄. 잡을 만하면 던지고, 모두 베이스에 붙어 있으면 견제 동작 */
  homeNext(h){if(this.scenario||this.dead||this.rd||this.tagW||this.last&&!this.three){this.hm=0;return false}
    const L=this.runners.filter(r=>!r.out&&!r.home&&!r.rd),J=this.cutIQ(h),us=!this.isUs(),T=j=>.16+this.travel(h.st,Math.hypot(BASE[j][0]-h.x,BASE[j][1]-h.z)),ok=j=>this.cover[j]&&this.cover[j]!==h,go=(j,m)=>{this.hm=0;this.hmN=(this.hmN||0)+1;this.log.hm=(this.log.hm||0)+1;this.look=false;this.asked=false;this.ui.toast(`${us?'본루수가':'상대 본루수가'} 곧바로 ${BN[j]}로 ${m}`,us?'good':'warn');if(us)this.ui.auto('본루수 바로 송구',h.q.p.n);this.forceThrow=true;this.throwTo(j);this.forceThrow=false;return true};
    const c=L.find(r=>r.b===3&&r.to===4&&r.moving&&!r.back);if(c){if(this.timeTo(c)<1.05){this.hm=0;this.throwTo(4);return true}return false}   // 홈으로 오는 주자는 기다렸다 태그
    if((this.hmN||0)<3){const C=[];for(const j of [1,2,3]){if(!ok(j))continue;const t=this.targetAt(j),e=(R()+R()-1)*(1-J)*.8;if(t)C.push({j,p:this.cutP(t,T(j),h,j,e)+j*.01,m:'던져요!'});
        const r=L.find(r=>r.b===j&&(r.back||r.to===r.b)&&r.d>1);if(r)C.push({j,p:clamp(.18+(r.d/this.vOf(r)-T(j)+e)*.9,.05,.8),m:'견제해요!'})}
      C.sort((a,b)=>b.p-a.p);if(C[0]&&C[0].p>=.12)return go(C[0].j,C[0].m);
      const r=L.filter(r=>r.to>r.b&&r.moving&&r.b<3&&ok(r.b+1)).sort((a,b)=>b.b-a.b)[0];if(r)return go(r.b+1,'던져 더 못 가게 막아요!')}   // 늦었어도 다음 베이스를 막음
    this.hm=0;const r=L.filter(r=>r.b>=1).sort((a,b)=>b.b-a.b)[0];if(r&&h.busy<.15){const [x,z]=this.runnerXZ(r);h.c.g.rotation.y=Math.atan2(x-h.x,z-h.z);h.c.play('throw',{fade:.08,force:true,speed:.85});h.busy=.55;r.look=true;this.log.hl=(this.log.hl||0)+1;if(us)this.ui.auto('주자 견제',h.q.p.n)}
    return false}
  throwTo(k){
    const h=this.holder,b=BASE[k],d=Math.hypot(b[0]-h.x,b[1]-h.z);
    if(this.look&&!this.looked){const r=this.lookable(k);if(r){this.looked=true;this.log.look++;const T=f.look((h.st[ST.rea]+h.st[ST.foc])/2),[x,z]=this.runnerXZ(r);h.c.g.rotation.y=Math.atan2(x-h.x,z-h.z);h.c.play('throw',{fade:.08,force:true,speed:.75});h.busy=T;r.look=true;if(r.d>.1)r.back=true;this.lookQ={k,t:this.lt+T};if(!this.isUs())this.ui.auto('견제 후 송구',h.q.p.n);return}}
    if(!this.scenario||this.n>1)this.backBase(k,h);const o=this.options().find(o=>o.k===k);
    if(this.firstTo===null){this.firstTo=k;if(!this.isUs())this.ui.defend(this,'set',k)}
    this.throws.push(k);
    if(d<3.4){this.walk=[b[0]*.985,b[1]+.12];this.walkTo=k;h.busy=0;if(this.first2===undefined&&!this.isUs())this.ui.auto('직접 밟기',h.q.p.n);return}
    if(!this.isUs()&&!this.scenario&&!this.trapped&&o&&o.p<.04&&!this.forceThrow){const t=this.trapAt(true);if(t&&t.k!==k){this.trapped=true;this.throws.pop();this.ui.toast(`앞 주자는 늦었어요. ${t.r.b}루에서 뛴 주자를 가둬요!`,'warn');this.ui.auto('뛰는 주자 가두기',h.q.p.n);return this.throwTo(t.k)}}
    const rcv=this.cover[k]===h||!this.cover[k]?this.F.filter(q=>q!==h).sort((a,c)=>Math.hypot(a.x-b[0],a.z-b[1])-Math.hypot(c.x-b[0],c.z-b[1]))[0]:this.cover[k];
    const mv=o&&o.m<.1&&d<16&&h.x!==undefined&&this.lt-this.gT<1;const near=d<6.5;const pivot=this.playOuts>0&&this.throws.length>1;const cl=near?'toss':pivot?'pivot':mv?'throw_run':'throw';
    if(!this.isUs()&&this.throws.length===1&&(near||mv))this.ui.auto(near?'짧은 토스':'달려가며 던지기',h.q.p.n);if(!this.isUs()&&pivot)this.ui.auto('더블플레이 회전 송구',h.q.p.n);
    h.c.g.rotation.y=Math.atan2(b[0]-h.x,b[1]-h.z);const fr=front(k,h.x,h.z)&&!near,qk=(fr?1.45:d<=INF?1.35:1)*clamp(1+(hands(h.st)-50)*.008,.92,1.4);h.c.play(cl,{fade:.07,force:true,speed:qk});h.busy=clipLen(cl)/qk-.2;const rel={throw:.30,toss:.26,throw_run:.22,pivot:.29}[cl]/qk;
    let thr=h.st[ST.thr];if(this.has(h.q,'번개 송구')&&this.once.b!==this.inn+'/'+this.half){this.once.b=this.inn+'/'+this.half;thr+=12;this.skill(h.q,'번개 송구')}if(this.throws.length>1&&(this.has(h.q,'한 번에 둘')||this.has(h.q,'쌍둥이 송구')||this.has(h.q,'이어 던지기'))){thr+=8;this.skill(h.q,h.q.p.sk)}let v=f.throwV(thr)*(near?.92:fr?OFQ:d<=INF?QK:1);if(k===1&&rcv&&this.has(rcv.q,'쭉 뻗기'))v*=1.06;if(k===4&&rcv&&this.has(rcv.q,'홈 지킴이'))v*=1.07;let wild=f.wild(h.st[ST.tac])*(cl==='throw_run'?1.1:near?.15:d>24?.5+.3*d/f.reach(thr):.55)*(rcv?1.25-rcv.st[ST.cat]*.005:1);if(k===1&&!this.scenario)wild+=press(this.bq.st,h.st).fast*.7;if(this.scenario||this.noWild)wild=0;if(rcv&&this.has(rcv.q,'우루크의 성벽'))wild/=2;if(this.wildUp&&this.isUs())wild+=.05;
    let T=d/v,legs=null;h.last=k;
    // 어깨가 닿으면 한 번에, 멀면 중계, 중계 선수가 없으면 땅에 튀겨서
    const far=d-f.reach(thr),us=!this.isUs();if(d>24&&far<=0){if(us)this.ui.auto(k===4?'강한 어깨, 홈까지 한 번에':'한 번에 길게 던지기',h.q.p.n)}
    else if(d>24&&!(this.relay&&this.relay!==h&&d/v+f.relay(this.link(this.relay))<T*1.1+.12+far*.06)){T=T*1.1+.12+far*.06;if(us)this.ui.auto('바운드 송구',h.q.p.n)}
    const pen=near||this.scenario||this.noWild?0:clamp((Math.abs(R()+R()+R()-1.5)*2*f.spread(h.st[ST.tac])*Math.min(2,d/16)-.5)*.34*(1.25-(rcv?rcv.st[ST.cat]:50)*.005),0,.55);
    if(d>24&&far>0&&T===d/v&&this.relay&&this.relay!==h){const m=[lerp(h.x,b[0],.5),lerp(h.z,b[1],.5)];legs=[m,this.relay];{const q=this.relay,k=Math.min(1,3.2/(Math.hypot(m[0]-q.x,m[1]-q.z)||1));q.bx=q.x+(m[0]-q.x)*k;q.bz=q.z+(m[1]-q.z)*k;q.fast=true}if(!this.isUs())this.ui.auto('중계 플레이',this.relay.q.p.n)}
    this.ball={mode:'windup',at:this.lt+rel*.7,k,rcv,T,legs,wild:R()<wild,d,v,pen,thr};if(this.ball.wild&&rcv&&this.has(rcv.q,'달빛 그물')&&!this.once.net){this.once.net=1;this.ball.wild=false;this.skill(rcv.q,'달빛 그물')}
  }
  launch(){const B=this.ball,h=this.holder,p=h.c.wpos('S_ball');this.snd.whoosh();const tgt=B.legs?[this.relay.bx??this.relay.x,this.relay.bz??this.relay.z]:[BASE[B.k][0],BASE[B.k][1]];const d=Math.hypot(tgt[0]-p.x,tgt[1]-p.z);
    const cv=B.legs?this.relay:B.rcv,late=cv?Math.max(0,Math.hypot(cv.x-tgt[0],cv.z-tgt[1])-.7)/(f.run(cv.st[ST.spd])*RUNK):0;this.holder=null;this.ball={mode:'throw',p0:p.clone(),p1:new V3(tgt[0],1.0,tgt[1]),t0:this.lt,t1:this.lt+Math.max(B.legs?d/B.v:B.T,late+.05)+(B.legs?0:B.pen||0),pen:B.pen,to:B.k,rcv:B.rcv,thr:h,relay:!!B.legs,wild:B.wild,arc:.35+d*.035,v:B.v};
    if(B.legs)this.relay.needRecv={t:this.ball.t1-.18,cl:'receive'};if(!B.legs&&B.rcv){const near=this.targetAt(B.k);const fc=B.k===1&&near&&near.force,u=B.pen>.08?R()*.30:.30+R(),cl=fc?(u<.16?'stretch_low':u<.30?'stretch_high':'stretch'):'receive';B.rcv.needRecv={t:this.ball.t1-(fc?.24:.16),cl}}
    this.breakOn(B.k);
  }
  arrive(k,q,stepped){
    this.holder=q;this.ball={mode:'held'};this.gT=this.lt;this.readyAt=this.lt+f.pivot(this.link(q))*.8+f.gather(hands(q.st))*.14;this.noThrow=false;
    let got=false;for(let pass=0;pass<2&&!got;pass++){
      const o=this.targetAt(k);if(!o)break;const {r}=o;
      if(o.force){this.close=Math.abs(o.tr);this.out(r,o.ret?'귀루 전에 공이 먼저 도착':k===1&&r.batter?'1루 포스 아웃':BN[k]+' 포스 아웃');got=true}
      else if(o.tr>.12&&(o.tr<.34||!this.canRd(r,k,q))&&o.tr<1.15){this.tagW={r,k,q,t:this.lt+Math.max(.05,o.tr-.22)};break}
      else if(o.tr>=.34){if(this.canRd(r,k,q))this.startRd(r,k,q);else{r.to=r.b;r.back=true}break}else break;
    }
    if(!got&&!this.tagW&&!this.rd){const r=this.runners.find(r=>!r.out&&!r.home&&!r.batter&&!r.must&&r.back&&r.b===k&&r.d>2.2);if(r&&this.canRd(r,k+1,q))this.startRd(r,k,q)}
    if(!got&&!this.tagW&&!this.rd){const s=this.runners.find(r=>!r.out&&!r.home&&r.b===k&&this.lt-(r.arr||-9)<.6);if(s||k===4){this.call('세이프!','ump_safe');this.ui.tag('세이프',s||{q:{c:q.c}})}}
    if(got&&this.playOuts===2){this.log.dp++;this.ui.toast('더블플레이! 두 명을 한 번에 잡았어요!',this.isUs()?'bad':'good');this.snd.cheer(1)}
    if(this.rd){this.asked=false;return}
    if(k===4)this.hm=1;
    if(this.isUs())this.aiThrow();else{this.asked=false}
  }
  ballStep(dt){
    const B=this.ball,m=this.ballM;if(!B)return;
    if(B.mode==='path'){B.i+=dt*60;const P=this.fl.P,i=Math.min(P.length-1,B.i|0),a=P[i],b=P[Math.min(P.length-1,i+1)],t=B.i-i;m.position.set(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t));m.rotation.x-=dt*14;m.visible=true;if(this.phase==='live'&&this.pr&&!this.pr.miss){const L=this.pr.h.t-this.lt;if(L<.2&&!(this.pr.att&&!this.pr.att.ok))m.position.lerp(this.pr.q.c.wpos('S_gloveball',this._g||(this._g=new V3())),clamp(1-L/.2,0,1)**1.5)}
      if(this.phase!=='live')return;
      if(this.fl.wall&&i>=this.fl.wall&&!B.wl){B.wl=1;const w=P[Math.min(this.fl.wall,P.length-1)];this.snd.thud();this.fx.sprite('ring',new V3(...w),1.7,.32,{a:.8,c:'#ffffff'});this.fx.bits(10,new V3(...w),['#ffffff','#ffd23f','#c9d4ea'],{s:2,up:1.6,d:.5});const live=!this.pr||this.pr.h.i>this.fl.wall;if(live){this.ui.toast(this.isUs()?'담장을 맞고 튀어나왔어요! 계속 달려요!':'담장을 맞고 튀어나왔어요! 튕긴 공을 잡아요!',this.isUs()?'good':'warn');this.stadium.crowd.hype=1}}
      if(this.fl.land>0&&i>=this.fl.land&&!B.l){B.l=1;if(!this.fast&&this.ff&&this.ff.fair&&!this.fl.hr&&!this.fl.gd&&Math.hypot(a[0],a[2])>16&&Math.abs(Math.atan2(a[0],-a[2]))>.66)this.call('페어!','ump_safe');if(this.att&&!this.att.used&&!this.att.gnd)this.attDrop();this.snd.thud(.3);this.puff(a[0],a[2],3)}
      if(i>1&&i<P.length-1&&i!==B.bi&&P[i][1]<.35&&P[i-1][1]>P[i][1]&&P[i+1][1]>P[i][1]){B.bi=i;const s=Math.hypot(a[0],a[2]),h2=Math.hypot(a[0],a[2]+14);this.fx.bounce(a[0],a[2],h2<17&&!(Math.abs(a[0])+Math.abs(a[2]+9.9)<8)||this.stadium.park&&this.stadium.park.allDirt&&s<27,clamp((P[i+1][1]-P[i][1])*9,.2,1))}
      if(this.pr&&this.lt>=this.pr.h.t)return this.gather();
      if(!this.pr&&i>=Math.min(P.length-1,this.fl.hr||this.fl.gd?this.ff.i+20:P.length-1))return this.overFence();
      if(this.ff&&!this.ff.fair&&i>=this.ff.i&&!(this.pr&&this.pr.h.air&&this.pr.h.i>i-1&&this.fl.land>i))if(!(this.pr&&this.pr.h.air))return this.foul();
    }else if(B.mode==='loose'){const t=clamp((this.lt-B.t0)/(B.T||.5),0,1);m.position.set(lerp(B.x0,B.x1,t),.06+Math.sin(t*Math.PI)*.35,lerp(B.z0,B.z1,t));if(this.lt>=this.pr.h.t)this.gather()}
    else if(B.mode==='held'||B.mode==='windup'){const h=this.holder;if(h){h.c.wpos(B.mode==='windup'&&this.lt>B.at-.16?'S_ball':'S_gloveball',m.position)}if(B.mode==='windup'&&this.lt>=B.at)this.launch()}
    else if(B.mode==='throw'){if(this.lt<B.t0&&B.from){   // 중계: 글러브로 받고, 손으로 옮겨 쥐면서 몸을 돌려 던짐
        this.recut(B);const q=B.from,k=clamp(1-(B.t0-this.lt)/B.w,0,1),G=q.c.wpos('S_gloveball',this._g||(this._g=new V3())),b=BASE[B.to];q.c.face2(b[0]-q.x,b[1]-q.z,Math.min(1,dt*(6+k*14)));if(k>.22&&!B.thw){B.thw=1;q.c.play('throw',{fade:.10,force:true,speed:clamp(.30/Math.max(.08,B.t0-this.lt),.8,1.9)});q.busy=.45}
        q.c.wpos('S_ball',B.p0);const u=clamp((k-.18)/.42,0,1),e=u*u*(3-2*u);if(!B.k0)B.k0=m.position.clone();m.position.lerpVectors(k<.14?B.k0.lerp(G,.5):G,B.p0,e);return}const RV=B.relay?this.relay:B.rcv;if(!B.wild&&RV&&Math.hypot(RV.x-B.p1.x,RV.z-B.p1.z)<1.6){const u=clamp((this.lt-B.t0)/(B.t1-B.t0),0,1);if(u>.5)B.p1.lerp(RV.c.wpos('S_gloveball',this._g||(this._g=new V3())),Math.min(1,dt*(6+(u-.5)*30)))}const t=clamp((this.lt-B.t0)/(B.t1-B.t0),0,1);m.position.lerpVectors(B.p0,B.p1,t);m.position.y+=Math.sin(t*Math.PI)*B.arc;m.rotation.x-=dt*18;
      if(this.airCut(B,m.position)){this.relay.c.play('receive',{fade:.05,force:true});this.log.air=(this.log.air||0)+1;B.relay=true;B.p1.copy(m.position);B.t1=this.lt;if(B.rcv)B.rcv.needRecv=null;return}
      if(RV&&RV.needRecv&&this.lt>=RV.needRecv.t){const q=RV;q.c.face2(B.p0.x-q.x,B.p0.z-q.z);q.c.play(q.needRecv.cl,{fade:.08,force:true});q.busy=q.needRecv.cl!=='receive'?.62:.4;q.needRecv=null}
      if(t>=1){this.snd.catch();if(!B.wild)this.fx.catch(m.position,false);
        if(B.wild){return this.overthrow(B)}
        if(B.pen>.14&&!B.relay&&!this.isUs())this.ui.auto('빗나간 공 뻗어 잡기',B.rcv.q.p.n);
        if(B.relay){const q=this.relay;B.cut0=B.to;this.box.touch(q);const ch=this.cutPlay(q,B.to);if(ch!==B.to){B.to=ch;B.rcv=this.cover[ch]&&this.cover[ch]!==q?this.cover[ch]:B.rcv}q.busy=.5;const p=m.position.clone(),d=Math.hypot(BASE[B.to][0]-q.x,BASE[B.to][1]-q.z);const L=this.link(q),w=Math.max(.22,f.relay(L)),o=Math.max(0,d-f.reach(q.st[ST.thr]));const wild=!this.scenario&&!this.noWild&&R()<f.wild(q.st[ST.tac])*.45,pen=clamp((Math.abs(R()+R()+R()-1.5)*2*f.spread(q.st[ST.tac])*Math.min(1.6,d/16)-.5)*.34,0,.5);this.ball={mode:'throw',w,p0:p,p1:new V3(BASE[B.to][0],1,BASE[B.to][1]),t0:this.lt+w,t1:this.lt+w+d/f.throwV(q.st[ST.thr])+o*.06+pen,to:B.to,from:q,thr:q,rcv:B.rcv,relay:false,wild,pen,arc:.35+d*.035,cut:B.cut0||B.to};if(L>62&&!this.isUs())this.ui.auto('번개 같은 중계',q.q.p.n);if(this.scenario||this.last&&!this.three)this.backBase(B.to,q);return}
        this.arrive(B.to,B.rcv)}}
    else if(B.mode==='rd'){const t=clamp((this.lt-B.t0)/(B.t1-B.t0),0,1);B.p1.copy(B.rcv.c.wpos('S_gloveball',this._g||(this._g=new V3())));m.position.lerpVectors(B.p0,B.p1,t);m.position.y+=Math.sin(t*Math.PI)*B.arc;m.rotation.x-=dt*18}
    else if(B.mode==='wild'){const t=(this.lt-B.t0);m.position.set(B.x+B.vx*t,Math.max(.06,1-t*1.8),B.z+B.vz*t)}
  }
  overthrow(B){const b=BASE[B.to],l=Math.hypot(b[0]-B.p0.x,b[1]-B.p0.z)||1;this.overthrown=true;this.box.err(B.thr,B.to===1&&this.br.b===0);this.err=(this.err||0)+1;this.holder=null;B.rcv.c.play('jump',{fade:.06,force:true});B.rcv.busy=.8;
    {const ux=(b[0]-B.p0.x)/l,uz=(b[1]-B.p0.z)/l;let best=null;for(const q of this.F)if(q!==B.rcv&&(q.role==='sup'||q.role==='back'))for(let s=2;s<=9;s+=.7){const x=b[0]+ux*s,z=b[1]+uz*s,t=s/7.5,g=Math.max(0,Math.hypot(q.x-x,q.z-z)-.7)/(f.run(q.st[ST.spd])*RUNK);if(g<=t+.18){if(!best||s<best.s)best={q,s,x,z,t};break}}
      if(best){this.overthrown=false;for(const q of this.F)if(q!==best.q&&q.role==='sup')q.role='back';const T=best.t+.1;this.fl={P:[[b[0],.6,b[1]],[best.x,.05,best.z]],land:0};best.q.role='ball';this.pr={q:best.q,h:{i:1,t:this.lt+T,kind:'loose',m:1,air:false,x:best.x,y:.05,z:best.z,d:1}};this.ball={mode:'loose',x0:b[0],z0:b[1],x1:best.x,z1:best.z,t0:this.lt,T};this.log.bk++;
        this.ui.toast(`송구가 빠졌지만 ${best.q.q.p.n} 선수가 백업! 더 못 가게 막았어요.`,this.isUs()?'warn':'good');if(!this.isUs()){this.ui.auto('백업 플레이',best.q.q.p.n);this.addCheer(10)}this.reRun();return}}
    this.ball={mode:'wild',t0:this.lt,x:b[0],z:b[1],vx:(b[0]-B.p0.x)/l*8,vz:(b[1]-B.p0.z)/l*8};
    this.ui.toast('악송구! 공이 경기장 밖으로 나갔어요. 원칙상 한 베이스씩 더 가요.',this.isUs()?'good':'bad');this.snd.whistle();if(!this.fast)setTimeout(()=>this.snd.say('정지!'),450);this.phaseAward(1)}
  phaseAward(n){for(const r of this.runners){if(r.out||r.home)continue;const at=r.b;r.award=true;r.forced=false;r.back=false;r.to=Math.min(4,(r.d<=0&&r.b===0?0:at)+n);if(r.batter&&r.b===0)r.to=1;r.lead=0;r.delay=0}this.awarding=true;this.dead=false}
  overFence(){if(this.fenced)return;this.fenced=true;if(!this.ff.fair)return this.foul();
    if(this.early1)return this.earlyStrike();
    if(this.fl.hr){this.log.hr+=this.isUs()?1:0;this.call('홈런!','ump_safe');this.fx.homer(this.ballM.position);this.stadium.celebrate&&this.stadium.celebrate();this.ui.toast('담장을 바로 넘겼어요. 홈런!',this.isUs()?'good':'bad');this.snd.cheer(1);this.stadium.crowd.hype=1;for(const r of this.runners){r.to=4;r.award=true}this.awardTo=4}
    else{this.call('2루타!','ump_safe');this.ui.toast('땅에 튄 뒤 담장을 넘어 2루타로 처리해요.','info');for(const r of this.runners){r.to=Math.min(4,r.batter?2:r.from+2);r.award=true}this.awardTo=0}
    this.awarding=true;this.ball={mode:'gone'};this.ballM.visible=false;if(this.fl.hr)this.hrStart()}
  tagStep(){if(this.tagW&&this.lt>=this.tagW.t){const {r,k,q}=this.tagW;this.tagW=null;if(r.out||r.home)return;const [x,z]=this.runnerXZ(r);q.c.face2(x-q.x,z-q.z);q.c.play('tag',{fade:.06,force:true});q.busy=.55;if(!this.isUs())this.ui.auto('태그',q.q.p.n);this.out(r,'태그 아웃')}}
  liveStep(dt){
    this.lt+=dt;if(this.tr)return this.hrStep(dt);if(this.third){this.ballStep(dt);if(this.phase!=='live')return;for(const r of this.runners)if(!r.out&&!r.home)r.q.c.play('ready');this.settle+=dt;if(this.settle>.7)this.finishPlay();return}this.runnersStep(dt);this.ballStep(dt);if(this.phase!=='live')return;this.tagStep();
    if(this.rd)this.rdStep(dt);else if(this.ball.mode==='held')this.heldStep(dt);
    // 시간 도움
    if(this.camQ&&(!this.att||this.lt>this.att.t+.45)){this.camQ=0;if(this.ball.mode!=='throw')this.camLive()}
    const ph=this.pr&&this.pr.h,sl=!this.calm&&!this.fast&&ph&&this.ball.mode==='path'&&(['slide','jump','over'].includes(ph.kind)||ph.air&&this.isFly)&&ph.t-this.lt<.20;const ask=this.slowPick&&!this.isUs()&&this.asked&&this.ball.mode==='held';this.slow=this.attSlow()?lerp(this.slow,.40,.4):this.isUs()||this.slowPick?lerp(this.slow,ask?.10:sl?.42:1,.25):1;   // 수비 때는 고르는 동안에도 원래 속도. 선생님이 켠 때만 느린 화면
    // 안쪽 규칙: 주자가 공보다 먼저 갔는지
    const mv=this.runners.some(r=>!r.out&&!r.home&&(r.moving||r.to>r.b||r.back||r.d<0||r.over>0));
    const done=!this.rd&&(this.ball.mode==='held'&&!this.walk&&!this.tagW&&!this.lookQ&&(this.noThrow||!mv||this.isUs()&&!this.auto2&&!this.dirSel))||this.awarding||this.ball.mode==='gone';
    if(done&&!mv)this.settle+=dt;else if(done&&this.lt>4&&this.ball.mode==='held'&&!this.isUs()&&this.noThrow)this.settle+=dt*.5;
    if(this.settle>.55||this.lt>(this.rd?26:19))this.finishPlay();
  }
  finishSoon(){this.settle=.6}
  /** 플레이가 멈춘 동안의 공: 글러브를 따라가거나, 땅에 내려앉거나, 티로 돌아감 */
  restBall(dt){const B=this.ball,m=this.ballM;if(!B||B.mode==='tee')return;
    if(B.mode==='return'){B.t+=dt;const k=clamp((B.t-.2)/B.T,0,1);if(B.t<.2&&B.q){B.q.c.wpos('S_ball',B.p0);m.position.copy(B.p0)}else{m.position.lerpVectors(B.p0,B.p1,k);m.position.y+=Math.sin(k*Math.PI)*B.arc;m.rotation.x-=dt*10}return}
    if(B.mode==='held'||B.mode==='windup'){const q=this.holder||this.keep;if(q&&q.c.g.visible){this.keep=q;q.c.wpos('S_gloveball',m.position)}else m.visible=false;return}
    if(B.mode==='throw'){B.rt=(B.rt??this.lt)+dt;const g=B.rcv,k=clamp((B.rt-B.t0)/(B.t1-B.t0),0,1);if(g)g.c.wpos('S_gloveball',B.p1);m.position.lerpVectors(B.p0,B.p1,k);m.position.y+=Math.sin(k*Math.PI)*B.arc;if(k>=1&&g){this.keep=g;this.ball={mode:'held'}}return}
    if(B.mode==='gone'){m.visible=false;return}
    if(m.position.y>.065){B.vy=(B.vy||0)-9.8*dt;m.position.y=Math.max(.06,m.position.y+B.vy*dt)}}
  returnBall(){ // 가진 야수가 티로 돌려줌
    const q=this.holder||this.keep,m=this.ballM;if(!q||!m.visible||!q.c.g.visible||!this.ball||!['held','windup','throw'].includes(this.ball.mode)){this.ball={mode:'tee'};m.visible=true;m.position.set(0,.74,.75);return .1}
    const d=Math.hypot(q.x,q.z-.75);q.fc=[-q.x,.75-q.z];q.c.play(d<9?'toss':'throw',{fade:.12,force:true,speed:1.3});q.busy=.7;this.ball={mode:'return',t:0,q,p0:m.position.clone(),p1:new V3(0,.74,.75),arc:.5+d*.09,T:clamp(d/26,.3,.85)};return .25+this.ball.T}
  // ---------- 정리
  finishPlay(){
    if(this.phase!=='live')return;const live=this.tr?this.tr.n:0;this.hrEnd();if(this.rd)this.endRd('stop');this.phase='x';this.slow=1;this.dead=true;this.ui.running(this,false);this.ui.defend(this,null);this.order1=null;
    let runs=this.runEv.length,voided=false;
    const brOut=this.br.out;
    if(this.third){const n=runs;runs=this.third.force?0:Math.min(runs,this.third.n);voided=n>runs;this.third=null;this.runners=this.runners.filter(r=>!r.out&&!r.home).map(r=>({q:r.q,b:clamp(r.b,1,3)}));if(voided)this.ui.toast('세 번째 아웃이 먼저라서 들어온 점수는 무효예요.',this.isUs()?'bad':'good')}
    else if(this.last&&brOut&&(runs>0||this.runners.some(r=>!r.batter&&r.b!==r.from))){voided=runs>0;runs=0;
      this.runners=this.snap.map(s=>({q:s.q,b:s.b}));if(voided)this.ui.toast('마지막 타자가 1루 전에 아웃! 들어온 점수는 무효예요.',this.isUs()?'bad':'good')}
    else this.runners=this.runners.filter(r=>!r.out&&!r.home).map(r=>({q:r.q,b:clamp(r.d>7&&r.to>r.b?r.b+1:r.b,1,3)}));
    // 같은 베이스 겹침 방지
    this.runners.sort((a,b)=>b.b-a.b);const seen=new Set();for(const r of this.runners){while(seen.has(r.b)&&r.b>1)r.b--;seen.add(r.b)}
    this.runs+=runs;this.score[this.bat][this.inn]+=runs;
    if(!this.practice)this.box.play(res0(this,runs,voided));if(this.isUs()){if(!brOut)this.log.hits++;this.addCheer(brOut?6:16);if(this.cheerN>0){this.cheerN--;this.ui.cheer&&this.ui.cheer(this)}}else{this.log.outs+=this.playOuts||0;this.addCheer((this.playOuts||0)*14);if(this.defNow)this.defNow=false;else if(this.defN>0){this.defN--;if(!this.defN)this.ui.toast('수비 응원 효과가 끝났어요.','info')}this.ui.cheer&&this.ui.cheer(this)}this.beat=this.bq.p.sk==='신나는 박자'?{side:this.bat,q:this.bq}:null;
    const res={runs,outs:this.playOuts||0,brOut,voided,base:this.br.home?4:this.br.b,hr:this.fl.hr};this.result=res;
    if(!this.isUs()&&runs===0&&(this.playOuts||0)>0)this.snd.cheer(.7);
    if(this.isUs()&&runs>0&&!live)this.ui.score(runs);
    this.keepNow(1);this.hud();this.ui.playEnd&&this.ui.playEnd(this,res);
    const lie=this.holder?upLeft(this.holder):0;if(res.outs>0&&this.holder&&this.holder.c.g.visible&&this.ball&&this.ball.mode==='held'){const h=this.holder,ok=()=>{if(this.phase!=='x'||this.ball.mode!=='held'||!h.c.g.visible)return;h.c.play('thumbs',{fade:.18,force:true});h.busy=1};h.c.express('joy',1.6+lie);if(lie>0&&!this.fast)this.wait(lie+.05,ok);else ok()}
    const go=()=>this.settleBatter(res);
    if(!this.noRec&&!this.isUs()&&this.type!==undefined&&this.gx!==undefined&&!this.fl.hr&&!this.fl.gd&&!this.early1){
      const rec=recommend(this.db,this.startBases,this.type,this.last,this.three?this.outs-(this.playOuts||0):0);const c=this.wantTo??this.firstTo??null;
      const none=!this.snap.length&&this.type===3;const hit=rec.to.length?c===rec.to[0]:!c;const hold=!c&&runs===0&&!this.runners.some(r=>r.b>((this.snap.find(s=>s.q===r.q)||{b:1}).b));const alt=!hit&&((rec.alt||[]).includes(c)||(this.playOuts||0)>(rec.type===3?1:0)||hold);if(none){this.wait(this.fast?.1:1.1+lie,go);return}
      const gr=hit?2:alt?1:0;this.log.rec[1]++;if(hit)this.log.rec[0]++;this.keepNow(1);
      const data={rec,choice:c,grade:gr,move:this.move,outs:this.playOuts||0,res,x:this.gx,z:this.gz};
      if(this.ui.recommend(this,data,go))return;
    }
    this.wait(this.fast?.1:1.15+lie,go);
  }
  drawRec(d){ // 추천은 노란 선, 내 선택은 흰 점선
    this.lines.clear();const pts=(a,b,h)=>Array.from({length:15},(_,i)=>{const t=i/14;return new V3(lerp(a[0],b[0],t),.25+Math.sin(t*Math.PI)*h,lerp(a[1],b[1],t))});
    const tube=(p,r,c)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),24,r,8),new THREE.MeshBasicMaterial({color:c}));this.lines.add(m)};const cone=(a,b,c)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.42,.95,16),new THREE.MeshBasicMaterial({color:c}));const v=new V3(b[0]-a[0],-.6,b[1]-a[1]).normalize();m.position.set(b[0]-v.x*.5,.7,b[1]-v.z*.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),v);this.lines.add(m)};
    let a=[d.x,d.z];if(d.choice&&d.choice!==d.rec.to[0]){const p=pts(a,BASE[d.choice],1.0);for(let i=0;i<13;i+=2)tube([p[i],p[i+1]],.07,'#ffffff');cone(a,BASE[d.choice],'#ffffff')}
    for(const k of d.rec.to){const b=BASE[k];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.8){tube(pts(a,b,1.9),.13,'#ffc928');cone(a,b,'#ffc928')}a=b}
    this.camTo([0,13.4,13.6],[0,0,-10.5],42,3);
  }
  retry(){ // 같은 타구 다시 (점수 변화 없음)
    this.lines.clear();this.saved={score:this.score.map(a=>a.slice()),runs:this.runs,outs:this.outs,runners:this.runners,res:this.result,snap:this.snap,rec:this.log.rec.slice()};this.practice=true;this.outs-=this.playOuts||0;
    this.runners=this.saved.snap.map(s=>({q:s.q,b:s.b}));this.clearPlay(true);this.bench();for(const r of this.runners)this.showRunner(r);const c=this.bq.c;c.g.visible=true;c.prop({bat:true});this.placeBatter();
    this.F.forEach(q=>{q.x=q.hx??q.home[0];q.z=q.hz??q.home[1];q.busy=0});this.ball={mode:'tee'};this.camTo([0,10.4,13.6],[0,0,-10.5],41,4);this.ui.defend(this,null);this.phase='opp';
    const o=this.sw;this.wait(.8,()=>{this.noWild=true;this.swing(o)});
  }
  settleBatter(res){
    if(this.practice){this.practice=false;this.noWild=false;const s=this.saved;this.score=s.score;this.runs=s.runs;this.outs=s.outs;this.runners=s.runners;this.log.rec=s.rec}
    this.lines.clear();
    if(this.scenario){const ok=this.scenario[this.scI].goal?this.scenario[this.scI].goal(this,this.result):true;this.scRes.push(ok);const sc=this.scenario[this.scI];if(ok||sc.quiz||sc.auto||(sc.tries=(sc.tries||0)+1)>=3)this.scI++;else this.ui.toast('괜찮아요. 한 번 더 해 봐요!','info');const nx=()=>{this.order[this.bat]=(this.order[this.bat]+1)%this.n;if(this.scI>=this.scenario.length){this.over=true;return this.onEnd(this)}this.nextBatter()};this.runners=[];if(sc.quiz)return this.ui.quiz(sc.quiz,nx);const rt=this.returnBall();return this.wait(this.fast?.05:Math.max(.5,rt),nx);}
    this.batter++;this.order[this.bat]=(this.order[this.bat]+1)%this.n;this.log.bat++;
    this.hud();if(this.isCold())return this.coldFinish();const rt=this.returnBall();this.wait(this.fast?.05:Math.max(.35,rt),()=>this.nextBatter());
  }
  endHalf(){
    const fin=this.inn===this.innings-1;this.carry[this.bat]=this.runners.map(r=>({q:r.q,b:r.b}));const lob=this.carry[this.bat].length;const cb=this.carry[this.bat].map(r=>r.b).sort();if(this.three)this.carry[this.bat]=[];
    this.phase='x';if(!this.isCold())this.call('공수 교대!','ump_safe');const lastHalf=this.half===1;
    this.lob=this.lob||[0,0];this.lob[this.bat]=lob;if(lob&&!this.fast&&!this.isCold())setTimeout(()=>this.snd.say('잔루!'),1500);
    if(this.isCold())return this.coldFinish();
    this.ui.change(this,{lob,fin,bases:cb,ballOff:this.ballM.visible=false},()=>{
      for(const q of [...this.team[0],...this.team[1]]){q.c.g.visible=false;q.c.prop({bat:false,glove:false})}
      if(lastHalf){this.inn++;this.half=0;if(this.inn>=this.innings){this.over=true;return this.finish()}}else this.half=1;
      this.beginHalf()});
  }
  coldFinish(){this.phase='x';this.over=true;this.coldEnd=true;const a=this.total(0),b=this.total(1);this.call('콜드게임!','ump_safe');this.snd.whistle();this.ui.toast(`점수 차가 ${Math.abs(a-b)}점이라 여기서 경기를 마쳐요. 서로 인사해요!`,'info');for(const q of [...this.F,...this.benchers||[]])if(q.c.g.visible){q.c.play('bow',{fade:.2,force:true});q.busy=3}this.wait(this.fast?.1:2.4,()=>this.finish());}
  /** 콜드게임: 플레이가 끝나 점수가 정해졌을 때 점수 차가 정한 만큼이면 바로 끝 */
  isCold(){return !!this.cold&&!this.scenario&&!this.practice&&Math.abs(this.total(0)-this.total(1))>=this.cold}
  total(s){return this.score[s].reduce((a,b)=>a+(b||0),0)}
  winner(){const a=this.total(0),b=this.total(1);if(a!==b)return a>b?0:1;if(this.three)return -1;const l=this.lob||[0,0];return l[0]>l[1]?0:l[1]>l[0]?1:-1}
  clearPlay(keep){this.hm=0;this.hmN=0;this.hrEnd();this.hc=null;this.thk=0;this.trapT=null;this.trapped=false;this.rcT=0;this.third=null;this.rd=null;this.att=null;this.pr=null;this.keep=this.holder||this.keep;this.holder=null;this.relay=null;this.walk=null;this.tagW=null;this.caught=false;this.fenced=false;this.awarding=false;this.awardTo=0;this.playOuts=0;this.noThrow=false;this.auto2=false;this.wantTo=null;this.firstTo=null;this.gx=undefined;this.type=undefined;this.err=0;this.spot.visible=this.sel.visible=false;this.glow.T.length=0;this.slow=1;this.batM.visible=false;this.early1=false;for(const q of this.F){q.role='home';q.called=false;q.bk=false;q.drift=null;q.needRecv=null}for(const r of this.baseRing)r.visible=false;this.lines.clear();this.look=this.looked=false;this.lookQ=null;for(const q of this.F){q.fast=q.bb=false;q.sup=0;q.bx=undefined}for(const r of this.runners||[])r.look=false}
  hud(){this.ui.hud(this)}
  puff(x,z,n){if(this.fx&&this.fx.dust(x,z,n>5?2.6:1.5,n>5?.75:.5))return;let k=0;for(const d of this.dust){if(k>=n)break;if(d.t>.7){d.t=0;d.x=x+(R()-.5)*.5;d.z=z+(R()-.5)*.5;d.vx=(R()-.5)*1.2;d.vz=(R()-.5)*1.2;d.m.visible=true;k++}}}
  wait(t,fn){this.tm=this.tm||[];this.tm.push({t,fn})}
  camTo(p,l,fv,k=3){const c=this.cam;c.tp.set(...p);c.tl.set(...l);c.tf=fv;c.k=k}
  // ---------- 매 화면
  update(rdt){
    if(this.disposed||this.paused)return;
    let dt=Math.min(.05,rdt)*this.speed;const N=this.fast?this.fast:1;
    for(let q=0;q<N;q++)this.step(dt);
    this.render(Math.min(.05,rdt));
  }
  step(dt){
    if(this.hold>0){this.hold-=dt;dt*=.08}
    const s=dt*this.slow;this.t+=s;
    if(this.tm&&this.tm.length){const L=this.tm;this.tm=[];for(const w of L){w.t-=dt;if(w.t<=0)w.fn();else this.tm.push(w)}}
    if(this.phase==='aim'){const a=this.aim;if(a.down){const T=f.gauge(this.bq.st[ST.foc]+(this.focusUp||0));a.pt+=dt;const u=(a.pt/T)%1;a.pow=100*(u<.5?u*2:2-u*2)}
      if(this.playCalled){this.clock-=dt;if(this.clock<=0){this.clock=0;this.ui.aim(this,false);this.arrow.visible=false;this.aim.down=false;this.strike("'플레이' 뒤 10초가 지났어요.")}}
      if(!this.scenario&&!a.down&&!this.fast){this.moveT-=dt;if(this.moveT<=0&&!this.hole){this.shuffle();this.moveT=this.hole?10:this.movePer()}}
      this.ui.tickAim(this)}
    if(this.phase==='end')this.endStep(s);else if(this.phase==='live'){if(this.goT>=0&&this.lt-this.goT<.9)this.pushGo();this.liveStep(s)}else if(this.softRoll||this.phase==='x'&&this.ball&&this.ball.mode==='path')this.ballStep(s);else this.restBall(s);
    this.fieldStep(s);
    for(const m of [this.team[0],this.team[1]])for(const q of m)if(q.c.g.visible)q.c.update(s);this.ump.update(s);
    // 배트 놓기 연출
    if(this.phase==='live'&&this.bq&&this.lt>.36&&!this.dropped){this.dropped=true;const c=this.bq.c;c.play('bat_drop',{fade:.06,force:true,speed:1.4})}
    if(this.phase==='live'&&this.dropped&&!this.dropped2&&this.lt>.48){this.dropped2=true;const c=this.bq.c;const b=c.bone.S_bat,q=new THREE.Quaternion(),d=new V3(0,1,0);b.getWorldPosition(this.batM.position);d.applyQuaternion(b.getWorldQuaternion(q));this.batM.position.y=.045;this.batM.geometry=c.pp.b.geometry;this.batM.material=c.pp.b.material;this.batM.quaternion.setFromUnitVectors(new V3(0,1,0),d.setY(0).normalize());c.prop({bat:false});this.batM.visible=true}
    if(this.phase!=='live'){this.dropped=this.dropped2=false}
    for(const d of this.dust)if(d.t<=.7){d.t+=s;const k=d.t/.7;d.m.position.set(d.x+d.vx*k*.6,.08+k*.35,d.z+d.vz*k*.6);d.m.scale.setScalar(.6+k*2.2);d.m.material.opacity=.75*(1-k);if(d.t>.7)d.m.visible=false}
  }
  /** 다이나믹 시야각: 맞는 순간 확 좁혔다가, 공이 빠를수록 넓어지고, 공이 화면을 벗어나지 않게 따라감 */
  dynFov(dt){
    if(this.calm===undefined)this.calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(this.phase==='swing'&&!this.calm){this.fvK=9;return -5}
    if(this.phase!=='live'||!this.ball)return 0;const b=this.ballM.position,c=this.camera;let d=0;
    if(this.ball.mode==='path'){const P=this.fl.P,i=Math.min(P.length-2,this.ball.i|0),sp=i<0?0:Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1],P[i+1][2]-P[i][2])*60;
      if(!this.calm){if(this.lt<.12){this.fvK=24;return -8-clamp(sp-10,0,12)*.5}this.fvK=this.lt<.45?11:5;d=clamp((sp-7)/16,0,1)*17*Math.exp(-Math.max(0,this.lt-.55)*.75)}}
    else if(this.ball.mode==='throw'&&!this.calm){this.fvK=6;d=3.5}
    // 공이 화면 가장자리로 가면 더 넓게
    if(this.shot.w>.35)return d;const v=this._f||(this._f=new V3()),w=this._w||(this._w=new V3());v.copy(b).sub(c.position).normalize();c.getWorldDirection(w);const need=Math.acos(clamp(v.dot(w),-1,1))*57.3*2+9-this.cam.tf;return Math.max(d,clamp(need,0,24))}
  render(dt){
    if(this.camPend){if(this.phase!=='live')this.camPend=0;else if(this.lt>=this.camPend){this.camPend=0;this.camLive()}}
    this.fx.update(this.hold>0?dt*.35:dt);if(this.awarding&&this.phase==='live')this.hrT+=dt;const sw=this.shot.step(this,dt,this.calm);const c=this.cam,k=1-Math.exp(-c.k*dt);const b=this.ballM.position;
    let tl=c.tl;if(this.phase==='live'&&this.ball.mode!=='gone'){this._l=this._l||new V3();tl=this._l.copy(c.tl);tl.x=lerp(tl.x,b.x,.28);tl.z=lerp(tl.z,b.z,.22);tl.y=lerp(0,Math.min(b.y,8),.25)}
    c.p.lerp(c.tp,k);c.l.lerp(tl,k);const asp=this.camera.aspect;let fv=asp<1.35?c.tf*Math.min(1.5,1.35/asp):c.tf;const dy=this.dynFov(dt);fv=clamp(fv+dy,20,78);c.f+=(fv-c.f)*(dy?1-Math.exp(-(this.fvK||8)*dt):k);this.camera.position.copy(c.p);let fo=c.f;const lk=(this._k||(this._k=new V3())).copy(c.l);if(sw>0){const S=this.shot;this.camera.position.lerp(S.p,sw);lk.lerp(S.l,sw);fo=lerp(c.f,S.f*(asp<1.35?Math.min(1.4,1.35/asp):1)+Math.min(0,dy)*.5,sw)}if(this.shake>0){this.shake-=dt*.4;this.camera.position.x+=(R()-.5)*this.shake;this.camera.position.y+=(R()-.5)*this.shake}this.camera.lookAt(lk);if(Math.abs(this.camera.fov-fo)>.01){this.camera.fov=fo;this.camera.updateProjectionMatrix()}
    // 그림자 초점
    if(this.phase==='end')this.light.focus(0,-6,11);else if(this.phase==='aim'||this.phase==='opp'&&this.isUs())this.light.focus(0,-7,16);else this.light.focus(b.x*.4,Math.min(-8,b.z*.45-6),23);
    // 공의 빛: 보통 타구 금빛, 강한 타구 불꽃빛, 송구 푸른빛, 상점 꾸미기 무지갯빛
    {const fly=!!this.ball&&(this.ball.mode==='path'&&this.phase==='live'||this.ball.mode==='throw'||this.ball.mode==='rd'),hitB=fly?this.ball.mode==='path':this.hitWas;this.hitWas=hitB;const k=hitB?this.softRoll?.1:clamp(this.hitK||0,0,1):0,on=this.glow.update(dt,this,fly,hitB,k,this.rainbow&&this.isUs(),this.camera,b);if(this.ballM.userData.lit)this.ballM.material.emissiveIntensity=on*(hitB?.12+.30*k:.12);
      if(fly&&hitB&&k>.8&&b.y>.4&&(this.emT=(this.emT||0)+dt)>.045){this.emT=0;this.fx.bits(1,b,['#ffd98a','#ff9a3c','#fff3d0'],{s:.7,up:.3,d:.5,z:.012,g:2.5})}}
    // 표시
    this.ballM.scale.setScalar(1.25*(this.hrz=(this.hrz||0)+((this.shot.on==='hrball'?1:0)-(this.hrz||0))*(1-Math.exp(-7*dt)),lerp(clamp(this.camera.position.distanceTo(b)/11,1,2.4),2.3,this.hrz)));
    const at=this.att&&!this.att.used?this.att:null;if(at&&this.phase==='live'&&this.ball.mode==='path'&&this.lt<at.t){this.spot.visible=true;this.spot.position.x=at.x;this.spot.position.z=at.z;this.spot.scale.setScalar(1+Math.max(0,at.t-.24-this.lt)*1.3)}else if(this.phase==='live'&&this.pr&&this.ball.mode==='path'&&this.pr.h.air&&this.isFly){this.spot.visible=true;this.spot.position.x=this.pr.h.x;this.spot.position.z=this.pr.h.z;this.spot.scale.setScalar(1+Math.max(0,this.pr.h.t-this.lt)*.9)}else this.spot.visible=false;
    const h=this.holder||(this.phase==='live'&&this.pr&&this.pr.q);if(h&&!this.isUs()&&this.phase==='live'){this.sel.visible=true;this.sel.position.x=h.x;this.sel.position.z=h.z}else this.sel.visible=false;
    if(this.arrow.visible){const a=this.aim.dir*Math.PI/180,n=16,len=17;for(let i=0;i<n;i++){const r=2.2+len*i/n+((this.t*2.2)%1)*len/n,m=this.dots[i];m.position.set(Math.sin(a)*r,.06,.75-Math.cos(a)*r);const s=1+r*.045;m.scale.set(s,s,s);m.material.opacity=.95*(1-i/n*.6);m.material.color.set(Math.abs(this.aim.dir)>45?'#ff5a5a':'#ffd23f')}}
    this.stadium.crowd.update(dt);
    // 화질: 멀리 있는 선수는 가벼운 모양으로, 그림자를 끈 기기는 둥근 그림자로
    const CL=this._cl||(this._cl=[...this.team[0].map(q=>q.c),...this.team[1].map(q=>q.c),this.ump]);pass(CL,this.camera);if(!this.blobs)this.blobs=new Blobs(this.g);if(!QL.v.sh){const L=[];for(const c of CL)if(c.g.visible&&c.w.visible)L.push([c.g.position.x,c.g.position.z,1.05]);if(this.ballM.visible)L.push([this.ballM.position.x,this.ballM.position.z,.34,this.ballM.position.y]);this.blobs.set(L)}else this.blobs.m.visible=false;
  }
  screen(b){const p=new V3(BASE[b][0],.3,BASE[b][1]).project(this.camera);return [p.x*.5+.5,-p.y*.5+.5]}
  dispose(){this.disposed=true;this.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&(o.parent===this.g||o.parent.parent===this.g))o.geometry.dispose()});for(const t of this.team)for(const q of t)q.c.dispose();this.fx.dispose();this.glow.dispose();this.ump.dispose();this.g.removeFromParent()}
}
Object.assign(Match.prototype,rundown,ending,homer);
const F1NAME={slide:'슬라이딩 캐치',jump:'점프 캐치'};
const res0=(m,runs,voided)=>({runs,voided});
const fairXZ2=h=>-h.z>=Math.abs(h.x)-.06;

// 시너지 선수의 발밑에 같은 빛깔
const HG=new THREE.PlaneGeometry(1,1),HM={};let HT=null;
function halo(a){if(!HT){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=x.createRadialGradient(64,64,14,64,64,64);r.addColorStop(0,'#ffffff90');r.addColorStop(.55,'#ffffff70');r.addColorStop(.72,'#ffffffb0');r.addColorStop(1,'#ffffff00');x.fillStyle=r;x.fillRect(0,0,128,128);HT=new THREE.CanvasTexture(c)}
  const k=a.c+a.k,m=new THREE.Mesh(HG,HM[k]||(HM[k]=new THREE.MeshBasicMaterial({map:HT,color:a.c,transparent:true,opacity:a.k>1?.62:.42,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.y=.035;m.scale.setScalar(a.k>1?1.7:1.45);m.renderOrder=4;return m}
