// 기록실: 시즌 기록을 표와 그래프로 보여 줌
import {DB} from './data.js';
import * as M from './meta.js';
import {S,P} from './meta.js';
import {IX,RT,val,f3,zero,addTo} from './stat.js';
import {icMark} from './art.js';
const st={tab:'p',se:'now',sort:'avg',who:null,met:'avg',tm:'avg',game:null,help:false};
export const recIcon='<svg class="ime ime2 rci" viewBox="0 0 60 60" aria-hidden="true"><rect x="9" y="5" width="42" height="50" rx="7" fill="#fffdf5" stroke="#20296a" stroke-width="4"/><rect x="20" y="1.5" width="20" height="10" rx="4" fill="#ffcf3f" stroke="#20296a" stroke-width="3"/><path d="M18 44V33M27 44V25M36 44V30M45 44V20" stroke="#2f62c9" stroke-width="5" stroke-linecap="round" fill="none" transform="translate(-1.5 2)"/></svg>';
const C1='#2f62c9',C2='#e0701a',GRID='#d9d3c0';
const pct=v=>f3(v),n1=v=>String(Math.round(v*10)/10);
/** 기록 이름: [이름, 보여 주는 법, 뜻] */
const MT={avg:['타율',pct,'안타 ÷ 타수'],h:['안타',n1,'살아서 베이스에 간 타구'],hr:['홈런',n1,'한 번에 홈까지 돌아온 안타'],bi:['타점',n1,'내 타구로 들어온 점수'],r:['득점',n1,'내가 홈을 밟은 횟수'],obp:['출루율',pct,'(안타) ÷ (타수 + 희생플라이). 티볼에는 볼넷이 없어요'],slg:['장타율',pct,'루타 ÷ 타수. 2루타는 2, 홈런은 4로 셈'],ops:['OPS',pct,'출루율 + 장타율'],risp:['득점권 타율',pct,'주자가 2루나 3루에 있을 때의 타율'],so:['삼진',n1,'스트라이크 셋으로 물러난 횟수'],po:['아웃 잡기',n1,'내가 마지막으로 아웃시킨 횟수(자살)'],as:['도움',n1,'송구로 아웃을 도운 횟수(보살)'],er:['실책',n1,'잡거나 던지다 놓친 횟수'],ns:['호수비',n1,'슬라이딩이나 점프로 잡은 횟수'],dp:['더블플레이',n1,'한 번에 두 명을 잡을 때 참여한 횟수'],rd:['런다운',n1,'주자를 몰아 잡을 때 참여한 횟수'],fld:['수비율',pct,'(아웃 잡기 + 도움) ÷ 모든 수비 기회']};
// ---------- 자료 고르기
const recNow=()=>M.recs(),arch=()=>(S.arch||[]).filter(a=>!S.season||a.no!==S.season.no);
/** 우리 선수 기록: {이름: 숫자들} */
function ours(){if(st.se==='all')return M.career();if(st.se!=='now'){const a=arch().find(a=>a.no===+st.se);return a?a.p:{}}const o={},R=recNow().p;for(const k in R)if(k.startsWith('0|'))o[k.slice(2)]=R[k];return o}
function games(){if(st.se==='all')return [...arch().flatMap(a=>a.g.map(g=>({...g,se:a.no}))),...recNow().g];if(st.se!=='now'){const a=arch().find(a=>a.no===+st.se);return a?a.g:[]}return recNow().g}
const tName=i=>i===0?M.us().name:DB.teams[M.tm(i)].name,tIdx=i=>i===0?M.base():M.tm(i);
function teams(){if(st.se==='all')return null;if(st.se!=='now'){const a=arch().find(a=>a.no===+st.se);return a?a.t:{}}const o={},R=recNow().p;for(let i=0;i<11;i++)o[i]=M.teamRow(R,i);return o}
// ---------- 그래프 부품
const E=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fig=(t,sub,body,cls='')=>`<figure class="rf ${cls}"><figcaption><b>${t}</b>${sub?`<small>${sub}</small>`:''}</figcaption>${body}</figure>`;
/** 가로 막대: L=[이름표, 값, 글자, 강조] */
function hbar(L,max,col=C1){const m=max||Math.max(...L.map(x=>x[1]),1e-6);return `<div class="hb">${L.map(x=>`<div class="${x[3]?'me':''}" data-tip="${E(x[4]||'')}"><span>${x[0]}</span><i><u style="width:${Math.max(x[1]>0?1.5:0,x[1]/m*100)}%;background:${x[3]===0?'#a9b3cf':col}"></u></i><b>${x[2]}</b></div>`).join('')}</div>`}
/** 꺾은선 하나. pts=[값], lab=[설명] */
function line(pts,lab,o={}){const W=460,H=170,l=44,r=16,t=14,b=26,n=pts.length,mx=o.max||Math.max(...pts,.4),X=i=>l+(n<2?.5:i/(n-1))*(W-l-r),Y=v=>t+(1-v/mx)*(H-t-b),tk=o.ticks||[0,mx/2,mx];
  return `<svg viewBox="0 0 ${W} ${H}" class="lc" role="img" aria-label="${E(o.al||'')}">${tk.map(v=>`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/><text x="${l-7}" y="${Y(v)+4}" text-anchor="end">${o.f(v)}</text>`).join('')}<polyline points="${pts.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}" fill="none" stroke="${C1}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((v,i)=>`<g data-tip="${E(lab[i])}"><circle cx="${X(i)}" cy="${Y(v)}" r="14" fill="transparent"/>${n<=24||i===n-1?`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${C1}" stroke="#fffdf5" stroke-width="2"/>`:''}</g>`).join('')}<text x="${X(n-1)}" y="${Math.max(12,Y(pts[n-1])-10)}" text-anchor="end" class="em">${o.f(pts[n-1])}</text><text x="${l}" y="${H-6}">1경기</text>${n>1?`<text x="${W-r}" y="${H-6}" text-anchor="end">${n}경기</text>`:''}</svg>`}
/** 경기마다 낸 점수(위)와 준 점수(아래) */
function updown(G){const n=G.length,W=Math.max(460,n*22+60),H=210,l=34,r=10,mid=96,mx=Math.max(3,...G.flatMap(g=>g.s.map(a=>a.reduce((x,y)=>x+(y||0),0)))),k=78/mx,bw=Math.min(18,(W-l-r)/n-2);
  return `<div class="sx"><svg viewBox="0 0 ${W} ${H}" style="min-width:${W>560?W*.8:0}px" class="lc" role="img" aria-label="경기별 득점과 실점"><line x1="${l}" x2="${W-r}" y1="${mid}" y2="${mid}" stroke="#18224f"/><text x="${l-6}" y="${mid-mx*k+4}" text-anchor="end">${mx}</text><text x="${l-6}" y="${mid+4}" text-anchor="end">0</text><text x="${l-6}" y="${mid+mx*k+4}" text-anchor="end">${mx}</text>${G.map((g,i)=>{const a=g.s[0].reduce((x,y)=>x+y,0),b=g.s[1].reduce((x,y)=>x+y,0),x=l+(i+.5)*(W-l-r)/n-bw/2,ra=Math.min(4,a*k/2),rb=Math.min(4,b*k/2),w=['승','패','무'][g.w<0?2:g.w];return `<g data-tip="${i+1}번째 경기, ${E(tName(g.k))}전 ${a}:${b} ${w}"><rect x="${x-1}" y="0" width="${bw+2}" height="${H-20}" fill="transparent"/>${a?`<path d="M${x} ${mid-1}v${-(a*k-ra)}q0 ${-ra} ${ra} ${-ra}h${bw-2*ra}q${ra} 0 ${ra} ${ra}v${a*k-ra}z" fill="${C1}"/>`:''}${b?`<path d="M${x} ${mid+1}v${b*k-rb}q0 ${rb} ${rb} ${rb}h${bw-2*rb}q${rb} 0 ${rb} ${-rb}v${-(b*k-rb)}z" fill="${C2}"/>`:''}<text x="${x+bw/2}" y="${H-6}" text-anchor="middle" class="${w==='승'?'em':''}">${w}</text></g>`}).join('')}</svg></div><p class="lgd"><i style="background:${C1}"></i>낸 점수<i style="background:${C2}"></i>준 점수</p>`}
/** 타구 방향 부채꼴 */
function fan(a){const v=['dl','dm','dr'].map(k=>a[IX[k]]),t=v.reduce((x,y)=>x+y,0),p=(d,r)=>{const q=d*Math.PI/180;return `${(100+Math.sin(q)*r).toFixed(1)} ${(108-Math.cos(q)*r).toFixed(1)}`};const seg=[[-45,-15],[-15,15],[15,45]],nm=['왼쪽','가운데','오른쪽'];return `<svg viewBox="16 4 168 112" class="lc fan" role="img" aria-label="타구 방향">${seg.map(([a0,a1],i)=>{const k=t?v[i]/t:0;return `<g data-tip="${nm[i]} ${v[i]}번"><path d="M100 108L${p(a0+.8,92)}A92 92 0 0 1 ${p(a1-.8,92)}Z" fill="${C1}" fill-opacity="${(.10+k*.85).toFixed(2)}" stroke="#fffdf5" stroke-width="2"/></g>`}).join('')}${seg.map(([a0,a1],i)=>{const [x,y]=p((a0+a1)/2,62).split(' ');const k=t?Math.round(v[i]/t*100):0;return `<text x="${x}" y="${y}" text-anchor="middle" class="${k>52?'wh':'em'}">${k}%</text>`}).join('')}</svg>`}
const tile=(l,v,s='')=>`<div class="tl"><small>${l}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`;
const seg=(k,L,v)=>`<div class="seg">${L.map(([x,t])=>`<button data-rx="${k},${x}" class="${String(v)===String(x)?'on':''}">${t}</button>`).join('')}</div>`;
// ---------- 화면
export function recRoom({pic,gtag,esc}){
  const A=arch(),ses=[['now',S.season?S.season.no+'시즌':'이번 시즌'],...A.slice().reverse().map(a=>[a.no,a.no+'시즌']),...(A.length?[['all','모든 시즌']]:[])];
  if(!ses.some(x=>String(x[0])===String(st.se)))st.se='now';
  const head=`<div class="rch"><div class="seg rtab">${[['p','우리 선수'],['t','우리 팀'],['l','리그 순위'],['g','경기별']].map(([k,t])=>`<button data-rx="tab,${k}" class="${st.tab===k?'on':''}">${t}</button>`).join('')}</div>${ses.length>1?seg('se',ses,st.se):`<span class="rse">${ses[0][1]}</span>`}<button class="sb2" data-rx="help,1" aria-expanded="${st.help}">용어 풀이</button></div>${st.help?`<dl class="rhp">${Object.values(MT).map(m=>`<div><dt>${m[0]}</dt><dd>${m[2]}</dd></div>`).join('')}</dl>`:''}`;
  const G=games(),O=ours();let b='';
  if(!Object.keys(O).length&&st.tab!=='l')b=`<div class="pn2 rno"><h2>아직 기록이 없어요</h2><p>시즌 경기를 한 번 마치면 타율, 홈런, 호수비 같은 기록이 여기에 쌓여요.</p><button class="p" data-go="season">시즌으로 가기</button></div>`;
  else b={p:players,t:team,l:league,g:gameTab}[st.tab]({pic,gtag,esc,G,O});
  return `<div class="body rcb">${head}${b}<div class="rtip" hidden></div></div>`}
function players({pic,gtag,G,O}){
  const col=['avg','h','hr','bi','r','ops','ns','er'],L=Object.keys(O).sort((a,b)=>val(O[b],st.sort)-val(O[a],st.sort)||O[b][IX.ab]-O[a][IX.ab]);const w=st.who&&O[st.who]?st.who:L[0],a=O[w];
  const tb=`<div class="sx"><table class="tbl rt"><thead><tr><th>선수</th><th>경기</th>${col.map(k=>`<th><button data-rx="sort,${k}" class="${st.sort===k?'on':''}">${MT[k][0]}</button></th>`).join('')}</tr></thead><tbody>${L.map(n=>`<tr data-rx="who,${E(n)}" class="${n===w?'me':''}" tabindex="0"><td>${E(n)}</td><td>${O[n][0]}</td>${col.map(k=>`<td>${MT[k][1](val(O[n],k))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  let cum=[0,0],pts=[],lab=[];if(st.se==='now')G.forEach((g,i)=>{const r=g.b&&g.b[0].find(x=>x[0]===w);if(!r)return;cum[0]+=r[3];cum[1]+=r[1];pts.push(cum[1]?cum[0]/cum[1]:0);lab.push(`${i+1}번째 경기: ${r[1]}타수 ${r[3]}안타, 그때까지 타율 ${pct(cum[1]?cum[0]/cum[1]:0)}`)});
  const p=P[w],ht=[['1루타',RT.s1(a)],['2루타',a[IX.d2]],['3루타',a[IX.d3]],['홈런',a[IX.hr]]],mx=Math.max(1,...ht.map(x=>x[1]));
  return `<div class="rg2"><section class="pn2">${tb}<p class="note">이름표를 누르면 순서가 바뀌고, 선수를 누르면 자세한 기록이 나와요.</p></section>
  <section class="pn2 rdt"><div class="rwho">${pic(w)}<div><h2>${E(w)}</h2><p>${p?gtag(M.grOf(w))+' '+E(p.pos):''}</p></div></div>
  <div class="tls">${tile('타율',pct(RT.avg(a)),`${a[IX.ab]}타수 ${a[IX.h]}안타`)}${tile('홈런',a[IX.hr])}${tile('타점',a[IX.bi])}${tile('득점',a[IX.r])}${tile('OPS',pct(RT.ops(a)))}${tile('득점권 타율',pct(RT.risp(a)),`${a[IX.rpa]}타수 ${a[IX.rh]}안타`)}</div>
  ${pts.length?fig('타율이 어떻게 바뀌었을까',"경기가 끝날 때마다의 타율",line(pts,lab,{f:pct,al:w+' 타율 변화',max:Math.max(.5,...pts)})):''}
  <div class="rg3">${fig('안타 종류','',hbar(ht.map(x=>[x[0],x[1],x[1]]),mx))}${fig('타구 방향',a[IX.far]?`가장 멀리 ${a[IX.far]}m`:'',fan(a))}</div>
  ${fig('수비 기록',`수비율 ${pct(RT.fld(a))}`,hbar([['아웃 잡기',a[IX.po]],['도움',a[IX.as]],['호수비',a[IX.ns]],['더블플레이',a[IX.dp]],['런다운',a[IX.rd]],['실책',a[IX.er]]].map(x=>[x[0],x[1],x[1]])))}</section></div>`}
function team({G,O}){
  const a=Object.values(O).reduce((x,y)=>addTo(x,y),zero()),sum=(g,s)=>g.s[s].reduce((x,y)=>x+y,0),f=G.reduce((x,g)=>x+sum(g,0),0),d=G.reduce((x,g)=>x+sum(g,1),0),n=Math.max(1,G.length),W=[0,1,2].map(k=>G.filter(g=>(g.w<0?2:g.w)===k).length);
  const inn=[0,1,2].map(i=>[G.reduce((x,g)=>x+(g.s[0][i]||0),0),G.reduce((x,g)=>x+(g.s[1][i]||0),0)]).filter((x,i)=>G.some(g=>g.s[0].length>i)),mi=Math.max(1,...inn.flat());
  let rs=0,run=[],lab=[];G.forEach((g,i)=>{rs+=g.w===0?1:0;run.push(rs/(i+1));lab.push(`${i+1}번째 경기까지 승률 ${pct(rs/(i+1))}`)});
  return `<div class="tls big">${tile('승 · 패 · 무',W.join(' · '))}${tile('경기당 득점',n1(f/n))}${tile('경기당 실점',n1(d/n))}${tile('팀 타율',pct(RT.avg(a)),`${a[IX.h]}안타`)}${tile('팀 홈런',a[IX.hr])}${tile('더블플레이',Math.round(a[IX.dp]/2))}${tile('호수비',a[IX.ns])}${tile('실책',a[IX.er])}</div>
  <div class="rg2 eq">${G.length?`<section class="pn2">${fig('경기마다 낸 점수와 준 점수','위로 길면 많이 냈고, 아래로 길면 많이 줬어요',updown(G))}</section><section class="pn2">${fig('승률이 어떻게 바뀌었을까','',line(run,lab,{f:pct,max:1,ticks:[0,.5,1],al:'승률 변화'}))}</section>`:''}
  ${inn.length?`<section class="pn2">${fig('몇 회에 점수를 많이 냈을까','',hbar(inn.map((x,i)=>[`${i+1}회`,x[0],x[0]+'점']),mi))}${fig('몇 회에 점수를 많이 줬을까','',hbar(inn.map((x,i)=>[`${i+1}회`,x[1],x[1]+'점']),mi,C2))}</section>`:''}
  <section class="pn2">${fig('우리 팀에서 가장 많이','',`<table class="tbl">${[['hr','홈런'],['bi','타점'],['h','안타'],['r','득점'],['ns','호수비'],['as','도움']].map(([k,t])=>{const w=Object.keys(O).sort((x,y)=>val(O[y],k)-val(O[x],k))[0],v=val(O[w],k);return `<tr><td>${t}</td><td><b>${v?E(w):'아직 없음'}</b></td><td>${v||''}</td></tr>`}).join('')}</table>`)}</section></div>`}
function league(){
  const T=teams();if(!T)return `<div class="pn2 rno"><p>리그 순위는 시즌 하나를 골라서 볼 수 있어요.</p></div>`;const K=['avg','hr','bi','r','h','ops','ns','as'],R=st.se==='now'?recNow().p:null;let left='';
  if(R){const min=st.met==='avg'||st.met==='ops'?a=>a[IX.ab]>=Math.max(2,a[IX.g]*1.5):()=>true,L=Object.entries(R).filter(([,a])=>min(a)&&val(a,st.met)>0).sort((x,y)=>val(y[1],st.met)-val(x[1],st.met)||y[1][IX.g]-x[1][IX.g]).slice(0,10);
    left=`<section class="pn2"><h2>선수 순위</h2>${seg('met',K.map(k=>[k,MT[k][0]]),st.met)}${L.length?hbar(L.map(([k,a],i)=>{const [t,n]=k.split('|');return [`<em>${i+1}</em>${icMark(tIdx(+t))}${E(n)}`,val(a,st.met),MT[st.met][1](val(a,st.met)),t==='0'?1:0,`${tName(+t)} ${n}: ${a[IX.ab]}타수 ${a[IX.h]}안타`]})):'<p class="note">경기를 하면 순위가 나와요.</p>'}<p class="note">진한 막대가 우리 팀 선수예요. 타율과 OPS는 경기마다 한 타수 반 넘게 친 선수만 겨뤄요.</p></section>`}
  const TK=[['avg','팀 타율'],['r','득점'],['hr','홈런'],['ns','호수비'],['er','실책']],Q=Object.keys(T).map(Number).filter(i=>T[i][IX.ab]).sort((a,b)=>(st.tm==='er'?-1:1)*(val(T[b],st.tm)-val(T[a],st.tm)));
  return `<div class="rg2">${left}<section class="pn2"><h2>팀 순위</h2>${seg('tm',TK,st.tm)}${Q.length?hbar(Q.map((i,k)=>[`<em>${k+1}</em>${icMark(tIdx(i))}${E(tName(i))}`,val(T[i],st.tm),MT[st.tm][1](val(T[i],st.tm)),i===0?1:0])):'<p class="note">경기를 하면 순위가 나와요.</p>'}${st.tm==='er'?'<p class="note">실책은 적을수록 좋아서 적은 팀이 위에 있어요.</p>':''}</section></div>`}
function gameTab({G}){
  const sum=(g,s)=>g.s[s].reduce((x,y)=>x+y,0),i=st.game!==null&&G[st.game]?st.game:G.length-1,g=G[i];if(!g)return '<div class="pn2 rno"><p>아직 마친 경기가 없어요.</p></div>';const md={reg:'정규시즌',wc:'와일드카드',po:'플레이오프',hs:'히어로즈 시리즈',semi:'플레이오프',final:'챔피언 시리즈'},inn=g.s[0].length;
  const box=s=>g.b?`<h3>${E(s?tName(g.k):tName(0))}</h3><div class="sx"><table class="tbl rt"><thead><tr><th>선수</th><th>타수</th><th>득점</th><th>안타</th><th>홈런</th><th>타점</th><th>삼진</th><th>아웃 잡기</th><th>도움</th><th>실책</th><th>호수비</th></tr></thead><tbody>${g.b[s].map(r=>`<tr>${r.map(v=>`<td>${E(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
  return `<div class="rg2 gm"><section class="pn2"><h2>마친 경기</h2><ol class="gls">${G.map((q,j)=>`<li><button data-rx="game,${j}" class="${j===i?'on':''}">${icMark(tIdx(q.k))}<b>${E(tName(q.k))}</b><span>${sum(q,0)} : ${sum(q,1)}</span><u class="${['w','l','t'][q.w<0?2:q.w]}">${['승','패','무'][q.w<0?2:q.w]}</u></button></li>`).reverse().join('')}</ol></section>
  <section class="pn2"><h2>${E(tName(g.k))}전 <small>${md[g.md]||''} ${g.no}번째 경기</small></h2><table class="tbl lsc"><thead><tr><th></th>${Array.from({length:inn},(_,k)=>`<th>${k+1}회</th>`).join('')}<th>합계</th></tr></thead><tbody>${[0,1].map(s=>`<tr class="${s?'':'me'}"><td>${E(s?tName(g.k):tName(0))}</td>${Array.from({length:inn},(_,k)=>`<td>${g.s[s][k]??'-'}</td>`).join('')}<td><b>${sum(g,s)}</b></td></tr>`).join('')}</tbody></table>${box(0)}${box(1)}${g.b?'':'<p class="note">지난 시즌 경기는 점수만 남겨 둬요.</p>'}</section></div>`}
/** 누른 것 처리. 다시 그려야 하면 true */
export function recTap(v){const i=v.indexOf(','),k=v.slice(0,i),x=v.slice(i+1);if(k==='help')st.help=!st.help;else if(k==='game')st.game=+x;else{st[k]=x;if(k==='se')st.game=null}return true}
// ---------- 그래프에 손을 대면 설명이 나옴
const tip=e=>{const t=e.target.closest&&e.target.closest('.rcb [data-tip]'),b=document.querySelector('.rtip');if(!b)return;const s=t&&t.dataset.tip;if(!s){b.hidden=true;return}b.textContent=s;b.hidden=false;const w=b.offsetWidth;b.style.left=Math.max(8,Math.min(innerWidth/(window.__z||1)-w-8,e.clientX/(window.__z||1)-w/2))+'px';b.style.top=Math.max(8,e.clientY/(window.__z||1)-b.offsetHeight-16)+'px'};
if(typeof document!=='undefined')for(const k of ['pointermove','pointerdown'])document.addEventListener(k,tip);
