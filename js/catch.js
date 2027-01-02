// 공과 야수의 움직임을 보고 알맞은 캐치 동작 고르기
/** [잡는 때(초), 글러브 왼쪽, 글러브 앞쪽, 글러브 높이, 볼 방향('in' 공이 오는 쪽 / 'mv' 달리는 쪽), 잡은 뒤 미끄러지는 빠르기, 그 시간, 일어나는 시간, 이름] */
export const CV={
  over_hi:[.40,.13,.18,1.10,'mv',3.6,.55,.45,'어깨 너머로 보며 머리 위 캐치'],over_lo:[.40,.10,.38,.81,'mv',3.6,.5,.42,'달리며 두 손 바구니 캐치'],over_leap:[.38,.13,.01,1.61,'mv',3.4,.55,.5,'달리다 뛰어올라 머리 위 캐치'],
  dive:[.38,.12,.63,.35,'mv',2.9,.5,.64,'몸 날려 다이빙 캐치'],dive_l:[.37,.66,.11,.27,'in',2.2,.42,.64,'옆으로 다이빙 캐치'],dive_r:[.37,-.53,.35,.42,'in',2.2,.42,.64,'백핸드 다이빙 캐치'],
  knee:[.32,.11,.38,.52,'mv',2.8,.48,.42,'무릎 슬라이딩 캐치'],slide:[.24,.13,.62,.30,'mv',2.2,.4,.45,'슬라이딩 캐치'],
  shoe:[.32,.10,.54,.32,'mv',3,.45,.28,'달려들며 발목 높이 캐치'],run_l:[.28,.42,.09,.97,'mv',3.2,.5,.28,'달리며 한 손 캐치'],run_r:[.28,-.15,.25,.93,'mv',3.2,.5,.28,'달리며 백핸드 캐치'],
  catch_high:[.26,.22,.23,1.13,'in',0,0,0,'한 손 높이 캐치'],catch_basket:[.27,.05,.38,.69,'in',0,0,0,'바구니 캐치'],scoop_l:[.26,.36,.41,.36,'in',.8,.3,0,'옆으로 뻗어 잡기'],
  leap_l:[.36,.50,.12,1.39,'in',1.6,.4,.3,'옆으로 뛰어올라 한 손 캐치'],jump:[.38,.12,.02,1.62,'in',.6,.3,.25,'점프 캐치'],jump_back:[.36,.18,-.10,1.64,'in',1.5,.34,.25,'뒤로 물러나며 점프 캐치']};
/** 화려한 동작 */
export const HARD=new Set(['over_hi','over_lo','over_leap','dive','dive_l','dive_r','knee','slide','leap_l','jump','jump_back','shoe','run_r']);
const pick=(...a)=>{let s=0;for(let i=1;i<a.length;i+=2)s+=a[i];let r=Math.random()*s;for(let i=0;i<a.length;i+=2)if((r-=a[i+1])<=0)return a[i];return a[0]};
/** h 잡을 자리, (qx,qz) 야수, [ix,iz] 공이 오는 쪽, left 남은 시간, wp 앞에서 기다릴 자리가 있는지. 기본 동작을 그대로 쓰면 null */
export function chooseCatch(h,qx,qz,[ix,iz],left,wp,chase){
  let mx=h.x-qx,mz=h.z-qz;const e=Math.hypot(mx,mz);if(e>.05){mx/=e;mz/=e}else{mx=ix;mz=iz}
  const co=mx*ix+mz*iz,sd=mx*iz-mz*ix,run=e/Math.max(.1,left)>2.1&&e>.9;let c=null;   // co 앞(+)·뒤(-), sd 왼쪽(+)
  if(h.ln)c=h.y<.66?(sd>0?'dive_l':'dive_r'):h.y<1.22?(sd>0?'run_l':'run_r'):h.y<1.55&&sd>0?'leap_l':h.y<1.3?'catch_high':sd>0&&e>.5?'leap_l':'jump';
  else if(h.gap)c=sd>0?'dive_l':'dive_r';
  else if(chase&&co<0)c=h.y>1.5?pick('over_hi',3,'over_leap',2):pick('over_hi',3,'over_lo',1);
  else if(h.kind==='slide')c=co>.5?pick('dive',5,'knee',h.y<.75?3:0,'slide',3):co<-.6?'dive':sd>0?'dive_l':'dive_r';
  else if(h.kind==='jump')c=!wp&&co<-.5&&run?'over_leap':sd>.6&&e>.7?'leap_l':co>.25||e<.35?'jump':null;
  else if(h.kind==='over')c=co>-.2?(sd>0?'run_r':'run_l'):h.y>.5?pick('over_hi',4,'over_lo',1):'over_lo';
  else if(h.kind==='fly'){
    if(run)c=co>.55?(h.y<.8?'shoe':'over_lo'):co<-.55?(e>1.1?pick('over_hi',3,'over_lo',1):null):sd>0?'run_r':'run_l';
    else c=pick(null,4,'catch_high',4,'catch_basket',3)}
  else if(h.kind==='scoop'||h.kind==='runscoop')c=run&&co>.6?'shoe':sd*e>.45?'scoop_l':null;
  if(!c)return null;const V=CV[c],f=V[4]==='mv'?[mx,mz]:[ix,iz];
  return {c,co,y:h.y,e,tc:V[0],f,m:[mx,mz],gy:V[3],ox:-(f[1]*V[1]+f[0]*V[2])*1.04,oz:-(-f[0]*V[1]+f[1]*V[2])*1.04}}
/** 떨어지는 공은 글러브 높이에 올 때까지 조금 기다려 잡음 */
export function settle(h,P,land,gy){
  if(!h.air||h.y<=gy+.12)return h;let j=h.i;const N=Math.min(land>0?land-2:P.length-2,h.i+9);
  while(j<N&&P[j][1]>gy+.06&&P[j+1][1]<P[j][1])j++;
  return j===h.i?h:{...h,i:j,t:h.t+(j-h.i)/60,x:P[j][0],y:P[j][1],z:P[j][2]}}
