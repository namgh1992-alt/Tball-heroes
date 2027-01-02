// 화면 그리기, 경기와 메뉴 연결
import * as THREE from 'three';
import {skinReady} from './skins.js';
import {enhance,enhTick} from './enhance.js';
import {maskReady} from './equip.js';
import {loadKit,Character,propGeo,propMesh,charMat,clipLen} from './chars.js';
import {buildStadium,lights,D,BASE,wallR,texReady} from './stadium.js';
import {DB} from './data.js';
import {hasKit} from './uniform.js';
import {teeModel} from './yard.js';
import * as M from './meta.js';
import {S,P,GR} from './meta.js';
import {Match} from './match.js';
import {POS10} from './rules.js';
import {makeUI,esc} from './matchui.js';
import * as UI from './screens.js';
import {snd,unlock,opt as sopt,music,speak} from './sound.js';
import {Stage} from './demo.js';
import {PARKS,usePark} from './parks.js';
import {EASY,PLAYS} from './easy.js';
import {icSkill,icCrest,icStat} from './art.js';
import * as QX from './quality.js';
import {fxTex} from './fx.js';
import {Ceremony} from './ceremony.js';
import {trophy} from './trophy.js';
import {autoFull} from './full.js';
const QL=QX.Q;QX.installGrade();
const $=q=>document.querySelector(q);M.load();
const canvas=$('#gl'),HW0=(()=>{try{const c=document.createElement('canvas'),x=c.getContext('webgl2');if(!x)return 0;const t=QX.guess({getContext:()=>x}).t;x.getExtension('WEBGL_lose_context')?.loseContext();return t}catch{return 1}})(),R=new THREE.WebGLRenderer({canvas,antialias:HW0>0,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.CustomToneMapping;
// 기기 사양: 전에 맞춰 둔 값이 있으면 그대로, 없으면 장치 이름으로 어림한 뒤 실제로 재어 봄
const HW=QX.guess(R),SAVED=QX.load();{const want=S.set.q??(S.set.low?1:'auto');QL.auto=want==='auto';QL.max=Math.min(4,HW.t+1);QL.t=QL.auto?(SAVED?Math.min(SAVED.t,QL.max):HW.t):+want;QL.scale=QL.auto&&SAVED?SAVED.s:1;QX.U.det.value=QL.v.det}
$('#load p').textContent='선수들이 몸을 풀고 있어요';
await loadKit();await new Promise(r=>setTimeout(r,20));try{await document.fonts.load('700 34px "Hakgyoansim Boardmarker"')}catch{}
const scene=new THREE.Scene(),stadium=buildStadium(scene,QL.low),light=lights(scene,QL.low),camera=new THREE.PerspectiveCamera(40,1,.1,400);
usePark(stadium,light,S.home||0);stadium.env(R);stadium.quality();light.shadow(QL.v.sh);await Promise.race([Promise.all(texReady),new Promise(r=>setTimeout(r,9000))]);
stadium.marks(n=>n==='티볼'?11:DB.teams.findIndex(t=>t.name===n));stadium.board('티볼','히어로즈','','','');
// 작은 무대: 도감과 뽑기
/** 넓은 배치를 쓸지: 태블릿, 컴퓨터, 가로로 든 휴대폰 */
const WD=()=>innerWidth>820||innerWidth>innerHeight*1.3;
const st2=new THREE.Scene();st2.background=new THREE.Color('#f7d774');{const h=new THREE.HemisphereLight('#ffffff','#c8a878',2.0),d=new THREE.DirectionalLight('#fff4e0',2.2);d.position.set(2.5,5,4);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.camera.left=-3;d.shadow.camera.right=3;d.shadow.camera.top=3;d.shadow.camera.bottom=-3;d.shadow.radius=4;st2.add(h,d);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.32,.12,64),new THREE.MeshStandardMaterial({color:'#cf8d5b',roughness:.95}));f.position.y=-.06;f.receiveShadow=true;const rg=new THREE.Mesh(new THREE.RingGeometry(1.08,1.13,64),new THREE.MeshBasicMaterial({color:'#fff'}));rg.rotation.x=-Math.PI/2;rg.position.y=.005;const fl=new THREE.Mesh(new THREE.CircleGeometry(30,48),new THREE.MeshStandardMaterial({color:'#6fb757',roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-.12;fl.receiveShadow=true;st2.add(f,rg,fl)}
const cam2=new THREE.PerspectiveCamera(30,1,.1,100);
const bgs=['#dfe9ee','#a9dcf5','#d6c2f5','#ffd76a'];
// 그림 배경: 첫 화면 운동장, 선수 만나기 네 등급
const AL=new THREE.TextureLoader(),art=(n,cb)=>{const t=AL.load(new URL('../art/'+n+'.webp',import.meta.url).href,cb);t.colorSpace=THREE.SRGBColorSpace;return t},revT=[],homeT=art('home',()=>{homeOk=true});let homeOk=false,bgG=-1;const grass2=st2.children.at(-1);
/** 등급 배경과 팀 구장 배경: 받은 그림이 있으면 그 앞에 세움 */
const GBG={1:'g1',2:'g2'},TBG={2:'t2',3:'t3',4:'t4',5:'t5',6:'t6',8:'t8'};
function setBg(g,team){const tb=TBG[team]||GBG[g];if(tb&&PIC[tb]){st2.background=st2.background&&st2.background.isTexture?st2.background:new THREE.Color(bgs[g]);setPic(tb);return}bgG=g;if(typeof g==='number')floorS.visible=false;grass2.visible=g<0;if(g<0){st2.background=new THREE.Color('#9fd8f2');return}st2.background=new THREE.Color(bgs[g]);const t=revT[g]||(revT[g]=art('reveal'+g,()=>{t.ok=true;if(bgG===g){st2.background=t;fitBg()}}));if(t.ok){st2.background=t;fitBg()}}
/** 빛줄기의 한가운데가 선수 뒤에 오도록 그림을 맞춤 */
function fitBg(){const t=st2.background;if(t&&t.isTexture)fitTex(t,WD()&&!G.ctr?.7:.5,WD()?.80:.50)}
/** t.fx, t.fy: 그림에서 선수가 설 자리. 화면의 (cx,cy)에 오도록 크기와 자리를 맞춤 */
function fitTex(t,cx,cy){const w=innerWidth,h=innerHeight,im=t.image,A=im&&im.width?im.width/im.height:787/490,fx=t.fx??.5,fy=t.fy??.72,H=Math.max(h,w/A,w*Math.max(cx/fx,(1-cx)/(1-fx))/A,h*Math.max(cy/fy,(1-cy)/(1-fy))),W=H*A,u=w/W,v=h/H;t.repeat.set(u,v);t.offset.set(clamp01(fx-cx*u,1-u),clamp01((1-fy)-(1-cy)*v,1-v));t.updateMatrix()}
/** 뽑기 운동장, 강화 체육관(낮·밤), 뽑기 무대 그림 */
const PIC={gacha:['bg_gacha',.5,.74],gym:['bg_gym',.651,.768],gymn:['bg_gymn',.651,.768],stage:['bg_stage',.5,.84],g1:['bg_g1',.5,.72],g2:['bg_g2',.5,.72],t2:['bg_t2',.5,.74],t3:['bg_t3',.5,.74],t4:['bg_t4',.5,.74],t5:['bg_t5',.5,.70],t6:['bg_t6',.5,.72],t8:['bg_t8',.5,.74]},picT={},picOf=(k,cb)=>{const t=picT[k]||(picT[k]=(()=>{const q=art(PIC[k][0],()=>{q.ok=true;q.cb&&q.cb(q)});q.fx=PIC[k][1];q.fy=PIC[k][2];return q})());if(t.ok)cb(t);else t.cb=cb;return t};
const floorS=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.30,color:'#3a1c08'}));floorS.rotation.x=-Math.PI/2;floorS.position.y=.004;floorS.receiveShadow=true;floorS.visible=false;st2.add(floorS);
function setPic(k){bgG=k;grass2.visible=false;floorS.visible=true;if(!st2.background||!st2.background.isTexture)st2.background=new THREE.Color(k==='gymn'?'#241c22':k==='gym'?'#e6c49c':'#f0c490');picOf(k,t=>{if(bgG===k){st2.background=t;fitBg()}})}
const clamp01=(x,m)=>Math.max(0,Math.min(m,x));
const artHome=()=>S.set.home!=='park'&&homeOk&&mode==='home';
let homeArt=null;const shadowM=new THREE.ShadowMaterial({opacity:.30,color:'#3a1c08'}),shadowG=new THREE.Mesh(new THREE.PlaneGeometry(40,30),shadowM);shadowG.rotation.x=-Math.PI/2;shadowG.position.set(0,.005,0);shadowG.receiveShadow=true;shadowG.visible=false;scene.add(shadowG);
/** 첫 화면을 그림 운동장으로 바꾸거나 되돌림 */
function setArt(on){if(homeArt===on)return;homeArt=on;stadium.group.visible=!on;deco.visible=!on;shadowG.visible=on;scene.background=on?homeT:null;const f=scene.fog;if(on){scene.userData.fog=f;scene.fog=null}else if(scene.userData.fog&&!scene.fog)scene.fog=scene.userData.fog;if(!on){camera.clearViewOffset();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(mode==='park')parkView();if(mode==='demo')demoView()}homePos()}
/** 로그인: 가운데 칸을 비우고 양옆에 섬 */
const HL=[[-6.5,3.1,1.62],[1.55,3.1,1.62],[-7.2,.6,1.55],[2.7,1.2,1.55],[1.6,-.4,1.5]];
const HA=[[-.95,3.5,1.62],[.75,3.25,1.62],[-1.75,1.2,1.55],[2.15,2.2,1.55],[1.55,.1,1.5]],HT=[[1.5,-5.2,2.5],[3.3,-5.0,2.5],[.0,-6.4,2.5],[4.9,-6.4,2.5],[2.45,-7.4,2.5]],HP3=[[-.55,-1.0],[.55,-1.9],[-1.0,-2.9],[1.75,-3.0],[.35,-4.1]];
function homePos(){homeC.forEach((c,i)=>{const tall=homeArt&&!WD(),lg=homeArt&&!tall&&!M.me(),a=homeArt?tall?HT[i]:lg?HL[i]:HA[i]:HP3[i];c.at(a[0],a[1]);c.g.scale.setScalar(homeArt?a[2]:1);c.g.rotation.y=lg?(i===0||i===2?.12:-.42):homeArt?-.22:.18-i*.05})}
/** 그림의 원근(눈높이 3.56m, 시야각 56.7도)에 카메라를 맞추고 화면 크기에 맞게 자름 */
function artCam(){const w=innerWidth,h=innerHeight,A=1586/992,wide=WD(),z=wide?1:1.0;let H=Math.max(h,w/A)*z,W=H*A;const ox=clamp01((wide?.5:.70)*W-w/2,W-w),oy=clamp01(wide?(H-h)*.62:0,H-h);camera.aspect=A;camera.fov=56.7;camera.setViewOffset(W,H,ox,oy,w,h);camera.updateProjectionMatrix();homeT.repeat.set(w/W,h/H);homeT.offset.set(ox/W,1-(oy+h)/H);homeT.updateMatrix();camera.position.set(-2.65,3.56,9.3);camera.rotation.set(-.1606,0,0)}
// ---------- 얼굴 사진
const pcam=new THREE.PerspectiveCamera(24,1,.1,20);pcam.position.set(.42,1.28,2.35);pcam.lookAt(0,1.04,0);const PS=168,prt=new THREE.WebGLRenderTarget(PS,PS,{samples:4});prt.texture.colorSpace=THREE.SRGBColorSpace;
const psc=new THREE.Scene();{const h=new THREE.HemisphereLight('#fff','#d8c0a0',2.3),d=new THREE.DirectionalLight('#fff6e6',2.0);d.position.set(2,3,4);psc.add(h,d)}
/** 우리 팀 옷. k: 'h' 홈, 'a' 원정. 옷 색을 따로 바꿨으면 고른 색 그대로 입음 */
const kitU=k=>{const t=DB.teams[M.base()],same=t&&S.uni[0]===t.a&&S.uni[1]===t.b;return{a:S.uni[0],b:S.uni[1],m:M.base(),...(same&&hasKit(M.base())?{k}:{})}};
let cache={},queue=[];const uniOf=p=>p.team===M.us().name||S.own[p.n]?{a:S.uni[0],b:S.uni[1],m:M.base()}:(t=>({a:t.a,b:t.b,m:DB.teams.indexOf(t)}))(DB.teams.find(t=>t.name===p.team));
const warm=n=>{const s=M.skOf(n);if(s.k==='out')return true;propMesh({bat:'Bat',glove:'Glove',ball:'Ball'}[s.k],n);return skinReady(n)&&(s.k!=='glove'||maskReady())};
function skinShot(n){const s=M.skOf(n),g=new THREE.Group();let c=null;if(s.k==='out'){c=new Character({...P[S.line[0].n],look:{...P[S.line[0].n].look,...s.o},ov:s.o},{a:S.uni[0],b:S.uni[1],m:M.base()});c.prop({});c.play('idle',{fade:0});c.update(.02);c.g.rotation.y=.35;c.g.scale.setScalar(.72);c.g.position.y=.52;g.add(c.g)}else{const m=propMesh({bat:'Bat',glove:'Glove',ball:'Ball'}[s.k],n);if(s.k==='bat'){m.rotation.z=-.80;m.position.set(-.27,.80,0);m.scale.setScalar(1.22)}else if(s.k==='glove'){m.scale.set(-2.55,2.55,2.55);m.position.set(0,.70,0);m.rotation.y=-.30}else{m.scale.setScalar(6.2);m.position.set(0,1.05,0);m.rotation.set(.3,.5,.12)}g.add(m)}return {g,dispose(){g.removeFromParent();if(c)c.dispose()}}}
/** 상점 장비와 트로피 사진 */
function eqShot(n){const e=DB.eq.find(x=>x.n===n),g=new THREE.Group();let c=null,m;if(e.slot==='배트'){m=propMesh('Bat',null,n);m.rotation.z=-.80;m.position.set(-.27,.80,0);m.scale.set(2.3,1.22,2.3)}else if(e.slot==='글러브'){m=propMesh('Glove',null,n);m.scale.set(-2.55,2.55,2.55);m.position.set(0,.70,0);m.rotation.y=-.30}
  else{const q=S.line[0].n;c=new Character({...P[q],en:0,eq:{[e.slot]:n}},uniOf(P[q]));c.prop({});c.play('idle',{fade:0});c.update(.02);const [s,x,y,z,r]={'신발':[2.5,0,.80,0,1.15],'모자':[1.55,0,-.93,0,.25],'손목밴드':[4.2,0,0,0,1.15]}[e.slot];c.g.rotation.y=r;c.g.scale.setScalar(s);c.g.position.set(x,y,z);g.add(c.g);
    if(e.slot==='손목밴드'){c.g.updateMatrixWorld(true);const h=c.wpos('handR');c.g.position.x-=h.x;c.g.position.y-=h.y-.92;c.g.position.z-=h.z}else if(e.slot==='신발'){c.g.updateMatrixWorld(true);const h=c.wpos('footR');c.g.position.x-=h.x-.10;c.g.position.z-=h.z+.1}}
  if(m)g.add(m);return {g,dispose(){g.removeFromParent();if(c)c.dispose()}}}
function troShot(k){const g=trophy(k);g.scale.setScalar(.86);g.position.y=.56;g.rotation.y=-.12;const o=new THREE.Group();o.add(g);return {g:o,dispose(){o.removeFromParent();g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}}}
function shoot(n){const sk=/^(skin|eq|tro):/.test(n),p=sk?null:M.skinned(n),c=sk?n[0]==='s'?skinShot(n.slice(5)):n[0]==='e'?eqShot(n.slice(3)):troShot(n.slice(4)):new Character({...p,en:0},uniOf(p));if(!sk){c.prop({});c.play('idle',{fade:0});c.update(.02);if([...n].reduce((a,q)=>a+q.charCodeAt(0),0)%5>1)c.smile()}psc.add(c.g);const g=sk?1:M.grOf(n);const o=R.getRenderTarget(),old=R.shadowMap.enabled;R.setRenderTarget(prt);R.setClearColor(bgs[g],0);R.clear();R.render(psc,pcam);const b=new Uint8Array(PS*PS*4);R.readRenderTargetPixels(prt,0,0,PS,PS,b);R.setRenderTarget(o);c.dispose();
  const cv=document.createElement('canvas');cv.width=cv.height=PS;const x=cv.getContext('2d'),im=x.createImageData(PS,PS);for(let y=0;y<PS;y++)im.data.set(b.subarray((PS-1-y)*PS*4,(PS-y)*PS*4),y*PS*4);x.putImageData(im,0,0);return cv.toDataURL('image/png')}
const io=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);queue.push(e.target)}}));
// 화면에 보이는 카드만 반짝여서 카드가 많아도 가벼움
const cio=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('see',e.isIntersecting)),{rootMargin:'40px'});
function pics(r){r.querySelectorAll('.pc.fr:not(.no)').forEach(c=>cio.observe(c));queue=queue.filter(i=>i.isConnected);r.querySelectorAll('[data-pic]').forEach(i=>{const k=i.dataset.pic;i.style.setProperty('--gb',bgs[/^(skin|eq|tro):/.test(k)?1:M.grOf(k)]);if(cache[k])i.src=cache[k];else io.observe(i)})}
const wg={};/** 글러브 무늬는 그림을 받은 다음 칠해지므로 조금 기다림 */const warmG=n=>{if(!maskReady()){propMesh('Glove',null,n);return false}if(!wg[n]){propMesh('Glove',null,n);wg[n]=performance.now()}return performance.now()-wg[n]>120};
function drainPics(){const t=performance.now();while(queue.length&&performance.now()-t<14){const i=queue.shift();if(!i.isConnected)continue;const k=i.dataset.pic;if((k.startsWith('skin:')&&!cache[k]&&!warm(k.slice(5)))||(k.startsWith('eq:')&&!cache[k]&&k.endsWith('글러브')&&!warmG(k.slice(3)))){queue.push(i);break}i.src=cache[k]||(cache[k]=shoot(k))}}
// ---------- 꾸미기
const deco=new THREE.Group();scene.add(deco);
function setDeco(){deco.clear();if(S.on['운동장 꽃길']){const g=new THREE.SphereGeometry(.16,8,6),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.8}),420),o=new THREE.Object3D(),c=['#ff6f91','#ffd15a','#ffffff','#b18cff','#ff9f5a'];for(let i=0;i<420;i++){const t=-Math.PI/4+Math.PI/2*Math.random(),r=wallR(t)-.35-Math.random()*.7;o.position.set(Math.sin(t)*r,.12+Math.random()*.15,-Math.cos(t)*r);o.scale.setScalar(.6+Math.random()*.7);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new THREE.Color(c[i%5]))}deco.add(m)}
  if(S.on['응원 깃발'])for(let i=0;i<13;i++){const t=-.72+i*.12,r=wallR(t)+5.4;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,3.2,8),new THREE.MeshStandardMaterial({color:'#eee'}));pole.position.set(Math.sin(t)*r,3.6,-Math.cos(t)*r);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1,8,1),new THREE.MeshStandardMaterial({color:i%2?S.uni[0]:S.uni[1],side:THREE.DoubleSide,roughness:.8}));f.position.set(pole.position.x+.87,4.7,pole.position.z);f.userData.flag=i;deco.add(pole,f)}}
// ---------- 메뉴 배경
let mode='home',homeC=[],view=null,cur=null,tour=null,t0=0,fx=[];
function homeSet(on){homeC.forEach(c=>c.dispose());homeC=[];if(!on)return;const L=S.line.slice(0,5);L.forEach((l,i)=>{const c=new Character(M.skinned(l.n),kitU('h'));c.prop(i===0?{bat:true}:i%2?{glove:true}:{});c.play(['idle','idle','clap','idle','cheer'][i],{at:i*.4});if(i%2===0)c.smile();scene.add(c.g);homeC.push(c)});homePos()}
let gfx=null;function gradeSet(g){if(gfx){gfx.g.removeFromParent();gfx.P&&gfx.P.geometry.dispose();gfx=null}if(!(g>0))return;const c=['','#6fc8ff','#c08bff','#ffd04a'][g],N=QL.low?[0,8,14,24][g]:[0,16,34,64][g],G0=new THREE.Group(),a=new Float32Array(N*3),q=[];for(let i=0;i<N;i++){const t=Math.random()*6.28,r=.55+Math.random()*.75;q.push([t,r,Math.random(),.25+Math.random()*.35])}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(a,3));const P0=new THREE.Points(bg,new THREE.PointsMaterial({color:c,size:g===3?.12:.09,map:spark(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));P0.frustumCulled=false;G0.add(P0);
  const rs=[];for(let k=0;k<g;k++){const r0=.72+k*.17,n=[20,12,8][k];for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.RingGeometry(r0,r0+.035+k*.012,10,1,i/n*6.283,6.283/n*(k===2?.45:.62)),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85-k*.15,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.012+k*.002;const h=rs[k]||(rs[k]=new THREE.Group());h.add(m)}G0.add(rs[k])}
  st2.add(G0);gfx={g:G0,P:P0,q,rs,k:g}}
let spT=null;function spark(){if(spT)return spT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffffc0');r.addColorStop(1,'#ffffff00');x.fillStyle=r;x.fillRect(0,0,64,64);return spT=new THREE.CanvasTexture(c)}
function gradeTick(dt){if(!gfx)return;const A=gfx.P.geometry.attributes.position;gfx.q.forEach((q,i)=>{q[2]+=dt*q[3];if(q[2]>1)q[2]-=1;const t=q[0]+q[2]*(gfx.k===3?2.4:1.1);A.setXYZ(i,Math.cos(t)*q[1],q[2]*2.3,Math.sin(t)*q[1])});A.needsUpdate=true;gfx.rs.forEach((r,k)=>r.rotation.y+=dt*(k%2?-.5:.35))}
let wear='',viewN=null;
function viewSet(n){if(n!==viewN)wear='';viewN=n;gradeSet(0);if(view){view.dispose();view=null}if(!n)return;const p=M.skinned(n),u0=uniOf(p);view=new Character(p,wear&&hasKit(u0.m)?{...u0,k:wear}:u0);view.prop({});view.play('idle',{fade:0});view.g.rotation.y=.25;view.smile();st2.add(view.g);setBg(M.grOf(n),DB.teams.findIndex(t=>t.name===P[n].team));gradeSet(M.grOf(n))}
let tee=null;function gachaSet(on){if(tee){tee.removeFromParent();tee=null}if(!on)return;viewSet(S.line[0].n);gradeSet(0);setPic('gacha');tee=teeModel();const b=propMesh('Ball',S.ballSk);b.position.y=.74;b.scale.setScalar(1.3);b.castShadow=true;tee.add(b);tee.ball=b;tee.position.set(.62,0,.15);st2.add(tee);view.prop({bat:true});view.at(-.12,.10);view.g.rotation.y=Math.PI/2;view.play('bat_ready',{fade:0})}
// ---------- 뽑기 무대: 후보 다섯 명 가운데 조명이 멈춘 한 명
let enF=0,enL=0,enS=0;
let rou=null;const cam3=new THREE.PerspectiveCamera(30,1,.1,60);
/** 화면이 그려진 시간만큼 기다림. '빨리 보기'를 누르면 바로 넘어감 */
const gw=ms=>new Promise(r=>{if(!rou||rou.skip)return r();rou.w.push({t:ms/1000,r})});
function rouSpots(){const tall=innerWidth<innerHeight*.8;return tall?[[-.78,3.15,0],[.78,3.15,0],[0,1.58,.25],[-.78,0,0],[.78,0,0]]:[-2,-1,0,1,2].map(i=>[i*1.24,0,-Math.abs(i)*.30])}
function rouOpen(r){const s=new THREE.Scene();s.background=new THREE.Color('#0b0d1c');picOf('stage',t=>{s.background=t});s.backgroundIntensity=1.5;const h=new THREE.HemisphereLight('#dfe6ff','#5a4a7a',2.1),d=new THREE.DirectionalLight('#fff4e0',1.6);d.position.set(2,5,5);
  const sp=new THREE.SpotLight('#fff2cf',0,0,.20,.45,0);sp.castShadow=!QL.low;sp.shadow.mapSize.set(1024,1024);sp.shadow.bias=-.0006;s.add(h,d,sp,sp.target);
  const pd=new THREE.CylinderGeometry(.50,.55,.13,40),rg=new THREE.TorusGeometry(.505,.022,8,48),pm=new THREE.MeshStandardMaterial({color:'#39437f',roughness:.6});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,.60,4.2,40,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color('#ffe9a8')},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float a;varying vec2 u;void main(){gl_FragColor=vec4(c,a*(.10+.32*u.y));}'}));beam.visible=false;s.add(beam);
  const box=document.createElement('div');box.className='rou';box.innerHTML=`<p class="rq" aria-live="polite">누가 우리 팀에 올까요?</p>${r.cand.map(p=>`<div class="rl"><b>${esc(p.n)}</b><span class="g g${GR.indexOf(p.g)}">${esc(p.g)}</span>${(p===r.p?r.dup:S.own[p.n])?'<small>우리 선수</small>':''}</div>`).join('')}<button class="rs">빨리 보기</button>`;document.body.append(box);
  const c=r.cand.map((p,i)=>{const t=DB.teams.find(t=>t.name===p.team),own=p===r.p?r.dup:S.own[p.n];const k=new Character(p,own?uniOf(p):{a:t.a,b:t.b,m:DB.teams.indexOf(t)});k.prop({});k.play('idle',{fade:0,at:i*.3});const g=new THREE.Group(),b=new THREE.Mesh(pd,pm),o=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:'#5f6bb5'}));b.position.y=-.065;b.receiveShadow=true;o.rotation.x=Math.PI/2;g.add(b,o,k.g);g.visible=false;s.add(g);return {k,g,o,up:0,on:false}});
  rou={s,h,d,sp,beam,box,c,L:[...box.querySelectorAll('.rl')],w:[],skip:false,cur:-1,dim:0,dimT:0,sb:0,sbT:0,z:0,zT:0,calm:S.set.cine===false||matchMedia('(prefers-reduced-motion:reduce)').matches};
  box.querySelector('.rs').onclick=()=>{rou.skip=true;rou.w.splice(0).forEach(x=>x.r());box.querySelector('.rs').remove()}}
function rouEnd(){if(!rou)return;const q=rou;rou=null;q.box.remove();q.c.forEach(x=>x.k.dispose());q.s.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material.isMeshBasicMaterial)o.material.dispose()});q.sp.dispose()}
function rouSet(i){const q=rou;q.cur=i;q.c.forEach((x,j)=>{x.o.material.color.set(j===i?'#ffd23f':'#5f6bb5');q.L[j].classList.toggle('on',j===i)})}
const rouSay=t=>{rou.box.querySelector('.rq').textContent=t};
async function roulette(r){const fl=$('#flash');fl.style.background='#ffffff';fl.className='on';await wait(260);rouOpen(r);$('#screen').style.visibility='hidden';fl.className='';const q=rou,n=r.cand.length;music('');
  for(let i=0;i<n;i++){q.c[i].on=true;q.c[i].k.play('wave',{at:i*.1});q.L[i].classList.add('in');snd.pop(i);await gw(300)}
  await gw(1100);rouSay('조명이 멈추는 선수는?');q.dimT=.86;q.sbT=1;q.c.forEach(x=>x.k.play('ready',{fade:.25}));await gw(500);
  // 처음엔 빠르게, 갈수록 느리게. 멈출 자리는 이미 확률로 정해진 선수
  const N=n*(q.calm?1:4)+r.at,E=q.calm?300:620;for(let i=0;i<=N;i++){if(q.skip)break;rouSet(i%n);const k=i/N;snd.step(k);await gw(75+E*k*k*k)}
  // 불이 모두 꺼지고 두근두근
  if(!q.skip){rouSay('두근두근…');q.sbT=0;q.dimT=.97;rouSet(-1);await gw(q.calm?200:420);for(let i=0;i<(q.calm?1:3);i++){snd.heart();q.box.classList.remove('hb');void q.box.offsetWidth;q.box.classList.add('hb');await gw(620)}snd.roll(.7);await gw(750)}
  rouSay(r.p.n+' 선수!');rouSet(r.at);q.final=true;q.sbT=1.5;q.sb=1.5;q.dimT=.90;q.zT=q.calm?0:1;q.beam.material.uniforms.c.value.set(['#fff3cf','#8fd0ff','#c7a2ff','#ffd24a'][r.g]);snd.beam();const w=q.c[r.at].k;w.express('wow',1.2);w.play('cheer',{fade:.2,force:true});q.c.forEach((x,i)=>{if(i!==r.at)x.k.play('clap',{fade:.3})});q.box.classList.add('fin');await gw(1500);if(q.skip)await wait(500)}
function rouTick(dt){const q=rou,P=rouSpots(),W=innerWidth,H=innerHeight,tall=W<H*.8,e=k=>Math.min(1,dt*k);
  for(const x of q.w)x.t-=dt;const dn=q.w.filter(x=>x.t<=0);q.w=q.w.filter(x=>x.t>0);dn.forEach(x=>x.r());
  q.dim+=(q.dimT-q.dim)*e(7);q.sb+=(q.sbT-q.sb)*e(12);q.z+=(q.zT-q.z)*e(3.2);q.h.intensity=2.1*(1-q.dim);q.d.intensity=1.6*(1-q.dim);
  q.c.forEach((x,i)=>{if(!x.on)return;x.g.visible=true;x.up=Math.min(1,x.up+dt*3.4);const k=x.up-1,b=1+2.2*k*k*k+1.2*k*k;const [a,y,z]=P[i];x.g.position.set(a,y-(1-b)*1.6,z);x.g.scale.setScalar(Math.max(.01,b));x.k.g.rotation.y=-a*.10;x.k.update(dt)});
  const f=q.cur>=0?P[q.cur]:null;if(f){q.sp.position.set(f[0]*.8,f[1]+7,f[2]+4.2);q.sp.target.position.set(f[0],f[1]+.6,f[2]);q.beam.position.set(f[0],f[1]+2.1,f[2])}q.sp.intensity=q.sb*5.2;q.beam.visible=q.sb>.02&&!!f;q.beam.material.uniforms.a.value=q.sb*(q.final?.9:.55);
  const as=W/H,t=Math.tan(15*Math.PI/180),wd=tall?3.1:6.5,ht=tall?6.1:2.5,D=Math.max(wd/2/t/as,ht/2/t),cy=tall?2.25:.72,k=q.z*q.z*(3-2*q.z),F=q.final?f:[0,cy,0],D2=Math.max(4.9,1.9/2/t/as);
  cam3.aspect=as;cam3.updateProjectionMatrix();const px=F[0]*k,py=lerp3(cy,F[1]+.62,k),pz=F[2]*k;cam3.position.set(px,py+lerp3(.75,.25,k),pz+lerp3(D,D2,k)+.2);cam3.lookAt(px,py,pz);if(q.s.background.isTexture){fitTex(q.s.background,.5,tall?.90:.82);q.s.backgroundIntensity=1.5*(1-q.dim*.7)}
  q.c.forEach((x,i)=>{const v=pv3.set(P[i][0],P[i][1]-.16,P[i][2]+.5).project(cam3);q.L[i].style.left=(v.x*.5+.5)*100+'%';q.L[i].style.top=(-v.y*.5+.5)*100+'%'});draw(q.s,cam3)}
const lerp3=(a,b,k)=>a+(b-a)*k,pv3=new THREE.Vector3();
/** 이미 있는 선수가 또 왔을 때: 보관할지 조각으로 바꿀지 */
const dupAsk=r=>r.dup?`<p class="dq"><b>이미 함께하는 ${esc(r.p.n)} 선수예요. 어떻게 할까요?</b><small>보관하면 조합에 쓸 수 있고, 나중에 선수 정보에서 조각으로 바꿀 수도 있어요. 지금 보관 중 ${M.dpOf(r.p.n)-1}명, 조각 ${M.psOf(r.p.n)}개</small></p>`:'',dupBt=r=>r.dup?`<button data-x="k">보관하기</button><button class="p" data-x="s">조각 ${r.dup}개로 바꾸기</button>`:'<button class="p" data-x="1">좋아요</button>';
function dupDo(r,x){if(!r.dup)return;if(x==='s'){M.toPs(r.p.n,1);snd.coin();UI.toast(`${r.p.n} 조각 ${r.dup}개를 얻었어요. 모두 ${M.psOf(r.p.n)}개예요.`)}else UI.toast(`${r.p.n} 선수를 보관했어요. 겹친 선수 ${M.dpOf(r.p.n)}명이에요.`)}
/** 조합 결과: 새 선수를 화면 가운데 세우고, 둘레에 누구인지 알려 줌 */
function fuseCard(r,g){const p=r.p,o=S.own[p.n],t=DB.teams.find(t=>t.name===p.team),st=r.dup||!o?p.st:M.statOf(p.n),top=[...st.keys()].sort((a,b)=>st[b]-st[a]).slice(0,3);
  return `<div class="fzw fz-${r.g}"><header><p class="fh">${r.ok?`조합 성공! ${GR[r.g]} 선수가 왔어요`:`이번에는 같은 ${GR[r.g]} 등급이 나왔어요`}</p><h2><span class="g g${r.g}">${GR[r.g]}</span>${esc(p.n)}</h2></header>
  <section class="fl"><h3>어떤 선수예요?</h3><p class="fd">${esc(p.myth)}</p><dl><dt>팀</dt><dd>${esc(p.team)}</dd><dt>자리</dt><dd>${esc(M.posOf(p))}</dd><dt>유형</dt><dd>${esc(p.ty)}</dd><dt>손</dt><dd>${esc(p.hand)}</dd></dl></section>
  <section class="fr"><h3>이런 점이 강해요</h3><ul>${top.map(i=>`<li>${icStat(i)}<span>${DB.stn[i]}</span><i><u style="width:${Math.min(100,Math.round(st[i]))}%"></u></i><b>${Math.round(st[i])}</b></li>`).join('')}</ul><p class="sk">${icSkill(p.sk)}<b>${esc(p.sk)}</b> <span>${esc(DB.skills[p.sk]||'')}</span></p></section>
  <footer>${r.dup?dupAsk(r):`<p>새 친구가 우리 팀에 왔어요! 「우리 팀」에서 주전으로 넣을 수 있어요.${r.ok?'':` 다음 ${GR[g]} 조합의 성공 확률은 ${M.fzRate(g)}%예요.`}</p>`}<div class="bt">${dupBt(r)}</div></footer></div>`}
/** 선수 조합 장면: 세 명이 모여 빛이 되고, 새 선수가 나타남 */
async function doFuse(g,L){const im=L.map(M.fzName).map(n=>{const p=document.querySelector(`#screen img[data-pic="${CSS.escape(n)}"]`);return p?[p.src,p.style.getPropertyValue('--gb')]:['','']}),r=M.fuse(g,L);if(!r)return;busy(true);L.forEach(k=>delete cache[M.fzName(k)]);
  const el=document.createElement('div');el.className='fuz';el.innerHTML=`<div class="fzr">${im.map(([s,b],i)=>`<img style="--i:${i};background:${b}" src="${s}" alt="">`).join('')}<i></i></div><p aria-live="polite">세 선수의 힘을 모으는 중…</p>`;document.body.append(el);snd.whoosh();await wait(500);el.classList.add('go');snd.roll(2.2);for(let i=0;i<4;i++){await wait(520-i*60);snd.heart()}
  el.classList.add('end');await wait(520);const fl=$('#flash');fl.style.background=bgs[r.g];fl.className='on';snd.fanfare(r.ok?r.g:0);await wait(300);el.remove();$('#screen').classList.add('hidep');$('#screen').style.visibility='hidden';G.ctr=1;G.pop=1;G.mode('player',r.p.n);size();setBg(r.g);view.g.rotation.y=0;view.play(r.ok?'cheer':'wave',{force:true});view.express('joy',3);confetti(r.ok?[10,30,60,100][r.g]:8);fl.className='';if(r.ok&&r.g>=2)snd.cheer(1);await wait(500);busy(false);
  dupDo(r,await UI.dialog(fuseCard(r,g)));G.ctr=0;size();$('#screen').style.visibility='';UI.show('fuse')}
const G={signIn(){G.applySet();G.uniChanged()},pics,mode(n,a){const stu=n==='player'||n==='gacha'||n==='enh';if(n!=='gacha')gachaSet(false);if(!stu)viewSet(null);if(n==='player')viewSet(a);if(n==='enh'){viewSet(G.en);gradeSet(0);setPic('gym')}if(n==='gacha')gachaSet(true);const old=mode;mode=stu?'studio':'home';cerSet(n==='cer'?a:null);if(n==='cer'){mode='cer';homeSet(false);G.sc=n;return music('win')}if(mode==='home'&&!homeC.length)homeSet(true);if(stu)homeSet(false);if(old==='park'||mode==='home')parkHome();G.sc=n;if(n==='park'){mode='park';homeSet(false);G.park(a??M.homePark())}if(mode==='home')homePos();music(n==='gacha'?'gacha':n==='end'?'win':'home')},
 tryEq(s){const k={'배트':'b','글러브':'g'}[s];if(!view)return;if(!k){G.dress();view.play(s==='손목밴드'?'thumbs':s==='신발'?'hop':'wave',{force:true,fade:.2});G.pt=s==='신발'?1.6:clipLen(s==='손목밴드'?'thumbs':'wave');return}if(view.pp&&view.pp[k]){view.pp[k].removeFromParent();delete view.pp[k]}const n=k==='b'?'bat_ready':'ready';view.prop({bat:k==='b',glove:k==='g'});view.play(n,{force:true,fade:.2});G.pt=3.2},
 pose(n){if(!view)return;view.prop({bat:n==='swing',glove:['throw','slide','catch_fly'].includes(n)});view.play(n,{force:true});G.pt=n==='idle'||n==='run'?0:clipLen(n)+.15},
 async enhance(n,ci){const C=M.COURSE[ci];$('#screen').style.visibility='hidden';busy(true);setPic('gymn');const pr={bat:C.p==='bat',glove:C.p==='glove'};view.prop(pr);view.play(C.p==='bat'?'bat_ready':'ready',{fade:.15});enL=0;enF=0;
  const r=await enhance(n,ci,{play:c=>{view.play(c,{force:true,fade:.06});G.pt=0;const len=c==='run'?.75:clipLen(c);setTimeout(()=>{if(view&&view.name===c)view.play(C.p==='bat'?'bat_ready':'ready',{fade:.2})},len*1000)},gather:on=>{enF=on?1:0;view.play(on?'ready':'cheer',{fade:.2,force:true})},glow:k=>{view.glow(k)},burst:k=>{confetti(k);view.express('joy',3);G.pt=2.2},shake:()=>{enS=.12}});
  enF=0;busy(false);$('#screen').style.visibility='';if(r){delete cache[n]}UI.show('enh')},
 dress(){if(!view)return;const n=view.p.n;delete cache[n];const a=view.g.rotation.y;viewSet(n);view.g.rotation.y=a},wearAll(){cache=Object.fromEntries(Object.entries(cache).filter(([k])=>k.startsWith('skin:')))},
 deco:setDeco,hasWear:n=>hasKit(uniOf(P[n]).m),wearNow:()=>wear,wear(k){wear=k;const n=viewN;if(!n)return;viewSet(n);document.querySelectorAll('[data-wear]').forEach(b=>b.classList.toggle('on',b.dataset.wear===k))},uniChanged(){cache={};homeSet(false);if(mode==='home')homeSet(true);setDeco()},
 applySet(){sopt.on=S.set.sound;sopt.voice=S.set.ump;sopt.bgm=S.set.bgm;music();const w=S.set.q??'auto',au=w==='auto';if(au!==QL.auto||!au&&+w!==QL.t){QL.auto=au;if(au){QL.max=Math.min(4,HW.t+1);QL.scale=1;QX.setTier(HW.t,'first')}else{QL.scale=1;QX.setTier(+w,'first')}}size()},
 quality(){return {auto:QL.auto,t:QL.t,n:QL.v.n,gpu:HW.g,pr:R.getPixelRatio()}},
 async pull(kind,g){const bo=kind==='bonus',fr=UI.now()[0],r=bo?g:M.pull(kind,g);if(!r)return;busy(true);if(fr!=='gacha'){UI.show('gacha');$('#screen').classList.add('hidep');await wait(700)}$('#screen').classList.add('hidep');snd.whoosh();view.play('swing',{force:true,fade:.05});await wait(215);snd.bat(1);const b=tee.ball;fx.push({t:0,d:.7,f:k=>{b.position.set(k*7,.74+k*3.4-k*k*1.2,-k*3);b.scale.setScalar(1.3)}});await wait(650);
  await roulette(r);await G.reveal(r,bo?'home':fr==='end'?'end':'gacha')},
 /** 레전드 선택권으로 고른 선수를 맞이함 */
 async picked(n){const r=M.usePick(n);if(!r)return;busy(true);UI.show('gacha');$('#screen').classList.add('hidep');snd.roll(.7);await wait(800);await G.reveal(r,S.season&&S.season.mode==='end'?'end':'gacha')},
 async reveal(r,to){const fl=$('#flash');fl.style.background=bgs[r.g];fl.className='on';snd.fanfare(r.g);await wait(320);rouEnd();$('#screen').style.visibility='';gachaSet(false);viewSet(r.p.n);setBg(r.g);view.play(r.g>=2?'cheer':'wave',{force:true});view.express('joy',3);confetti([10,22,46,90][r.g]);fl.className='';if(r.g>=2)snd.cheer(1);
  await wait(500);busy(false);music('gacha');dupDo(r,await UI.dialog(`<div class="pn got"><span class="g g${r.g}">${GR[r.g]}</span><h2>${esc(r.p.n)}</h2><p>${esc(r.p.team)} · ${esc(M.posOf(r.p))}</p><p class="sk">${icSkill(r.p.sk)}<b>${esc(r.p.sk)}</b> ${esc(DB.skills[r.p.sk]||'')}</p>${r.dup?dupAsk(r):`<p class="note">${esc(r.p.myth)}</p>`}<div class="bt">${dupBt(r)}</div></div>`));UI.show(to)},
 fuse:doFuse,
 startMatch,startTut,
 park(i){if(i!=null){usePark(stadium,light,i);stadium.board(DB.teams[i].name,PARKS[i].n,'','','')}pT=0;parkView()},pview(v){pV=v;pT=0}};
let pT=0,pV='sky';function parkHome(){camera.clearViewOffset();usePark(stadium,light,M.homePark());stadium.board('티볼','히어로즈','','','')}
function parkView(){const w=innerWidth,h=innerHeight;if(WD())camera.setViewOffset(w,h,-w*.17,0,w,h);else camera.setViewOffset(w,h,0,h*.24,w,h);camera.updateProjectionMatrix()}
// ---------- 시상식
let cer=null;function cerSet(k){if(cer){cer.dispose();cer=null;PARKS.fire=0;stadium.crowd.hype=0;parkHome()}if(!k)return;const se=S.season,i=k==='reg'?se.post.top[0]:se.post.champ,tm=M.champTeam(i),u=i===0?kitU('h'):{...tm.uni,...(hasKit(tm.uni.m)?{k:'h'}:{})};camera.clearViewOffset();usePark(stadium,light,i===0?M.homePark():tm.t);stadium.board(tm.name,k==='reg'?'정규시즌 우승':'히어로즈 시리즈 우승','','','');
  cer=new Ceremony({kind:k==='reg'?'reg':'hs',scene,stadium,light,snd,low:QL.low,calm:S.set.cine===false||matchMedia('(prefers-reduced-motion:reduce)').matches,team:{...tm,uni:u}})}
// ---------- 규칙 장면
let stage=null,demoOff=null;
function endDemo(){if(stage){stage.dispose();stage=null}if(demoOff){demoOff();demoOff=null}camera.clearViewOffset();camera.updateProjectionMatrix();layer.innerHTML='';layer.className='';document.body.classList.remove('inmatch')}
function demoView(){const w=innerWidth,h=innerHeight;if(w>900||WD()&&h<=500)camera.setViewOffset(w,h,-w*(h<=500?.2:.165),h*.045,w,h);else camera.setViewOffset(w,h,0,h*.13,w,h);camera.updateProjectionMatrix()}
G.demo=id=>{const L=[...DB.rules,...PLAYS],i=L.findIndex(r=>r.id===id),z=EASY[id];homeSet(false);viewSet(null);UI.hide();endCur();document.body.classList.add('inmatch');mode='demo';layer.className='demom';
  layer.innerHTML=`<div class="calls"></div><div class="lbls"></div><div class="dcap" aria-live="polite"></div><aside class="dp"><small>${esc(L[i].cat)} · ${esc(L[i].name)}</small><h2>${esc(z.t)}</h2><p>${esc(z.e)}</p><p class="df"><b>야구와 비교하면</b>${esc(z.k)}</p>${z.m&&(z.m==='three')!==M.three()?`<p class="om">우리 반은 지금 ${M.three()?'3아웃제':'전원타격제'}로 해요.</p>`:''}<div class="bt"><button class="p" data-k="re">다시 보기</button><button data-k="slow" aria-pressed="false">느리게</button><button data-k="read">읽어 주기</button></div><div class="bt"><button data-k="pv" ${i?'':'disabled'}>이전</button><button data-k="nx" ${i<L.length-1?'':'disabled'}>다음</button><button data-k="x">규칙책</button></div></aside>`;
  const q=s=>layer.querySelector(s),lb=q('.lbls');let labels=[],ct;const own=DB.players.filter(p=>p.team===M.us().name),df=DB.players.filter(p=>p.team===DB.teams[M.tm(1)].name);
  const ui={cap:t=>{q('.dcap').textContent=t;q('.dcap').classList.toggle('show',!!t)},end:()=>q('[data-k=re]').classList.add('pulse'),call:(t,o)=>{q('.calls').innerHTML=`<div class="call ${o?'o':'s'}">${esc(t)}</div>`;clearTimeout(ct);ct=setTimeout(()=>{const c=q('.calls');if(c)c.innerHTML=''},1100)},
    label:(c,t,d)=>{const e=document.createElement('div');e.className='lb say';e.textContent=t;lb.append(e);labels.push({e,c,t:d})},spot:(v,t)=>{const e=document.createElement('div');e.className='lb';e.textContent=t;lb.append(e);labels.push({e,v,t:1e9})},clearSpots:()=>{labels.forEach(l=>l.e.remove());labels=[]}};
  if(stage)stage.dispose();stage=new Stage({scene,camera,stadium,light,ui,off:own.slice(0,5),def:df,offU:kitU('h'),defU:{a:DB.teams[M.tm(1)].a,b:DB.teams[M.tm(1)].b,m:M.tm(1),...(hasKit(M.tm(1))?{k:'a'}:{})}});stage.speed=1;demoView();stage.start(z.d);
  stage.frame=dt=>{stage.update(dt*stage.speed);for(const l of labels){l.t-=dt*stage.speed;if(l.t<=0){l.e.remove();continue}if(l.c)l.c.wpos('head',pv).add({x:0,y:.62,z:0});else pv.copy(l.v);pv.project(camera);l.e.style.left=(pv.x*.5+.5)*100+'%';l.e.style.top=(-pv.y*.5+.5)*100+'%'}labels=labels.filter(l=>l.t>0)};
  demoOff=()=>speak('');layer.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;snd.tick();if(k==='re'){b.classList.remove('pulse');stage.start(z.d)}if(k==='slow'){stage.speed=stage.speed===1?.5:1;b.classList.toggle('on',stage.speed<1);b.setAttribute('aria-pressed',stage.speed<1)}if(k==='read')speak(z.t+' '+z.e,true);if(k==='x'){layer.onclick=null;endDemo();mode='home';UI.show('book')}if(k==='pv'||k==='nx'){const n=L[i+(k==='nx'?1:-1)].id;endDemo();G.demo(n)}}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));const busy=v=>document.body.classList.toggle('busy',v);
function confetti(n){const g=new THREE.PlaneGeometry(.07,.045);for(let i=0;i<n;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:['#ff5a5f','#ffd23f','#3ec1d3','#7bd389','#a06cd5'][i%5],side:THREE.DoubleSide}));const a=Math.random()*6.28,v=1+Math.random()*2.2,u=3+Math.random()*3;st2.add(m);fx.push({t:0,d:2.2,f:(k)=>{const t=k*2.2;m.position.set(Math.cos(a)*v*t*.6,1+u*t*.8-4*t*t*.6,Math.sin(a)*v*t*.6);m.rotation.set(t*7+i,t*5,i)},end:()=>m.removeFromParent()})}}
// ---------- 경기
const layer=$('#match');
/** 하던 경기 표시: 페이지가 닫히거나 다시 열려도 바로 이어서 할 수 있게 이 탭과 기기에 적어 둠. 경기를 스스로 마치면 지움 */
const AK='ontu-tball-live',mk={g(){for(const s of [()=>sessionStorage,()=>localStorage])try{const o=JSON.parse(s().getItem(AK));if(o&&o.w)return {...o,tab:s()===sessionStorage}}catch{}return null},s(o){const v=JSON.stringify(o);try{sessionStorage.setItem(AK,v)}catch{}try{localStorage.setItem(AK,v)}catch{}},d(){try{sessionStorage.removeItem(AK)}catch{}try{localStorage.removeItem(AK)}catch{}}};
let live=null;const mark=(k,i)=>{const w=M.me();if(!w)return;live={w,k,i,t:Date.now(),n:live?live.n:0};mk.s(live)};
setInterval(()=>{if(live&&cur&&!document.hidden){live.t=Date.now();mk.s(live)}},4000);
function endCur(){if(cur){live=null;mk.d();cur.m.dispose();cur.ui.destroy();cur=null}document.body.classList.remove('inmatch')}
function begin(cfg,o){homeSet(false);viewSet(null);UI.hide();endCur();document.body.classList.add('inmatch');mode='match';camera.clearViewOffset();usePark(stadium,light,o.park??M.homePark());const ui=makeUI(layer,{canvas,quit:()=>{endCur();mode='home';UI.show(o.back||'home')},...o});
  const m=new Match({db:DB,ui,snd,scene,camera,light,stadium,assist:0,slowPick:S.set.assist===1,ballSk:S.ballSk,cold:0,three:M.three(),low:QL.low,calm:S.set.cine===false||matchMedia('(prefers-reduced-motion:reduce)').matches,...cfg,onEnd:()=>setTimeout(()=>o.end(m,ui),350)});m.rainbow=!!S.on['반짝이 공 꼬리'];ui.bind(m);music('match');cur={m,ui,o};if(G.lv){mark(...G.lv);G.lv=null}window.__m=m;window.__ui=ui;m.start();warmUp(m);try{if(!(history.state&&history.state.g))history.pushState({g:1},'')}catch{}return m}
/** 경기를 열다가 멈추면 아무 반응이 없는 대신 파일을 새로 받아 다시 엶 */
async function fail(e){console.error(e);UI.toast('새 버전을 불러오고 있어요. 잠깐만 기다려 주세요.');try{endCur()}catch{}mode='home';if(!await window.__heal()){UI.show('home');UI.toast('경기를 열지 못했어요. 페이지를 새로고침해 주세요.')}}
function startMatch(){try{return openMatch()}catch(e){fail(e)}}
function openMatch(){let L=M.liveGame();if(!L){const p=M.gamePlan(),use=(G.use||[]).filter(n=>S.items[n]);use.forEach(n=>{S.items[n]--;if(!S.items[n])delete S.items[n]});L=S.season.live={p,use,three:M.three(),cold:M.coldN(),park:M.parkOf(p).i,snap:null}}
  G.lv=['game',0];if(!L.snap)L.us=M.packUs(M.ourPlayers(L.p.n,L.use));G.use=[];M.save();
  const p=L.p,use=L.use,th=M.oppTeam(p.k,S.season.no,p.plus,p.n),as=S.set.assist===1?0:Math.min(2,p.g-1),fresh=!L.snap;const hm=M.parkOf(p).home;if(hasKit(th.uni.m))th.uni={...th.uni,k:hm?'a':'h'};
  const m=begin({us:{name:M.us().name,uni:kitU(hm?'h':'a'),players:M.openUs(L.us)},them:th,innings:p.inn,n:p.n,assist:as,book:M.bookOf(th.ov,S.season.no),lv:th.ov,sn:S.season.no,dz:M.easeD(S.season.no),three:L.three,cold:L.cold??M.coldN(),resume:L.snap,onSave:x=>{if(S.season.live!==L)return;L.snap=x;L.ui=cur?cur.ui.state():L.ui;saveSoon()},perk:{lens:use.includes('돋보기 렌즈'),wind:use.includes('바람개비'),coach:use.includes('감독님 손짓'),calm:use.includes('침착 호루라기')}},
   {names:[M.us().name,th.name],colors:[S.uni[0],th.uni.a],k:p.k,park:L.park,keep:L.snap&&L.ui,cardN:S.set.cards?(p.n===6?2:3):0,back:'season',end:matchEnd});if(fresh&&(use.includes('응원 간식 상자')||M.allLegend(p.n))){m.cheer=50;cur.ui.cheer(m)}}
function matchEnd(m,ui){const p=M.gamePlan(),w=m.winner(),a=m.total(0),b=m.total(1);const se=S.season;delete se.live;se.stat.dp+=m.log.dp;se.stat.hr+=m.log.hr;if(ui.cs[1])(se.okc[p.k]=se.okc[p.k]||[]).push(ui.cs[0]/ui.cs[1]);S.rec[0]+=m.log.rec[0];S.rec[1]+=m.log.rec[1];const no=[p.g,p.of];if(w===0){const was=M.parkOpen(M.tm(p.k));(S.parks=S.parks||{})[M.tm(p.k)]=1;if(!was)G.newPark=PARKS[M.tm(p.k)].n}M.addGame(m,w);const ev=M.record(a,b,w);const r=M.matchReward(w,m.log,ui.cs);music(w===0?'win':'lose');w===0?snd.fanfare(2):snd.good();
  const lob=a===b&&w>=0?`<p>동점이지만 마지막에 베이스에 남은 주자가 더 많은 팀이 이겨요(${m.lob[0]}명 대 ${m.lob[1]}명).</p>`:'';
  const th=m.them.name;ui.sheet(`<div class="pn res"><div class="tag">${no[0]}차전 결과${m.coldEnd?' · 콜드게임':''}</div><h2>${w===0?'이겼어요!':w===1?'잘 싸웠어요':'비겼어요'}</h2><table class="tbl"><thead><tr><th>팀</th>${m.score[0].map((_,i)=>`<th>${i+1}회</th>`).join('')}<th>합계</th></tr></thead><tbody>${[0,1].map(s=>`<tr class="${s?'':'me'}"><td>${esc(s?th:M.us().name)}</td>${m.score[s].map(x=>`<td>${x??(m.coldEnd?'-':0)}</td>`).join('')}<td><b>${m.total(s)}</b></td></tr>`).join('')}</tbody></table>${m.coldEnd?`<p>점수 차가 ${m.cold}점 이상이라 일찍 마쳤어요. ${w===0?'상대도 끝까지 애썼어요. 고마웠다고 인사해요.':'다음 경기에서 다시 도전해요!'}</p>`:''}${lob}
   <div class="vsc rs">${icCrest(M.base())}<b>${a}</b><em>:</em><b>${b}</b>${icCrest(M.tm(p.k))}</div><div class="cmp"><div><small>추천과 같은 수비</small><b>${m.log.rec[0]}/${m.log.rec[1]}</b></div><div><small>심판 문제</small><b>${ui.cs[0]}/${ui.cs[1]}</b></div><div><small>받은 코인${se.no>1?` ${+M.rate(se.no).toFixed(1)}배`:''}</small><b>${r.c}${r.tk?' + 뽑기권':''}</b></div></div>${r.ups.length?`<p>레벨이 오른 선수: ${r.ups.slice(0,10).map(u=>`${esc(u[0])} ${u[1]}`).join(', ')}</p>`:''}${ui.wrong.length?`<div class="fix"><b>다시 볼 규칙</b>${ui.wrong.map(c=>`<p>${esc(c.why)}</p>`).join('')}</div>`:''}${ev.includes('series')?'<p>이 팀과의 연전에서 앞섰어요! 코인 '+M.gameC(M.SERC)+'을 더 받았어요.</p>':''}${G.newPark?`<p>「${esc(G.newPark)}」을 우리 홈구장으로 쓸 수 있게 됐어요!</p>`:''}${ev.includes('regend')?'<p>정규시즌이 끝났어요! 우승팀을 발표할게요.</p>':''}${ev.includes('up')?`<p>이겼어요! 다음은 ${M.POST[se.mode].t}(${M.POST[se.mode].how})예요.</p>`:''}${w===-1&&p.post?'<p>포스트시즌에서 비기면 정규시즌 순위가 높은 팀이 이긴 것으로 해요.</p>':''}<div class="bt"><button data-x="h">처음 화면</button><button data-x="r">기록 보기</button><button class="p" data-x="n">${se.cs===0?'정규시즌 우승 발표':se.mode==='end'?'시상식 보기':p.post?'포스트시즌으로':'시즌으로'}</button></div></div>`);
  G.newPark=null;$('#match .sheet').onclick=e=>{const x=e.target.dataset.x;if(!x)return;endCur();mode='home';if(x==='r')G.rt='game';UI.show(x==='h'?'home':x==='r'?'rec':se.mode==='end'?'end':'season')}}
// ---------- 훈련
const Q=(scene,opts,ans,why)=>({scene,opts,ans,why});
const T7B=[{text:'아웃을 세면서 보세요',auto:{dir:-14,h:-.3,pow:60},quiz:Q('우리 반은 3아웃제예요. 언제 공격과 수비를 바꿀까요?',['모두 한 번씩 치면','아웃이 세 개가 되면','10분이 지나면'],1,'아웃 세 개가 되면 아직 안 친 친구가 있어도 바꿔요.')},{text:'2아웃이라면?',runners:[1],auto:{dir:14,h:-.3,pow:62},quiz:Q('2아웃이에요. 수비가 땅볼을 잡았다면 어디가 가장 좋을까요?',['가장 쉬운 1루','무조건 홈'],0,'한 명만 더 잡으면 끝나요. 가장 쉬운 곳에서 확실하게!')},{text:'남은 주자는 어떻게 될까요?',runners:[2],auto:{dir:-16,h:-.3,pow:60},quiz:Q('세 번째 아웃 때 2루에 주자가 있었어요. 다음 공격에는?',['2루에서 이어서 시작','주자 없이 시작'],1,'3아웃제에서는 남은 주자가 이어지지 않아요.')}];
const TUT=[null,
 {back:'tut',list:[{zone:-22,text:'왼쪽 주황 과녁으로 쳐 보세요'},{zone:20,text:'오른쪽 주황 과녁으로 쳐 보세요'},{zone:0,text:'한가운데 과녁으로 쳐 보세요'}].map(z=>({...z,goal:(m,r)=>r&&!r.k&&Math.abs(m.hitDir-z.zone)<13}))},
 {list:[{text:'티를 치면 어떻게 될까요?',auto:{dir:0,h:1,pow:60},quiz:Q('공 대신 티를 쳤어요. 판정은?',['다시 치기','스트라이크','아웃'],1,'티만 치면 헛스윙과 같아서 스트라이크예요.')},{text:'살짝 대기만 하면?',auto:{dir:5,h:0,pow:8},quiz:Q('배트를 살짝 대기만 했어요(번트). 판정은?',['스트라이크','안타','파울'],0,'티볼에는 번트가 없어요. 끝까지 휘둘러야 해요.')},{text:'선 밖으로 나가면?',auto:{dir:-52,h:.1,pow:70},quiz:Q('타구가 파울선 밖으로 나갔어요. 2스트라이크였다면?',['파울이라 계속 친다','아웃'],1,'파울도 스트라이크예요. 2스트라이크 뒤 파울이면 아웃이에요.')},{text:'너무 오래 기다리면?',auto:{idle:1},quiz:Q("'플레이' 뒤 몇 초 안에 쳐야 할까요?",['5초','10초','30초'],1,"'플레이' 뒤 10초를 넘기면 스트라이크예요.")},{text:'심판보다 먼저 치면?',auto:{dir:10,h:.1,pow:70,early:true},quiz:Q("'플레이'를 외치기 전에 쳐서 멀리 갔어요. 판정은?",['안타','스트라이크, 진루 무효','아웃'],1,'선언 전에 친 공은 스트라이크이고 나간 것도 무효예요.')}]},
 {list:[{text:'타자가 1루까지 달리는 모습을 보세요',auto:{dir:30,h:.05,pow:85},quiz:Q('1루를 밟은 뒤 곧장 지나쳐 달려도 될까요?',['된다','안 된다'],0,'1루는 지나쳐 달려도 괜찮아요(오버런). 2루로 가려는 몸짓을 하면 태그 아웃될 수 있어요.')},{text:'직접 쳐서 1루에 살아 보세요',goal:(m,r)=>r&&!r.k&&!r.brOut},{text:'한 번 더! 주자가 있을 때 「더 가기」를 눌러 보세요',runners:[1],goal:(m,r)=>r&&!r.k&&!r.brOut,quiz:Q('치고 나서 배트는 어떻게 해야 할까요?',['멀리 던진다','들고 뛴다','제자리에 살짝 놓는다'],2,'배트를 던지면 친구가 다쳐요. 티 옆에 살짝 놓고 뛰어요.')}]},
 {def:1,list:[{text:'주자가 없어요. 1루를 눌러 타자를 잡아 보세요',dir:-16,h:-.32,pow:62,sure:1},{text:'1루 주자가 꼭 뛰어야 해요. 2루부터 눌러 보세요',runners:[1],dir:-10,h:-.32,pow:70,sure:1},{text:'2루 주자는 밀리지 않아요. 어디가 좋을까요?',runners:[2],dir:14,h:-.32,pow:66,sure:1}].map(x=>({...x,goal:(m,r)=>r&&r.outs>0}))},
 {def:1,list:[{text:'뜬공을 잡으면 바로 아웃! 1루 주자는 돌아가야 해요',runners:[1],dir:-4,h:.72,pow:66,sure:1,goal:(m,r)=>r&&r.outs>0,quiz:Q('뜬공이 잡혔을 때 미리 뛰던 주자는?',['그대로 다음 루로','원래 베이스로 돌아간다','아웃'],1,'주자는 원래 베이스로 돌아가야(귀루) 해요. 늦으면 그 베이스에 공이 먼저 와서 아웃돼요.')},{text:'깊은 뜬공과 3루 주자! 홈을 지켜보세요',runners:[3],dir:16,h:.62,pow:88,sure:1,goal:()=>true,quiz:Q('뜬공이 잡힌 뒤 3루 주자가 홈으로 뛸 수 있을까요?',['뛸 수 없다','베이스를 다시 밟고 뛸 수 있다'],1,'공이 잡힌 순간 베이스를 밟고 있었다면 출발할 수 있어요(태그업).')}]},
 {list:[{text:'아웃이 세 개여도 계속!',auto:{dir:24,h:.1,pow:80},quiz:Q('아웃이 세 개 나왔어요. 티볼의 이닝은?',['바로 끝난다','모든 타자가 칠 때까지 계속된다'],1,'티볼은 전원타격제라서 모두가 한 번씩 치면 공격이 끝나요.')},{text:'마지막 타자가 1루에서 아웃되면?',runners:[3],last:true,auto:{dir:-16,h:-.3,pow:60},quiz:Q('마지막 타자가 1루 전에 아웃됐어요. 그사이 홈에 들어온 주자는?',['득점 인정','득점 무효'],1,'마지막 타자가 1루 전에 아웃되면 그 타구의 진루와 득점은 모두 무효예요.')},{text:'남은 주자는 어떻게 될까요?',runners:[1,2],auto:{dir:18,h:.12,pow:80},quiz:Q('공격이 끝날 때 2루에 주자가 있었어요. 다음 이닝에는?',['주자 없이 시작','2루 주자가 그대로 이어서 시작'],1,'잔루인정제예요. 남은 주자는 다음 이닝에 같은 자리에서 시작해요.')}]},null];
function tutDone(i,extra=''){const id=DB.tut[i][0],f=!S.tut[id];if(i===7)S.tutDone=1;S.tut[id]=1;if(f)S.coins+=100;M.save();snd.fanfare(2);return `<div class="pn sm"><div class="tag">훈련 ${i+1} 완료</div><h2>${esc(M.tutInfo(i)[1])}</h2><p>${extra||'배운 것: '+esc(M.tutInfo(i)[2])+'.'}${f?' 코인 100을 받았어요.':''}</p><div class="bt"><button data-x="l">훈련 목록</button>${i<7?`<button class="p" data-x="n">다음 훈련</button>`:`<button class="p" data-x="s">시즌 시작</button>`}</div></div>`}
function afterTut(i,x){endCur();stopTour();mode='home';if(x==='n')startTut(i+1);else if(x==='s'){S.tutDone=1;if(!S.season)M.newSeason();UI.show('season')}else UI.show('tut')}
function startTut(i){if(i===0)return startTour();G.lv=['tut',i];const six=i===7,c=TUT[i],n=six?6:10;const th=M.oppTeam(1,1,six?8:0,n);if(!six)th.players.forEach(p=>p.st=p.st.map((v,j)=>i===6?90:j===3&&i===4?22:v));
  const list=c&&(i===6&&M.three()?T7B:c.list).map(x=>({...x}));begin({us:{name:M.us().name,uni:kitU('h'),players:M.ourPlayers(n).map(p=>({...p,st:p.st.map(v=>v+(i===3?14:4))}))},them:th,innings:1,n,book:i===6?1:.5,lv:30,...(list?{scenario:list,startHalf:c.def?1:0,noRec:!c.def}:{})},
   {names:[M.us().name,six?'감독님 팀':'연습 상대'],colors:[S.uni[0],th.uni.a],k:1,cardN:six?1:0,tut:list?'훈련 '+(i+1):'',back:'tut',end:(m,ui)=>{ui.sheet(tutDone(i,six?`${m.total(0)} : ${m.total(1)}. 끝까지 해냈어요!`:''));$('#match .sheet').onclick=e=>{const x=e.target.dataset.x;if(x)afterTut(i,x)}}})}
function stopTour(){if(tour){tour.c.forEach(c=>c.dispose());tour=null}layer.innerHTML='';layer.className='';document.body.classList.remove('inmatch')}
function startTour(){homeSet(false);viewSet(null);UI.hide();endCur();mode='tour';document.body.classList.add('inmatch');layer.className='tourm';
  const names=Object.keys(POS10);tour={c:names.map((k,i)=>{const p=P[S.line[i].n],c=new Character(p,kitU('h'));c.prop({glove:true});c.at(POS10[k][0],POS10[k][1]);c.face2(-POS10[k][0],-POS10[k][1]);c.play('ready',{at:i*.1});scene.add(c.g);return c}),names,step:0,ask:names.slice().sort(()=>Math.random()-.5)};
  layer.innerHTML=`<div class="stepbar show"></div><div class="tools"><button class="tb" id="tq">그만두기</button></div>${[1,2,3,4].map(k=>`<button class="base show" data-b="${k}"><b>?</b></button>`).join('')}${names.map((n,i)=>`<button class="spot" data-i="${i}" hidden><b>?</b></button>`).join('')}<div class="toasts"></div><div class="sheet"></div>`;
  const bar=layer.querySelector('.stepbar'),B=[...layer.querySelectorAll('.base')],Sx=[...layer.querySelectorAll('.spot')];let k=1,j=0;const N=['','1루','2루','3루','홈'];const say=h=>bar.innerHTML=h;$('#tq').onclick=()=>afterTut(0,'l');
  const ask=()=>{if(k<=4)say(`<b>주자가 도는 차례</b> ${N[k]} 베이스를 눌러 보세요`);else if(j<5)say(`<b>자리 찾기 ${j+1}/5</b> ${tour.ask[j]}는 어디에 설까요?`);else{const c=Q('하얀 원은 무엇일까요?',['응원하는 곳','안전을 위해 비워 두는 타자 서클','다음 타자가 앉는 곳'],1,'홈에서 반지름 3m인 타자 서클이에요. 타자가 칠 때는 아무도 들어가지 않아요.');const sh=layer.querySelector('.sheet');sh.className='sheet show';sh.innerHTML=`<div class="pn card"><div class="tag">안전 확인</div><h2>${c.scene}</h2><div class="ops">${c.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div></div>`;sh.onclick=e=>{const b=e.target.closest('[data-i]');if(b){const ok=+b.dataset.i===c.ans;ok?snd.good():snd.bad();if(ok){sh.innerHTML=tutDone(0,c.why);sh.onclick=e=>{const x=e.target.dataset.x;if(x)afterTut(0,x)}}else{b.classList.add('no');b.disabled=true}}}}};
  B.forEach(b=>b.onclick=()=>{const v=+b.dataset.b;if(v===k){snd.good();b.querySelector('b').textContent=N[k];b.classList.add('sel');k++;if(k>4)setTimeout(()=>{B.forEach(x=>x.hidden=true);Sx.forEach(x=>x.hidden=false);ask()},700);ask()}else{snd.bad();say(`<b>오른쪽부터 시계 반대 방향</b> ${N[k]}를 다시 찾아보세요`)}});
  Sx.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(names[i]===tour.ask[j]){snd.good();b.querySelector('b').textContent=names[i];b.classList.add('ok');tour.c[i].play('cheer',{force:true});j++;ask()}else{snd.bad();b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500)}});ask();tour.B=B;tour.Sx=Sx}
const pv=new THREE.Vector3();const proj=(x,z,y=0)=>{pv.set(x,y,z).project(camera);return [(pv.x*.5+.5)*100,(-pv.y*.5+.5)*100]};
// ---------- 화면 크기와 반복
/** 등급이 바뀌면: 그림자, 재질, 관중, 풀잎, 선명도를 한 번에 바꿈 */
function applyTier(){const v=QL.v;R.shadowMap.enabled=!!v.sh;light.shadow(v.sh);if(!cur&&stadium.stale())usePark(stadium,light,stadium.ix);stadium.quality();QX.lite(st2,!!v.lite);QX.lite(psc,!!v.lite);for(const q of [scene,st2])q.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=true;for(const k of ['map','normalMap'])if(m[k]&&m[k].anisotropy!==v.ani&&m[k].image){m[k].anisotropy=v.ani;if(m[k].version)m[k].needsUpdate=true}})});if(cur)cur.m.low=QL.low;size()}
QL.on.push(applyTier);
function size(){fitBg();homePos();const w=innerWidth,h=innerHeight;R.setPixelRatio(QX.ratio(w,h));R.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();cam2.aspect=w/h;const wide=WD();if(G.ctr&&wide)cam2.setViewOffset(w,h,0,h*.02,w,h);else if(G.ctr)cam2.setViewOffset(w,h,0,h*.14,w,h);else if(wide)cam2.setViewOffset(w,h,-w*.2,0,w,h);else cam2.setViewOffset(w,h,0,h*.22,w,h);cam2.updateProjectionMatrix();if(mode==='demo')demoView();if(mode==='park')parkView()}
const FS=window.__fs=autoFull(()=>S.set.full!==false);addEventListener('resize',size);addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);
document.addEventListener('visibilitychange',()=>{last=performance.now()});
let last=performance.now(),T=0;
let raw=0,bq=0;const busyQ=()=>{const k=mode+(cur?1:0);if(k!==busyQ.k){busyQ.k=k;bq=performance.now()+1500}return performance.now()<bq||queue.length>0||mode==='studio'};
// 화면 간격이 들쭉날쭉해도 움직임이 고르게 보이도록 다듬음. 쌓인 차이는 조금씩 되돌림
let sm=1/60,owe=0;
let bad=0;
export function frame(now){raw=(now-last)/1000;last=now;let dt=Math.min(.1,raw);if(raw<.07){sm+=(raw-sm)*.08;if(Math.abs(raw-sm)<sm*.6){owe+=raw-sm;const p=Math.max(-.0012,Math.min(.0012,owe*.15));owe-=p;dt=sm+p}else owe=0}else owe=0;if(lost)return;
  // 한 장면에서 오류가 나도 멈추거나 튕기지 않음. 계속되면 이 타석 처음으로 되돌려 이어 감
  try{tick(dt);bad=0}catch(e){console.error(e);if(++bad===12){bad=0;const L=live&&live.k==='game'&&M.liveGame();try{if(L&&(live.r=(live.r||0)+1)<4){const r=live.r;startMatch();if(live)live.r=r;UI.toast('잠깐 문제가 있어서 이 타석부터 다시 해요.')}else{endCur();mode='home';UI.show('home')}}catch(x){console.error(x);again('err')}}}}
/** 화면(그래픽)을 다시 준비해야 할 때: 저장하고 새로 연 뒤 이어서 하게 함. 짧은 사이에 되풀이되면 화질을 낮춤 */
let lost=0;function again(why){if(lost)return;lost=1;M.save();if(live){live.t=Date.now();live.n=(live.n||0)+1;mk.s(live)}let c=0;try{const o=JSON.parse(sessionStorage.getItem(AK+'-n')||'{}');c=Date.now()-(o.t||0)<180000?(o.c||0)+1:1;sessionStorage.setItem(AK+'-n',JSON.stringify({c,t:Date.now()}))}catch{}
  const d=document.createElement('div');d.className='relo';d.innerHTML='<b>화면을 다시 준비하고 있어요</b><span>경기는 저장했어요. 곧 이어서 할 수 있어요.</span>';document.body.append(d);
  if(why==='gl'&&S.set.q!==0){try{QL.auto=true;QL.max=Math.max(0,QL.t-1);QL.t=QL.max;QX.keep()}catch{}}
  const btn=()=>{d.querySelector('span').innerHTML='<button class="p">다시 열기</button>';d.querySelector('button').onclick=()=>location.reload()};if(c>3)btn();else{setTimeout(()=>location.reload(),900);setTimeout(btn,6000)}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();again('gl')});
/** 경기를 시작하기 전에 숨어 있는 것까지 아주 작게 한 번 그려 둠: 경기 중에 처음 나올 때 멈칫하지 않게 */
function warmUp(m){if(window.__nr)return;const H=[],C=[];m.g.traverse(o=>{if(!o.visible){H.push(o);o.visible=true}if(o.frustumCulled&&(o.isMesh||o.isSprite)){C.push(o);o.frustumCulled=false}});for(const t of fxTex())R.initTexture(t);const L=[...m.team[0],...m.team[1]].map(q=>q.c).concat(m.ump);
  const v=R.getViewport(new THREE.Vector4()),a=R.shadowMap.autoUpdate;R.setScissorTest(true);R.setViewport(0,0,8,8);R.setScissor(0,0,8,8);R.toneMappingExposure=QX.lookOf(stadium.ix??0);try{for(const k of QL.v.near?[1,0]:[1]){for(const c of L)c.lod(k);R.shadowMap.autoUpdate=k===1;R.render(scene,camera)}}finally{R.setScissorTest(false);R.setViewport(v);R.shadowMap.autoUpdate=a;for(const o of H)o.visible=false;for(const o of C)o.frustumCulled=true}}
let svT=0;const saveSoon=()=>{if(svT)return;const f=()=>{svT=0;M.save()};svT=window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,400)};
addEventListener('pagehide',()=>{if(svT)M.save()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&svT)M.save()});
let shF=0;const draw=(s,c)=>{if(window.__nr)return;const v=QL.v;R.toneMappingExposure=s===scene&&!homeArt?QX.lookOf(stadium.ix??0):QX.lookOf(-1);if(v.se>1&&mode==='match'){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=++shF%v.se===0}else R.shadowMap.autoUpdate=true;R.render(s,c)};
function tick(dt){T+=dt;enhTick(dt);for(const f of fx){f.t+=dt;f.f(Math.min(1,f.t/f.d));if(f.t>=f.d&&f.end)f.end()}fx=fx.filter(f=>f.t<f.d);
  if(mode!=='studio')setArt(artHome());
  if(mode==='match'&&cur){cur.m.update(dt);if(!cur)return;cur.ui.frame(cur.m);draw(scene,camera)}
  else if(mode==='studio'&&rou)rouTick(dt);
  else if(mode==='studio'){gradeTick(dt);if(view){view.update(dt);if(G.pt>0){G.pt-=dt;if(G.pt<=0&&view){view.prop({});view.play('idle',{fade:.25})}}if(G.sc==='player'&&!drag)view.g.rotation.y+=dt*.12}cam2.position.set(0,1.15,WD()?5.2:7.2);cam2.lookAt(0,.78,0);if(G.pop>0&&view){G.pop=Math.max(0,G.pop-dt*1.5);const k=1-G.pop,e=1+2.7*(k-1)**3+1.7*(k-1)**2;view.g.scale.setScalar(Math.max(.05,e));view.g.rotation.y=(1-k)*(1-k)*6.28}if(G.sc==='enh'){enL+=(enF-enL)*Math.min(1,dt*3);enS=Math.max(0,enS-dt);const z=1-.20*enL,j=enL*.012+enS*.2;cam2.position.z*=z;cam2.position.x+=(Math.random()-.5)*j;cam2.position.y+=(Math.random()-.5)*j;if(view&&enL>.02)view.g.scale.setScalar(1+Math.sin(T*18)*.012*enL)}draw(st2,cam2)}
  else if(mode==='park'){pT+=dt;const s=Math.sin(pT*.16),c=Math.cos(pT*.11);if(pV==='sky'){camera.position.set(s*26,15+c*3,17);camera.lookAt(-s*5,5,-44)}else if(pV==='bat'){camera.position.set(s*.6,1.75,3.2);camera.lookAt(s*20,5.5,-46)}else{camera.position.set(s*15,7.5+c*1.5,-20);camera.lookAt(s*34,8.5,-66)}const f=WD()?52:66;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}light.focus(0,-20,44);stadium.crowd.update(dt);draw(scene,camera)}
  else if(mode==='cer'&&cer){cer.update(dt);cer.view(camera,innerWidth,innerHeight);draw(scene,camera)}
  else if(mode==='demo'&&stage){stage.frame(dt);draw(scene,camera)}
  else if(mode==='tour'&&tour){camera.position.set(0,23,16);camera.lookAt(0,0,-14.5);if(camera.fov!==46){camera.fov=46;camera.updateProjectionMatrix()}light.focus(0,-14,34);tour.c.forEach(c=>c.update(dt));tour.B.forEach(b=>{const p=proj(...BASE[b.dataset.b]);b.style.left=p[0]+'%';b.style.top=p[1]+'%'});tour.Sx.forEach((b,i)=>{const p=proj(...POS10[tour.names[i]],1.7);b.style.left=p[0]+'%';b.style.top=p[1]+'%'});stadium.crowd.update(dt);draw(scene,camera)}
  else if(homeArt){homeC.forEach(c=>c.update(dt));artCam();light.focus(0,1.5,9);draw(scene,camera)}
  else{homeC.forEach(c=>c.update(dt));if(camera.view&&camera.view.enabled){camera.clearViewOffset();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}const n=WD();const s=Math.sin(T*.12);camera.position.set(-1.9+s*.5,1.5,n?4.6:7.5);camera.lookAt(n?-1.5+s*.2:.6,n?1.35:.2,-6);if(camera.fov!==34){camera.fov=34;camera.updateProjectionMatrix()}light.focus(0,-4,9);stadium.crowd.update(dt);deco.children.forEach(o=>{if(o.userData.flag!==undefined)o.rotation.y=Math.sin(T*3+o.userData.flag)*.25});draw(scene,camera)}
  drainPics();
  if(!window.__stop&&QX.watch(raw,busyQ(),mode==='match'&&!!cur&&(cur.m.phase==='live'||cur.m.phase==='swing'||cur.m.phase==='aim'&&cur.m.playCalled)))size()}
let drag=null;canvas.addEventListener('pointerdown',e=>{if(mode==='studio'&&view)drag=e.clientX});addEventListener('pointermove',e=>{if(drag!==null&&view){view.g.rotation.y+=(e.clientX-drag)*.012;drag=e.clientX}});addEventListener('pointerup',()=>drag=null);
UI.init(G);size();applyTier();setDeco();
// 처음 켠 기기: 경기 화면을 몇 장 그려 보고 등급을 바로잡음
if(QL.auto&&!SAVED&&!window.__stop){camera.position.set(0,3,8);camera.lookAt(0,1,-20);camera.fov=40;camera.updateProjectionMatrix();homeArt=false;for(let k=0;k<3;k++){const ms=QX.bench(R,()=>draw(scene,camera))*1.7;if(ms>1000/QL.v.fps*1.25&&QL.t>0){QL.max=QL.t-1;QX.setTier(QL.t-1,'bench')}else{if(ms<5&&QL.t<QL.max&&k===0)QX.setTier(QL.t+1,'bench');else break}}homeArt=null;QX.keep()}
/** 놀이 중에 글자 선택·복사 메뉴·그림 끌기·화면 확대가 끼어들지 않게 막음. 이름을 쓰는 칸은 그대로 */
const typing=e=>{const t=e.target;return !!(t&&t.closest&&t.closest('input,textarea,[contenteditable],.ccode'))};
for(const n of ['contextmenu','selectstart','dragstart','copy','cut','paste','gesturestart','gesturechange'])document.addEventListener(n,e=>{if(!typing(e))e.preventDefault()},{passive:false});
document.addEventListener('drop',e=>e.preventDefault());document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('dblclick',e=>{if(!typing(e))e.preventDefault()});
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&/^[acxvsp]$/i.test(e.key)&&!typing(e)&&document.body.classList.contains('inmatch'))e.preventDefault()});
/** 경기 중에 페이지가 다시 열렸으면 로그인 화면 대신 이어 하기를 먼저 물어봄. 같은 탭은 두 시간, 다른 탭은 십 분 안에만 */
async function back(){const o=mk.g();if(!o||Date.now()-o.t>(o.tab?72e5:6e5)){return}const w=M.last();if(!w||w.sc!==o.w.sc||w.nk!==o.w.nk)return mk.d();M.login(o.w.sc,o.w.nk);G.signIn();const ok=o.k==='tut'||!!M.liveGame();mk.d();UI.show('home');if(!ok)return UI.bonus();
  const y=await UI.dialog(`<div class="pn sm"><div class="tag">${o.k==='tut'?'훈련 '+(o.i+1):'하던 경기'}</div><h2>이어서 할까요?</h2><p>${o.w.nk.replace(/[<>&]/g,'')}님, ${o.k==='tut'?'하던 훈련을 처음부터 다시 할 수 있어요.':'마지막 타석부터 그대로 이어져요.'}</p><div class="bt"><button data-x="">나중에</button><button class="p" data-x="y">이어서 하기</button></div></div>`);
  if(y==='y'){live={n:o.n||0};unlock();o.k==='tut'?startTut(o.i):startMatch()}else UI.bonus()}
// 경기 중에 화면을 옆으로 밀거나 뒤로 가기를 눌러도 게임 밖으로 나가지 않음
addEventListener('popstate',()=>{if(cur){try{history.pushState({g:1},'')}catch{}UI.toast('경기를 그만두려면 「멈춤」을 눌러요.')}});
const boot=()=>{UI.show('home');$('#load').remove();if(!window.__stop||window.__back)back();window.__g={G,park:i=>usePark(stadium,light,i),scene,camera,R,UI,M,tick,get cur(){return cur},shoot};if(!window.__stop){const l=n=>{requestAnimationFrame(l);frame(n)};requestAnimationFrame(l)}window.__ready=1};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({}));if(hot&&hot.ready)hot.ready(boot);else boot();
