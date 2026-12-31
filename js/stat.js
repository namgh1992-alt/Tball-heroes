// 경기 기록: 한 타구씩 모아 선수별 숫자로 쌓음
export const RF=['g','pa','ab','h','d2','d3','hr','r','bi','so','fc','re','sf','rpa','rh','po','as','er','nt','ns','dp','rd','dl','dm','dr','far'];
export const IX=Object.fromEntries(RF.map((k,i)=>[k,i]));
export const zero=()=>RF.map(()=>0);
export const addTo=(a,b)=>{for(let i=0;i<RF.length;i++)a[i]=RF[i]==='far'?Math.max(a[i],b[i]||0):a[i]+(b[i]||0);return a};
const g=(a,k)=>a[IX[k]]||0;
/** 비율 기록. 티볼에는 볼넷이 없어서 출루율은 안타와 희생플라이로만 셈 */
export const RT={avg:a=>g(a,'ab')?g(a,'h')/g(a,'ab'):0,obp:a=>g(a,'ab')+g(a,'sf')?g(a,'h')/(g(a,'ab')+g(a,'sf')):0,tb:a=>g(a,'h')+g(a,'d2')+2*g(a,'d3')+3*g(a,'hr'),slg:a=>g(a,'ab')?RT.tb(a)/g(a,'ab'):0,ops:a=>RT.obp(a)+RT.slg(a),risp:a=>g(a,'rpa')?g(a,'rh')/g(a,'rpa'):0,fld:a=>{const c=g(a,'po')+g(a,'as'),e=g(a,'er');return c+e?c/(c+e):0},s1:a=>g(a,'h')-g(a,'d2')-g(a,'d3')-g(a,'hr')};
export const val=(a,k)=>k in RT?RT[k](a):g(a,k);
/** .333 꼴. 1이 넘으면 1.250 */
export const f3=v=>v>=1?v.toFixed(3):v.toFixed(3).replace(/^0/,'');
export class Box{
  constructor(m,back){this.m=m;this.p=[{},{}];if(back)back.forEach((L,s)=>L.forEach(([n,a])=>this.p[s][n]=a.slice()));this.clear()}
  pack(){return this.p.map(o=>Object.entries(o).map(([n,a])=>[n,a]))}
  row(q){const o=this.p[q.side];return o[q.p.n]||(o[q.p.n]=zero())}
  up(q,k,v=1){this.row(q)[IX[k]]+=v}
  clear(){this.pb={touch:[],po:[],as:[],er:[],tries:[],rd:[],outs:[],att:null,eb:undefined}}
  touch(q){if(q&&this.pb.touch.at(-1)!==q)this.pb.touch.push(q)}
  first(q){this.touch(q)}
  tryMiss(q){this.pb.eb??=undefined}
  /** 실책. on1: 타자가 아직 1루를 밟지 못한 때 */
  err(q,on1){if(!q)return;this.pb.er.push(q);const b=this.m.br;if(this.pb.eb===undefined)this.pb.eb=on1||!b||b.b===0?0:b.b}
  rdOut(F){this.pb.rd.push(...F)}
  out(r,why){const m=this.m,P=this.pb;P.outs.push({r,why});const q=m.holder||m.pr&&m.pr.q;if(!q)return;P.po.push(q);const seen=new Set([q]);for(let i=P.touch.length-1;i>=0&&seen.size<4;i--){const t=P.touch[i];if(!seen.has(t)){seen.add(t);P.as.push(t)}}P.touch=[q]}
  so(){const m=this.m;if(m.scenario||m.practice)return;const q=m.bq;this.up(q,'pa');this.up(q,'ab');this.up(q,'so');if(m.runners.some(r=>r.b>1))this.up(q,'rpa');this.clear()}
  play({runs,voided}){const m=this.m,P=this.pb,b=m.br,q=m.bq;if(m.scenario)return;this.up(q,'pa');
    const forced=P.outs.some(o=>o.r!==b&&/포스/.test(o.why)),fly=P.outs.some(o=>o.r===b&&/뜬공/.test(o.why)),sf=fly&&runs>0;let n=b.home?4:b.b;if(m.fl.hr&&!b.out)n=4;
    if(b.out&&b.b<1)n=0;let hit=n>0;if(hit&&P.eb===0){hit=false;this.up(q,'re')}else if(hit&&forced&&!m.fl.hr){hit=false;this.up(q,'fc')}else if(hit&&P.eb!==undefined)n=Math.min(n,Math.max(1,P.eb));
    if(sf)this.up(q,'sf');else this.up(q,'ab');const rp=(m.snap||[]).some(r=>r.b>1);if(rp&&!sf)this.up(q,'rpa');
    if(hit){this.up(q,'h');if(n===2)this.up(q,'d2');if(n===3)this.up(q,'d3');if(n===4)(m.fl.hr?this.up(q,'hr'):this.up(q,'hr'));if(rp)this.up(q,'rh')}
    if(!voided&&P.eb!==0)this.up(q,'bi',runs);if(!voided||runs)m.runEv.slice(0,runs).forEach(e=>this.up(e.r.q,'r'));
    const d=m.hitDir||0;this.up(q,d<-15?'dl':d>15?'dr':'dm');const L=m.hitFar||0,R=this.row(q);R[IX.far]=Math.max(R[IX.far],Math.round(L));
    for(const f of P.po)this.up(f.q,'po');for(const f of P.as)this.up(f.q,'as');for(const f of P.er)this.up(f.q,'er');for(const [f,ok] of P.tries){this.up(f.q,'nt');if(ok===true||ok===null&&P.po.includes(f))this.up(f.q,'ns')}
    if(P.po.length>1)for(const f of new Set([...P.po,...P.as]))this.up(f.q,'dp');for(const f of new Set(P.rd))this.up(f.q,'rd');this.clear()}
}
// ---------- 다른 팀끼리의 경기: 점수에 맞춰 능력치로 기록을 나눔
const pick=(L,w,rnd)=>{let t=0;const W=L.map(x=>{const v=Math.max(.01,w(x));t+=v;return v});let r=rnd()*t;for(let i=0;i<L.length;i++){r-=W[i];if(r<=0)return L[i]}return L.at(-1)};
/** pl: 선수들, R: 낸 점수, inn: 이닝. 반환 {이름: 기록} 과 상대에게 준 아웃 수 */
export function simBat(pl,R,inn,rnd=Math.random){const o={};pl.forEach(p=>{const a=o[p.n]=zero();a[IX.g]=1;a[IX.pa]=a[IX.ab]=inn});const PA=pl.length*inn,H=Math.min(PA-3,Math.max(R+(rnd()*2|0),Math.round(R*.95+2+rnd()*4)));let hr=0;const hit=[];
  for(let i=0;i<H;i++){const p=pick(pl.filter(p=>o[p.n][IX.h]<inn),p=>Math.pow((p.st[1]*.6+p.st[0]*.25+p.st[3]*.15)/50,2),rnd),a=o[p.n];a[IX.h]++;hit.push(p);const w=rnd(),pw=p.st[0]/100;if(hr<R&&w<.10*pw+.01){a[IX.hr]++;hr++}else if(w<.10*pw+.03+p.st[3]/2200)a[IX.d3]++;else if(w<.36*pw+.10)a[IX.d2]++;a[rnd()<.36?IX.dl:rnd()<.5?IX.dm:IX.dr]++;a[IX.far]=Math.max(a[IX.far],Math.round(14+p.st[0]*.22+rnd()*12))}
  let left=R;pl.forEach(p=>{const a=o[p.n];a[IX.r]+=a[IX.hr];a[IX.bi]+=a[IX.hr];left-=a[IX.hr]});for(;left>0;left--){o[pick(hit.length?hit:pl,p=>p.st[3],rnd).n][IX.r]++;o[pick(hit.length?hit:pl,p=>p.st[0],rnd).n][IX.bi]++}
  for(let i=0,k=(rnd()*3|0);i<k;i++){const p=pick(pl,p=>100-p.st[1],rnd),a=o[p.n];if(a[IX.h]<a[IX.ab])a[IX.so]++}
  for(const p of pl){const a=o[p.n];a[IX.rpa]=rnd()*inn|0;a[IX.rh]=Math.min(a[IX.h],Math.round(a[IX.rpa]*(a[IX.h]/inn)))}
  return {o,outs:PA-H}}
export function simFld(o,pl,outs,rnd=Math.random){const f=p=>/본루수|1루수/.test(p.pos)?3:/2루수|유격수/.test(p.pos)?1.5:1,as=p=>/유격수|2루수|3루수/.test(p.pos)?3:.6;for(let i=0;i<outs;i++){const p=pick(pl,f,rnd);o[p.n][IX.po]++;if(rnd()<.55){const q=pick(pl.filter(x=>x!==p),as,rnd);o[q.n][IX.as]++}if(rnd()<.07){const q=pick(pl,p=>p.st[6]+p.st[5],rnd);o[q.n][IX.nt]++;if(rnd()<.6)o[q.n][IX.ns]++}}
  for(let i=0,k=rnd()*2.4|0;i<k;i++)o[pick(pl,p=>105-p.st[6],rnd).n][IX.er]++;if(rnd()<.4){const a=pick(pl,as,rnd),b=pick(pl,f,rnd);o[a.n][IX.dp]++;if(b!==a)o[b.n][IX.dp]++}}
