// 상점 장비 늘리기: 새 장비 20종. 모양은 있는 배트·글러브·신발·모자·손목밴드를 쓰고, 색과 무늬는 코드로 그림
import {ShapeUtils,Vector2,CanvasTexture,SRGBColorSpace,RepeatWrapping} from 'three';
import {DB} from './data.js';
const PI=Math.PI;
/** n 이름, slot 자리, fx 능력치, c 값, when 열리는 때(몇 번째 상대), d 설명. i 기본 모양 번호, p 무늬, l 글러브 끈 색, b 바탕색, m 무늬 모양, k 무늬 색 */
export const NEW=[
 {n:'무지개 배트',slot:'배트',fx:{'정확':4,'집중':4},c:450,when:'G3',d:'일곱 빛깔, 고르게 도움',i:1,p:'rain'},
 {n:'햇살 배트',slot:'배트',fx:{'정확':10,'파워':-3},c:700,when:'G7',d:'원하는 빈 곳으로 콕',i:1,p:'sun'},
 {n:'별똥별 배트',slot:'배트',fx:{'파워':6,'집중':3},c:650,when:'G5',d:'묵직하게 쭉 뻗는 타구',i:2,p:'meteor'},
 {n:'용비늘 배트',slot:'배트',fx:{'파워':12,'집중':-4},c:900,when:'G8',d:'가장 센 힘, 타이밍은 어려움',i:3,p:'scale'},
 {n:'벌집 글러브',slot:'글러브',fx:{'포구':6,'송구정확':4},c:600,when:'G4',d:'잡고 던지기까지 안정되게',i:1,p:'honey',l:'#6b3f16'},
 {n:'물결 글러브',slot:'글러브',fx:{'수비반응':8},c:650,when:'G6',d:'첫발이 빨라짐',i:1,p:'wave',l:'#f5ead2'},
 {n:'불꽃 글러브',slot:'글러브',fx:{'송구속도':8},c:700,when:'G7',d:'빼서 던지는 공이 빠름',i:1,p:'fire',l:'#f5ead2'},
 {n:'거미줄 글러브',slot:'글러브',fx:{'포구':12,'송구속도':-4},c:800,when:'G8',d:'거의 놓치지 않지만 던지기는 느림',i:3,p:'web',l:'#f5ead2'},
 {n:'꽃잎 운동화',slot:'신발',fx:{'주루센스':5,'스피드':2},c:450,when:'G2',d:'가볍게 출발하기 좋음',b:'#ffbccb',m:'flower',k:'#e3273c'},
 {n:'별빛 운동화',slot:'신발',fx:{'수비반응':7},c:600,when:'G5',d:'수비할 때 발이 빨라짐',b:'#6a4fd0',m:'star',k:'#ffcf33'},
 {n:'번개 운동화',slot:'신발',fx:{'스피드':9,'주루센스':-3},c:700,when:'G6',d:'아주 빠르지만 멈추기 어려움',b:'#24388a',h:'#ffc42e',m:'bolt',k:'#ffd83d'},
 {n:'날개 운동화',slot:'신발',fx:{'스피드':8,'수비반응':3},c:1000,when:'G9',d:'달리기와 수비 모두 도움',b:'#f7f2e6',m:'wing',k:'#ffb81f'},
 {n:'새싹 모자',slot:'모자',fx:{'팀워크':6,'정확':3},c:500,when:'G3',d:'함께 자라는 마음',m:'leaf',k:'#7fd83f'},
 {n:'별 모자',slot:'모자',fx:{'집중':5,'파워':3},c:500,when:'G4',d:'타석에서 눈이 반짝',m:'star',k:'#ffd23f'},
 {n:'번개 모자',slot:'모자',fx:{'스피드':5,'주루센스':3},c:550,when:'G6',d:'달릴 때 힘이 남',m:'bolt',k:'#ffe14a'},
 {n:'왕관 모자',slot:'모자',fx:{'집중':6,'팀워크':6},c:900,when:'G9',d:'팀을 이끄는 선수에게',m:'crown',k:'#ffc933'},
 {n:'하트 손목밴드',slot:'손목밴드',fx:{'팀워크':7},c:350,when:'G2',d:'서로 응원하는 마음',b:'#f8ecd4',m:'heart',k:'#e8262f'},
 {n:'별 손목밴드',slot:'손목밴드',fx:{'정확':6},c:500,when:'G3',d:'방향을 잘 맞춤',b:'#7a3fc4',m:'star',k:'#ffcf33'},
 {n:'번개 손목밴드',slot:'손목밴드',fx:{'파워':6},c:550,when:'G4',d:'스윙에 힘이 실림',b:'#22357f',m:'bolt',k:'#ffcf33'},
 {n:'날개 손목밴드',slot:'손목밴드',fx:{'송구속도':5,'송구정확':4},c:800,when:'G8',d:'빠르고 곧게 던짐',b:'#a9d8fb',m:'wing',k:'#1c74e0'}];
DB.eq.push(...NEW.map(({n,slot,fx,c,when,d})=>({n,slot,fx,c,when,d})));
export const NQ=Object.fromEntries(NEW.map(e=>[e.n,e]));
// ---------- 무늬 그림(512x512)
const fill=(x,c)=>{x.fillStyle=c;x.fillRect(0,0,512,512)},grad=(x,L)=>{const g=x.createLinearGradient(0,0,0,512);L.forEach((c,i)=>g.addColorStop(i/(L.length-1),c));x.fillStyle=g;x.fillRect(0,0,512,512)};
const st=(x,X,Y,r,k=.45)=>{x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*k:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fill()};
/** 받은 그림(새 장비 20개)과 같은 무늬. 배트는 둘레가 좁아서 가로로 3.6배 늘여 그리고, 앞뒤에 한 번씩 */
const BX=3.6,two=(x,f)=>{for(const k of [0,1,2]){x.save();x.translate(k*256,0);x.scale(BX,1);x.beginPath();x.rect(-128/BX,0,256/BX,512);x.clip();f(x);x.restore()}},disc=(x,X,Y,r)=>{x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
const DR={
 rain(x){['#f0352f','#ffc62a','#37a83f','#45b9f5','#1f63e0','#8a48d6'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*55,512,56)})},
 sun(x){fill(x,'#fff6dd');two(x,x=>{for(let i=0;i<14;i++){const a=i*PI/7+.11;x.fillStyle='#ffc53a';x.beginPath();x.moveTo(0,150);x.lineTo(Math.cos(a-.12)*420,150+Math.sin(a-.12)*420);x.lineTo(Math.cos(a+.12)*420,150+Math.sin(a+.12)*420);x.fill()}x.fillStyle='#fff6dd';disc(x,0,150,34);x.fillStyle='#ffa51f';for(let i=0;i<12;i++){const a=i*PI/6;x.beginPath();x.moveTo(Math.cos(a)*34,150+Math.sin(a)*34);x.lineTo(Math.cos(a-.17)*24,150+Math.sin(a-.17)*24);x.lineTo(Math.cos(a+.17)*24,150+Math.sin(a+.17)*24);x.fill()}x.fillStyle='#e8780f';disc(x,0,150,22);x.fillStyle='#ff9d1e';disc(x,0,150,19)})},
 meteor(x){grad(x,['#2c4fae','#22409a','#1b2f7a']);two(x,x=>{const g=x.createLinearGradient(0,20,0,230);g.addColorStop(0,'#dff6ff');g.addColorStop(.35,'#5cc8ff');g.addColorStop(1,'#5cc8ff00');x.fillStyle=g;for(const [a,b,w] of [[-10,-16,10],[8,-10,6]]){x.beginPath();x.moveTo(a-w,0);x.lineTo(a+w,0);x.quadraticCurveTo(a+w*.5,130,b,240);x.quadraticCurveTo(a-w*.7,120,a-w,0);x.fill()}x.fillStyle='#ffcf33';st(x,23,70,13);st(x,20,138,9);st(x,4,205,13);st(x,-16,266,9)})},
 scale(x){fill(x,'#1aa79f');x.save();x.scale(BX,1);const W=512/BX/6;for(let j=12;j>=-1;j--)for(let i=-1;i<8;i++){const X=i*W+(j&1?W/2:0),Y=j*29;x.fillStyle=(i+j)%2?'#21b5ab':'#179b95';x.beginPath();x.ellipse(X,Y,W*.56,27,0,0,PI);x.fill();x.strokeStyle='#ffd23c';x.lineWidth=3;x.stroke()}x.restore()},
 honey(x){grad(x,['#ffc21c','#ffb914','#f3a50e']);x.lineWidth=8;x.strokeStyle='#ffe58e';for(let j=-1;j<8;j++)for(let i=-1;i<7;i++){const X=i*94+(j&1?47:0),Y=j*81;x.beginPath();for(let k=0;k<6;k++)x.lineTo(X+Math.cos(k*PI/3+PI/6)*54,Y+Math.sin(k*PI/3+PI/6)*54);x.closePath();x.stroke()}},
 wave(x){grad(x,['#3aa0ff','#2b8cf5','#1f74e0']);const w=(y,c,l)=>{x.strokeStyle=c;x.lineWidth=l;x.beginPath();for(let i=-10;i<=522;i+=8)x.lineTo(i,y+Math.sin(i/512*PI*3.2+.5)*26);x.stroke()};w(262,'#ffffff',26);w(318,'#ffffff',20);w(372,'#1254b8',24);w(424,'#8fd0ff',14)},
 fire(x){grad(x,['#ff8a1c','#f4521f','#e23a17']);const fl=(X,Y,s,c)=>{x.fillStyle=c;x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-70,-20,-70,-90,-30,-130);x.bezierCurveTo(-28,-100,-14,-96,-8,-112);x.bezierCurveTo(-2,-150,-20,-180,20,-225);x.bezierCurveTo(16,-170,70,-140,66,-70);x.bezierCurveTo(64,-26,40,-4,0,0);x.fill();x.restore()};for(const [X,Y,s] of [[90,440,1],[270,470,1.5],[430,430,1.05]]){fl(X,Y,s*1.12,'#ffb01f');fl(X+4,Y-4,s*.72,'#ffdb3d')}fl(170,200,.6,'#ffb01f');fl(350,190,.6,'#ffb01f')},
 web(x){grad(x,['#8242cf','#7236c0','#5f2aa6']);x.strokeStyle='#e9dcff';x.lineWidth=7;const X=300,Y=250,R=[60,120,180,240,310];for(let i=0;i<10;i++){const a=i*PI/5+.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*460,Y+Math.sin(a)*460);x.stroke()}for(const r of R){x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5+.2,b=a+PI/10,c=a+PI/5;if(!i)x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);x.quadraticCurveTo(X+Math.cos(b)*r*.78,Y+Math.sin(b)*r*.78,X+Math.cos(c)*r,Y+Math.sin(c)*r)}x.stroke()}}};
const T={};
export function patOf(n){if(T[n])return T[n];const e=NQ[n],c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');DR[e.p](x);if(e.slot==='배트'){x.fillStyle='#2b3157';x.fillRect(0,336,512,176);x.strokeStyle='#414a7c';x.lineWidth=7;for(let i=0;i<7;i++){x.beginPath();x.moveTo(-10,356+i*25);x.lineTo(522,340+i*25);x.stroke()}x.fillStyle='#ffc42e';x.fillRect(0,326,512,12);x.fillRect(0,488,512,24)}
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;t.wrapS=RepeatWrapping;return T[n]=t}
// ---------- 신발·모자·손목밴드의 무늬 모양: 윤곽을 잘게 나눈 삼각형으로
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r]});
const OUT={star:Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?.46:1;return [Math.cos(a)*r,Math.sin(a)*r]}),
 bolt:[[.10,1],[-.58,-.12],[-.10,-.12],[-.28,-1],[.62,.22],[.10,.22],[.46,1]],
 heart:[[0,-.92],[.52,-.46],[.9,.04],...arc(.47,.36,.47,-.35,PI,10),...arc(-.47,.36,.47,0,PI+.35,10),[-.9,.04],[-.52,-.46]],
 leaf:[[-.12,-.95],[.12,-.95],[.12,-.3],[.42,-.24],[.74,-.02],[.94,.34],[1,.72],[.62,.72],[.3,.56],[.08,.24],[0,-.02],[-.08,.24],[-.3,.56],[-.62,.72],[-1,.72],[-.94,.34],[-.74,-.02],[-.42,-.24],[-.12,-.3]],
 dot:arc(0,0,.34,0,2*PI-.3,16),
 crown:[[-.92,-.66],[.92,-.66],[1,.56],[.5,.06],[0,.88],[-.5,.06],[-1,.56]],
 wing:[[-.95,-.35],[-.8,-.7],[-.45,-.86],[0,-.76],[.42,-.46],[.3,-.3],[.7,-.14],[.52,.02],[.9,.24],[.7,.34],[1,.86],[.5,.74],[0,.44],[-.35,.14],[-.62,.12],[-.86,-.04]],
 flower:Array.from({length:60},(_,i)=>{const a=i/60*2*PI;return [Math.cos(a+PI/2)*(.76+.24*Math.cos(5*a)),Math.sin(a+PI/2)*(.76+.24*Math.cos(5*a))]})};
const MK={};
export function markNew(n){if(MK[n])return MK[n];if(!OUT[n])return null;let V=OUT[n].map(p=>new Vector2(...p));if(ShapeUtils.isClockWise(V))V.reverse();let P=V.map(v=>[v.x,v.y]),F=ShapeUtils.triangulateShape(V,[]);
  for(let r=0;r<4;r++){const M=new Map(),mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!M.has(k)){M.set(k,P.length);P.push([(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2])}return M.get(k)},len=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);if(!F.some(([a,b,c])=>Math.max(len(a,b),len(b,c),len(c,a))>.26))break;F=F.flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return [[a,x,z],[x,b,y],[z,y,c],[x,y,z]]})}
  const E=new Map();for(const f of F)for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3],k=a<b?a+'_'+b:b+'_'+a;E.has(k)?E.set(k,null):E.set(k,[a,b])}
  return MK[n]={p:P.flat(),t:F.flat(),b:[...E.values()].filter(Boolean).flat()}}
