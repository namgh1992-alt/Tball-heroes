import {SCROLL} from './scrolldata.js';
// 팀 유니폼: 받은 옷 그림대로 만든 홈·원정 옷. 머리 모양과 머리 장식은 선수마다 그대로 둔다
const NV='#1f2858',GD='#f5b83c',LT='#2f3a73',WH='#f5f4f1',GR='#d3d3d2',PI=Math.PI;
/** 창살 무늬 한 줄기: 가로 w, 세로 h 안을 채움 */
function lattice(x,X,Y,w,h,c){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle=c;x.lineWidth=w*.042;const q=w/10,L=(a,b,d,e)=>{x.beginPath();x.moveTo(X+a*q,b);x.lineTo(X+d*q,e);x.stroke()},T=q*13;
  for(const a of [4.4,5.8])L(a,Y,a,Y+h);for(let y=Y-T*.35;y<Y+h;y+=T){for(const e of [0,1.4])L(0,y+e*q,10,y+e*q);L(1.6,y-q*6,1.6,y);L(8.6,y+q*1.4,8.6,y+q*7);L(1.6,y-q*6,4.4,y-q*6);L(5.8,y+q*7,8.6,y+q*7);x.strokeRect(X+q*3.0,y-q*1.4,q*4.2,q*4.2);x.strokeRect(X+q*3.7,y-q*2.6,q*2.8,q*6.6)}x.restore()}
/** 산 위로 떠오르는 해 */
function peak(x,X,Y,s,m,k){x.save();x.translate(X,Y);x.scale(s*k,s);x.fillStyle=GD;x.beginPath();x.arc(14,-14,19,0,7);x.fill();x.fillStyle=m;x.beginPath();x.moveTo(-50,22);x.lineTo(-16,-14);x.lineTo(1,4);x.lineTo(16,-8);x.lineTo(50,22);x.closePath();x.fill();x.restore()}
const K=1.45; // 앞면에서 좁아 보이는 만큼 가로로 넓힘
/** 펼친 옷 그림. e:{TW,TT,PM,U,yT,SX,SW,THT} */
function body(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360;x.fillStyle=home?WH:NV;x.fillRect(0,0,TW,TT);
  if(home){x.fillStyle=NV;const n=30;for(let i=0;i<n;i++)x.fillRect((i+.5)*TW/n-1.1,0,2.2,TT)}
  for(const X of [U(90),0,TW]){
    // 옆구리: 둥글게 들어간 판과 창살
    const w=25*D,y0=yT(.62);x.save();x.beginPath();x.moveTo(X-w,TT);x.quadraticCurveTo(X-w,yT(.3),X-w*.25,y0);x.lineTo(X+w*.25,y0);x.quadraticCurveTo(X+w,yT(.3),X+w,TT);x.closePath();x.fillStyle=home?'#efeeeb':'#1c2450';x.fill();x.strokeStyle=home?'#cfcecb':'#141b40';x.lineWidth=2.4;x.stroke();x.clip();lattice(x,X-w,0,w,TT,home?'#c3c3c3':LT);lattice(x,X,0,w,TT,home?'#c3c3c3':LT);x.restore();
    // 어깨: 소매가 목까지 이어지는 모양
    if(home){x.fillStyle=NV;x.beginPath();x.moveTo(X-50*D,-4);x.quadraticCurveTo(X-37*D,yT(.92),X-31*D,yT(.55));x.lineTo(X+31*D,yT(.55));x.quadraticCurveTo(X+37*D,yT(.92),X+50*D,-4);x.fill()}
    else{x.save();x.beginPath();x.rect(X-62*D,0,124*D,yT(.52));x.clip();x.fillStyle=LT;for(const s of [-1,1]){const cx=X+s*58*D,cy=-26;for(let i=0;i<7;i++){const t=PI/2+s*(.12+i*.20),d=.045;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(t-d)*330,cy+Math.sin(t-d)*330);x.lineTo(cx+Math.cos(t+d)*330,cy+Math.sin(t+d)*330);x.fill()}}x.restore()}}
  // 앞섶
  const w=5.4*D;x.fillStyle=home?WH:NV;x.fillRect(TW*.25-w,0,w*2,TT);if(home){x.fillStyle=NV;x.fillRect(TW*.25+w*.2,0,1.6,TT)}x.strokeStyle=home?'#c9c8c5':'#121838';x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(TW*.25+s*w,0);x.lineTo(TW*.25+s*w,TT);x.stroke()}
  peak(x,U(33),yT(.74),.075*PM/100,home?NV:'#ffffff',K);
  for(const h of [0,1]){const X=SX(h),W=SW*PM;x.fillStyle=NV;x.fillRect(X-8,TT,W+16,THT-TT);if(!home){x.save();x.beginPath();x.rect(X,TT,W,THT-TT);x.clip();x.fillStyle=LT;for(let i=-3;i<=3;i++){const c=X+W/2+i*W*.105;x.beginPath();x.moveTo(c-4,TT);x.lineTo(c+4,TT);x.lineTo(c+i*7+1,TT+.12*PM);x.fill()}x.restore()}}}}
// ---------- 칼레발라 포레스트: 전나무와 자작나무
const FG='#17603f',FL='#1f6e49',FD='#0f4a30',BI='#e2edd2',CR='#eef0dc';
/** 전나무 한 그루: 밑동 (X,Y), 높이 h */
function fir(x,X,Y,h,k,c){x.save();x.translate(X,Y);x.scale(h*k/100,h/100);x.fillStyle=c;x.beginPath();x.moveTo(0,-100);const L=[[9,-80],[5,-80],[15,-60],[9,-61],[21,-40],[13,-42],[27,-19],[17,-22],[31,2]];for(const [a,b] of L)x.lineTo(a,b);for(const [a,b] of L.slice().reverse())x.lineTo(-a,b);x.closePath();x.fill();x.fillRect(-4,0,8,14);x.restore()}
/** 가슴 마크: 선으로 그린 나무 */
function firMark(x,X,Y,s,c,k){x.save();x.translate(X,Y);x.scale(s*k,s);x.strokeStyle=c;x.lineWidth=7;x.lineJoin='miter';x.beginPath();x.moveTo(0,-50);for(const [a,b] of [[22,-16],[11,-16],[34,20],[6,20],[6,42],[-6,42],[-6,20],[-34,20],[-11,-16],[-22,-16]])x.lineTo(a,b);x.closePath();x.stroke();x.restore()}
function forest(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25;x.fillStyle=home?WH:FG;x.fillRect(0,0,TW,TT);
  if(home){for(const X of [U(90),0,TW]){ // 옆구리: 자작나무 껍질
      const w=24*D,y0=yT(.62);x.save();x.beginPath();x.moveTo(X-w,TT);x.quadraticCurveTo(X-w,yT(.3),X-w*.3,y0);x.lineTo(X+w*.3,y0);x.quadraticCurveTo(X+w,yT(.3),X+w,TT);x.closePath();x.fillStyle=BI;x.fill();x.clip();x.fillStyle='#7d8a80';let i=0;for(let y=y0+4;y<TT;y+=.0145*PM,i++){const o=[.05,.52,.18,.62,.02,.44,.30,.70][i%8],l=[.30,.42,.26,.34,.36,.28,.40,.24][i%8];x.fillRect(X-w+o*2*w,y,l*w*1.35,3.4)}x.restore();
      x.strokeStyle='#ffffff';x.lineWidth=5;x.beginPath();x.moveTo(X-w,TT);x.quadraticCurveTo(X-w,yT(.3),X-w*.3,y0);x.moveTo(X+w*.3,y0);x.quadraticCurveTo(X+w,yT(.3),X+w,TT);x.stroke();
      x.fillStyle=FG;x.beginPath();x.moveTo(X-50*D,-4);x.quadraticCurveTo(X-37*D,yT(.92),X-32*D,yT(.62));x.quadraticCurveTo(X-28*D,yT(.49),X,yT(.46));x.quadraticCurveTo(X+28*D,yT(.49),X+32*D,yT(.62));x.quadraticCurveTo(X+37*D,yT(.92),X+50*D,-4);x.fill()}}
  else{ // 앞면 아래: 안개 낀 숲. 등은 무늬 없음
    const a=F-88*D,w=176*D,g=x.createLinearGradient(0,yT(.62),0,TT);g.addColorStop(0,'#2f7f5500');g.addColorStop(.45,'#3d8c60');g.addColorStop(1,FL);x.save();x.beginPath();x.rect(a,yT(.62),w,TT);x.clip();x.fillStyle=g;x.fillRect(a,0,w,TT);const h=PM*.0112,Y0=yT(.03);
    for(const [d,b,q] of [[-76,9,0],[-54,11,0],[-22,8,0],[20,8,0],[44,10,0],[74,9,0]])fir(x,F+d*D,Y0,b*h*1.05,1.3,'#256b48');
    for(const [d,b] of [[-66,15],[-40,10.5],[-26,6.5],[-10,5],[12,5],[28,7],[38,11],[62,15.5],[82,8],[-84,8]])fir(x,F+d*D,Y0,b*h,1.35,FD);const b=x.createLinearGradient(0,Y0-3*h,0,Y0+4);b.addColorStop(0,FD+'00');b.addColorStop(1,FD);x.fillStyle=b;x.fillRect(a,Y0-3*h,w,TT);x.restore();
    x.fillStyle=BI;x.fillRect(F-80*D,yT(.60),160*D,4.6)}
  const w=5.4*D;x.fillStyle=home?WH:FG;if(home)x.fillRect(F-w,0,w*2,TT);else{x.globalAlpha=.75;x.fillRect(F-w,yT(.64),w*2,TT);x.globalAlpha=1;x.fillRect(F-w,yT(.60)-1,w*2,7)}x.strokeStyle=home?'#c9c8c5':FD;x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke()}
  firMark(x,U(33),yT(.80),.066*PM/100,home?FG:BI,K);
  for(const h of [0,1]){x.fillStyle=FG;x.fillRect(SX(h)-8,TT,SW*PM+16,THT-TT)}}}
// ---------- 타라 클로버즈: 세 잎 클로버와 켈트 매듭
const TG='#26802a',TK='#1b6120',TM='#2f8d35',TC='#efe5c8',TH='#fae9c6';
/** 세 잎 클로버 */
function clover(x,X,Y,s,c,k){x.save();x.translate(X,Y);x.scale(s*k,s);x.fillStyle=c;for(const [a,dx,dy] of [[0,0,-3],[1.7,2,1],[-1.7,-2,1]]){x.save();x.translate(dx,dy);x.rotate(a);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-9,-10,-27,-20,-22,-37);x.bezierCurveTo(-18,-49,-4,-48,0,-39);x.bezierCurveTo(4,-48,18,-49,22,-37);x.bezierCurveTo(27,-20,9,-10,0,0);x.fill();x.restore()}x.strokeStyle=c;x.lineWidth=5.5;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(2,24,-3,43);x.stroke();x.restore()}
/** 세 가닥이 위아래로 엮이는 매듭 띠: x0~x1, 가운데 Y, 반높이 A, 한 바퀴 길이 L */
function knot(x,x0,x1,Y,A,L,w){const S=[],n=22,st=L/n;for(let k=0;k<3;k++)for(let X=x0-L;X<x1+L;X+=st){const t=v=>v/L*PI*2+k*PI*2/3,f=v=>Y+A*Math.sin(t(v));S.push([Math.sin(2*t(X+st/2)),X,f(X),X+st,f(X+st),X-st*.7,f(X-st*.7),X+st*1.7,f(X+st*1.7)])}
  x.save();x.beginPath();x.rect(x0,0,x1-x0,9999);x.clip();x.lineJoin='round';x.lineCap='round';x.strokeStyle=TK;x.lineWidth=w*2.5;for(const q of S){x.beginPath();x.moveTo(q[1],q[2]);x.lineTo(q[3],q[4]);x.stroke()}
  S.sort((a,b)=>a[0]-b[0]);x.lineCap='butt';for(const q of S){x.strokeStyle=TK;x.lineWidth=w*1.75;x.beginPath();x.moveTo(q[1],q[2]);x.lineTo(q[3],q[4]);x.stroke();x.strokeStyle=TM;x.lineWidth=w;x.beginPath();x.moveTo(q[5],q[6]);x.lineTo(q[1],q[2]);x.lineTo(q[3],q[4]);x.lineTo(q[7],q[8]);x.stroke()}x.restore()}
function tara(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25,W=SW*PM,H=THT-TT;x.fillStyle=home?TC:TG;x.fillRect(0,0,TW,TT);
  if(home){x.fillStyle=TG;const n=36;for(let i=0;i<n;i++)x.fillRect((i+.5)*TW/n-1.1,0,2.2,TT);
    for(const X of [U(90),0,TW]){x.beginPath();x.moveTo(X-52*D,-4);x.quadraticCurveTo(X-40*D,yT(.93),X-30*D,yT(.76));x.lineTo(X+30*D,yT(.76));x.quadraticCurveTo(X+40*D,yT(.93),X+52*D,-4);x.fill()}}
  else{knot(x,F-80*D,F-5.4*D,yT(.655),.021*PM,.105*PM,.0125*PM);knot(x,F+5.4*D,F+80*D,yT(.655),.021*PM,.105*PM,.0125*PM);
    x.strokeStyle=TK;x.lineWidth=2.4;for(const X of [U(90),0,TW])for(const s of [-1,1]){x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}}
  const w=5.4*D;if(home){x.fillStyle=TC;x.fillRect(F-w,0,w*2,TT)}x.strokeStyle=home?'#c9bd9c':TK;x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke()}
  clover(x,U(35),yT(.80),.074*PM/100,home?TG:TH,1.22);
  for(const h of [0,1]){const X=SX(h);x.fillStyle=home?TC:TG;x.fillRect(X-8,TT,W+16,H);if(home){x.save();x.beginPath();x.rect(X-8,TT,W+16,H);x.clip();x.fillStyle=TG;const n=18;for(let i=0;i<n;i++)x.fillRect(X+(i+.5)*W/n-1.1,TT,2.2,H);
      x.beginPath();x.moveTo(X-8,TT-2);x.lineTo(X-8,TT+H*.10);x.bezierCurveTo(X+W*.25,TT+H*.12,X+W*.3,TT+H*.25,X+W/2,TT+H*.25);x.bezierCurveTo(X+W*.7,TT+H*.25,X+W*.75,TT+H*.12,X+W+8,TT+H*.10);x.lineTo(X+W+8,TT-2);x.fill();
      x.strokeStyle=TG;x.lineWidth=H*.075;x.beginPath();x.moveTo(X+W*.14,TT+H*.47);x.bezierCurveTo(X+W*.3,TT+H*.44,X+W*.35,TT+H*.37,X+W*.5,TT+H*.37);x.bezierCurveTo(X+W*.65,TT+H*.37,X+W*.7,TT+H*.44,X+W*.86,TT+H*.47);x.stroke();x.restore()}}}}
// ---------- 나일 팔콘즈: 매의 날개
const NT='#078391',NG='#edb93a',NC='#f7f0e8';
function wing(x,X,Y,s,c,k){x.save();x.translate(X,Y);x.scale(s*k/7,s/7);x.translate(-410,-360);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=40;x.lineJoin='miter';x.beginPath();x.moveTo(88,575);x.lineTo(178,340);x.lineTo(740,150);x.quadraticCurveTo(715,300,608,342);x.quadraticCurveTo(570,470,440,485);x.quadraticCurveTo(410,575,320,575);x.closePath();x.stroke();for(const [a,b,d,e] of [[195,428,612,342],[165,500,445,488]]){x.beginPath();x.moveTo(a,b);x.lineTo(d,e-22);x.lineTo(d,e+22);x.fill()}x.restore()}
/** 점점 가늘어지는 곡선: 시작 a, 굽이 b, 끝 d, 굵기 w0→w1 */
function sweep(x,a,b,d,w0,w1){const L=[],R=[],n=18;for(let i=0;i<=n;i++){const t=i/n,u=1-t,X=u*u*a[0]+2*u*t*b[0]+t*t*d[0],Y=u*u*a[1]+2*u*t*b[1]+t*t*d[1],dx=2*u*(b[0]-a[0])+2*t*(d[0]-b[0]),dy=2*u*(b[1]-a[1])+2*t*(d[1]-b[1]),q=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*t)/2;L.push([X-dy/q*w,Y+dx/q*w]);R.push([X+dy/q*w,Y-dx/q*w])}x.beginPath();for(const q of L.concat(R.reverse()))x.lineTo(q[0],q[1]);x.fill()}
function nile(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25,W=SW*PM,H=THT-TT;x.fillStyle=home?NC:NT;x.fillRect(0,0,TW,TT);
  for(const X of [U(90),0,TW])for(const s of [-1,1]){if(home){x.strokeStyle='#d9cfc2';x.lineWidth=2.4;x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}
    else{x.fillStyle=NG;for(let i=0;i<3;i++)sweep(x,[X+s*(41+5*i)*D,-6],[X+s*(33+4*i)*D,yT(.95-.04*i)],[X+s*(17+7*i)*D,yT(.92-.075*i)],7,8)}}
  const w=5.4*D;x.strokeStyle=home?'#d3c8ba':'#05636e';x.lineWidth=2.4;x.beginPath();x.moveTo(F+w,0);x.lineTo(F+w,TT);x.stroke();x.fillStyle=NG;x.fillRect(F-w-3.5,0,7,TT);
  wing(x,U(34),yT(.755),.074*PM/100,home?NT:NG,1.3);
  for(const h of [0,1]){const X=SX(h),C=X+W/2;x.fillStyle=home?NC:NT;x.fillRect(X-8,TT,W+16,H);x.save();x.beginPath();x.rect(X-8,TT,W+16,H);x.clip();
    if(home){const n=8,p=W/n,B=TT+H*.60,fe=(cx,s,w,h,c,o)=>{x.fillStyle=c;x.strokeStyle='#0a6f7b';x.lineWidth=o?1.6:0;x.beginPath();x.moveTo(cx-s*w*.5,B+8);x.quadraticCurveTo(cx-s*w*.45,B-h*.45,cx+s*w*.42,B-h);x.quadraticCurveTo(cx+s*w*.42,B-h*.4,cx+s*w*.62,B+8);x.closePath();x.fill();if(o)x.stroke()};
      for(let i=0;i<n;i++){const cx=X+(i+.5)*p,s=cx<C?1:-1,t=1-Math.abs(cx-C)/(W/2);const g=x.createLinearGradient(0,B-H*.6,0,B);g.addColorStop(0,'#8fcfd4');g.addColorStop(1,'#2fa3ad');fe(cx,s,p*1.35,H*(.36+.18*t),g,0)}
      for(let i=0;i<=n;i++){const cx=X+i*p,s=cx<C?1:-1,t=1-Math.abs(cx-C)/(W/2);fe(cx,s,p*1.3,H*(.20+.10*t),i%2?'#1b95a0':'#2a9ea8',1)}
      x.fillStyle=NT;x.fillRect(X-8,B-H*.04,W+16,H);x.fillStyle=NC;x.fillRect(X-8,TT,8+W*.17,H);x.fillRect(X+W*.83,TT,W*.17+8,H)}
    else{x.fillStyle=NG;for(const s of [-1,1])for(let i=0;i<3;i++)sweep(x,[C+s*W*(.055+.095*i),TT-3],[C+s*W*(.055+.095*i),TT+H*.35],[C+s*W*(.10+.13*i),TT+H*(.60-.03*i)],8,1)}
    x.restore()}}}
// ---------- 다카마 템페스트: 소용돌이와 비스듬히 부는 바람
const SP='#5740a4',SD='#3d2880',SL='#d6d7f8';
/** 굵기가 변하는 붓선: 점마다 [x,y,굵기]를 부드럽게 이음 */
function ribbon(x,p,c){const L=[],R=[],n=14,g=i=>p[Math.max(0,Math.min(p.length-1,i))],f=(i,t,k)=>{const a=g(i-1)[k],b=g(i)[k],d=g(i+1)[k],e=g(i+2)[k];return .5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)},Q=[];for(let i=0;i<p.length-1;i++)for(let j=0;j<n;j++)Q.push([0,1,2].map(k=>f(i,j/n,k)));Q.push(g(p.length-1));
  Q.forEach((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=Math.max(0,q[2])/2;L.push([q[0]-dy/l*w,q[1]+dx/l*w]);R.push([q[0]+dy/l*w,q[1]-dx/l*w])});x.fillStyle=c;x.beginPath();for(const q of L.concat(R.reverse()))x.lineTo(q[0],q[1]);x.fill()}
const SW1=[[426,292,8],[412,266,34],[440,250,66],[452,292,86],[405,336,62],[340,312,76],[308,250,80],[330,180,82],[380,140,84],[435,132,85],[500,150,87],[560,205,87],[588,280,86],[570,350,86],[520,410,84],[440,444,72],[370,438,64],[290,413,56],[220,404,48],[150,424,26],[72,474,3]];
function swirl(x,X,Y,s,c,k){x.save();x.translate(X,Y);x.scale(s*k/5.6,s/5.6);x.translate(-370,-285);ribbon(x,SW1,c);x.restore()}
function storm(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25,W=SW*PM,H=THT-TT,q=(yT(0)-yT(.8))/318,A=(v,c,r)=>Math.asin(Math.max(-1,Math.min(1,(v-c)/r)))*180/PI*D,Y=v=>yT((440-v)*.8/318);x.fillStyle=home?SL:SP;x.fillRect(0,0,TW,TT);
  const c=home?SP:SD,fr=(...p)=>ribbon(x,p.map(([a,b,w])=>[F+A(a,540,134),Y(b),w*q*1.15]),c),bk=(...p)=>ribbon(x,p.map(([a,b,w])=>[TW*.75+A(a,970,122),Y(b),w*q*1.15]),c);
  if(home){fr([656,125,1],[638,165,8],[608,195,7],[563,218,.5]);fr([651,152,1],[636,192,11],[600,234,13],[525,268,13],[466,294,12],[430,325,9],[411,360,.5]);fr([631,211,.5],[602,254,4.5],[548,292,.5]);fr([505,258,.5],[478,274,3],[448,301,.5]);fr([521,300,1],[468,324,11],[432,358,17],[405,405,1]);fr([504,327,.5],[455,362,4.5],[418,410,1]);
    bk([1091,318,1],[1064,360,7],[1000,402,.5]);bk([1091,342,1],[1052,395,11],[985,422,6],[912,438,.5])}
  else{fr([656,150,1],[632,205,11],[580,262,14],[520,292,10],[455,320,.5]);fr([640,222,1],[602,275,13],[530,318,17],[450,348,15],[405,388,1]);fr([630,308,.5],[585,336,8],[500,362,12],[440,388,9],[408,412,1]);
    bk([1091,285,1],[1062,345,9],[1000,381,.5]);bk([1091,335,1],[1058,382,9],[1005,408,6],[950,424,.5])}
  x.strokeStyle=home?'#b9b8e2':'#432f88';x.lineWidth=2.4;for(const X of [U(90),0,TW])for(const s of [-1,1]){x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}
  const w=5.4*D;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke()}if(home){x.fillStyle=SP;x.fillRect(F-w-3.5,0,7,TT)}
  swirl(x,U(34),yT(.80),.070*PM/100,home?SP:SL,1.25);
  for(const h of [0,1]){const X=SX(h);x.fillStyle=home?SL:SP;x.fillRect(X-8,TT,W+16,H);x.strokeStyle=home?SP:SL;x.lineWidth=H*.075;x.beginPath();x.moveTo(X+W*.14,TT+H*.47);x.bezierCurveTo(X+W*.3,TT+H*.44,X+W*.35,TT+H*.37,X+W*.5,TT+H*.37);x.bezierCurveTo(X+W*.65,TT+H*.37,X+W*.7,TT+H*.44,X+W*.86,TT+H*.47);x.stroke()}}}
// ---------- 치첸 재규어즈: 계단 신전과 재규어 무늬
const JG='#165c45',JO='#dd6c1f',JW='#f4f2ef',JD='#b2470f';
/** 계단 신전 */
function temple(x,X,Y,s,k,home){x.save();x.translate(X,Y);x.scale(s*k/5.1,s/5.1);x.translate(-305,-212);const O=home?JO:'#f07a1c';
  for(const [a,b,c,d,f] of [[52,298,555,360,O],[106,232,498,298,O],[150,190,456,232,O],[184,140,432,192,O],[232,66,384,home?124:142,home?JG:O]]){x.fillStyle=f;x.fillRect(a,b,c-a,d-b+1);x.fillStyle=home?'#a94d1255':'#9c471099';if(b>66)x.fillRect(a,b-2,c-a,5)}
  x.fillStyle=home?JG:'#bb5712';x.beginPath();x.moveTo(248,360);x.quadraticCurveTo(262,240,278,148);x.lineTo(334,148);x.quadraticCurveTo(350,240,366,360);x.fill();x.restore()}
/** 재규어 무늬: 고르게 흩뿌린 끊어진 고리 */
function jaguar(x,X,Y,w,h,g){let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;x.fillStyle=JD;for(let j=0,y=Y;y<Y+h+g;y+=g*.86,j++)for(let a=X+(j%2)*g/2;a<X+w+g;a+=g){const cx=a+(R()-.5)*g*.45,cy=y+(R()-.5)*g*.4,q=g*(.20+R()*.13),n=5+(R()*3|0),o=R()*7,skip=R()<.35?(R()*n|0):-1;for(let i=0;i<n;i++){if(i===skip)continue;const t=o+i/n*PI*2;x.beginPath();x.ellipse(cx+Math.cos(t)*q,cy+Math.sin(t)*q,q*.62,q*.40,t+PI/2,0,7);x.fill()}}}
function jag(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25,W=SW*PM,H=THT-TT,q=(yT(0)-yT(.8))/318,A=(v,c,r)=>Math.asin(Math.max(-1,Math.min(1,(v-c)/r)))*180/PI*D,Y=v=>yT((440-v)*.8/318),w=5.4*D;x.fillStyle=home?JW:JG;x.fillRect(0,0,TW,TT);
  if(home){const fr=(c,...p)=>ribbon(x,p.map(([a,b,w])=>[F+A(a,536,134),Y(b),w*q*1.5]),c);
    fr(JG,[649,180,1],[628,222,11],[588,262,16],[536,297,18],[478,322,17],[436,348,14],[405,385,1]);fr(JO,[646,216,.5],[624,257,9],[585,296,15],[536,325,17],[480,343,15],[436,366,11],[407,398,1])}
  for(const X of [U(90),0,TW]){if(home){x.save();x.beginPath();x.moveTo(X-50*D,-4);x.quadraticCurveTo(X-37*D,yT(.92),X-32*D,yT(.62));x.quadraticCurveTo(X-28*D,yT(.49),X,yT(.46));x.quadraticCurveTo(X+28*D,yT(.49),X+32*D,yT(.62));x.quadraticCurveTo(X+37*D,yT(.92),X+50*D,-4);x.fillStyle=JO;x.fill();x.clip();jaguar(x,X-54*D,-6,108*D,yT(.44),PM*.030);x.restore()}
    else{x.strokeStyle='#0e4231';x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}}}
  x.strokeStyle=home?'#cbc8c4':'#0e4231';x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke()}if(home){x.fillStyle=JG;x.fillRect(F-w-3.5,0,7,TT)}
  temple(x,U(34),yT(.785),.066*PM/100,1.25,home);
  for(const h of [0,1]){const X=SX(h);x.save();x.beginPath();x.rect(X-8,TT,W+16,H);x.clip();x.fillStyle=home?JO:JG;x.fillRect(X-8,TT,W+16,H);
    if(home)jaguar(x,X-8,TT-4,W+16,H,PM*.030);
    else{const f=u=>TT+H*(.40+.10*Math.pow(Math.abs(u-.5)/.36,2)),C='#f07a1c',h2=H*.20;x.strokeStyle=C;x.lineWidth=H*.034;for(const o of [0,-h2]){x.beginPath();for(let u=.14;u<=.861;u+=.02)x.lineTo(X+W*u,f(u)+o);x.stroke()}
      x.fillStyle=C;const n=6,pw=W*.72/n;for(let i=0;i<n;i++){const u=.14+.72*(i+.5)/n,y=f(u)-H*.032,sl=(f(u+.01)-f(u-.01))/(W*.02);x.save();x.translate(X+W*u,y);x.rotate(Math.atan(sl));const k=(h2-H*.064)/3;for(const [j,m] of [[0,.70],[1,.46],[2,.22]])x.fillRect(-pw*m/2,-k*(j+1)*.96,pw*m,k);x.restore()}}
    x.restore()}}}
// ---------- 부얀 블레이즈: 꽃무늬와 불꽃
const BR='#b32a24',BC='#f8e7d2',BD2='#871a1a',BF='#841718';
/** 꽃잎 n장짜리 꽃 */
function bloom(x,X,Y,s,k,n,c,mid,o={}){x.save();x.translate(X,Y);x.scale(s*k/50,s/50);x.fillStyle=c;for(let i=0;i<n;i++){x.save();x.rotate(i/n*PI*2+(o.r||0));x.beginPath();x.moveTo(0,-13);x.bezierCurveTo(-(o.w||16)*1.25,-22,-(o.w||16)*1.1,-50,o.v?-5:0,-50);if(o.v)x.lineTo(0,-43);x.bezierCurveTo((o.w||16)*1.1,-50,(o.w||16)*1.25,-22,0,-13);x.fill();x.restore()}if(mid){x.fillStyle=mid;x.beginPath();x.arc(0,0,o.m||9,0,7);x.fill()}x.restore()}
function sprig(x,X,Y,s,a,c){x.save();x.translate(X,Y);x.rotate(a);x.scale(s/50,s/50);x.strokeStyle=x.fillStyle=c;x.lineWidth=7;x.beginPath();x.moveTo(-48,4);x.lineTo(48,-4);x.stroke();for(const [q,r,d] of [[-22,-.7,-17],[4,-.7,-19],[-14,.7,17],[12,.7,17]]){x.beginPath();x.ellipse(q,d,17,9,r,0,7);x.fill()}x.restore()}
function blaze(home){return(x,e)=>{const {TW,TT,PM,U,yT,SX,SW,THT}=e,D=TW/360,F=TW*.25,W=SW*PM,H=THT-TT,w=5.4*D;x.fillStyle=home?BC:BR;x.fillRect(0,0,TW,TT);
  if(home){x.fillStyle=BR;const n=40;for(let i=0;i<n;i++)x.fillRect((i+.5)*TW/n-1.1,0,2.2,TT);x.fillStyle=BC;x.fillRect(F-16*D,0,32*D,TT);
    for(const s of [-1,1]){x.fillStyle=BR;for(const a of [6.6,15.2])x.fillRect(F+s*a*D-1.8,0,3.6,TT);const g=PM*.0185;for(let y=yT(.93),i=0;y<TT;y+=g,i++)bloom(x,F+s*10.9*D,y,PM*.0086,1.18,6,BR,BC,{r:i%2*.5,w:13,m:7})}}
  else{const fl=(c,h0,z)=>{const h=h0*1.3,Y=v=>yT(.04+v),X=d=>c+d*D;ribbon(x,[[X(-20*z),Y(-.08),21*D*z],[X(-14*z),Y(h*.16),17*D*z],[X(-2*z),Y(h*.42),12*D*z],[X(2*z),Y(h*.68),7*D*z],[X(7*z),Y(h),.5]],BF)};
    x.fillStyle=BF;x.fillRect(0,yT(.075),TW,TT);for(const [d,h,z] of [[-84,.24,.8],[-58,.32,.8],[-30,.46,1],[-9,.30,.8],[17,.30,.7],[40,.48,1],[63,.34,.9],[84,.26,.8],[116,.34,.9],[142,.38,1],[163,.26,.8],[181,.18,.6],[214,.44,1.1],[241,.36,.9],[262,.24,.8]])for(const o of [-360,0,360])fl(F+(d+o)*D,h,z)
    x.fillStyle=BR;x.fillRect(F-w,0,w*2,TT)}
  x.strokeStyle=home?'#d9c3aa':'#84191a';x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke();for(const X of [U(90),0,TW]){x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}}
  if(home)bloom(x,U(35),yT(.78),.041*PM,1.02,5,BR,BC,{w:17,m:9});else bloom(x,U(35),yT(.79),.043*PM,1.05,6,BC,BC,{w:13,m:7});
  for(const h of [0,1]){const X=SX(h),f=u=>TT+H*(.40+.10*Math.pow(Math.abs(u-.5)/.36,2)),ln=(o,lw,c)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();for(let u=.14;u<=.861;u+=.02)x.lineTo(X+W*u,f(u)+o);x.stroke()};x.save();x.beginPath();x.rect(X-8,TT,W+16,H);x.clip();x.fillStyle=home?BC:BR;x.fillRect(X-8,TT,W+16,H);
    if(home){x.fillStyle=BR;const n=18;for(let i=0;i<n;i++)x.fillRect(X+(i+.5)*W/n-1.1,TT,2.2,H);const b=H*.19;ln(H*.2-b,H*.4,BC);ln(-b,H*.026,BR);ln(0,H*.026,BR);
      const m=9;for(let i=0;i<m;i++){const u=.17+.66*i/(m-1),y=f(u)-b/2,a=Math.atan((f(u+.01)-f(u-.01))/(W*.02));if(i%2)sprig(x,X+W*u,y,W*.034,a,BR);else bloom(x,X+W*u,y,b*.40,1,6,BR,BC,{r:.3,w:14,m:8,v:1})}}
    else ln(-H*.025,H*.07,BC);
    x.restore()}}}
// ---------- 함께 쓰는 옷 부품: 어깨선, 앞섶, 소매 둘레를 따라가는 선
const raglan=(x,e,fill,line)=>{const {TW,U,yT}=e,D=TW/360;for(const X of [U(90),0,TW]){if(fill){x.fillStyle=fill;x.beginPath();x.moveTo(X-50*D,-4);x.quadraticCurveTo(X-37*D,yT(.92),X-32*D,yT(.62));x.quadraticCurveTo(X-28*D,yT(.49),X,yT(.46));x.quadraticCurveTo(X+28*D,yT(.49),X+32*D,yT(.62));x.quadraticCurveTo(X+37*D,yT(.92),X+50*D,-4);x.fill()}
  if(line){x.strokeStyle=line;x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(X+s*52*D,-4);x.quadraticCurveTo(X+s*39*D,yT(.92),X+s*31*D,yT(.70));x.stroke()}}}};
const placket=(x,e,fill,line)=>{const {TW,TT}=e,F=TW*.25,w=5.4*TW/360;if(fill){x.fillStyle=fill;x.fillRect(F-w,0,w*2,TT)}x.strokeStyle=line;x.lineWidth=2.4;for(const s of [-1,1]){x.beginPath();x.moveTo(F+s*w,0);x.lineTo(F+s*w,TT);x.stroke()}};
/** 두 소매를 차례로 칠함. fn(왼쪽 X, 폭 W, 높이 H, 둘레선 f(u), 선긋기 ln(위치,굵기,색)) */
const sleeves=(x,e,base,fn)=>{const {TT,PM,SX,SW,THT}=e,W=SW*PM,H=THT-TT;for(const h of [0,1]){const X=SX(h),f=u=>TT+H*(.40+.10*Math.pow(Math.abs(u-.5)/.36,2)),ln=(o,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let u=.14;u<=.861;u+=.02)x.lineTo(X+W*u,f(u)+o);x.stroke()};x.save();x.beginPath();x.rect(X-8,TT,W+16,H);x.clip();x.fillStyle=base;x.fillRect(X-8,TT,W+16,H);fn(X,W,H,f,ln);x.restore()}};
// ---------- 발할라 스톰: 매듭 십자와 하늘색 띠
const VN='#2f5580',VS='#a9cbe8',VB='#c0dbf1',VW='#f1f1f4';
function rune(x,X,Y,s,k,c){x.save();x.translate(X,Y);x.scale(s*k/3.6,s/3.6);x.translate(-890,-215);x.strokeStyle=c;x.lineJoin='miter';const P=(w,z,...p)=>{x.lineWidth=w;x.beginPath();for(const [a,b] of p)x.lineTo(a,b);if(z)x.closePath();x.stroke()};
  P(33,1,[804,65],[971,65],[971,147],[1055,147],[1055,301],[963,301],[963,366],[822,366],[822,296],[724,296],[724,147],[804,147]);P(30,0,[830,268],[786,220],[890,120],[996,220],[952,268]);P(27,0,[846,222],[958,344]);P(27,0,[938,222],[826,344]);x.restore()}
function valh(home){return(x,e)=>{const {TW,TT,PM,U,yT}=e,D=TW/360,F=TW*.25;x.fillStyle=home?VW:VB;x.fillRect(0,0,TW,TT);
  if(home){x.fillStyle=VS;x.fillRect(F-82*D,yT(.735),164*D,yT(.59)-yT(.735))}
  raglan(x,e,home&&VN,home?null:'#93b4cf');placket(x,e,null,home?'#c4c7cf':'#93b4cf');
  rune(x,U(35),yT(.80),.058*PM/100,1.08,VN);
  sleeves(x,e,home?VN:VB,(X,W,H,f,ln)=>{if(home)return ln(-H*.02,H*.065,VS);const b=H*.12,n=11;x.strokeStyle=VN;x.lineWidth=H*.03;x.lineJoin='miter';for(const g of [0,1]){x.beginPath();for(let i=0;i<=n;i++){const u=.14+.72*i/n;x.lineTo(X+W*u,f(u)-H*.01-((i+g)%2?b:0))}x.stroke()}})}}
// ---------- 곤륜 오라클즈: 구름과 산
const KR='#a31f37',KM='#93d3b8',KG='#6fae98',KW='#e6eef0',KL='#b92c45',KD='#7b1427';
/** 꼬리 달린 구름. lc: 소용돌이 선 색 */
function cloud(x,X,Y,s,k,c,lc,lw=11){x.save();x.translate(X,Y);x.scale(s*k/5.3,s/5.3);x.translate(-315,-215);x.fillStyle=c;for(const [a,b,r] of [[385,154,86],[285,212,78],[478,240,97],[392,274,84],[245,285,50]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}x.beginPath();x.moveTo(48,243);x.quadraticCurveTo(140,252,215,190);x.lineTo(330,320);x.quadraticCurveTo(230,350,180,305);x.quadraticCurveTo(110,290,48,243);x.fill();
  ribbon(x,[[206,206,5],[221,254,lw],[270,274,lw],[318,252,lw],[332,214,lw],[302,192,lw],[278,204,lw],[290,222,3]],lc);ribbon(x,[[448,332,3],[406,276,lw],[408,218,lw],[450,202,lw],[489,226,lw],[482,262,lw],[446,272,lw],[430,254,3]],lc);x.restore()}
function kun(home){return(x,e)=>{const {TW,TT,PM,U,yT,THT}=e,D=TW/360,F=TW*.25,B=home?KW:KR,C=home?KR:KM;x.fillStyle=B;x.fillRect(0,0,TW,TT);
  if(!home){const g=x.createLinearGradient(0,yT(.50),0,yT(.05));g.addColorStop(0,KD+'00');g.addColorStop(1,KD);x.fillStyle=g;x.fillRect(0,yT(.50),TW,TT);
    const Y=yT(0)-yT(1),pk=(d,h,w,n=2)=>{for(const o of [-360,0,360])for(let i=0;i<n;i++){const a=F+(d+o+i*1.5)*D,H=h-.15*i,q=w*(1-.17*i)*D,t=Y*.052*(1-.15*i),v=z=>yT(.02+z);if(H>.08)ribbon(x,[[a-q,v(H*.25),1],[a-q*.62,v(H*.52),t*.75],[a-q*.42,v(H*.66),t*.8],[a-q*.16,v(H*.93),t],[a,v(H),t*1.1],[a+q*.16,v(H*.93),t],[a+q*.45,v(H*.62),t*.7],[a+q*.85,v(H*.32),1]],KL)}};
    for(const p of [[40,.62,34,3],[-40,.38,26],[76,.36,20],[-84,.44,20],[124,.46,28],[152,.24,16,1],[232,.54,32,3],[204,.26,16,1]])pk(...p);
    for(const [d,h,z,f] of [[-58,.47,.042,-1],[-24,.13,.042,1],[60,.24,.036,1],[26,.12,.040,-1],[108,.36,.040,-1],[216,.12,.040,1]])for(const o of [0,360])cloud(x,F+(d+o)*D,yT(h),z*PM/100,1.15*f,KL,KD,20);
    x.fillStyle=KR;x.fillRect(F-5.4*D,0,10.8*D,TT)}
  raglan(x,e,null,home?'#c3ced1':'#7c1428');placket(x,e,null,home?'#c3ced1':'#7c1428');
  cloud(x,U(35),yT(.79),.060*PM/100,1.12,C,home?KW:KR);
  sleeves(x,e,B,(X,W,H,f,ln)=>{ln(-H*.005,H*(home?.035:.06),home?KG:KM);});
  x.fillStyle=C;for(let i=0;i<SCROLL.length;i+=3){const r=SCROLL[i+2]/1e4*PM/2;x.beginPath();x.ellipse(SCROLL[i]/2000*TW,(1-SCROLL[i+1]/2000)*THT,r*1.1,r,0,0,7);x.fill()}}}
// ---------- 올림포스 크라운즈: 월계수와 대리석
const OS='#5f7393',OG='#c9973a',OM='#f1ece6',OL='#dcaa46';
function leaf(x,a,b,c,d,w){const n=Math.hypot(c-a,d-b)||1,ux=(c-a)/n,uy=(d-b)/n,X=(t,o)=>[a+ux*n*t-uy*o*w,b+uy*n*t+ux*o*w];x.beginPath();x.moveTo(a,b);x.bezierCurveTo(...X(.18,.62),...X(.66,.68),c,d);x.bezierCurveTo(...X(.66,-.68),...X(.18,-.62),a,b);x.fill()}
function laurel(x,X,Y,s,k,c){x.save();x.translate(X,Y);x.scale(s*k/4.9,s/4.9);x.translate(-285,-280);x.fillStyle=c;for(const q of [[135,442,145,312,58],[215,362,223,230,58],[295,294,290,170,50],[355,224,352,98,55],[415,157,458,38,50],[416,190,518,132,48],[348,276,468,238,54],[300,318,410,315,52],[226,386,357,380,58],[142,463,272,455,62]])leaf(x,...q);x.restore();x.save();x.translate(X,Y);x.scale(s*k/4.9,s/4.9);x.translate(-285,-280);ribbon(x,[[50,520,16],[140,455,14],[280,320,11],[424,150,7]],c);x.restore()}
/** 대리석 결: 비스듬히 갈라지는 옅은 회색 줄 */
function marble(x,X,Y,w,h,n,seed){let r=seed;const R=()=>(r=(r*16807)%2147483647)/2147483647;x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.lineJoin='round';for(let i=0;i<n;i++){const vein=(a,b,l,m,al)=>{const p=[[a,b]];for(let j=0;j<l;j++){a+=m*(.6+R()*.9);b-=m*(.35+R()*1.0);p.push([a,b])}for(const [lw,c] of [[9,'150,150,158'],[4,'140,141,150'],[1.7,'120,122,134']]){x.strokeStyle=`rgba(${c},${al*(lw>8?.14:lw>3?.17:.24)})`;x.lineWidth=lw;x.beginPath();for(const q of p)x.lineTo(q[0],q[1]);x.stroke()}return p};
    const p=vein(X+(i+R()*.8-.3)/n*w*1.05-30,Y+h*(.30+R()*.75),7+(R()*6|0),13,.55+R()*.45);if(R()<.7){const q=p[2+(R()*4|0)];vein(q[0],q[1],3+(R()*3|0),10,.45)}}x.restore()}
function olymp(home){return(x,e)=>{const {TW,TT,PM,U,yT}=e,D=TW/360,F=TW*.25,Y1=yT(0)-yT(1);x.fillStyle=home?OM:OS;x.fillRect(0,0,TW,TT);if(home)marble(x,0,0,TW,TT,17,4711);
  else for(const s of [-1,1]){const X=F+s*12.4*D,g=.040*Y1;x.fillStyle=OL;x.fillRect(X-1.5,yT(.90),3,TT);leaf(x,X,yT(.90),X,yT(.90)-g*.8,g*.36);for(let y=yT(.885);y<TT+g;y+=g)for(const q of [-1,1])leaf(x,X,y,X+q*g*.56,y-g*.70,g*.38)}
  raglan(x,e,null,home?'#cfc8c0':'#475a77');placket(x,e,null,home?'#cfc8c0':'#475a77');
  laurel(x,U(home?35:37),yT(.795),.071*PM/100,1.1,home?OG:OL);
  sleeves(x,e,home?OM:OS,(X,W,H,f,ln)=>{if(home){marble(x,X-8,TT,W+16,H,5,99+X|0);ln(0,H*.042,OG);ln(-H*.085,H*.042,OG)}else ln(-H*.015,H*.07,'#f7f5f1')})}}
const btn=(c,d)=>[.735,.69,.645,.60,.555].map(y=>['btn','c',0,y,.95,0,c,d,d,.25]);
const COM={short:1,neck:'v',trail:null,mk:0,sock:NV,shoe:'#f1f0ee',shoe2:'#ffffff',toe:NV,mid:'#fafaf8',sole:'#9b9a98',randc:NV,trim:NV,trimS:GD,belt:NV,add:[]};
const FOR={...COM,sock:FG,toe:FG,randc:FG,trimS:BI,belt:FG,stripe:0};
const TAR={...COM,sock:TG,toe:'#f1f0ee',randc:'#fafaf8',heel:TG,trimS:TC,belt:TG,stripe:0};
const NIL={...COM,sock:NT,toe:NT,randc:NT,sole:NT,trimS:NT,belt:NT,trim:NG,stripe:NT,sb:NG};
const STO={...COM,sock:SP,toe:SP,randc:SP,sole:SP,belt:SP,stripe:SP,trim:SP};
const JAG={...COM,toe:JO,randc:'#fafaf8',heel:JO,sole:JG,belt:JG,trim:JG,trimS:JG,stripe:JO};
const BLA={...COM,toe:BR,randc:'#fafaf8',heel:BR,sole:BR,sb:BC};
const VAL={...COM,toe:VN,randc:'#fafaf8',heel:VN,sole:VN,sock:VN,sb:'#a9cdec',belt:VN,stripe:0},KUN={...COM,toe:KR,randc:'#fafaf8',heel:KR,sole:KR,sock:KR,sb:'#9fd0c4',belt:KR,stripe:KR};
const OLY={...COM,toe:OG,randc:'#fafaf8',heel:OG,stripe:OG};
const KIT={0:{h:{...COM,uf:body(true),pants:'#f5f4f2',stripe:GD,stripe2:NV,cap:{hA:NV,hB:NV,hC:NV,edge:GD},btn:btn('#fbfaf7','#bdbcb8'),sb:GD},
  a:{...COM,uf:body(false),pants:'#cbccd0',stripe:NV,cap:{hA:NV,hB:NV,hC:NV,hP:GD},btn:btn(GD,'#a87413')}},
 1:{h:{...FOR,uf:forest(true),trim:WH,pants:'#f5f4f2',cap:{hA:FG,hB:FG,hC:FG},btn:btn('#fbfaf7','#bdbcb8')},
  a:{...FOR,uf:forest(false),trim:FG,pants:'#cbccd0',cap:{hA:CR,hB:FG,hC:FG},btn:btn('#1f7049',FD)}},
 2:{h:{...TAR,uf:tara(true),trim:TC,pants:TC,stripe:TG,cap:{hA:TG,hB:TG,hC:TG},btn:btn('#f8f0da','#c4b78f')},
  a:{...TAR,uf:tara(false),trim:TG,trimS:TH,pants:'#c4bcb1',cap:{hA:TG,hB:TG,hC:TG,hP:TH},btn:btn(TH,'#b9a373')}},
 3:{h:{...NIL,uf:nile(true),hem:NC,pants:'#f3f3f5',cap:{hA:NT,hB:NT,hC:NT,hT:NG},btn:btn('#fbf1da','#c4b492')},
  a:{...NIL,uf:nile(false),hem:NT,pants:'#cfcac6',cap:{hA:NT,hB:NG,hC:NG},btn:btn('#fbf1da','#c4b492')}},
 4:{h:{...STO,uf:storm(true),hem:SL,trimS:SL,pants:'#f3f3f5',cap:{hA:SP,hB:SP,hC:SP,hT:SL},btn:btn('#fbfaf7','#bdbcb8')},
  a:{...STO,uf:storm(false),trimS:SP,pants:'#cbccd0',cap:{hA:SP,hB:SP,hC:SP,hP:SL},btn:btn('#fbfaf7','#b4b2c4')}},
 5:{h:{...JAG,uf:jag(true),hem:JW,sock:JO,sb:JG,stripe2:JG,pants:'#f3f3f5',cap:{hA:JO,hB:JO,hC:JO},btn:btn('#fbfaf7','#bdbcb8')},
  a:{...JAG,uf:jag(false),sock:JG,sb:JO,pants:'#c5beb5',cap:{hA:JG,hB:JO,hC:JO},btn:btn('#fbfaf7','#b2bdb6')}},
 6:{h:{...BLA,uf:blaze(true),trim:BC,trimS:BC,sock:BR,belt:BR,stripe:0,pants:'#f3e0ca',cap:{hA:BR,hB:BR,hC:BR},btn:btn('#fbfaf7','#c4b5a2')},
  a:{...BLA,uf:blaze(false),trim:BR,hem:BF,trimS:BR,sock:BD2,belt:'#6f1415',stripe:BC,pants:BD2,cap:{hA:BR,hB:BR,hC:BR,hP:BC},btn:btn('#fbfaf7','#c2a5a2')}},
 8:{h:{...VAL,uf:valh(true),trim:VW,trimS:VN,pants:'#f1f1f4',cap:{hA:VN,hB:VN,hC:VN},btn:btn('#fbfaf7','#bdbec6')},
  a:{...VAL,uf:valh(false),trim:VB,trimS:VB,pants:VB,cap:{hA:VN,hB:VS,hC:'#b4d3ec',hT:VN},btn:btn('#fbfaf7','#a9bccd')}},
 9:{h:{...KUN,uf:kun(true),trim:KW,trimS:KW,pants:'#f3f3f6',cap:{hA:KR,hB:KR,hC:KR},btn:btn(KG,'#467e6b')},
  a:{...KUN,uf:kun(false),trim:KR,trimS:KR,pants:'#cfcaca',cap:{hA:KR,hB:KM,hC:KM,hT:KR},btn:btn(KM,'#549a80')}},
 10:{h:{...OLY,uf:olymp(true),trim:OM,trimS:OM,sock:'#f4f3f3',sb:OG,belt:OG,pants:'#f4f4f7',cap:{hA:'#f3ede6',hB:OG,hC:OG},btn:btn('#fbfaf7','#c2bcb4')},
  a:{...OLY,uf:olymp(false),trim:OS,trimS:OS,sock:OS,sb:'#f7f5f1',sb2:OG,belt:OS,bk:OG,pants:'#cfccd0',cap:{hA:OS,hB:OS,hC:OS},btn:btn('#f8f3e9','#b3a992')}}};
export const kitOf=u=>u.k&&KIT[u.m]&&KIT[u.m][u.k];
export const hasKit=m=>!!KIT[m];
/** 선수 차림표 위에 팀 옷을 입힘. 모자를 안 쓰거나 챙모자였던 선수는 팀 모자를 씀 */
export function wearKit(g,l,uni,ov){const k=uni.k&&KIT[uni.m]&&KIT[uni.m][uni.k];if(!k)return g;const h=g.hat||l.hat||'none',cap=['none','cap','visor'].includes(h),t=g.trail===undefined?l.trail:g.trail;
  const o={...g,heel:k.randc,...k,add:(g.add||[]).filter(x=>!/^Trail/.test(x)),trail:['tails','leaftails'].includes(t)||ov&&ov.trail?t:null};for(const q of ['pats','bands','sl','yoke','vest','half','px','tr','under','flipT'])delete o[q];
  const head=(g.items||[]).filter(i=>i[1]==='h'||i[0]==='hring'||i[0]==='xz'||i[0]==='strap'||i[1]==='wl'&&i[0]!=='sleeve'||i[1]==='wr'&&i[0]!=='sleeve'||i[1]==='x'&&/^(head|hair)/.test(i[3]));
  if(cap){for(const q of ['hA','hB','hC','hT','hP','hQ','hR','capband','seam','brim','rib','pom'])delete o[q];o.hat='cap';Object.assign(o,k.cap)}
  o.items=[...(cap?head.filter(i=>!(i[1]==='h'&&i[3]>22)&&i[0]!=='hring'):head),...k.btn,['belt','x',0,0,1,0,k.belt,k.bk||'#b9bcc2'],...(k.sb?[['sockb','x',0,'L',1,0,k.sb,...(k.sb2?[k.sb2]:[])],['sockb','x',0,'R',1,0,k.sb,...(k.sb2?[k.sb2]:[])]]:[]),...(cap&&k.cap.edge?[['brimedge','x',0,0,1,0,k.cap.edge]]:[])];return o}

// ---------- 부품을 색이 바뀌는 선에서 반듯하게 잘라 나눔: 뒤꿈치, 옷 밑단, 모자 앞판
const CUT={Shoes:['shoe','heel',(x,y,z)=>-.012-.42*(y-.04)-z],Top_trim:['trim','hem',(x,y)=>.60-y],Hat_cap:['hatB','hatT',(x,y,z)=>y-1.375],Hat_cap2:['hatA','hatP',(x,y,z)=>y<1.0?-1:(z+.035)*.88-Math.abs(x)*.47]};
export function cutPart(n,q,geo){const [m0,m1,f]=CUT[n],out=[];for(const m of q){if(m.material.name!==m0){out.push(m);continue}
  const g=m.geometry,a=g.attributes,I=g.index,K=Object.keys(a),S=[[],[]],P=a.position,F=i=>f(P.getX(i),P.getY(i),P.getZ(i));
  for(let t=0;t<I.count;t+=3){const v=[0,1,2].map(j=>I.getX(t+j)),d=v.map(F);for(const s of [0,1]){const e=d.map(q=>s?q:-q),o=[];for(let j=0;j<3;j++){const k=(j+1)%3;if(e[j]>=0)o.push([v[j],v[j],0]);if((e[j]>=0)!==(e[k]>=0))o.push([v[j],v[k],e[j]/(e[j]-e[k])])}for(let j=1;j+1<o.length;j++)S[s].push(o[0],o[j],o[j+1])}}
  S.forEach((L,s)=>{if(!L.length)return;const G=geo();for(const k of K){const b=a[k],z=b.itemSize,sk=/^skin/.test(k),A=k==='skinIndex'?new Uint16Array(L.length*z):new Float32Array(L.length*z);L.forEach(([i,j,t],r)=>{for(let c=0;c<z;c++){const p=b.getComponent(i,c);A[r*z+c]=sk?(t>.5?b.getComponent(j,c):p):p+(b.getComponent(j,c)-p)*t}});G.set(k,A,z)}G.index(L.length);out.push({geometry:G.g,material:{name:s?m1:m0}})})}return out}
export const CUTS=new Set(Object.keys(CUT));
