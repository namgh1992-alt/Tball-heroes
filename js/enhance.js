// 선수 강화 훈련: 규칙 문제 하나 → 타이밍 세 번 → 힘 모으기. 실패는 없고, 잘할수록 더 많이 오름
import * as M from './meta.js';
import {S,STN} from './meta.js';
import {snd} from './sound.js';
import {esc} from './matchui.js';
let R=null;                       // 진행 중인 강화
export const enhancing=()=>!!R;
/** 강화 단계 배지: 1~2, 3~5, 6~9, 10 */
export const eb=n=>`<span class="ebg e${n>=10?3:n>=6?2:n>=3?1:0}"><b>+${n}</b></span>`;
const later=t=>new Promise(r=>{R.w.push({t,r})});
export function enhTick(dt){if(!R)return;for(const q of R.w)q.t-=dt;const d=R.w.filter(q=>q.t<=0);R.w=R.w.filter(q=>q.t>0);d.forEach(q=>q.r());if(R&&R.g){const g=R.g;g.x+=g.v*g.d*dt;if(g.x>1){g.x=2-g.x;g.d=-1}if(g.x<0){g.x=-g.x;g.d=1}g.el.style.left=g.x*100+'%'}}
/** o: {view(), play(clip), glow(n), burst(n), shake()} */
export async function enhance(n,ci,o){
  const C=M.COURSE[ci],e0=M.enOf(n).n;if(!M.enStart(n,ci))return null;R={w:[],g:null};const e1=e0+1;
  const el=document.createElement('div');el.className='enh';document.body.append(el);const names=C.s.map(i=>STN[i]).join(', ');
  // 1. 규칙 문제
  const L=M.oxList(),q=L[Math.random()*L.length|0];
  el.innerHTML=`<div class="pn ex"><div class="tag">규칙 보너스</div><h2>${esc(q[0])}</h2><p class="note">맞히면 노란 칸이 넓어져요.</p><div class="ops ox"><button data-v="O">O</button><button data-v="X">X</button></div></div>`;
  const ans=await new Promise(r=>{el.onclick=ev=>{const b=ev.target.closest('[data-v]');if(b)r(b.dataset.v)}});const ok=ans===q[1];ok?snd.good():snd.bad();
  el.innerHTML=`<div class="pn ex"><div class="tag">${ok?'맞았어요! 노란 칸이 넓어졌어요':'아쉬워요. 정답은 '+q[1]}</div><h2>${esc(q[2])}</h2><div class="bt"><button class="p" data-v="1">훈련 시작</button></div></div>`;
  await new Promise(r=>{el.onclick=ev=>{if(ev.target.closest('[data-v]'))r()}});snd.tick();
  // 2. 타이밍 세 번
  let sc=0;const W=.27+(ok?.09:0),Y=.085+(ok?.05:0);el.classList.add('low');
  for(let i=0;i<3;i++){const c=.24+Math.random()*.52;
    el.innerHTML=`<div class="tm"><p class="tq" aria-live="polite">노란 칸에서 누르세요! <span class="lp">${[0,1,2].map(k=>`<i class="${k<i?R.h[k]:k===i?'now':''}"></i>`).join('')}</span></p><div class="ga"><u style="left:${(c-W/2)*100}%;width:${W*100}%"></u><s style="left:${(c-Y/2)*100}%;width:${Y*100}%"></s><b></b></div><button class="p big hit">지금!</button></div>`;
    R.h=R.h||[];R.g={x:0,d:1,v:.62+i*.17+e0*.035,el:el.querySelector('.ga b')};const btn=el.querySelector('.hit');btn.focus();
    await new Promise(r=>{const f=ev=>{ev.preventDefault();r()};btn.onpointerdown=f;btn.onclick=f});
    const x=R.g.x,d=Math.abs(x-c);R.g=null;const g=d<=Y/2+.004?2:d<=W/2?1:0;sc+=g;R.h[i]='h'+g;o.play(C.a);
    const t=el.querySelector('.tq');t.textContent=['괜찮아요, 다시!','좋아요!','완벽해요!'][g];t.className='tq r'+g;btn.disabled=true;g===2?(snd.good(),o.shake()):g?snd.step(.6):snd.tick();await later(g===2?1.0:.85)}
  // 3. 힘 모으기
  el.classList.add('dk');el.innerHTML='<p class="tq mid">힘이 모이고 있어요…</p>';o.gather(true);snd.roll(1.4);for(let i=0;i<3;i++){snd.heart();await later(.55)}
  const add=sc>=5?2:sc>=3?1:0,up=2+add;if(add)M.enBonus(n,ci,add);o.gather(false);el.classList.remove('dk');el.innerHTML='';snd.beam();o.glow(e1);o.burst(sc>=5?70:36);snd.fanfare(sc>=5?3:1);if(sc>=5)snd.cheer(1);await later(.9);
  const big={3:'발밑에 푸른 빛이 생겼어요!',6:'보라 빛과 별이 함께해요!',10:'최고 단계! 금빛 선수가 됐어요!'}[e1];
  el.classList.remove('low');el.innerHTML=`<div class="pn ex rs2"><div class="tag">${['강화 성공','멋진 강화','대성공'][add]}</div><h2 class="ebh">${eb(e1)}${esc(n)}</h2><div class="cmp">${C.s.map(i=>`<div><small>${STN[i]}</small><b>+${up}</b></div>`).join('')}<div><small>타이밍</small><b class="tms">${R.h.map(h=>`<i class="${h}"></i>`).join('')}</b></div></div>${big?`<p><b>${big}</b></p>`:''}<div class="bt"><button class="p" data-v="1">좋아요</button></div></div>`;
  el.querySelector('[data-v]').focus();await new Promise(r=>{el.onclick=ev=>{if(ev.target.closest('[data-v]'))r()}});el.remove();R=null;return {up,sc}}
