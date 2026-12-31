// 수비 시프트: 자리 계산, 상대의 선택, 작은 운동장 그림
import {D,wallR} from './stadium.js';
import {ST,clamp} from './rules.js';
const OUTF=p=>/익수|견수/.test(p);
/** k 이름표, n 이름, t 언제 좋은지 */
export const SHIFTS=[['base','기본','골고루 서요'],['left','왼쪽','왼쪽으로 자주 치는 타자에게'],['right','오른쪽','오른쪽으로 자주 치는 타자에게'],['mid','가운데','2루 쪽을 촘촘하게'],['in','앞으로','힘이 약한 타자에게'],['deep','뒤로','멀리 치는 타자에게']];
export const shiftName=k=>k==='my'?'직접 정한 자리':(SHIFTS.find(s=>s[0]===k)||SHIFTS[0])[1];
/** 규칙에 맞는 자리로: 페어 지역 안, 내야수도 베이스 선보다 뒤, 외야수는 담장 앞 */
export function legal(pos,x,z){
  z=Math.min(z,-Math.abs(x)-1);if(!OUTF(pos))z=Math.min(z,-D-.8);
  const r=Math.hypot(x,z),a=Math.atan2(x,-z),mx=wallR(clamp(a,-Math.PI/4,Math.PI/4))-2.5,mn=OUTF(pos)?15:0,k=clamp(r,mn,mx)/(r||1);return [x*k,z*k]}
export function shiftAt(pos,home,sh){
  let [x,z]=home;if(pos==='본루수'||!sh||sh.k==='base')return [x,z];if(sh.k==='my')return sh.my&&sh.my[pos]?legal(pos,...sh.my[pos]):[x,z];
  const o=OUTF(pos);if(sh.k==='left')x-=o?5:3.2;if(sh.k==='right')x+=o?5:3.2;if(sh.k==='mid')x*=.66;if(sh.k==='in')z+=o?5:1.9;if(sh.k==='deep')z-=o?3.4:2.2;return legal(pos,x,z)}
/** 타자의 버릇: 이름으로 정해져서 늘 같음. -1 왼쪽, 0 골고루, 1 오른쪽 */
export function tend(p){let h=7;for(const c of p.n||'')h=(h*31+c.charCodeAt(0))%9973;return [-1,-1,0,0,1,1,-1,0,1][h%9]}
export const tendText=p=>{const t=tend(p),w=p.st&&p.st[ST.pow]>62;return (t<0?'왼쪽으로 자주 쳐요':t>0?'오른쪽으로 자주 쳐요':'골고루 쳐요')+(w?', 힘이 세요':'')};
/** 상대 팀이 고르는 시프트: 앞서 친 방향을 기억함 */
export function oppShift(q,hist,lv=50){
  const L=hist||[],a=L.length?L.slice(-3).reduce((s,v)=>s+v,0)/Math.min(3,L.length):0,R=Math.random();
  if(L.length&&Math.abs(a)>9&&R<.45+lv*.004)return {k:a<0?'left':'right'};
  if(R>.30+lv*.005)return {k:'base'};
  const w=q.p.st[ST.pow],P=w>60?['deep','deep','left','right','mid']:w<38?['in','in','left','right','mid']:['left','right','mid','in','deep'];return {k:P[Math.random()*P.length|0]}}
/** 가장 넓은 빈틈. 낮은 공이면 내야수 사이, 높은 공이면 외야수 사이 */
export function gap(m,h=0){
  const hi=h>.3,A=m.F.filter(q=>q.pos!=='본루수'&&OUTF(q.pos)===hi).map(q=>Math.atan2(q.x,-q.z)*57.3).filter(t=>Math.abs(t)<46).sort((a,b)=>a-b);
  A.unshift(-47);A.push(47);let g=[-10,10],w=0;for(let i=1;i<A.length;i++){const e=(i===1||i===A.length-1)?.8:1,d=(A[i]-A[i-1])*e;if(d>w){w=d;g=[A[i-1],A[i]]}}
  const s=(g[1]-g[0])*.24,a=Math.max(-42,g[0]+s),b=Math.min(42,g[1]-s);return {a,b,mid:(a+b)/2,hi,w}}
/** 이만큼(도) 넘게 벌어져야 기회로 봄: 내야, 외야 */
export const CHANCE=[27,35];
export const dirName=d=>d<-29?'3루 선 쪽':d<-10?'왼쪽 가운데':d<=10?'한가운데':d<=29?'오른쪽 가운데':'1루 선 쪽';
// ---- 작은 운동장
const X=x=>(x+32).toFixed(1),Z=z=>(z+49).toFixed(1),pt=(d,r)=>{const a=d/57.3;return X(Math.sin(a)*r)+' '+Z(-Math.cos(a)*r)};
export function fieldSvg(m,o={}){
  let w='M'+X(0)+' '+Z(0);for(let d=-45;d<=45;d+=5)w+='L'+pt(d,wallR(d/57.3));
  const F=(o.F||m.F).map(q=>{const x=o.live?q.x:q.hx??q.x,z=o.live?q.z:q.hz??q.z;return `<g class="fp" data-p="${q.pos}" transform="translate(${X(x)} ${Z(z)})"><circle r="${o.drag?2.9:1.75}"/>${o.drag?`<text y=".85">${short(q.pos)}</text>`:''}</g>`}).join('');
  const g=o.gap,z0=g&&g.hi?21:10,z1=g&&g.hi?35:25;
  return `<path class="gr" d="${w}Z"/><path class="dt" d="M${X(0)} ${Z(1.5)}L${X(12.5)} ${Z(-11)}Q${X(9)} ${Z(-22)} ${X(0)} ${Z(-23)}Q${X(-9)} ${Z(-22)} ${X(-12.5)} ${Z(-11)}Z"/><path class="bl" d="M${X(0)} ${Z(0)}L${X(D)} ${Z(-D)}L${X(0)} ${Z(-2*D)}L${X(-D)} ${Z(-D)}Z"/>${g?`<path class="gp" d="M${pt(g.a,z0)}L${pt(g.a,z1)}L${pt(g.mid,z1+1)}L${pt(g.b,z1)}L${pt(g.b,z0)}Z"/>`:''}${o.aim!==undefined?`<path class="am" d="M${X(0)} ${Z(0)}L${pt(o.aim,33)}"/>`:''}${F}`}
const short=p=>p==='본루수'?'홈':p.replace(/^제(\d)(.).*/,'$1$2').replace(/^(좌|우)익수/,'$1').replace('루수','루');
export const VB='0 0 64 53';
/** 화면 좌표 → 운동장 좌표 */
export function toField(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x-32,q.y-49]}
