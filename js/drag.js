// 보유 선수를 끌어다 자리에 놓기: 마우스는 바로, 손가락은 옆으로 끌거나 꾹 눌러서
export function dragInit(root,{slots,drop,start,end}){
  let s=null,g=null;const kill=()=>{if(!s)return;clearTimeout(s.tm);if(g){g.remove();g=null}document.body.classList.remove('dragging');root.querySelectorAll('.sl.over').forEach(x=>x.classList.remove('over'));if(s.on)end();s=null};
  const near=(x,y)=>{let b=null,d=70*(window.__z||1);for(const e of slots()){const r=e.getBoundingClientRect(),k=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(k<d){d=k;b=e}}return b};
  const begin=()=>{if(!s||s.on)return;s.on=true;const im=s.el.querySelector('.pic');g=document.createElement('div');g.className='ghost';g.innerHTML=`<img alt="" src="${im?im.src:''}"><b></b>`;g.querySelector('b').textContent=s.n;document.body.append(g);document.body.classList.add('dragging');start(s.n);move(s.x,s.y);if(navigator.vibrate)try{navigator.vibrate(12)}catch{}};
  const move=(x,y)=>{if(g)g.style.transform=`translate(${x/(window.__z||1)}px,${y/(window.__z||1)}px)`;const t=near(x,y);if(t!==s.t){s.t&&s.t.classList.remove('over');t&&t.classList.add('over');s.t=t}};
  root.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-drag]');if(!el||e.button>0||e.target.closest('.inf'))return;kill();s={n:el.dataset.drag,el,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId,touch:e.pointerType!=='mouse',on:false};if(s.touch)s.tm=setTimeout(begin,280)});
  addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id)return;s.x=e.clientX;s.y=e.clientY;const dx=Math.abs(s.x-s.x0),dy=Math.abs(s.y-s.y0);if(!s.on){if(s.touch?dx>12&&dx>dy*1.3:dx+dy>7)begin();else if(s.touch&&dy>10)return kill()}if(s&&s.on)move(s.x,s.y)});
  const up=e=>{if(!s||e.pointerId!==s.id)return;const on=s.on,t=s.t,n=s.n;kill();if(on){const no=v=>{v.stopPropagation();v.preventDefault()};addEventListener('click',no,{capture:true,once:true});setTimeout(()=>removeEventListener('click',no,{capture:true}),60);if(t&&e.type==='pointerup')drop(n,+t.dataset.slot)}};
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  document.addEventListener('touchmove',e=>{if(s&&s.on)e.preventDefault()},{passive:false});root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-drag]'))e.preventDefault()});
}
