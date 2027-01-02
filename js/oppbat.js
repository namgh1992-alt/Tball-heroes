// 상대 타자가 치는 공: 여덟 가지 타구를 섞고, 능력치에 따라 종류·세기·방향이 달라짐
import {ST,clamp} from './rules.js';
import {tend,gap} from './shift.js';
const R=Math.random,mix=(a,b)=>a+(b-a)*R();
/** [이름, 높이 범위, 힘 범위] */
export const KIND={weak:['빗맞은 땅볼',[-.62,-.36],[28,48]],ground:['땅볼',[-.50,-.20],[56,82]],hard:['강한 땅볼',[-.24,-.08],[88,95]],liner:['낮고 빠른 타구',[.0,.20],[76,95]],bloop:['내야를 넘는 공',[.36,.54],[62,78]],pop:['내야 뜬공',[.80,.91],[36,62]],fly:['외야 뜬공',[.44,.68],[80,94]],deep:['깊은 타구',[.28,.50],[86,95]]};
export function pickKind(s,t={},last=[]){
  const p=(s[ST.pow]-50)/50,a=(s[ST.acc]-50)/50,v=(s[ST.spd]-50)/50,air=(t.fly??.34)/.34;
  const W={weak:1.05-1.3*a+.3*v,ground:2.1+.5*v,hard:1.25+1.4*p+.5*a,liner:2.0+1.6*a+.4*p,bloop:1.0+.4*a-.2*p,pop:(.95-1.2*a)*air,fly:1.5*air,deep:(.7+1.8*p+.3*a)*air};
  let sum=0;for(const k in W){W[k]=Math.max(.12,W[k])*(last[0]===k?.22:last[1]===k?.6:1);sum+=W[k]}
  let r=R()*sum;for(const k in W){r-=W[k];if(r<=0)return k}return 'ground'}
export function oppHit(m){
  const s=m.bq.st,t=m.them.trait||{},L=m.kinds=m.kinds||[],k=pickKind(s,t,L),K=KIND[k];L.unshift(k);L.length=Math.min(L.length,2);
  const h=mix(...K[1]),pow=clamp(mix(...K[2])+(s[ST.acc]-50)*.08,24,95);
  let dir=(R()+R()-1)*40+tend(m.bq.p)*13+(t.pull||0);
  // 정확이 높은 타자는 야수 사이를 노림
  if(R()<clamp(.08+(s[ST.acc]-30)*.007,.05,.5)){const g=gap(m,h);dir=mix(g.a,g.b)}
  if(R()<(t.foul??.09)*clamp(1.4-s[ST.acc]*.008,.6,1.3))dir=(R()<.5?-1:1)*(47+R()*14);
  return {dir:clamp(dir,-62,62),h,pow,kind:k}}
/** 타자가 수비의 실수를 부르는 정도: 센 타구(파워)와 빠른 발(스피드). 수비의 집중·팀워크가 높으면 줄어듦 */
export function press(b,q,h){const calm=clamp(1.5-(q[ST.foc]+q[ST.tem])/100,.45,1.3),hard=h&&!h.air?clamp((h.spd-7)*.016,0,.11)*clamp(b[ST.pow]/50,.5,1.8):0,fast=clamp((b[ST.spd]-35)*.0018,0,.08);return {hard:hard*calm,fast:fast*calm}}
