// 상점 신발·모자·손목밴드의 겉모습: 받은 그림의 색과 무늬를 옷차림에 옮김. 기본 물건은 팀 차림 그대로
import * as THREE from 'three';
import {MARKS} from './weardata.js';
import {NEW,NQ,markNew} from './eqnew.js';
const PI=Math.PI,CR='#f5eddd',SOLE='#e9e1d2';
const SHOES={'바람 운동화':'wave','눈치 운동화':'base','구름 운동화':'cloud'},HATS={'집중 모자':'target','응원 모자':'flag','햇빛가리개 모자':'sun'},BANDS={'과녁 손목밴드':'target','로켓 손목밴드':'rocket'};
for(const e of NEW)if(e.m)({'신발':SHOES,'모자':HATS,'손목밴드':BANDS})[e.slot][e.n]=e.m;
const C=new THREE.Color(),lum=h=>{C.set(h);const s=C.getRGB({},THREE.SRGBColorSpace);return s.r*.3+s.g*.59+s.b*.11};
/** 팀 색 둘: 모자에 쓰인 색 가운데 진한 쪽이 바탕, 다른 쪽이 무늬. 둘이 비슷하면 무늬는 크림색 */
function pair(uni,cap){const L=cap?[cap.hA,cap.hB,cap.hC].filter(Boolean):[uni.a,uni.b],m=L.slice().sort((a,b)=>lum(a)-lum(b))[0];return[m,lum(m)>.62?'#3b4056':CR]}
/** 차림표에 낀 장비를 더함. 색은 그 팀의 색, 물건은 무늬로 구별. 차림새 스킨으로 고른 모자는 그대로 둠 */
export function wearEq(g,p,uni,kit){const e=p.eq;if(!e)return g;const s=SHOES[e['신발']],h=!(p.ov&&p.ov.hat)&&HATS[e['모자']],b=BANDS[e['손목밴드']];if(!s&&!h&&!b)return g;
  const o={...g,items:(g.items||[]).slice()},cap=kit&&kit.cap,[mc,mk]=pair(uni,cap);
  const qs=NQ[e['신발']]||{},qh=NQ[e['모자']]||{},qb=NQ[e['손목밴드']]||{},sc=qs.b||mc;
  if(s){Object.assign(o,{shoe:sc,heel:sc,shoe2:sc,toe:sc,mid:SOLE,sole:qs.b?'#232f66':SOLE,randc:SOLE});if(qs.h)o.heel=qs.h;o.items.push(['shoemark','x',0,0,1,0,qs.k||mk,0,0,s]);if(s==='flower')o.items.push(['shoemark','x',0,0,1,0,'#ffcf33',0,0,'dot'])}
  if(h){for(const q of ['hA','hB','hC','hT','hP','hQ','hR','capband','seam','brim','rib','pom'])delete o[q];o.items=o.items.filter(i=>!(i[1]==='h'&&i[3]>22)&&i[0]!=='hring'&&i[0]!=='strap');o.hat='cap';if(qh.m){o.hB='#ffc42e';for(const q of ['hA','hC','hP','hQ','hR'])o[q]='#24388a';o.hT='#ffc42e'}else if(cap)Object.assign(o,cap);const f=o.hP||o.hA||uni.a;o.items.push(['hatmark','x',0,0,1,0,qh.k||(lum(f)>.62?mc===f?'#3b4056':mc:CR),0,0,h])}
  if(b){o.items=o.items.filter(i=>i[1]!=='wr'||i[0]==='sleeve');o.items.push(['sweat','wr',0,qb.b?.91:.80,1,0,qb.b||mc,qb.k||mk,0,b])}
  return o}
export const wearKey=p=>p.eq?[p.eq['신발'],p.eq['모자'],p.eq['손목밴드']]:0;
/** 무늬를 면 위의 자리로 옮겨 얇은 천 조각으로. at(x,y,lift)는 놓일 점을 돌려줌 */
export function markOn(n,at,up=.0035){const M=MARKS[n]||markNew(n),c=M.p.length/2,P=[],I=M.t.slice();for(let i=0;i<c;i++)P.push(...at(M.p[i*2],M.p[i*2+1],up));const m=new Map();const lo=i=>{if(!m.has(i)){m.set(i,P.length/3);P.push(...at(M.p[i*2],M.p[i*2+1],-.003))}return m.get(i)};
  for(let i=0;i<M.b.length;i+=2){const a=M.b[i],b=M.b[i+1],x=lo(a),y=lo(b);I.push(a,b,x,b,y,x)}
  // 앞면이 바깥을 보도록 맞춤
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return g}
/** 수건 천 손목밴드 */
export function sweatGeo(R,L){const N=30,K=12,P=[],I=[];const h=(i,j)=>{const q=Math.sin(i*127.1+j*311.7)*43758.5;return q-Math.floor(q)};for(let j=0;j<=K;j++){const t=j/K,e=Math.pow(Math.abs(t*2-1),6),r=R-(j===0||j===K?.009:e*.003);for(let i=0;i<=N;i++){const a=i/N*2*PI,q=r+(j&&j<K?h(i%N,j)*.0016:0);P.push(Math.cos(a)*q,Math.sin(a)*q,(t-.5)*L)}}for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
