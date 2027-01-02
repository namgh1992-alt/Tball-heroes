// 규칙과 계산: 화면과 관계없이 시험할 수 있는 부분
import {D,BASE,wallR,NETH} from './stadium.js';
export const ST={pow:0,acc:1,foc:2,spd:3,sen:4,rea:5,cat:6,thr:7,tac:8,tem:9};
/** 능력 50일 때 b초. 낮으면 lo만큼 늦고, 높으면 hi만큼 빨라짐 */
const up=(v,b,lo,hi,min)=>Math.max(min,b-(v-50)*(v>50?hi:lo));
/** 공을 받아 던질 준비를 하는 손: 포구와 수비반응 */
export const hands=st=>(st[ST.cat]+st[ST.rea])/2;
export const f={ // 능력치 → 경기 수치 (기획서 '선수능력치' 시트)
  ballV:(p,pow)=>8+p*.14*(.8+pow/250), aim:a=>14-a*.1, gauge:c=>1+c*.008,
  run:s=>3.5+s*.025, start:s=>.55-s*.003, gather:h=>up(h,.85,.007,.0105,.26), drop:c=>.22-c*.0019, throwV:t=>15+(t-50)*(t>50?.19:.1), wild:a=>.18-a*.0015,
  // 멀리 던지기(m), 받아서 이어 던지기(초), 중계 이어 던지기(초), 송구가 빗나가는 폭(m), 견제 시간(초)
  reach:t=>20+t*.17, pivot:v=>up(v,.26,.0024,.0036,.08), relay:v=>up(v,.38,.0032,.0052,.14), spread:a=>.95-a*.0072, look:v=>.42-v*.0026};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const POS10={'본루수':[3.7,.5],'1루수':[D-.7,-D-1.7],'2루수':[5.4,-16.9],'3루수':[-D+.7,-D-1.9],'제1유격수':[-6.0,-16.4],'제2유격수':[-.6,-21.6],'좌익수':[-17,-26.5],'제1중견수':[-6,-33],'제2중견수':[6.4,-33],'우익수':[17,-26.5]};
export const POS6={'본루수':[3.7,.5],'1루수':[D-.5,-D-2],'제1유격수':[-1.4,-20.4],'3루수':[-D+1,-D-2.4],'좌익수':[-10.5,-29.5],'우익수':[10.5,-29.5]};
/** 타구: 방향(도, +오른쪽), 뜨는 각(도), 속도 → 1/60초 간격 경로 */
export function flight(dirDeg,elev,v){
  const a=dirDeg*Math.PI/180,e=elev*Math.PI/180,dt=1/60;let x=0,y=.74,z=.75,vx=Math.sin(a)*Math.cos(e)*v,vz=-Math.cos(a)*Math.cos(e)*v,vy=Math.sin(e)*v;
  const P=[[x,y,z]];let land=-1,hr=false,gd=false,roll=false,hitWall=false;
  for(let i=1;i<60*9;i++){
    const sp=Math.hypot(vx,vy,vz);
    if(!roll){vy-=9.8*dt;const k=1-.0052*sp*dt;vx*=k;vy*=k;vz*=k}else{const s=Math.hypot(vx,vz),dec=(1.6+s*.16)*dt,k=Math.max(0,s-dec)/(s||1);vx*=k;vz*=k}
    x+=vx*dt;y+=vy*dt;z+=vz*dt;
    if(y<.05){y=.05;if(land<0)land=i;if(vy<-1.1){vy=-vy*.42;vx*=.80;vz*=.80}else{vy=0;roll=true}}
    const r=Math.hypot(x,z),t=Math.atan2(x,-z),w=wallR(clamp(t,-Math.PI/4,Math.PI/4));
    if(!hitWall&&r>w-.15){if(y>NETH){if(land<0)hr=true;else gd=true;for(let j=0;j<50;j++){vy-=9.8*dt;x+=vx*dt;y=Math.max(.6,y+vy*dt);z+=vz*dt;P.push([x,y,z])}break}hitWall=i;if(land<0)land=i;const nx=x/r,nz=z/r,d=vx*nx+vz*nz;vx=(vx-2*d*nx)*.50;vz=(vz-2*d*nz)*.50;vy*=.6;x=nx*(w-.16);z=nz*(w-.16)}
    P.push([x,y,z]);if(roll&&Math.hypot(vx,vz)<.12)break;
  }
  return {P,land,hr,gd,wall:+hitWall};
}
export const fairXZ=(x,z)=>-z>=Math.abs(x)-.06;
/** 페어/파울이 정해지는 때와 결과. touch=야수가 처음 닿은 칸 */
export function fairFoul(fl,touch=1e9){
  const {P,land}=fl;
  for(let i=0;i<P.length;i++){
    const [x,,z]=P[i],r=Math.hypot(x,z);
    if(i===touch)return {i,fair:fairXZ(x,z)&&!(r<3&&i>8),why:r<3?'circle':'touch'};
    if(land>=0&&i>=land){
      if(i===land&&r>13.4)return {i,fair:fairXZ(x,z),why:'land'};
      if(r>14)return {i,fair:fairXZ(x,z),why:'pass'};
    }
  }
  const [x,,z]=P[P.length-1],r=Math.hypot(x,z);if(land<0)return {i:P.length-1,fair:fairXZ(x,z),why:'over'};
  return {i:P.length-1,fair:r>3&&fairXZ(x,z),why:r<3?'circle':'stop'};
}
export const RUNK=.94,REACT=.86;
/** 등급에 따른 비거리: 높은 등급이 힘을 알맞게(초록 80~95) 모으고 높이까지 맞히면 공이 더 뻗음 */
/** 힘의 초록 구간. 넘기면 빗맞아 거리가 줄고 방향이 크게 흔들림 */
export const GREEN=[80,95];
export const effPow=p=>p<=GREEN[1]?p:GREEN[1]-(p-GREEN[1])*4;
export const aimErr=p=>p>GREEN[1]?1.8+(p-GREEN[1])*.08:p>=GREEN[0]?0:1;
export const GRV=[0,.025,.05,.08];
/** 담장을 넘길 만한 타구가 정말 홈런이 될 확률. 파워가 가장 크고, 정확·집중, 초록 한가운데에 가까운 타이밍, 알맞은 높이, 등급이 함께 정함 */
export const hrP=(st,g,pow,h,up=0)=>clamp(.18+(st[ST.pow]-70)*.0042+((st[ST.acc]+st[ST.foc])/2-60)*.0018+.10*Math.max(0,1-Math.abs(pow-87.5)/7.5)+.08*Math.max(0,1-Math.abs(h-.5)/.3)+.02*g+up,.10,.65);
/** 홈런이 안 된 타구: 담장 바로 앞까지 가는 깊은 타구로 */
export function shortOf(dir,elev,v,r=Math.random()){let k=1,l;do{k-=.01;l=flight(dir,elev,v*k)}while(l.hr&&k>.5);return flight(dir,elev,v*(k-.035*r))}
export const gradeV=(g,pow,h)=>1+(GRV[g]||0)*(pow>=80&&pow<=95&&h>-.05&&h<.6?1:.3);
/** 떨어지는 공에 몸을 날려 닿을 수 있는 가장 쉬운 자리. diff 0 쉬움 ~ 1 아주 어려움 */
export function attempt(fl,fx,fz,st,delay=0){
  const v=f.run(st[ST.spd])*RUNK,re=REACT-st[ST.rea]*.004+delay,{P,land,hr}=fl;if(land<42)return null;let b=null;
  for(let i=40;i<land&&i<P.length;i++){const [x,y,z]=P[i];if(y>2.75||P[i][1]>P[i-1][1])continue;const d=Math.hypot(x-fx,z-fz),need=d-Math.max(0,i/60-re)*v;let k=null,df=0;
    if(y<=.95&&need<=3.6&&d>1.1){k='slide';df=clamp((need-.4)/3.1,0,1)}
    else if(y>=1.9&&need<=1.9){k='jump';df=clamp((y-1.9)/.85*.55+Math.max(0,need-.4)/1.5*.6,0,1)}
    if(k&&(!b||df<b.diff))b={i,t:i/60,kind:k,diff:df,x,y,z,d}}
  return b}
/** 빠르게 내야를 빠져나가는 공에 몸을 날려 닿을 수 있는 자리 */
export function attemptG(fl,fx,fz,st,delay=0){
  const v=f.run(st[ST.spd])*RUNK,re=REACT-st[ST.rea]*.004+delay,{P,land,hr}=fl;if(hr)return null;let b=null;
  for(let i=42;i<P.length&&i<170;i++){const [x,y,z]=P[i];if(land>0&&i<land)continue;const R=Math.hypot(x,z);if(R<9||R>25)continue;if(Math.abs(x)>-z-.3)return b;
    const q=P[i-4],sp=Math.hypot(x-q[0],z-q[2])*15;if(sp<5.5)break;const d=Math.hypot(x-fx,z-fz),need=d-Math.max(0,i/60-re)*v;let k=null,df=0;
    if(y<=1&&need<=2.7&&d>1.0){k='slide';df=clamp(Math.max(0,need-.2)/2.5*.85+(sp-8)*.02,.05,1)}else if(y>=1.7&&y<=2.7&&need<=1.2){k='jump';df=clamp((y-1.7)*.5+Math.max(0,need)*.3,0,1)}
    if(k&&(!b||df<b.diff-.02))b={i,t:i/60,kind:k,diff:df,x,y,z,d,gnd:1}}
  return b}
/** 몸이 먼저 반응하는 때(초): 내야수가 눈앞으로 오는 빠른 타구에 몸을 던질 때 */
export const QRE=st=>clamp(.44-(st[ST.rea]-50)*.0022,.30,.56);
/** 내야수 사이를 가르는 빠른 땅볼: 옆으로 미끄러지며 글러브를 뻗으면 닿는 자리 */
export function attemptGap(fl,fx,fz,st,delay=0){
  const v=f.run(st[ST.spd])*RUNK,re=QRE(st)+delay*.5,{P,land,hr}=fl;if(hr)return null;let b=null;
  for(let i=28;i<P.length&&i<150;i++){const [x,y,z]=P[i];if(land>0&&i<land||y>.8)continue;const r=Math.hypot(x,z);if(r<8)continue;if(r>25||Math.abs(x)>-z-.3)break;
    const q=P[i-4],sp=Math.hypot(x-q[0],z-q[2])*15;if(sp<6.5)break;const d=Math.hypot(x-fx,z-fz),need=d-Math.max(0,i/60-re)*v;if(d<1.1||need>2.5)continue;
    const df=clamp(.16+Math.max(0,need-.5)/2.0*.58+(sp-9)*.018,.12,.92);if(!b||df<b.diff-.02)b={i,t:i/60,kind:'slide',diff:df,x,y,z,d,gnd:1,gap:1,quick:1}}
  return b}
/** 낮고 빠르게 날아오는 공(라인드라이브)에 내야수가 몸을 던지거나 뛰어올라 닿는 자리 */
export function attemptL(fl,fx,fz,st,delay=0){
  const v=f.run(st[ST.spd])*RUNK,re=QRE(st)+delay*.5,{P,land,hr}=fl;if(hr||land<28)return null;let b=null,mx=0;
  for(let i=1;i<land&&i<P.length;i++){const [x,y,z]=P[i];mx=Math.max(mx,y);if(mx>3.3)return b;if(i<28)continue;const r=Math.hypot(x,z);if(r<9)continue;if(r>27||Math.abs(x)>-z-.2)break;
    const q=P[i-4],sp=Math.hypot(x-q[0],z-q[2])*15;if(sp<11.5||y>2.7||y<.2)continue;const d=Math.hypot(x-fx,z-fz),need=d-Math.max(0,i/60-re)*v,up=Math.max(0,y-1.75);if(d<.75&&y<1.9||need>2.2||need+up>2.5)continue;
    const df=clamp(.20+Math.max(0,need-.4)/1.8*.52+up*.22+(sp-15)*.014,.15,.92);if(!b||df<b.diff-.02)b={i,t:i/60,kind:y<.95?'slide':'jump',diff:df,x,y,z,d,ln:1,quick:1}}
  return b}
/** 몸을 날려 잡을 가능성. e는 누른 때와 알맞은 때의 차이(초) */
export const TIMING=[[.13,1,'딱 맞았어요'],[.28,.84,'조금 어긋났어요'],[9,.45,'타이밍이 안 맞았어요']];
export const catchP=(st,diff,e=0)=>clamp((.96-.66*diff+(st[ST.cat]-50)*.003+(st[ST.rea]-50)*.0015)*TIMING.find(t=>Math.abs(e)<=t[0])[1],.03,.97);
/** 야수가 공에 닿는 가장 빠른 때와 자연스러운 동작. gnd=1이면 떨어진 뒤의 공만 봄 */
export function intercept(fl,fx,fz,st,delay=0,gnd=0){
  const v=f.run(st[ST.spd])*RUNK,re=REACT-st[ST.rea]*.004+delay,{P,land,hr}=fl;let best=null,fb=0;
  const N=hr?Math.min(P.length,P.length-40):P.length;
  for(let i=gnd>1?gnd:gnd&&land>0?land+2:6;i<N;i++){
    const [x,y,z]=P[i],t=i/60,air=land<0||i<land;if(y>2.2)continue;
    if(Math.hypot(x,z)<3.1&&!air)continue;
    const d=Math.hypot(x-fx,z-fz),go=Math.max(0,t-re)*v;
    if(!best&&d-.55<=go&&y<1.95){const e=clamp((go-(d-.55))/v,0,3);return fb&&i>fb+26?done(fb,'jump',0,true):done(i,'run',e,air)}
    if(!best&&d-.4<=go&&y>=1.95&&air&&t>.55){ // 공이 나아가는 쪽으로 0.7~1.5m 물러나 뛰어 잡을 자리를 찾음
      const l=Math.hypot(x,z)||1,ux=x/l,uz=z/l;let j=i,bs=9;for(let k=i;k<Math.min(N,land<0?N:land,i+24);k++){const [a,b,c]=P[k];if(b<1.7||b>2.35)continue;const o=(a-fx)*ux+(c-fz)*uz,e=Math.hypot(a-fx,c-fz);if(o<.3||e-.4>Math.min(Math.max(0,k/60-re)*v,Math.max(0,k/60-re)*2.7+Math.max(0,e-1.5)))continue;const s=Math.abs(e-1.15);if(s<bs){bs=s;j=k}}
      if(bs<9)return done(j,'jump',0,air);fb=fb||i;continue}   // 뒤로 물러날 자리가 없으면 조금 더 기다려 봄
    if(!best&&y<.75&&d-1.3<=go&&d>1.2&&t<3.2){ // 미끄러지면 닿음: 0.45초 안에 그냥 닿을 수 있으면 기다림
      let ok=true;for(let k=i;k<Math.min(N,i+27);k++){const q=P[k],dd=Math.hypot(q[0]-fx,q[2]-fz);if(dd-.55<=Math.max(0,k/60-re)*v&&q[1]<1.95&&!(air&&land>=0&&k>=land)){ok=false;break}}
      if(ok)return fb?done(fb,'jump',0,true):done(i,'slide',0,air);
    }
  }
  if(fb)return done(fb,'jump',0,true);
  const e=P[N-1],d=Math.hypot(e[0]-fx,e[2]-fz);const t=Math.max(N/60,re+(d-.55)/v);return {i:N-1,t,kind:'loose',m:.5,air:false,x:e[0],y:e[1],z:e[2],d};
  function done(i,k,m,air){const [x,y,z]=P[i],d=Math.hypot(x-fx,z-fz);const p=P[Math.max(0,i-4)],spd=Math.hypot(x-p[0],z-p[2])*15;
    let kind;const back=(x*(x-fx)+z*(z-fz))/(Math.hypot(x,z)||1);
    if(air)kind=k==='slide'?'slide':k==='jump'?'jump':(back>4&&d>5&&m<.7)?'over':'fly';
    else{const cross=(x-fx)*fz-(z-fz)*fx; // 글러브 반대쪽
      kind=k==='slide'?'slide':(spd>13.5&&m<.35)?'block':(cross>0?-1:1)*Math.sign(-fz||1)<0&&d>1.4&&m<.28?'backhand':m>=.3?'scoop':'runscoop'}
    return {i,t:i/60,kind,m,air,x,y,z,d,spd}}
}
export const MOVE={scoop:['정면 땅볼 잡기',.55],runscoop:['달려가며 잡기',.95],backhand:['백핸드 캐치',1.35],slide:['슬라이딩 캐치',1.7],block:['몸으로 막기',1.2],jump:['점프 캐치',1.45],over:['뒤로 달리며 잡기',1.15],fly:['뜬공 잡기',.6],loose:['주워서 던지기',.3]};
export const stateName=b=>['주자 없음','1루','2루','3루','1·2루','1·3루','2·3루','만루'][b[1]&&b[2]&&b[3]?7:b[2]&&b[3]?6:b[1]&&b[3]?5:b[1]&&b[2]?4:b[3]?3:b[2]?2:b[1]?1:0];
/** 추천 수비 */
export function recommend(db,bases,type,last,outs=0){
  const st=stateName(bases);
  if(outs===2&&type===3)return {st,type,to:[],a:'잡으면 끝',b:'-',why:'2아웃에서 뜬공을 잡으면 세 번째 아웃! 던질 필요 없이 공격이 끝나요.'};
  if(outs===2&&type<2)return {st,type,to:[1],alt:[1,2,3].filter(k=>k>1&&bases[k-1]),a:'1루로',b:'가까운 포스 자리',why:'2아웃이에요. 한 명만 더 잡으면 공격이 끝나니 가장 쉬운 1루가 좋아요. 1루 주자가 있고 공이 2루 가까이 있으면 2루도 좋아요.'};
  if(last&&type===3)return {st,type,to:[],a:'공 들고 마무리',b:'-',why:'마지막 타자가 뜬공으로 아웃되어 이 타구의 진루와 득점은 모두 무효예요. 무리하게 던지지 않아도 돼요.'};
  if(last&&type<2)return {st,type,to:[1],a:'1루로',b:'-',why:'마지막 타자를 1루 전에 잡으면 이 타구로 생긴 진루와 득점이 모두 무효예요. 1루가 가장 좋아요.'};
  const r=db.rec[st+'|'+type];return {st,type,to:toBases(r[0]),alt:toBases(r[1]),a:r[0],b:r[1],why:r[2]};
}
export const toBases=s=>[...s.matchAll(/홈|([123])루(?!\s*주자|\s*쪽)/g)].map(m=>m[0]==='홈'?4:+m[1]).filter((v,i,a)=>a.indexOf(v)===i);
