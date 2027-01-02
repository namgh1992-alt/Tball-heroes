// 저장, 시즌, 성장, 뽑기 계산
import {DB} from './data.js';
import {SK,skOf} from './skins.js';
import {KN} from './skins.js';
import {RF,IX,zero,addTo,simBat,simFld} from './stat.js';
export {SK,skOf,KN};
export const KEY='ontu-teeball-v1',GR=['일반','희귀','영웅','레전드'],ODDS=[60,28,10,2],SHARD=[30,40,60,100],EXCH=[150,350,900,2200],LVM=[20,20,25,30];
/** 등급마다 다른 최고 레벨: 일반·희귀 20, 영웅 25, 레전드 30 */
export const lmax=n=>LVM[grOf(n)]??20;
export const P=Object.fromEntries(DB.players.map(p=>[p.n,p])),STN=DB.stn;
export const POS=['본루수','1루수','2루수','3루수','제1유격수','제2유격수','좌익수','제1중견수','제2중견수','우익수'],POS6=['본루수','1루수','제1유격수','3루수','좌익수','우익수'];
// 실제로 경기에 쓰이는 물건만 상점에 둡니다
export const ITEMS=[
 {n:'주먹밥',k:'간식',fx:'우리 팀 모든 능력 +2',c:60},{n:'시원한 보리차',k:'간식',fx:'우리 팀 집중 +8. 힘 막대가 천천히 움직여요',c:50},{n:'바나나',k:'간식',fx:'우리 팀 스피드 +5',c:50},{n:'응원 간식 상자',k:'간식',fx:'응원 게이지 50에서 시작',c:60},
 {n:'돋보기 렌즈',k:'작전 카드',fx:'타격 때 가장 넓은 빈 곳을 표시',c:60},{n:'바람개비',k:'작전 카드',fx:'타격 때 공이 떨어질 자리를 미리 표시',c:60},{n:'감독님 손짓',k:'작전 카드',fx:'주루 때 더 갈지 멈출지 추천',c:60},{n:'침착 호루라기',k:'작전 카드',fx:'던질 곳을 고르는 시간 2초 추가',c:70}];
export const DECO=[{n:'반짝이 공 꼬리',fx:'타구가 무지갯빛 길을 남겨요',c:250},{n:'동물 귀 모자',fx:'우리 팀 모두 동물 귀 모자를 써요',c:200},{n:'운동장 꽃길',fx:'담장 앞에 꽃이 피어요',c:300},{n:'응원 깃발',fx:'관중석 위에 깃발이 펄럭여요',c:200}];
export const COLORS=[['남색·노랑','#20296A','#F2C14E'],['빨강·하양','#C8372D','#FBE9D0'],['초록·크림','#2F7D5B','#E9F2E4'],['하늘·남색','#3C9BD6','#20296A'],['보라·연두','#5B4BB5','#C9E265'],['주황·청록','#E07A2B','#1F6F6C'],['분홍·남색','#E0708F','#20296A']];
/** 모이는 단계. 많이 모일수록 큰 효과로 바뀜: 10명 > 7명 > 5명 > 3명. 6인제에서는 여섯 명이 다 모이면 7명 효과 */
export const STEP=[3,5,7,10],stepsOf=N=>N===6?[3,5,6]:STEP;
export const stepOf=(n,N=10)=>{let k=0;stepsOf(N).forEach((s,i)=>{if(n>=s)k=i+1});return k};
/** 같은 신화 팀 효과: 모든 능력이 고르게 오르고 팀 특성 두 가지는 더 오름. 능력 열 가지에 오르는 값의 합은 어느 팀이든 28, 46, 72, 105.
 *  같은 단계의 같은 등급 보너스(레전드 25, 40, 65, 95)보다 언제나 조금 크고, 나눠 모은 것(3+3+3, 5+5, 7+3)보다 한 팀 10명이 더 큼 */
const TV=[[7,5,2],[8,6,4],[13,11,6],[18,15,9]],
  OLY=['파워 +4, 정확 +4, 포구 +4, 팀워크 +4, 나머지 능력 +2','파워 +6, 정확 +6, 포구 +6, 나머지 능력 +4','파워 +9, 정확 +9, 포구 +9, 팀워크 +9, 나머지 능력 +6','파워 +14, 정확 +14, 포구 +14, 나머지 능력 +9'];
const TRAIT={'아사달 루미너스':['팀워크','집중'],'칼레발라 포레스트':['집중','팀워크'],'타라 클로버즈':['정확','파워'],'나일 팔콘스':['포구','스피드'],'다카마 템페스트':['스피드','주루센스'],'치첸 재규어즈':['수비반응','송구속도'],'부얀 블레이즈':['송구속도','송구정확'],'우루크 포트리스':['포구','수비반응'],'발할라 스톰':['파워','스피드'],'곤륜 오라클즈':['주루센스','집중']};
const fxT=(t,m,s,r)=>TRAIT[t]?`${TRAIT[t][0]} +${m}, ${TRAIT[t][1]} +${s}, 나머지 능력 +${r}`:null;
const parse=t=>{const o=Array(10).fill(0),L=[...t.matchAll(/(나머지 능력|[가-힣]+) \+(\d+)/g)],r=L.find(m=>m[1]==='나머지 능력');if(r)o.fill(+r[2]);for(const m of L){const i=STN.indexOf(m[1]);if(i>=0)o[i]=+m[2]}return o};
export const teamFx=DB.teams.map(t=>{const tx=TV.map((v,k)=>fxT(t.name,...v)||OLY[k]);return {name:t.name,tx,fx:tx.map(parse)}});
/** 시너지 색: 같은 신화 팀끼리 같은 빛 */
export const AUC=['#FFC93C','#4FDDA0','#A5EA4F','#36D3E6','#FF6E6E','#FF9A3C','#FF66B0','#D9A877','#6DB1FF','#B78BFF','#F4F0FF'];
export const grp=p=>/익수|견수/.test(p)?'외야':'내야';
const TIX=n=>DB.teams.findIndex(t=>t.name===n);
/** 첫 팀: 고른 팀의 일반 선수 네 명과, 다른 팀마다 한 명씩 여섯 명. 모두 일반 등급이고 열 자리를 채움 */
export function starter(b){const T=DB.teams[b].name,C=DB.players.filter(p=>p.g==='일반'),L=[],used=new Set([T]);const add=(p,pos)=>{L.push({n:p.n,pos});used.add(p.team)};
  C.filter(p=>p.team===T).forEach(p=>add(p,L.some(l=>l.pos===p.pos)?null:p.pos));const need=()=>POS.filter(x=>!L.some(l=>l.pos===x));L.filter(l=>!l.pos).forEach(l=>l.pos=need()[0]);
  const free=()=>C.filter(p=>!used.has(p.team)),pick=A=>A[Math.random()*A.length|0];
  for(const pos of need().sort((a,b)=>C.filter(p=>p.pos===a).length-C.filter(p=>p.pos===b).length)){const F=free(),A=F.filter(p=>p.pos===pos),B=F.filter(p=>grp(p.pos)===grp(pos)&&!need().includes(p.pos)),D=F.filter(p=>grp(p.pos)===grp(pos));add(pick(A.length?A:B.length?B:D.length?D:F),pos)}
  return L.sort((a,b)=>POS.indexOf(a.pos)-POS.indexOf(b.pos))}
const rookie=n=>({lv:1,xp:0,g:GR.indexOf(P[n].g),eq:{},up:0});
export function fresh(){const L=starter(0),own={};L.forEach(l=>own[l.n]=rookie(l.n));
  return {v:2,nick:'우리 반',coins:300,tickets:1,ps:{},dp:{},fz:[0,0,0],own,line:L,eq:{},items:{'주먹밥':1,'돋보기 렌즈':1},deco:{},on:{},uni:[DB.teams[0].a,DB.teams[0].b],tut:{},cards:{},rec:[0,0],pity:[0,0],pulls:{},ga:[],hist:[],season:null,
   set:{rule:'all',size:10,cold:10,bgm:true,ump:true,inn:0,games:3,gacha:true,rec:'all',sound:true,voice:false,cards:true,assist:0,low:false,q:'auto',cine:true,full:true,home:'art'}}}
/** 예전 기록 맞추기: 아사달 선수의 새 등급을 반영하고, 이미 하던 사람은 팀 만들기와 훈련을 건너뜀 */
function norm(o,f){const r=Object.assign(f,o,{set:{...f.set,...(o.set||{})}});delete r.lock;if((o.v||1)<2&&o.own){r.v=2;r.base=0;if(o.season||Object.keys(o.tut||{}).length>=8)r.tutDone=1;
    for(const n in r.own){const p=P[n];if(!p||p.team!==DB.teams[0].name)continue;const g=GR.indexOf(p.g),k=r.own[n].up||0,t=g+k;r.own[n].g=Math.min(3,t);if(t>3){r.own[n].up=3-g;r.shards=(r.shards||0)+240*(t-3)}}}
  // 예전의 공용 조각은 주전 선수들에게 똑같이 나눠 줌
  r.ps=r.ps||{};r.dp=r.dp||{};r.fz=r.fz||[0,0,0];if(r.shards>0){const L=(r.line||[]).map(l=>l.n).filter(n=>r.own[n]);if(L.length){const q=Math.ceil(r.shards/L.length);L.forEach(n=>r.ps[n]=(r.ps[n]||0)+q)}}delete r.shards;return r}
/** 선수마다 따로 모으는 조각 */
export const psOf=n=>S.ps&&S.ps[n]||0;
/** 선수 함에 보관 중인 겹친 선수 수 */
export const dpOf=n=>S.dp&&S.dp[n]||0;
/** 겹친 선수 k명을 그 선수의 조각으로 바꿈 */
export function toPs(n,k=1){k=Math.min(k,dpOf(n));if(k<1)return 0;S.dp[n]-=k;if(!S.dp[n])delete S.dp[n];const v=k*SHARD[GR.indexOf(P[n].g)];addPs(n,v);save();return v}
export const addPs=(n,v)=>{S.ps=S.ps||{};S.ps[n]=Math.max(0,psOf(n)+v)};
export let S=fresh();
// ---------- 학생별 기록. 학교 이름과 닉네임마다 이 기기에 따로 저장하고, 밖으로 보내지 않음
const ls={g:k=>{try{return localStorage.getItem(k)}catch{return null}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},d:k=>{try{localStorage.removeItem(k)}catch{}}};
const LK=KEY+'-lock',WK=KEY+'-who',OLD=KEY+'-moved';
const pkey=w=>KEY+'|'+w.sc.replace(/\s/g,'').toLowerCase().replace(/초등학교$/,'초')+'|'+w.nk.toLowerCase();
/** 마지막으로 하던 사람 */
export const last=()=>{try{const w=JSON.parse(ls.g(WK));return w&&w.sc&&w.nk?w:null}catch{return null}};
let who=null;export const me=()=>who;
const parseS=t=>{try{return t?norm(JSON.parse(t),fresh()):null}catch{return null}};
export function load(){const r=load0();fixPost();return r}
function load0(){const w=last(),old=ls.g(KEY);S=w&&parseS(ls.g(pkey(w)))||!ls.g(OLD)&&parseS(old)||fresh();ls.d(LK);return S}
export function save(){if(who)ls.s(pkey(who),JSON.stringify(S))}
/** 학교와 닉네임으로 시작. 처음 쓰는 이름이면 새 기록을 만들고, 로그인이 생기기 전의 기록은 처음 들어온 사람이 이어받음. 새 기록이면 true */
export function login(sc,nk){save();who={sc:sc.trim().replace(/\s+/g,' '),nk:nk.trim()};const mine=parseS(ls.g(pkey(who))),old=!mine&&!ls.g(OLD)&&parseS(ls.g(KEY));S=mine||old||fresh();if(old)ls.s(OLD,'1');fixPost();S.nick=who.nk;S.school=who.sc;ls.s(WK,JSON.stringify(who));save();return !mine&&!old}
/** 내 닉네임과 기록을 이 기기에서 지움 */
export function wipe(){if(who)ls.d(pkey(who));who=null;ls.d(WK);S=fresh()}
export function logout(){save();who=null}
export function setS(o){S=norm(o,fresh());fixPost();if(who){S.nick=who.nk;S.school=who.sc}save()}
// ---------- 기반 팀. 시즌 안의 번호(0=우리, 1~10=상대)와 팀 번호를 서로 바꿈
export const base=()=>S.base||0,need=()=>S.base===undefined;
export const tm=i=>i===0?base():i===base()?0:i;
export const us=()=>DB.teams[base()];
export const opp=k=>tm(k)===k?DB.opp[k-1]:{...DB.opp[k-1],name:DB.teams[0].name,feat:'서로 믿고 끝까지 함께 뛰는 팀',how:'짧은 안타를 이어 치고 서로 뒤를 잘 받쳐 줌'};
export const colors=()=>[['우리 팀 색',us().a,us().b],...COLORS.slice(1)];
export const canBase=()=>!S.season||S.season.mode==='end';
export function makeTeam(b,L){S.base=b;S.own={};L.forEach(l=>S.own[l.n]=rookie(l.n));S.line=L.map(l=>({...l}));S.uni=[us().a,us().b];delete S.home;delete S.decks;S.dk=0;autoLine();save()}
export function changeBase(b){const o=us(),same=S.uni[0]===o.a&&S.uni[1]===o.b;S.base=b;if(same)S.uni=[us().a,us().b];delete S.home;let k=0;DB.players.filter(p=>p.team===us().name&&p.g==='일반'&&!S.own[p.n]).forEach(p=>{S.own[p.n]=rookie(p.n);k++});save();return k}
export const tutOver=()=>!!S.tutDone||!!S.season||Object.keys(S.tut).length>=8;
/** 배치 덱 세 개. 지금 쓰는 덱은 늘 S.line이고, 나머지는 S.decks에 보관 */
export const DKN=3,dkNow=()=>S.dk||0;
const okDk=L=>Array.isArray(L)&&L.length===S.line.length&&L.every(l=>S.own[l.n]);
export const deckOf=i=>i===dkNow()?S.line:okDk((S.decks||[])[i])?S.decks[i]:null;
export const deckN=()=>[...Array(DKN).keys()].filter(i=>deckOf(i)).length;
/** 덱 바꾸기. 비어 있으면 지금 배치를 복사해서 새로 만듦(true) */
export function useDeck(i){if(i===dkNow()||!(i>=0&&i<DKN))return false;const L=deckOf(i),c=q=>q.map(l=>({...l}));S.decks=S.decks||[];S.decks[dkNow()]=c(S.line);S.line=c(L||S.line);S.decks[i]=null;S.dk=i;save();return !L}
export function dropDeck(){if(deckN()<2)return false;const d=dkNow(),j=[...Array(DKN).keys()].find(i=>i!==d&&deckOf(i));S.line=deckOf(j);S.decks[j]=null;S.decks[d]=null;S.dk=j;save();return true}
export function deckPower(i){const L=deckOf(i);if(!L)return 0;const o=S.line;S.line=L;try{return ourPower()}finally{S.line=o}}
/** 이 선수가 들어 있는 다른 덱 번호들 */
export const inDecks=n=>[...Array(DKN).keys()].filter(i=>i!==dkNow()&&(deckOf(i)||[]).some(l=>l.n===n));
export function place(n,i){const j=S.line.findIndex(l=>l.n===n);if(i===j)return false;if(j>=0)[S.line[i].n,S.line[j].n]=[S.line[j].n,S.line[i].n];else S.line[i].n=n;save();return true}
export const xpNeed=l=>60+l*20;
export const grOf=n=>S.own[n]?S.own[n].g:GR.indexOf(P[n].g);
const eqOf=n=>DB.eq.find(e=>e.n===n);
/** 선수의 지금 능력치 */
export function statOf(n){const p=P[n],o=S.own[n],s=p.st.slice();if(!o)return s;const add=(o.lv-1)*.95+(o.up||0)*6+((S.season?S.season.no:1)-1)*2+(o.gain||0),en=o.en?o.en.s:null;const ex=Array(10).fill(0);for(const k in o.eq){const e=eqOf(o.eq[k]);if(e)for(const a in e.fx)ex[STN.indexOf(a)]+=e.fx[a]}
  return s.map((v,i)=>Math.min(105,v+add+(en?en[i]:0)+Math.max(-15,Math.min(15,ex[i]))))}
// ---------- 스킨과 겉모습
/** 선수의 지금 겉모습: 기본 + 차림새 스킨 + 동물 귀 모자. 배트·글러브 스킨과 강화 단계도 함께 */
export function skinned(n){const p=P[n],o=S.own[n];if(!o)return p;let look=p.look;const k=o.sk||{},f=k.out&&skOf(k.out);let ov=f?{...f.o}:null;if(S.on['동물 귀 모자'])ov={...ov,hat:p.n.charCodeAt(0)%2?'bear':'cat'};if(ov)look={...look,...ov};return {...p,look,ov,wr:k,eq:o.eq,en:o.en?o.en.n:0}}
export function buySkin(n){const s=skOf(n);S.skin=S.skin||{};if(S.skin[n]||S.coins<s.c)return false;S.coins-=s.c;S.skin[n]=1;save();return true}
export function wear(n,k,v){const o=S.own[n];o.sk=o.sk||{};if(v)o.sk[k]=v;else delete o.sk[k]}
export function wearAll(v){const s=skOf(v),on=lineOf(10).every(l=>(S.own[l.n].sk||{})[s.k]===v);for(const n in S.own)wear(n,s.k,on?null:v);save();return !on}
// ---------- 선수 강화: 실패 없이 한 단계씩, 고른 두 능력치가 오름
export const EMAX=10,COURSE=[{n:'힘 강화',s:[0,7],a:'swing',p:'bat',d:'멀리 치고 빠르게 던져요'},{n:'눈 강화',s:[1,2],a:'swing',p:'bat',d:'공을 끝까지 보고 맞혀요'},{n:'발 강화',s:[3,4],a:'run',p:'',d:'빨리 뛰고 알맞게 멈춰요'},{n:'글러브 강화',s:[5,6],a:'scoop',p:'glove',d:'빨리 움직여 놓치지 않아요'},{n:'마음 강화',s:[8,9],a:'throw',p:'glove',d:'정확히 던지고 서로 도와요'}];
export const enOf=n=>S.own[n]&&S.own[n].en||{n:0,s:Array(10).fill(0),sh:0};
export const enCost=k=>({c:50+25*k,sh:5+3*k});
/** 값을 내고 한 단계 올림. 가장 작은 상승(+2)은 바로 주므로 도중에 나가도 손해가 없음 */
export function enStart(n,ci){const e=enOf(n),z=enCost(e.n);if(!S.own[n]||e.n>=EMAX||S.coins<z.c||psOf(n)<z.sh)return null;S.coins-=z.c;addPs(n,-z.sh);const s=e.s.slice();COURSE[ci].s.forEach(i=>s[i]+=2);S.own[n].en={n:e.n+1,s,sh:(e.sh||0)+z.sh};save();return S.own[n].en}
export function enBonus(n,ci,v){const e=S.own[n].en;COURSE[ci].s.forEach(i=>e.s[i]+=v);save()}
export function enReset(n){const e=enOf(n);if(!e.n)return 0;addPs(n,e.sh);delete S.own[n].en;save();return e.sh}
export const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
/** 볼 수 있는 자리 이름. 레전드는 두 자리 */
export const posOf=p=>p.pos2?p.pos+' · '+p.pos2:p.pos;
export const fit=(p,pos)=>p.pos===pos||p.pos2===pos||p.ty==='만능형'?1:grp(p.pos)===grp(pos)||p.pos2&&grp(p.pos2)===grp(pos)?.95:.85;
/** 한 팀 인원(설정)과 그 인원에 드는 선수 */
export const size=()=>+S.set.size===6?6:10;
/** 콜드게임 점수 차(설정). 0이면 끝까지 */
export const coldN=()=>+S.set.cold||0;
export const lineOf=(n=size())=>S.line.filter(l=>n===10||POS6.includes(l.pos));
export function synergy(line=lineOf()){const c={},N=line.length;line.forEach(l=>{const t=P[l.n].team;c[t]=(c[t]||0)+1});return teamFx.map(t=>{const n=c[t.name]||0;return {...t,n,N,k:stepOf(n,N)}}).filter(t=>t.n>0).sort((a,b)=>b.n-a.n)}
/** 같은 등급끼리 모이면 받는 보너스(3, 5, 7, 10명). 동, 은, 금, 플래티넘, 전원 레전드는 다이아. 같은 팀 효과보다 조금 작음 */
export const GB=[[1,2,3,4],[1.5,2.5,4,5.5],[2,3,5,7],[2.5,4,6.5,9.5]],TN=['','동','은','금','플래티넘','다이아'];
export function gradeFx(line=lineOf()){const N=line.length,T=stepsOf(N),c=[0,0,0,0];line.forEach(l=>c[grOf(l.n)]++);return c.map((n,g)=>{const k=stepOf(n,N);return {g,n,N,k,t:n===N&&g===3?5:k,v:k?GB[g][k-1]:0,T}})}
export const allLegend=(n=size())=>gradeFx(lineOf(n))[3].t===5;
export const gradeUp=(line=lineOf())=>gradeFx(line).reduce((a,x)=>a+x.v,0);
/** 시너지로 빛나는 선수의 빛깔 */
export function auraOf(line=lineOf()){const m={};synergy(line).filter(t=>t.k).forEach(t=>m[t.name]={c:AUC[TIX(t.name)],k:t.k>=2?2:1});return n=>m[P[n].team]||null}
/** 지금 팀 효과로 오르는 능력 열 가지. 많이 모인 단계의 효과가 앞 단계를 대신함 */
export function teamAd(line=lineOf()){const ad=Array(10).fill(gradeUp(line));synergy(line).forEach(t=>{if(t.k)t.fx[t.k-1].forEach((v,i)=>ad[i]+=v)});return ad}
/** 능력 +값 묶음을 읽기 쉬운 글로. 모두 같이 오르는 만큼은 한 번에 */
export const adText=ad=>{const m=Math.min(...ad),L=ad.map((v,i)=>[STN[i],v]).filter(x=>x[1]>m).sort((a,b)=>b[1]-a[1]);return [...L,...(m?[[L.length?'나머지 능력':'모든 능력',m]]:[])].map(x=>`${x[0]} +${x[1]}`)};
export function ourPlayers(n,use=[]){const ad=teamAd(lineOf(n));
  if(use.includes('주먹밥'))for(let i=0;i<10;i++)ad[i]+=2;if(use.includes('시원한 보리차'))ad[2]+=8;if(use.includes('바나나'))ad[3]+=5;
  return lineOf(n).map(l=>{const p=skinned(l.n);return {...p,slot:l.pos,gr:grOf(l.n),fit:fit(p,l.pos),st:statOf(l.n).map((v,i)=>v+ad[i])}})}
export const ourPower=()=>avg(ourPlayers(size()).map(p=>avg(p.st)*p.fit));
/** 팀 수치: 공격, 수비, 주루, 팀워크와 효과로 오른 만큼 */
export function teamStat(){const L=ourPlayers(size()),q=k=>avg(L.map(p=>avg(k.map(i=>p.st[i]))*(k[0]>=5&&k[0]<9?p.fit:1)));const raw=avg(lineOf().map(l=>avg(statOf(l.n))*fit(P[l.n],l.pos)));return {all:ourPower(),up:ourPower()-raw,atk:q([0,1,2]),def:q([5,6,7,8]),run:q([3,4]),tem:q([9])}}
// ---------- 상대 팀
const AV=[0,1,1,2,2,5,3,4,4,5];
/** 시즌마다 상대의 힘: 첫 시즌과 두 번째 시즌은 조금 약하고, 네 번째 시즌부터는 갈수록 더 세짐 */
const SM=[.84,.90,.95,.985,1.01,1.04,1.06],
  // 상대의 포구, 송구정확, 판단은 모든 시즌에서 100%. 송구속도(SDF)만 낮게 시작해서 시즌마다 좋아짐. CO: 1루와 3루 쪽 외곽(좌익수, 우익수)과 1루수, 3루수의 송구속도에서 더 빼는 값
  SDF=[.60,.72,.84,.93,1,1.02,1.04],CO=[[22,10],[16,7],[10,4],[5,2],[0,0]],SB=[0,0,0,.02,.04],SD=[1,.7,.3,0],ofS=(A,no)=>A[Math.min(A.length,Math.max(1,no))-1];
export function oppStat(k,no,plus=0){const m=ofS(SM,no);return DB.opp[k-1].st.map((v,i)=>{const L=95;return Math.min(98,(L-(L-v)*Math.pow(.78,no-1))*m+plus)})}
export function oppTeam(k,no,plus,n){const q=tm(k),t=DB.teams[q],st=oppStat(k,no,plus),vd=ofS(SDF,no),pl=DB.players.filter(p=>p.team===t.name&&(n===10||POS6.includes(p.pos)));
  return {name:t.name,uni:{a:t.a,b:t.b,m:q},trait:{pull:0,foul:q===2?.16:.09,fly:q===3?.62:q===8?.5:q===5?.2:.34},ov:avg(st),
   players:pl.map(p=>{const m=avg(p.st),co=/^[좌우]익수$/.test(p.pos)?ofS(CO,no)[0]:/^[13]루수$/.test(p.pos)?ofS(CO,no)[1]:0;return {...p,slot:p.pos,gr:GR.indexOf(p.g),st:p.st.map((v,i)=>Math.max(8,Math.min(99,(i===7?(st[AV[i]]-plus)*vd+plus:st[AV[i]])+(v-m)*.6-(i===7?co:0))))}})}}
/** 시즌마다 상대 수비를 얼마나 느슨하게 할지(0~1) */
export const easeD=no=>ofS(SD,no);
/** 상대 수비가 알맞은 곳으로 던질 비율 */
export const bookOf=(ov,no=3)=>Math.max(.45,Math.min(.97,.45+ov*.0055+ofS(SB,no)));
// ---------- 시즌
export function newSeason(){archive();const no=S.season?S.season.no+1:1;const st={};for(let i=0;i<11;i++)st[i]={w:0,l:0,t:0,rs:0,ra:0};
  S.season={no,rd:0,g:0,st,log:{},mode:'reg',okc:{},stat:{dp:0,hr:0,cards:[0,0],cheers:0}};if(no>1)for(const n in S.own){}skipBye();save()}
export const curOpp=()=>{const se=S.season;if(se.mode==='reg'){const p=DB.sched[se.rd].find(q=>q[0]===0);return p[1]}return se.post.opp};
function skipBye(){const se=S.season;while(se.mode==='reg'&&se.rd<11&&DB.sched[se.rd].find(q=>q[0]===0)[1]==='B'){simRound(se.rd);se.rd++}if(se.mode==='reg'&&se.rd>=11)startPost()}
const ovOf=i=>i===0?ourPower():avg(oppStat(i,S.season.no,0));
const pr=(a,b)=>1/(1+Math.exp(-(a-b)*.09));
function add(i,j,a,b){const st=S.season.st,x=st[i],y=st[j];x.rs+=a;x.ra+=b;y.rs+=b;y.ra+=a;if(a>b){x.w++;y.l++}else if(b>a){y.w++;x.l++}else{x.t++;y.t++}}
function simGame(i,j,rnd=Math.random){const p=pr(ovOf(i),ovOf(j));const lo=2+(rnd()*5|0),d=1+(rnd()*4|0);const w=rnd()<p;return w?[lo+d,lo]:[lo,lo+d]}
function simRound(r){for(const [a,b] of DB.sched[r]){if(a===0||b===0||a==='B'||b==='B')continue;for(let g=0;g<S.set.games;g++){const sc=simGame(a,b);add(a,b,...sc);simRec(a,b,...sc)}}}
export const table=()=>Object.entries(S.season.st).map(([i,s])=>({i:+i,team:tm(+i),name:DB.teams[tm(+i)].name,...s,pct:s.w+s.l?s.w/(s.w+s.l):.0,df:s.rs-s.ra})).sort((a,b)=>b.pct-a.pct||b.df-a.df||a.i-b.i);
/** 이번 경기 구장: 홀수 차전은 우리 홈, 짝수 차전은 상대 홈. 한 경기만 하면 상대 홈 */
export const homePark=()=>S.home??base();
export function parkOf(p){const home=p.post?(p.g%2===1)===upper(p.k):S.set.games>1&&p.g===1;return {home,i:home?homePark():tm(p.k)}}
export const parkOpen=i=>i===base()||!!(S.parks&&S.parks[i])||!!(S.season&&(S.season.log[tm(i)]||[]).some(r=>r[2]===0));
export function gamePlan(){const se=S.season,k=curOpp(),post=se.mode!=='reg';const six=!post&&se.no===1&&k<=3;const inn=S.set.inn||(six?(k===3?3:2):3);const plus=(post?POST[se.mode].plus:0)+Math.min(2,se.g);
  return {k,n:size(),inn,plus,g:se.g+1,of:post?POST[se.mode].n*2-1:S.set.games,post,mode:se.mode,name:DB.teams[tm(k)].name}}
/** 하던 경기. 상대가 맞을 때만 이어서 할 수 있음 */
export function liveGame(){const se=S.season,L=se&&se.live;if(!L)return null;if(se.mode==='end'||L.p.mode!==se.mode||L.p.k!==curOpp()){delete se.live;return null}return L}
export const packUs=(L,a=auraOf(L.map(p=>({n:p.n,pos:p.slot}))))=>L.map(p=>({n:p.n,au:a(p.n)||undefined,slot:p.slot,fit:p.fit,gr:p.gr,st:p.st.map(v=>Math.round(v*100)/100)}));
export const openUs=L=>L.map(q=>{const p=skinned(q.n);return {...p,slot:q.slot,fit:q.fit,gr:q.gr??grOf(q.n),au:q.au,st:q.st.slice()}});
export function liveText(L){const s=L.snap,t=a=>a.reduce((x,y)=>x+(y||0),0);return s?`${s.inn+1}회${s.half?'말':'초'} · ${t(s.score[0])} : ${t(s.score[1])}`:'1회초부터'}
/** 경기 결과 기록. 반환: 다음에 보여 줄 일 */
export function record(us,them,win){ // win 0=우리,1=상대,-1=비김
  const se=S.season,k=curOpp(),ev=[];se.log[k+(se.mode==='reg'?'':se.mode)]=(se.log[k+(se.mode==='reg'?'':se.mode)]||[]).concat([[us,them,win]]);
  if(se.mode==='reg'){const st=se.st;st[0].rs+=us;st[0].ra+=them;st[k].rs+=them;st[k].ra+=us;if(win===0){st[0].w++;st[k].l++}else if(win===1){st[k].w++;st[0].l++}else{st[0].t++;st[k].t++}
    se.g++;if(se.g>=S.set.games){const L=se.log[k],w=L.filter(x=>x[2]===0).length,l=L.filter(x=>x[2]===1).length;if(w>l){S.coins+=gameC(SERC);ev.push('series')}simRound(se.rd);se.rd++;se.g=0;skipBye();if(se.mode!=='reg')ev.push('regend')}}
  else{const q=se.post,md=se.mode,B=q.B[md];if(win===-1)win=upper(k)?0:1;const mine=B.a===0?'x':'y',his=mine==='x'?'y':'x';win===0?B[mine]++:B[his]++;q.w=B[mine];q.l=B[his];se.g++;const need=POST[md].n;
    if(q.w>=need||q.l>=need){const won=q.w>=need;B.win=won?0:k;if(won&&md!=='hs'){nextPost(md==='wc'?'po':'hs');ev.push('up')}else{if(md==='wc'){simPost('po',k);simPost('hs',q.B.po.win)}else if(md==='po')simPost('hs',k);q.champ=q.B.hs.win;endSeason(won?0:md==='hs'?1:md==='po'?2:3);ev.push('end')}}}
  save();return ev}
// ---------- 포스트시즌: 4위부터 한 계단씩 올라가는 사다리. 와일드카드(3위-4위) → 플레이오프(2위) → 히어로즈 시리즈(1위)
/** n: 먼저 이겨야 하는 경기 수, up: 기다리는 팀의 순위, plus: 상대 능력에 더하는 값 */
export const POST={wc:{t:'와일드카드',n:1,up:2,plus:1,how:'1판 1선승'},po:{t:'플레이오프',n:2,up:1,plus:2,how:'3판 2선승'},hs:{t:'히어로즈 시리즈',n:3,up:0,plus:4,how:'5판 3선승'}};
/** 정규시즌 순위가 우리가 더 높은지: 먼저 홈에서 하고, 비기면 이긴 것으로 함 */
const upper=k=>{const T=S.season.post.top;return T.indexOf(0)<T.indexOf(k)};
function simSeries(a,b,n){let x=0,y=0;while(x<n&&y<n)Math.random()<pr(ovOf(a),ovOf(b))?x++:y++;return {a,b,x,y,win:x>y?a:b}}
const simPost=(md,low)=>S.season.post.B[md]=simSeries(S.season.post.top[POST[md].up],low,POST[md].n);
/** 우리가 나가는 다음 시리즈를 엶 */
function openPost(md,low){const se=S.season,q=se.post,a=q.top[POST[md].up];q.B[md]={a,b:low,x:0,y:0,win:null};se.mode=md;se.g=0;Object.assign(q,{opp:a===0?low:a,w:0,l:0})}
const nextPost=md=>openPost(md,0);
function startPost(){const se=S.season,t=table(),r=t.findIndex(x=>x.i===0),T=t.slice(0,4).map(x=>x.i);se.rank=r+1;se.cs=0;se.post={top:T,B:{}};
  if(r===0){S.coins+=se.regc=Math.round(REGC*rate(se.no)/10)*10}
  if(r===2||r===3){const q=se.post;openPost('wc',T[3]);return}
  simPost('wc',T[3]);const w=se.post.B.wc.win;if(r===1)return openPost('po',w);simPost('po',w);const v=se.post.B.po.win;if(r===0)return openPost('hs',v);
  simPost('hs',v);se.post.champ=se.post.B.hs.win;endSeason(r<8?4:5)}
/** 예전 방식(4강 두 경기)으로 하던 시즌을 지금 방식으로 이어 줌 */
export function fixPost(){const se=S&&S.season,q=se&&se.post;if(!q||q.B||!['semi','final'].includes(se.mode))return;const fin=se.mode==='final',k=q.opp,md=fin?'hs':'po',t=q.top.filter(i=>i!==0&&i!==k),o=q.other&&q.other.length?q.other:t;
  // 기다리는 팀 자리에 지금 상대가 오도록 순서를 맞춤
  q.top=fin?[k,0,...t]:[o[0],k,0,...o.slice(1)];q.top=[...new Set(q.top)].slice(0,4);q.B={};const T=q.top;q.B.wc={a:T[2],b:T[3],x:1,y:0,win:T[2],old:1};if(fin){q.B.wc={a:T[2],b:T[3],x:1,y:0,win:T[2],old:1};q.B.po={a:0,b:T[2],x:2,y:0,win:0,old:1}}
  q.B[md]={a:k,b:0,x:q.l||0,y:q.w||0,win:null};se.mode=md;se.cs=1;delete se.live;for(const [a,b] of [['semi','po'],['final','hs']])for(const x in se.log)if(x.endsWith(a)){se.log[x.slice(0,-a.length)+b]=se.log[x];delete se.log[x]}}
// ---------- 시즌 보상: 시즌이 올라갈수록 커짐
export const rate=no=>Math.min(3,1+.2*(no-1)),REGC=500,MVPC=100,HODDS=[0,0,85,15];
/** 이름, 코인, 뽑기권, 영웅~레전드 뽑기권, 레전드 선택권, 희귀 확정권 */
export const PRIZE=[['히어로즈 시리즈 우승',2000,3,3,1,0],['히어로즈 시리즈 준우승',1300,2,2,0,0],['플레이오프 진출',900,2,1,0,1],['와일드카드 진출',700,2,1,0,0],['정규시즌 5~8위',500,1,0,0,1],['정규시즌 9~11위',400,1,0,0,1]];
export function prizeOf(ri,no){const [name,c,t,hl,pick,rare]=PRIZE[ri];return {ri,name,c:Math.round(c*rate(no)/10)*10,t,hl:hl?hl+Math.min(3,(no-1)/2|0):0,pick,rare}}
function endSeason(ri){const se=S.season;se.mode='end';const z=se.prize=prizeOf(ri,se.no);S.coins+=z.c;S.tickets+=z.t;S.hl=(S.hl||0)+z.hl;S.pick=(S.pick||0)+z.pick;S.sure=S.sure||[0,0,0,0];S.sure[1]+=z.rare;
  se.mvp=findMvp();z.mc=se.mvp.filter(m=>m.i===0).length*Math.round(MVPC*rate(se.no)/10)*10;S.coins+=z.mc;
  const aw=[],cs=se.stat.cards;if(cs[1]>=10&&cs[0]/cs[1]>=.8){aw.push('규칙 박사상');S.tickets+=2}if(se.stat.dp>=5){aw.push('철벽 수비상');S.coins+=200}if(se.stat.cheers>=20){aw.push('좋은 동료상');S.coins+=200}
  const up=Object.keys(se.okc).filter(k=>{const o=se.okc[k];return o.length>=2&&o.at(-1)>o[0]}).length;if(up>=5){aw.push('발전상');S.coins+=300}se.aw=aw;S.hist.push({no:se.no,name:z.name,rank:se.rank,champ:DB.teams[tm(se.post.champ)].name})}
/** 자리마다 한 시즌 동안 가장 잘한 선수. 치기와 지키기를 한 경기 평균으로 견주고, 아주 적게 나온 선수는 뺌 */
export function findMvp(){const Q=recs().p,six=size()===6,L=[],my=Object.fromEntries(lineOf().map(l=>[l.n,l.pos]));let mx=0;for(const k in Q)mx=Math.max(mx,Q[k][IX.g]);
  for(const k in Q){const [i,n]=k.split('|'),a=Q[k],v=f=>a[IX[f]],g=v('g');if(!g||g<mx*.4||!P[n])continue;const pos=i==='0'?my[n]:P[n].pos;if(!pos)continue;const in1=/본루수|1루수/.test(pos);
    L.push({pos,n,i:+i,s:(v('h')+v('d2')+2*v('d3')+3*v('hr')+v('bi')*.7+v('r')*.5)/g+(v('po')*(in1?.25:.45)+v('as')*.4+v('dp')*.6-v('er')*.7)/g,avg:v('ab')?v('h')/v('ab'):0,hr:v('hr'),bi:v('bi'),out:v('po')+v('as')})}
  return (six?POS6:POS).map(pos=>L.filter(x=>x.pos===pos).sort((a,b)=>b.s-a.s)[0]).filter(Boolean).map(({s,...x})=>x)}
/** 시상대에 설 팀: 이름과 선수들, 옷 */
export function champTeam(i){const n=size();return i===0?{i,t:base(),name:us().name,players:ourPlayers(n)}:{i,t:tm(i),name:DB.teams[tm(i)].name,...(({players,uni})=>({players,uni}))(oppTeam(i,S.season.no,0,n))}}
// ---------- 기록실
/** 이번 시즌 기록. p: '팀번호|이름' → 숫자들, g: 우리가 한 경기 */
export const recs=()=>{const se=S.season;if(!se)return {p:{},g:[]};return se.rec||(se.rec={p:{},g:[]})};
const putRow=(i,n,a)=>{const r=recs().p,k=i+'|'+n;r[k]=addTo(r[k]||zero(),a)};
function simRec(i,j,a,b){const side=x=>DB.players.filter(p=>p.team===DB.teams[tm(x)].name&&(size()===10||POS6.includes(p.pos)));const A=side(i),B=side(j),n=S.set.inn||3,x=simBat(A,a,n),y=simBat(B,b,n);simFld(x.o,A,y.outs);simFld(y.o,B,x.outs);for(const k in x.o)putRow(i,k,x.o[k]);for(const k in y.o)putRow(j,k,y.o[k])}
/** 우리 경기를 기록에 더함. record()보다 먼저 부름 */
export function addGame(m,win){const se=S.season,k=curOpp(),rows=[0,1].map(s=>m.team[s].map(q=>{const a=(m.box.p[s][q.p.n]||zero()).slice();a[IX.g]=1;putRow(s?k:0,q.p.n,a);return [q.p.n,...['ab','r','h','hr','bi','so','po','as','er','ns'].map(f=>a[IX[f]])]}));
  recs().g.push({k,md:se.mode,no:se.g+1,w:win,s:m.score.map(a=>a.map(v=>v||0)),lob:(m.lob||[0,0]).slice(),b:rows,rd:m.log.rd||0})}
export const teamRow=(P,i)=>Object.entries(P).filter(([k])=>k.startsWith(i+'|')).reduce((a,[,r])=>addTo(a,r),zero());
/** 지난 시즌은 우리 선수 기록과 팀 합계만 남김 */
function archive(){const se=S.season;if(!se||!se.rec||!se.rec.g.length)return;S.arch=(S.arch||[]).filter(a=>a.no!==se.no);const P=se.rec.p,p={},t={};for(const k in P){const [i,n]=k.split('|');if(i==='0')p[n]=P[k]}for(let i=0;i<11;i++){t[i]=teamRow(P,i);t[i][IX.g]=se.rec.g.length}
  S.arch.push({no:se.no,name:us().name,p,t,st:se.st,g:se.rec.g.map(x=>({k:x.k,md:x.md,no:x.no,w:x.w,s:x.s.map(a=>a.slice()),t:tm(x.k)}))});if(S.arch.length>8)S.arch.shift()}
/** 우리 선수의 모든 시즌 합계 */
export function career(){const o={};const put=(n,a)=>o[n]=addTo(o[n]||zero(),a);(S.arch||[]).forEach(s=>{if(!S.season||s.no!==S.season.no)for(const n in s.p)put(n,s.p[n])});const P=recs().p;for(const k in P)if(k.startsWith('0|'))put(k.slice(2),P[k]);return o}
// ---------- 성장과 보상
export function gainXp(n,v){const o=S.own[n];let up=0;o.xp+=v;const mx=lmax(n);while(o.lv<mx&&o.xp>=xpNeed(o.lv)){o.xp-=xpNeed(o.lv);o.lv++;up++}if(o.lv>=mx)o.xp=0;return up}
/** 경기 보상도 시즌이 올라갈수록 커짐: 1시즌 1배, 시즌마다 0.2배씩, 11시즌부터 3배 */
export const gameC=(v,no=S.season?S.season.no:1)=>Math.round(v*rate(no)/5)*5;
export const WINC=[120,70,95],SERC=150;
export function matchReward(win,log,cards){const c=gameC((win===0?WINC[0]:win===-1?WINC[2]:WINC[1])+log.rec[0]*5+cards[0]*10),t=win===0?1:0;S.coins+=c;S.wins=(S.wins||0)+t;let tk=0;if(t&&S.wins%3===0){S.tickets++;tk=1}const ups=[];for(const l of S.line){const u=gainXp(l.n,130+(win===0?60:0)+log.rec[0]*4);if(u)ups.push([l.n,S.own[l.n].lv])}save();return {c,tk,ups}}
// ---------- 접속 보너스: 들어온 날만 세는 누적 7일. 쉬어도 이어지고, 7일차를 받으면 다음 날 1일차부터 다시
export const BONUS=[['c',100],['p',25],['c',150],['p',40],['c',200],['i',1],['g',1]],BODDS=[0,60,35,5];
export const today=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
/** 오늘 받을 차례(0~6). 이미 받았거나 기기 날짜가 거꾸로 갔으면 -1. 팀을 만들기 전에는 선수 보너스를 미뤄 둠 */
export function bonusDay(){const b=S.ab||{d:'',n:0},i=b.n%7;return today()<=b.d||need()&&'pg'.includes(BONUS[i][0])?-1:i}
/** 오늘 보너스를 받음 */
export function bonusTake(){const i=bonusDay();if(i<0)return null;const [k,v]=BONUS[i],o={i,k,v},any=L=>L[Math.random()*L.length|0];S.ab={d:today(),n:(S.ab?S.ab.n:0)+1};
  if(k==='c')S.coins+=v;if(k==='p'){o.n=any(Object.keys(S.own));addPs(o.n,v)}if(k==='i'){o.n=any(ITEMS).n;S.items[o.n]=(S.items[o.n]||0)+1}if(k==='g')o.r=pull('bonus');save();return o}
// ---------- 뽑기 (게임 안에서 모은 코인만)
let floor=0;
/** 이만큼 뽑는 안에 희귀 이상, 레전드가 꼭 나옴 */
export const PITY=[5,30],pityLeft=i=>Math.max(1,PITY[i]-S.pity[i]);
export function rollGrade(rnd=Math.random){S.pity[0]++;S.pity[1]++;let r=rnd()*100,g=0;for(;g<3;g++){if(r<ODDS[g])break;r-=ODDS[g]}if(S.pity[1]>=PITY[1])g=3;else if(S.pity[0]>=PITY[0]&&g<1)g=1;floor=S.pity[1]>=PITY[1]?3:S.pity[0]>=PITY[0]?1:0;if(g>=1)S.pity[0]=0;if(g===3)S.pity[1]=0;return g}
const rollBy=O=>{let r=Math.random()*100,g=0;for(;g<3;g++){if(r<O[g])break;r-=O[g]}return g};
export const poolOf=g=>DB.players.filter(p=>GR.indexOf(p.g)===g);
export function give(p){const g=GR.indexOf(p.g);if(S.own[p.n]){S.dp=S.dp||{};S.dp[p.n]=dpOf(p.n)+1;return {p,g,dup:SHARD[g]}}S.own[p.n]={lv:1,xp:0,g,eq:{},up:0};return {p,g,dup:0}}
export function pull(kind,sure){let g;if(kind==='sure'){if(!S.sure||!S.sure[sure])return null;S.sure[sure]--;g=floor=sure}else if(kind==='hl'){if(!(S.hl>0))return null;S.hl--;g=rollBy(HODDS);floor=2}else if(kind==='bonus'){g=rollBy(BODDS);floor=1}else{if(kind==='ticket'){if(S.tickets<1)return null;S.tickets--}else{if(S.coins<100)return null;S.coins-=100}g=rollGrade()}
  const L=poolOf(g),p=L[Math.random()*L.length|0],r={...give(p)};r.cand=candidates(p,floor,kind==='bonus'?BODDS:kind==='hl'?HODDS:ODDS);r.at=r.cand.indexOf(p);save();return r}
/** 레전드 선택권: 고른 레전드 선수를 데려옴 */
export function usePick(n){const p=P[n];if(!(S.pick>0)||!p||p.g!=='레전드')return null;S.pick--;const r={...give(p)};save();return r}
/** 함께 무대에 서는 후보 네 명. 뽑힌 선수와 똑같은 확률표로 정해서, 다섯 명 가운데 누가 뽑힐지는 모두 5분의 1 */
function candidates(p,min,O=ODDS){const L=[p];for(let k=0;L.length<5&&k<400;k++){let r=Math.random()*100,g=0;for(;g<3;g++){if(r<O[g])break;r-=O[g]}const P=poolOf(Math.max(g,min)).filter(x=>!L.includes(x));if(P.length)L.push(P[Math.random()*P.length|0])}
  for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L}
export function exchange(n){const g=GR.indexOf(P[n].g);if(S.set.gacha||S.own[n]||S.coins<EXCH[g])return false;S.coins-=EXCH[g];give(P[n]);save();return true}
/** 설정에서 뽑기를 껐을 때만: 코인으로 고른 선수의 조각을 받음 */
export function buyPs(n){if(S.set.gacha||!S.own[n]||S.coins<100)return false;S.coins-=100;addPs(n,25);save();return true}
// ---------- 선수 조합: 같은 등급 세 명 → 한 등급 위(확률) 또는 같은 등급 한 명
export const FZN=3,FZP=[40,30,20],FZUP=10;
/** 지금 성공 확률(%). 안 될 때마다 10씩 오르고, 되면 처음으로 돌아감 */
export const fzRate=g=>Math.min(100,FZP[g]+FZUP*((S.fz||[])[g]||0));
/** 조합에 쓸 수 있는 선수: 보관 중인 겹친 선수(이름*번호)와 주전이 아닌 같은 등급 */
export const fzName=k=>k.split('*')[0];
export const fzPool=g=>[...Object.keys(S.dp||{}).filter(n=>GR.indexOf(P[n].g)===g).flatMap(n=>Array.from({length:dpOf(n)},(_,i)=>n+'*'+i)),...fzOwn(g)];
const fzOwn=g=>Object.keys(S.own).filter(n=>grOf(n)===g&&!S.line.some(l=>l.n===n)&&!inDecks(n).length).sort((a,b)=>avg(statOf(a))-avg(statOf(b)));
export function fuse(g,L,rnd=Math.random){const ok0=fzPool(g);if(!(g>=0&&g<3)||L.length!==FZN||new Set(L).size!==FZN||L.some(n=>!ok0.includes(n)))return null;const rate=fzRate(g),ok=rnd()*100<rate;S.fz=S.fz||[0,0,0];S.fz[g]=ok?0:S.fz[g]+1;
  for(const k of L)if(k.includes('*')){const n=fzName(k);S.dp[n]--;if(!S.dp[n])delete S.dp[n]}
  for(const n of L)if(!n.includes('*')){const e=enOf(n);if(e.sh)addPs(n,e.sh);delete S.own[n];if(dpOf(n)){S.own[n]=rookie(n);S.dp[n]--;if(!S.dp[n])delete S.dp[n]}}
  const A=poolOf(ok?g+1:g).filter(p=>!L.some(k=>fzName(k)===p.n)),p=A[rnd()*A.length|0],r=give(p);save();return {...r,ok,rate,from:L}}
export const upCost=n=>[60,120,240][S.own[n].g];
export function promote(n){const o=S.own[n];if(o.g>=3||psOf(n)<upCost(n))return false;addPs(n,-upCost(n));o.g++;o.up=(o.up||0)+1;save();return true}
// ---------- 상황 카드
// ---------- 경기 방식과 설정
DB.rules.push({id:'R61',cat:'경기 진행',name:'콜드게임',text:'점수 차가 정한 만큼 크게 벌어지면 남은 이닝을 하지 않고 경기를 마침. 점수는 대회나 선생님이 정함',diff:'같은 뜻의 규칙이 있음'});
DB.ox.push(['콜드게임은 점수 차가 크게 벌어져 일찍 끝내는 경기이다.','O','정한 점수만큼 차이가 나면 남은 이닝을 하지 않고 마쳐요.','R61'],['콜드게임으로 지면 그 경기는 없던 일이 된다.','X','그때까지의 점수로 승패가 정해져요.','R61']);
export const three=()=>S.set.rule==='three';
const ALLR=/R08|R10|R11|R15|R17/;
export const fitCard=c=>three()?!c.all&&!ALLR.test(String(c.rules))&&!['D06','D13'].includes(c.id):!c.three;
const C3=(id,name,scene,opts,ans,why)=>({id,kind:'일반',area:'경기 진행',name,scene,opts,ans,call:'',why,rules:'R18',stage:'T7',lv:1,three:true});
DB.cards.push(C3('H01','세 번째 아웃','3아웃제 경기예요. 방금 세 번째 아웃이 나왔고 아직 안 친 친구가 두 명 있어요. 어떻게 할까요?',['두 명이 마저 친다','공격과 수비를 바꾼다','한 명만 더 친다'],1,'3아웃제에서는 아웃이 세 개면 바로 공격과 수비를 바꿔요.'),
 C3('H02','사라지는 주자','2루에 주자가 있을 때 세 번째 아웃이 나왔어요. 이 주자는 다음 공격 때 어디에 있을까요?',['2루에서 이어서 시작','홈에서 점수 인정','없어지고 새로 시작'],2,'3아웃제에서는 남은 주자가 이어지지 않아요. 새로 시작해요.'),
 C3('H03','2아웃 수비','2아웃이에요. 땅볼을 잡은 유격수는 어디가 가장 좋을까요?',['가장 쉬운 1루','무조건 홈','공을 들고 있기'],0,'한 명만 더 잡으면 끝나니 가장 쉬운 곳에서 확실하게 잡아요.'),
 C3('H04','무효가 되는 점수','2아웃에서 타자가 1루 전에 포스 아웃됐어요. 그사이 3루 주자가 홈에 들어왔어요. 점수는?',['1점 인정','무효'],1,'세 번째 아웃이 포스 아웃이면 그때 들어온 점수는 인정하지 않아요.'));
const OXX=/전원타격|잔루|마지막 타자|아웃이 3개/;
export const oxList=()=>three()?DB.ox.filter(o=>!OXX.test(o.join())).concat([['3아웃제에서는 아웃이 세 개면 공격이 끝난다.','O','모두 치지 않았어도 공격과 수비를 바꿔요.'],['3아웃제에서 남은 주자는 다음 공격 때 이어서 시작한다.','X','3아웃제에서는 주자가 이어지지 않아요.']]):DB.ox;
export const tutInfo=i=>i===6&&three()?['T7','세 번의 아웃','아웃 세 개로 공격과 수비가 바뀌는 때를 안다','','','3분']:DB.tut[i];
export function pickCards(k,n,filter){const w=c=>{const r=S.cards[c.id];return (c.stage==='G'+k?6:1)*(r?(r.ng>r.ok?5:.4):2)*(c.lv<=1+k/3?1:.25)};const L=DB.cards.filter(c=>fitCard(c)&&(!filter||filter(c))),out=[];while(out.length<n&&L.length){let t=0;L.forEach(c=>t+=w(c));let r=Math.random()*t,i=0;for(;i<L.length-1;i++){r-=w(L[i]);if(r<=0)break}out.push(L.splice(i,1)[0])}return out}
export function mark(id,ok){const r=S.cards[id]||(S.cards[id]={ok:0,ng:0});ok?r.ok++:r.ng++;if(S.season){S.season.stat.cards[1]++;if(ok)S.season.stat.cards[0]++}save()}
/** 자리, 능력치, 같은 팀·같은 등급 효과를 모두 견주어 가장 센 배치를 찾음 */
export function autoLine(){const N=Object.keys(S.own),val=Object.fromEntries(N.map(n=>[n,avg(statOf(n))])),sz=size(),SP=stepsOf(sz),C=[null],by=(L,k)=>L.slice(0,k),srt=L=>L.sort((a,b)=>val[b]-val[a]);
  const TM=DB.teams.map(t=>srt(N.filter(n=>P[n].team===t.name))).filter(L=>L.length>=3),GD=[0,1,2,3].map(g=>srt(N.filter(n=>grOf(n)===g))).filter(L=>L.length>=3);
  for(const L of [...TM,...GD])for(const k of SP)if(L.length>=k)C.push(new Set(by(L,k)));
  const top=TM.slice().sort((a,b)=>avg(by(b,5).map(n=>val[n]))-avg(by(a,5).map(n=>val[n]))).slice(0,5);
  for(const A of top)for(const B of top)if(A!==B)for(const [x,y] of [[7,3],[5,5],[5,3],[3,3]])if(x+y<=sz&&A.length>=x&&B.length>=y)C.push(new Set([...by(A,x),...by(B,y)]));
  let best=null;for(const c of C){layout(c);const v=ourPower();if(!best||v>best.v+.01)best={v,l:S.line.map(l=>({...l}))}}S.line=best.l;save()}
/** c에 든 선수를 먼저 씀 */
function layout(c){const own=Object.keys(S.own).map(n=>({n,p:P[n],v:avg(statOf(n))+(c&&c.has(n)?60:0)}));const used=new Set(),L=[];for(const pos of size()===6?[...POS6,...POS.filter(x=>!POS6.includes(x))]:POS){let b=null,bv=-1;for(const o of own){if(used.has(o.n))continue;const v=o.v*fit(o.p,pos);if(v>bv){bv=v;b=o}}used.add(b.n);L.push({n:b.n,pos})}
  /* 두 명씩 바꿔 보며 팀 전체 점수가 가장 높은 배치를 찾음 */
  const V=Object.fromEntries(own.map(o=>[o.n,o.v])),w=x=>size()===6&&!POS6.includes(x)?.2:1,sc=(n,pos)=>V[n]*fit(P[n],pos)*w(pos);for(let go=1,k=0;go&&k<30;k++){go=0;for(const a of L){for(const c of L)if(a!==c&&sc(a.n,c.pos)+sc(c.n,a.pos)>sc(a.n,a.pos)+sc(c.n,c.pos)+.01){[a.n,c.n]=[c.n,a.n];go=1}for(const o of own)if(!L.some(l=>l.n===o.n)&&sc(o.n,a.pos)>sc(a.n,a.pos)+.01){a.n=o.n;go=1}}}
  L.sort((a,b)=>{const s=n=>{const t=statOf(n);return t[1]+t[3]};return s(b.n)-s(a.n)});const pw=L.map(l=>[l,statOf(l.n)[0]]).sort((a,b)=>b[1]-a[1])[0][0];L.splice(L.indexOf(pw),1);L.splice(3,0,pw);S.line=L}
