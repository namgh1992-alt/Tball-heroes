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
 {n:'물결 글러브',slot:'글러브',fx:{'수비반응':8},c:650,when:'G6',d:'첫발이 빨라짐',i:1,p:'wave',l:'#f4fbff'},
 {n:'불꽃 글러브',slot:'글러브',fx:{'송구속도':8},c:700,when:'G7',d:'빼서 던지는 공이 빠름',i:1,p:'fire',l:'#fff0b0'},
 {n:'거미줄 글러브',slot:'글러브',fx:{'포구':12,'송구속도':-4},c:800,when:'G8',d:'거의 놓치지 않지만 던지기는 느림',i:3,p:'web',l:'#e9ecff'},
 {n:'꽃잎 운동화',slot:'신발',fx:{'주루센스':5,'스피드':2},c:450,when:'G2',d:'가볍게 출발하기 좋음',b:'#ffd9e6',m:'flower',k:'#f0568c'},
 {n:'별빛 운동화',slot:'신발',fx:{'수비반응':7},c:600,when:'G5',d:'수비할 때 발이 빨라짐',b:'#43389a',m:'star',k:'#ffe27a'},
 {n:'번개 운동화',slot:'신발',fx:{'스피드':9,'주루센스':-3},c:700,when:'G6',d:'아주 빠르지만 멈추기 어려움',b:'#22306e',m:'bolt',k:'#ffd83d'},
 {n:'날개 운동화',slot:'신발',fx:{'스피드':8,'수비반응':3},c:1000,when:'G9',d:'달리기와 수비 모두 도움',b:'#f7f2e6',m:'wing',k:'#dd9f22'},
 {n:'새싹 모자',slot:'모자',fx:{'팀워크':6,'정확':3},c:500,when:'G3',d:'함께 자라는 마음',m:'leaf',k:'#8fdc5a'},
 {n:'별 모자',slot:'모자',fx:{'집중':5,'파워':3},c:500,when:'G4',d:'타석에서 눈이 반짝',m:'star',k:'#ffd23f'},
 {n:'번개 모자',slot:'모자',fx:{'스피드':5,'주루센스':3},c:550,when:'G6',d:'달릴 때 힘이 남',m:'bolt',k:'#ffe14a'},
 {n:'왕관 모자',slot:'모자',fx:{'집중':6,'팀워크':6},c:900,when:'G9',d:'팀을 이끄는 선수에게',m:'crown',k:'#ffc933'},
 {n:'하트 손목밴드',slot:'손목밴드',fx:{'팀워크':7},c:350,when:'G2',d:'서로 응원하는 마음',b:'#fff3f0',m:'heart',k:'#ee4b63'},
 {n:'별 손목밴드',slot:'손목밴드',fx:{'정확':6},c:500,when:'G3',d:'방향을 잘 맞춤',b:'#4a3ea6',m:'star',k:'#ffe27a'},
 {n:'번개 손목밴드',slot:'손목밴드',fx:{'파워':6},c:550,when:'G4',d:'스윙에 힘이 실림',b:'#22306e',m:'bolt',k:'#ffd83d'},
 {n:'날개 손목밴드',slot:'손목밴드',fx:{'송구속도':5,'송구정확':4},c:800,when:'G8',d:'빠르고 곧게 던짐',b:'#e9f4ff',m:'wing',k:'#2f86d6'}];
DB.eq.push(...NEW.map(({n,slot,fx,c,when,d})=>({n,slot,fx,c,when,d})));
export const NQ=Object.fromEntries(NEW.map(e=>[e.n,e]));
// ---------- 무늬 그림(512x512)
const fill=(x,c)=>{x.fillStyle=c;x.fillRect(0,0,512,512)},grad=(x,L)=>{const g=x.createLinearGradient(0,0,0,512);L.forEach((c,i)=>g.addColorStop(i/(L.length-1),c));x.fillStyle=g;x.fillRect(0,0,512,512)};
const st=(x,X,Y,r,k=.45)=>{x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*k:r;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fill()};
const DR={
 rain(x){['#f2545b','#ff9f3f','#ffdf4a','#61c95d','#3fb6e8','#5a6be0','#a862dc'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*48,512,49)})},
 sun(x){fill(x,'#ffc93a');for(let i=0;i<12;i++){x.fillStyle=i%2?'#fff3c0':'#ff9f2e';x.beginPath();x.moveTo(256,170);const a=i*PI/6;x.lineTo(256+Math.cos(a-.13)*420,170+Math.sin(a-.13)*420);x.lineTo(256+Math.cos(a+.13)*420,170+Math.sin(a+.13)*420);x.fill()}x.fillStyle='#fff8dc';x.beginPath();x.arc(256,170,74,0,7);x.fill();x.fillStyle='#ffb02e';x.beginPath();x.arc(256,170,58,0,7);x.fill()},
 meteor(x){grad(x,['#141a4d','#2b3a9c','#141a4d']);for(let i=0;i<7;i++){const X=40+i*74,Y=60+(i*131)%230;const g=x.createLinearGradient(X,Y,X-50,Y-90);g.addColorStop(0,'#9fe4ff');g.addColorStop(1,'#9fe4ff00');x.strokeStyle=g;x.lineWidth=14;x.beginPath();x.moveTo(X,Y);x.lineTo(X-50,Y-90);x.stroke();x.fillStyle='#ffe98a';st(x,X,Y,24)}},
 scale(x){fill(x,'#0f6b62');for(let j=12;j>=0;j--)for(let i=-1;i<9;i++){const X=i*64+(j%2)*32+32,Y=j*40;x.fillStyle=['#17988a','#22b39b','#128074'][(i+j+9)%3];x.beginPath();x.arc(X,Y,38,0,PI);x.fill();x.strokeStyle='#ffd766';x.lineWidth=4;x.stroke()}},
 honey(x){fill(x,'#ffb52e');x.lineWidth=9;x.strokeStyle='#a8621a';for(let j=-1;j<8;j++)for(let i=-1;i<7;i++){const X=i*88+(j%2?44:0),Y=j*76;x.fillStyle=(i+j)%3?'#ffc84f':'#ffdc85';x.beginPath();for(let k=0;k<6;k++)x.lineTo(X+Math.cos(k*PI/3+PI/6)*48,Y+Math.sin(k*PI/3+PI/6)*48);x.closePath();x.fill();x.stroke()}},
 wave(x){grad(x,['#7fdcf2','#2f9fd8','#1a5fae']);for(let j=0;j<7;j++){x.strokeStyle=j%2?'#ffffff':'#bff0ff';x.lineWidth=j%2?12:8;x.beginPath();for(let i=0;i<=512;i+=8)x.lineTo(i,50+j*70+Math.sin(i/512*PI*6+j)*17);x.stroke()}},
 fire(x){fill(x,'#ffcf3a');for(const [c,h,o] of [['#ff9327',330,0],['#ee4b2b',210,40],['#b7261f',100,10]]){x.fillStyle=c;x.beginPath();x.moveTo(0,512);for(let i=0;i<8;i++){const X=i*80-20+o;x.quadraticCurveTo(X,512-h*.4,X+34,512-h-(i%2)*44);x.quadraticCurveTo(X+44,512-h*.5,X+80,512-h*.35)}x.lineTo(560,512);x.fill()}},
 web(x){grad(x,['#5b4aa6','#382b78']);x.strokeStyle='#e6e9ff';x.lineWidth=6;for(let i=0;i<12;i++){x.beginPath();x.moveTo(256,256);x.lineTo(256+Math.cos(i*PI/6)*400,256+Math.sin(i*PI/6)*400);x.stroke()}for(let r=52;r<380;r+=50){x.beginPath();for(let i=0;i<12;i++){const a=i*PI/6,b=a+PI/12;if(!i)x.moveTo(256+r,256);x.quadraticCurveTo(256+Math.cos(b)*r*.84,256+Math.sin(b)*r*.84,256+Math.cos(a+PI/6)*r,256+Math.sin(a+PI/6)*r)}x.stroke()}}};
const T={};
export function patOf(n){if(T[n])return T[n];const e=NQ[n],c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');DR[e.p](x);if(e.slot==='배트'){x.fillStyle='#26283a';x.fillRect(0,336,512,176);x.strokeStyle='#3d4058';x.lineWidth=7;for(let i=0;i<7;i++){x.beginPath();x.moveTo(-10,356+i*25);x.lineTo(522,340+i*25);x.stroke()}x.fillStyle='#f6efda';x.fillRect(0,329,512,9)}
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8;t.wrapS=RepeatWrapping;return T[n]=t}
// ---------- 신발·모자·손목밴드의 무늬 모양: 윤곽을 잘게 나눈 삼각형으로
const arc=(cx,cy,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+Math.cos(t)*r,cy+Math.sin(t)*r]});
const OUT={star:Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?.46:1;return [Math.cos(a)*r,Math.sin(a)*r]}),
 bolt:[[.10,1],[-.58,-.12],[-.10,-.12],[-.28,-1],[.62,.22],[.10,.22],[.46,1]],
 heart:[[0,-.92],[.52,-.46],[.9,.04],...arc(.47,.36,.47,-.35,PI,10),...arc(-.47,.36,.47,0,PI+.35,10),[-.9,.04],[-.52,-.46]],
 leaf:[[-.06,-1],[.06,-1],[.07,-.25],[.34,.16],[.74,.30],[1,.68],[.58,.72],[.2,.42],[.03,.02],[-.16,.34],[-.5,.62],[-.98,.56],[-.72,.18],[-.36,-.02],[-.08,-.28]],
 crown:[[-.92,-.66],[.92,-.66],[1,.56],[.5,.06],[0,.88],[-.5,.06],[-1,.56]],
 wing:[[-1,-.42],[-.5,-.66],[.1,-.62],[.5,-.46],[.28,-.34],[.78,-.16],[.5,-.06],[.96,.2],[.62,.24],[1,.66],[.3,.56],[-.3,.24],[-.7,-.08]],
 flower:Array.from({length:60},(_,i)=>{const a=i/60*2*PI;return [Math.cos(a+PI/2)*(.76+.24*Math.cos(5*a)),Math.sin(a+PI/2)*(.76+.24*Math.cos(5*a))]})};
const MK={};
export function markNew(n){if(MK[n])return MK[n];if(!OUT[n])return null;let V=OUT[n].map(p=>new Vector2(...p));if(ShapeUtils.isClockWise(V))V.reverse();let P=V.map(v=>[v.x,v.y]),F=ShapeUtils.triangulateShape(V,[]);
  for(let r=0;r<4;r++){const M=new Map(),mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!M.has(k)){M.set(k,P.length);P.push([(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2])}return M.get(k)},len=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);if(!F.some(([a,b,c])=>Math.max(len(a,b),len(b,c),len(c,a))>.26))break;F=F.flatMap(([a,b,c])=>{const x=mid(a,b),y=mid(b,c),z=mid(c,a);return [[a,x,z],[x,b,y],[z,y,c],[x,y,z]]})}
  const E=new Map();for(const f of F)for(let i=0;i<3;i++){const a=f[i],b=f[(i+1)%3],k=a<b?a+'_'+b:b+'_'+a;E.has(k)?E.set(k,null):E.set(k,[a,b])}
  return MK[n]={p:P.flat(),t:F.flat(),b:[...E.values()].filter(Boolean).flat()}}
