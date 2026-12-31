// 학교 이름 찾기: 전국 목록을 게임 안에서만 찾으므로 입력한 글자가 밖으로 나가지 않음
const SFX={'*1':'초등학교','*2':'중학교','*3':'고등학교'},CH='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
let L=null,by=null,job=null;
const nm=s=>String(s).normalize('NFC').toLowerCase().replace(/[^가-힣ㄱ-ㅎa-z0-9]/g,'');
const cho=s=>[...s].map(c=>{const k=c.charCodeAt(0)-0xAC00;return k<0||k>11171?c:CH[k/588|0]}).join('');
const abbr=s=>s.replace('초등학교','초').replace('여자중학교','여중').replace('여자고등학교','여고').replace('중학교','중').replace('고등학교','고');
export const ready=()=>job||(job=import('./schooldata.js').then(m=>{L=[];by=new Map();for(const r of m.default.split('\n')){const i=r.indexOf('|'),g=r.slice(0,i);for(const w of r.slice(i+1).split(',')){const t=w.slice(-2),n=SFX[t]?w.slice(0,-2)+SFX[t]:w,k=nm(n),o={n,g,k,a:abbr(k),c:cho(abbr(k)),r:nm(g),z:nm(g.split(' ').map(x=>x.length>2?x.replace(/[시군구]$/,''):x).join('')),y:t==='*1'||/분교장$|캠퍼스$/.test(n)&&/초등/.test(n)?0:t==='*2'?1:2};L.push(o);for(const q of new Set([o.k,o.a]))by.has(q)?by.get(q).push(o):by.set(q,[o])}}return L}).catch(()=>{job=null;return null}));
/** 글자에 맞는 학교. 지역을 함께 써도 되고(당진 신평), 줄임말(신평초)과 첫소리(ㅅㅍㅊ)도 됨 */
export function find(q,max=60){if(!L)return null;const W=String(q).trim().split(/\s+/).map(nm).filter(Boolean);if(!W.length)return [];const all=nm(q),R=[];
  const one=(o,w)=>/^[ㄱ-ㅎ]+$/.test(w)?(o.c.startsWith(w)?2:w.length>1&&o.c.includes(w)?5:0):o.k===w||o.a===w?1:o.k.startsWith(w)||o.a.startsWith(w)?2:o.k.includes(w)||o.a.includes(w)?4:0;
  for(const o of L){let s=one(o,all);if(!s&&W.length>1){let t=0,hit=0;for(const w of W){const v=one(o,w);if(v){t=Math.max(t,v);hit=1}else if(!o.r.includes(w)){t=-1;break}}if(t>0&&hit)s=t+.5}if(!s&&all.length>1&&/[가-힣]/.test(all)){if(o.r.includes(all))s=8;else if((o.r+o.k).includes(all)||(o.r+o.a).includes(all)||(o.z+o.k).includes(all)||(o.z+o.a).includes(all))s=6}if(s)R.push([s,o])}
  R.sort((a,b)=>a[0]-b[0]||a[1].y-b[1].y||a[1].k.length-b[1].k.length||(a[1].k<b[1].k?-1:a[1].k>b[1].k?1:a[1].g<b[1].g?-1:1));const A=R.slice(0,max).map(r=>r[1]);A.total=R.length;return A}
/** 목록에 있는 이름이면 정식 이름으로 바꿔 줌. 없으면 null */
export function canon(v){if(!by)return null;const o=by.get(nm(v));return o?o[0].n:null}
/** 입력 칸 아래에 뜨는 목록 */
export function picker(root,done){let A=[],at=-1,skip=0;const I=()=>root.querySelector('#lsc'),U=()=>root.querySelector('#scl'),H=()=>root.querySelector('.lerr');
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const close=()=>{const u=U(),i=I();A=[];at=-1;if(u){u.hidden=true;u.innerHTML=''}if(i){i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')}};
  const fit=()=>{const u=U(),i=I();if(!u||u.hidden||!i)return;const v=window.visualViewport,b=v?v.offsetTop+v.height:innerHeight;u.style.maxHeight=Math.max(112,Math.min(372,(b-i.getBoundingClientRect().bottom)/(window.__z||1)-14))+'px'};
  const mark=k=>{const u=U(),B=[...u.querySelectorAll('[role=option]')];if(!B.length)return;at=(k+B.length)%B.length;B.forEach((b,j)=>b.setAttribute('aria-selected',j===at));B[at].scrollIntoView({block:'nearest'});I().setAttribute('aria-activedescendant',B[at].id)};
  const draw=()=>{const i=I(),u=U();if(!i||!u)return;const q=i.value.trim();if(!q||document.activeElement!==i)return close();const r=find(q);at=-1;if(!r){u.innerHTML='<li class="no">학교 목록을 불러오고 있어요</li>'}else{A=r;u.innerHTML=r.length?r.map((o,j)=>`<li role="option" id="sc${j}" data-j="${j}" aria-selected="false"><b>${esc(o.n)}</b><span>${esc(o.g)}</span></li>`).join('')+(r.total>r.length?`<li class="no">${r.total-r.length}곳이 더 있어요. 지역을 함께 써 보세요.</li>`:''):'<li class="no">목록에 없어요. 쓴 이름 그대로 시작할 수 있어요.</li>'}u.hidden=false;u.scrollTop=0;i.setAttribute('aria-expanded','true');fit()};
  const pick=j=>{const o=A[j];if(!o)return;const i=I();i.value=o.n;i.classList.remove('bad');close();const h=H();if(h){h.classList.remove('on');h.textContent=`${o.g} ${o.n}, 맞나요? 이제 닉네임을 써 주세요.`}done(o)};
  root.addEventListener('focusin',e=>{if(e.target.id==='lsc')ready().then(()=>{if(I()&&!canon(I().value))draw()})});
  root.addEventListener('input',e=>{if(e.target.id!=='lsc')return;if(!L)ready().then(draw);draw()});
  root.addEventListener('focusout',e=>{if(e.target.id==='lsc')setTimeout(()=>{if(document.activeElement!==I())close()},120)});
  // 손가락으로 목록을 밀 때는 고르지 않도록 click으로 고르고, 누르는 동안 입력 칸의 초점은 지킴
  root.addEventListener('mousedown',e=>{if(e.target.closest('#scl'))e.preventDefault()});
  root.addEventListener('click',e=>{const b=e.target.closest('#scl [data-j]');if(b){e.stopPropagation();pick(+b.dataset.j)}});
  root.addEventListener('keydown',e=>{if(e.target.id!=='lsc'||e.isComposing)return;const u=U(),on=u&&!u.hidden;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();on?mark(at<0?(e.key==='ArrowDown'?0:-1):at+(e.key==='ArrowDown'?1:-1)):draw()}else if(e.key==='Escape')close();else if(e.key==='Enter'&&on&&A.length&&(at>=0||A.length===1||canon(I().value)===A[0].n)){e.preventDefault();e.stopImmediatePropagation();pick(Math.max(0,at))}});
  if(window.visualViewport)visualViewport.addEventListener('resize',fit);addEventListener('resize',fit)}
