// 실제 치수(1칸=1m)로 만든 학교 티볼 경기장
import {kidGeo,kidMat,kidShader} from './kids.js';
import {dugout} from './yard.js';
import {Bag,vc} from './detail.js';
import * as THREE from 'three';
import {Q as QL,lite} from './quality.js';
// 관중석 줄: 바닥 높이, 담장에서 떨어진 거리, 통로 자리
export const ROWY=k=>.80+k*.52,ROWD=k=>1.9+k*1.05,AISLE=[-.62,-.37,-.12,.12,.37,.62];
export const D=14/Math.SQRT2;                         // 베이스 간격 14m
export const BASE=[[0,0],[D,-D],[0,-2*D],[-D,-D],[0,0]];
/** 담장 1.2m 위에 그물까지 더한 높이. 이보다 높이 넘어가야 홈런 */
export const NETH=1.5;
export const wallR=t=>40+8*Math.max(0,Math.cos(2*t))**1.3; // 좌우 40m, 중앙 48m
export const SEATS=[];{const q=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(19);for(let k=0;k<4;k++){const d=ROWD(k)+.60;let j=0;for(let t=-.745;t<.745;){const R=wallR(Math.max(-.785,Math.min(.785,t)))+d;if(!AISLE.some(a=>Math.abs(a-t)*R<.86))SEATS.push({t,k,d,j,x:Math.sin(t)*R,y:ROWY(k),z:-Math.cos(t)*R,used:q()<.66});t+=.575/R;j++}}}
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const speck=(x,w,h,n,cols,a,s)=>{for(let i=0;i<n;i++){x.globalAlpha=a*(.4+rnd()*.6);x.fillStyle=cols[rnd()*cols.length|0];const q=s*(.5+rnd());x.fillRect(rnd()*w,rnd()*h,q,q*(1+rnd()*2))}x.globalAlpha=1};
// ---------- 실사 재질: 색, 요철(normal), 거칠기(roughness) 그림
const TL=new THREE.TextureLoader(),URLB=new URL('../tex/',import.meta.url).href;export const texReady=[];
const TB=new Map();
export function T(n,srgb,rep){const k=n+(srgb?'s':'');let b=TB.get(k);if(!b){b={t:null,ok:false,L:new Set()};TB.set(k,b);texReady.push(new Promise(ok=>{b.t=TL.load(URLB+n+'.jpg',()=>{b.ok=true;b.L.forEach(t=>t.needsUpdate=true);b.L.clear();ok()},undefined,ok)}));if(srgb)b.t.colorSpace=THREE.SRGBColorSpace}
  const t=b.t.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.userData={shared:true};if(rep)t.repeat.set(...rep);if(b.ok)t.needsUpdate=true;else{t.version=0;b.L.add(t)}return t}
export const pbr=(n,rep,o={})=>new THREE.MeshStandardMaterial({map:T(n+'_c',true,rep),normalMap:T(n+'_n',false,rep),roughness:.92,...o});
/** 운동장 바닥: 잔디·흙·분필을 거리 계산으로 섞는 PBR 셰이더 (단위 m) */
function groundMat(low){const m=new THREE.MeshStandardMaterial({roughness:1});const U={gC:T('grass_c',true),gN:T('grass_n'),gR:T('grass_r'),dC:T('dirt_c',true),dN:T('dirt_n'),dR:T('dirt_r')};const Q=m.userData.u={tG:{value:new THREE.Color(1,1,1)},tD:{value:new THREE.Color(1,1,1)},pat:{value:0},allD:{value:0},trk:{value:1}};
  m.onBeforeCompile=q=>{for(const k in U)q.uniforms[k]={value:U[k]};Object.assign(q.uniforms,Q);
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vW;uniform sampler2D gC,gN,gR,dC,dN,dR;uniform vec3 tG,tD;uniform float pat,allD,trk;
      float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){return n1(p)*.5+n1(p*2.13+7.)*.3+n1(p*4.7+3.)*.2;}
      float sg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
      float D0=${D.toFixed(4)};
      float wallD(vec2 p){float t=atan(p.x,-p.y);return 40.+8.*pow(max(0.,cos(2.*clamp(t,-.785,.785))),1.3);}
      // 흙이면 음수
      float dirtD(vec2 p){float j=(fb(p*1.6)-.5)*.42+(n1(p*9.)-.5)*.10;float a=abs(p.x);
        float fan=max(length(p-vec2(0.,-11.2))-13.7,(a+p.y-1.3)*.7071);fan=min(fan,sg(vec2(a,p.y),vec2(0.),vec2(D0+1.2,-D0-1.2))-1.25);
        float dia=(a+abs(p.y+D0)-(D0-1.75))*.7071+allD*60.;float bs=min(length(vec2(a,p.y)-vec2(D0,-D0))-2.5,length(p-vec2(0.,-2.*D0))-2.5);
        float d=max(fan,-dia-.0);d=min(d,max(bs,(a+p.y-1.3)*.7071));d=min(d,length(p)-3.35);
        float R=length(p);if(p.y<0.&&a<-p.y+3.)if(trk>.5)d=min(d,abs(R-(wallD(p)-1.15))-1.25);return d+j;}
      float gDirt,gChalk;vec3 gT;float gMac;`)
     .replace('#include <map_fragment>',`vec2 P=vW.xz;float cd=length(vW-cameraPosition);
      float dd=dirtD(P);float aa=max(.05,fwidth(dd));gDirt=1.-smoothstep(-.10-aa,.10+aa,dd+(texture2D(gR,P*.41).r-.75)*.5);
      float far=smoothstep(14.,46.,cd);vec2 u1=P*.42,u2=mat2(.80,-.60,.60,.80)*P*.137;
      vec3 g=mix(texture2D(gC,u1).rgb,texture2D(gC,u2).rgb,.32+.40*far);
      // 깎은 줄: 외야는 둥글게, 내야는 비스듬히
      float R=length(P),st;float inn=step(R,24.);float s0=sin(R*.766),s1=sin(P.x*.80),s2=sin((P.x+P.y)*.62)*sin((P.x-P.y)*.62)*2.2,s3=sin(atan(P.x,-P.y)*26.),s4=sin((P.x-P.y)*.70),s5=sin(length(P-vec2(0.,-34.))*1.05);
      st=pat<.5?s0:pat<1.5?s1:pat<2.5?s2:pat<3.5?s3:pat<4.5?s4:s5;st=mix(st,sin((P.x-P.y)*1.12),inn*step(abs(P.x),D0));st=smoothstep(-.25,.25,st)*2.-1.;
      gMac=fb(P*.16)*.6+fb(P*.045+9.)*.4;float ed=smoothstep(1.4,0.,dd);
      g*=mix(vec3(.86,.93,.80),vec3(1.22,1.16,1.02),gMac)*(1.+st*.105);g=mix(g,g*vec3(1.16,1.0,.74),ed*.45*(1.-gDirt));g*=1.42*tG;
      vec2 v1=P*.36,v2=mat2(.6,.8,-.8,.6)*P*.11;vec3 dc=mix(texture2D(dC,v1).rgb,texture2D(dC,v2).rgb,.34+.3*far);
      float wear=smoothstep(3.1,.4,min(length(P-vec2(-.7,.8)),min(length(P-vec2(D0,-D0)),min(length(P-vec2(-D0,-D0)),length(P-vec2(0.,-2.*D0))))));
      dc*=mix(vec3(.90,.88,.86),vec3(1.10,1.08,1.05),fb(P*.33+4.))*(1.-.13*wear*(.5+n1(P*3.)));dc*=1.10*tD;
      vec3 col=mix(g,dc,gDirt);
      // 분필: 가루가 군데군데 벗겨짐
      float cl=abs(length(P)-3.)-.045;if(P.y<.1&&abs(P.x)>2.05&&length(P)<42.)cl=min(cl,abs(abs(P.x)+P.y)*.7071-.05);
      float cw=max(.012,fwidth(cl));gChalk=(1.-smoothstep(-cw,cw,cl+(n1(P*38.)-.5)*.030))*(.80+.20*n1(P*17.));gChalk*=.72+.28*smoothstep(.2,.55,fb(P*2.6));
      col=mix(col,vec3(.93,.93,.90),gChalk);diffuseColor.rgb*=col;`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(mix(texture2D(gR,u1).r*.98,.95,far),texture2D(dR,v1).r,gDirt);roughnessFactor=mix(roughnessFactor,.96,gChalk);`)
     .replace('#include <normal_fragment_maps>',`vec3 na=mix(texture2D(gN,vW.xz*.42).xyz,texture2D(dN,vW.xz*.36).xyz,gDirt)*2.-1.;float ns=mix(mix(.95,.55,gDirt),.10,smoothstep(8.,42.,length(vW-cameraPosition)));ns*=1.-gChalk*.6;
      vec3 nw=normalize(vec3(na.x*ns,1.,-na.y*ns));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);`)};
  return m}
export function buildStadium(scene,low){
  const G=new THREE.Group();scene.add(G);
  const add=(geo,m,p=[0,0,0],r=[0,0,0],sh=false)=>{const x=new THREE.Mesh(geo,m);x.position.set(...p);x.rotation.set(...r);x.castShadow=sh;x.receiveShadow=true;G.add(x);return x};
  const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.95,...o});
  // 하늘
  const SU={top:{value:new THREE.Color('#4d99e6')},hor:{value:new THREE.Color('#ccE8fa')},cc:{value:new THREE.Color('#ffffff')},ca:{value:.9},sd:{value:new THREE.Vector3(-.46,.82,.33)},sc:{value:new THREE.Color('#fff3d0')},sg:{value:.35},au:{value:0},star:{value:0},tm:{value:0},co:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(300,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SU,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p;uniform vec3 top,hor,cc,sd,sc;uniform float ca,sg,au,star,tm,co;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(d,normalize(sd)),0.);c+=sc*(pow(s,6.)*.35+pow(s,60.)*.8)*sg;
   if(star>0.){vec2 g=d.xz/(d.y+.35)*130.,gi=floor(g);float sp=smoothstep(.34,.05,length(fract(g)-.5));c+=vec3(step(.975,h(gi))*sp*star*smoothstep(.12,.45,y)*h(gi+3.));}
   if(au>0.){float az=atan(d.x,-d.z);vec3 A=vec3(0.);for(int k=0;k<3;k++){float f=float(k);float w=n(vec2(az*(1.6+f*.7)+tm*.03*(1.+f)+f*7.,f*3.))*.30+.10*sin(az*3.+f*2.+tm*.12);float b=.16+f*.10+w;float up=y-b;float ray=.55+.45*n(vec2(az*(26.+f*9.)+tm*.25,f));float cu=smoothstep(-.012,.012,up)*exp(-max(up,0.)*(7.-f))*ray;A+=mix(vec3(.12,.95,.52),vec3(.50,.32,.98),clamp(up*3.4,0.,1.))*cu*(.62-.12*f);}c+=A*au*smoothstep(1.7,.9,abs(az));}
   vec2 q=d.xz/(d.y+.18)*(1.3+fract(co*.37)*.7)+tm*.006+vec2(co*3.7,co*1.9);float f=n(q)*.55+n(q*2.1)*.28+n(q*4.3)*.17;c=mix(c,cc,smoothstep(.52,.80,f)*smoothstep(.02,.22,d.y)*ca);gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));sky.frustumCulled=false;G.add(sky);
  // 바닥 전체
  const gm=groundMat(low);gm.userData.nolite=true;const lawn=add(new THREE.CircleGeometry(150,64),gm,[0,0,0],[-Math.PI/2,0,0]);
  let tuft=null;
  // 가까이 보이는 풀잎
  {const bl=[],bc=[];for(let k=0;k<4;k++){const a=k*1.7+.3,x=Math.cos(a)*.022,z=Math.sin(a)*.022,w=.0055,lx=Math.cos(a+.6)*.028,lz=Math.sin(a+.6)*.028;bl.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,.05+.018*(k%3),z+lz);bc.push(.56,.70,.42,.56,.70,.42,.95,1.05,.72)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bl,3));g.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(bl.map((_,i)=>i%3===1?1:0),3));
   const n=11000,im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:'#7fc45a',vertexColors:true,roughness:.85,side:THREE.DoubleSide}),n),o=new THREE.Object3D(),C=new THREE.Color();let k=0,tr=0;
   while(k<n&&tr++<90000){const near=rnd()<.55,x=(rnd()*2-1)*(near?9:20),z=near?-3.3-rnd()*9:6-rnd()*26,a=Math.abs(x),R=Math.hypot(x,z);const inD=a+Math.abs(z+D)<D-2.3,foul=a+z>1.9&&R>4.1&&!(Math.abs(a+z)<2.6);if(!(inD||foul))continue;o.position.set(x,0,z);o.rotation.y=rnd()*6.3;const s=.7+rnd()*.7;o.scale.set(s,s*(.7+rnd()*.7),s);o.updateMatrix();im.setMatrixAt(k,o.matrix);im.setColorAt(k++,C.setHSL(.25+rnd()*.05,.45+rnd()*.2,.50+rnd()*.16))}im.count=k;im.userData.n=k;im.receiveShadow=true;G.add(im);tuft=im}
  const shape=(pts)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));return s};
  // 베이스와 홈
  const rubber=std('#f4f3ec',{roughness:.55,normalMap:T('conc_n',false,[.6,.6]),normalScale:new THREE.Vector2(.5,.5)});const bs=[];
  for(let i=1;i<4;i++){const b=add(new THREE.BoxGeometry(.42,.085,.42),rubber,[BASE[i][0],.045,BASE[i][1]],[0,Math.PI/4,0],true);bs.push(b)}
  add(new THREE.ShapeGeometry(shape([[-.215,-.215],[.215,-.215],[.215,0],[0,.215],[-.215,0]])),rubber,[0,.026,0],[-Math.PI/2,0,0]);
  // 담장
  const pc=document.createElement('canvas');pc.width=2048;pc.height=128;const pad=new THREE.CanvasTexture(pc);pad.colorSpace=THREE.SRGBColorSpace;pad.anisotropy=8;
  const drawWall=w=>{const x=pc.getContext('2d'),W=2048,H=128,R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(9);x.globalAlpha=1;x.fillStyle=w.a;x.fillRect(0,0,W,H);
    if(w.k==='pad')for(let i=0;i<8;i++){x.fillStyle=i%2?w.b:w.a;x.fillRect(i*W/8,0,W/8-5,H)}
    if(w.k==='brick'||w.k==='ivy'||w.k==='stone'){const bh=w.k==='stone'?32:16,bw=w.k==='stone'?96:48;for(let r=0;r<H/bh;r++)for(let c=-1;c<=W/bw;c++){x.fillStyle=R()<.5?w.a:w.b;x.globalAlpha=.75+R()*.25;x.fillRect(c*bw+(r%2)*bw/2+2,r*bh+2,bw-3,bh-3)}x.globalAlpha=1}
    if(w.k==='wood')for(let i=0;i<64;i++){x.fillStyle=R()<.5?w.a:w.b;x.fillRect(i*32,0,30,H);x.globalAlpha=.25;x.fillStyle='#3a2210';for(let k=0;k<4;k++)x.fillRect(i*32+R()*28,0,1.5,H);x.globalAlpha=1}
    if(w.k==='marble'){x.strokeStyle=w.b;for(let i=0;i<90;i++){x.globalAlpha=.25+R()*.3;x.lineWidth=.6+R()*2;x.beginPath();let X=R()*W,Y=R()*H;x.moveTo(X,Y);for(let k=0;k<5;k++){X+=20+R()*50;Y+=(R()-.5)*50;x.lineTo(X,Y)}x.stroke()}x.globalAlpha=1;x.fillStyle=w.b;for(let i=0;i<16;i++)x.fillRect(i*128,0,3,H)}
    if(w.k==='ivy'){for(let i=0;i<5200;i++){const X=R()*W,Y=R()*H,g=Math.sin(X/60)*22+Math.sin(X/23)*12+34;if(Y>H-g&&R()<.8)continue;x.fillStyle=['#2f6b2c','#3f8a38','#5aa84a','#285a26'][R()*4|0];x.beginPath();x.ellipse(X,Y,5+R()*5,3+R()*4,R()*3,0,7);x.fill()}}
    x.fillStyle=w.t;x.fillRect(0,0,W,12);
    if(w.w){x.font='700 58px "Hakgyoansim Boardmarker",sans-serif';x.textAlign='center';x.textBaseline='middle';w.w.forEach((s,i)=>{const X=(i*2+1)*W/(w.w.length*2),tw=x.measureText(s).width+56;if(w.k!=='pad'){x.fillStyle=w.p||w.t;x.beginPath();x.roundRect(X-tw/2,28,tw,82,16);x.fill()}x.fillStyle=w.c||'#fff';x.fillText(s,X,72)})}pad.needsUpdate=true};
  drawWall({k:'pad',a:'#20347c',b:'#1b2d6c',t:'#ffd15a',w:['다 함께 티볼','안전하게 배트 놓기','끝까지 달리기','괜찮아, 다음 공!']});
  const N=96,A=Math.PI*.40,pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){const t=-A+2*A*i/N,r=wallR(Math.min(Math.PI/4,Math.max(-Math.PI/4,t)));for(const y of [0,1.2]){pos.push(Math.sin(t)*r,y,-Math.cos(t)*r);uv.push(i/N*6,y/1.2)}if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
  pad.wrapS=THREE.RepeatWrapping;const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));wg.setIndex(ix);wg.computeVertexNormals();
  const wall=add(wg,new THREE.MeshStandardMaterial({map:pad,roughness:.48,normalMap:T('conc_n',false,[10,.6]),normalScale:new THREE.Vector2(.55,.55),side:THREE.DoubleSide}));wall.castShadow=true;
  {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#ffffff';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    const p=[],u=[],id=[],q=[],qi=[];for(let i=0;i<=N;i++){const a=-A+2*A*i/N,r=wallR(Math.min(Math.PI/4,Math.max(-Math.PI/4,a))),X=Math.sin(a)*r,Z=-Math.cos(a)*r;p.push(X,1.2,Z,X,NETH,Z);u.push(i*3.2,0,i*3.2,2.4);q.push(X,NETH-.035,Z,X,NETH+.04,Z);if(i<N){const k=i*2;id.push(k,k+2,k+1,k+1,k+2,k+3)}}
    const mk=(P,I,U)=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(U)G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);return G};
    const net=add(mk(p,id,u),new THREE.MeshBasicMaterial({map:t,color:'#f4f7ff',transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}));net.castShadow=net.receiveShadow=false;
    // 그물 윗줄과 기둥
    for(let i=0;i<=N;i+=6){const a=-A+2*A*i/N,r=wallR(Math.min(Math.PI/4,Math.max(-Math.PI/4,a))),e=.045/r,o=q.length/3;for(const [s,y] of [[-e,1.2],[e,1.2],[-e,NETH],[e,NETH]])q.push(Math.sin(a+s)*r,y,-Math.cos(a+s)*r);qi.push(o,o+1,o+2,o+1,o+3,o+2)}
    const rail=add(mk(q,[...id,...qi]),new THREE.MeshBasicMaterial({color:'#e9eefc',side:THREE.DoubleSide}));rail.castShadow=rail.receiveShadow=false}
  // 관중석과 관중
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),Sv=new THREE.Vector3(1,1,1),UP=new THREE.Vector3(0,1,0);
  // 관중: 의자에 앉은 사람. 다섯 부위가 자리 값을 함께 써서 가볍다
  const us=SEATS.filter(s=>s.used),pick=us.map(s=>[rnd(),s]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),n=pick.length,seats=pick.map(s=>[s.x,s.y,s.z,rnd()*6,-s.t+(rnd()-.5)*.35,.92+rnd()*.14,s.k]);
  const join=L=>{const p=[],nn=[],id=[];for(const [g,x,y,z,rx=0,rz=0,sx=1,sy=1,sz=1] of L){g.scale(sx,sy,sz);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);const o=p.length/3;p.push(...g.attributes.position.array);nn.push(...g.attributes.normal.array);for(const i of g.index.array)id.push(i+o)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setIndex(id);return g};
  const Sp=(r,a=7,b=5,...q)=>new THREE.SphereGeometry(r,a,b,...q),Cp=(r,h,a=1,b=5)=>new THREE.CapsuleGeometry(r,h,a,b);
  const gT=join([[Cp(.145,.22,2,8),0,.66,-.04,0,0,1.12,1,.92],[Cp(.055,.17),.19,.68,.03,-.55,.22],[Cp(.055,.17),-.19,.68,.03,-.55,-.22]]),gS=join([[Sp(.205,10,7),0,1.05,.0],[Sp(.045,4,3),.205,1.04,0],[Sp(.045,4,3),-.205,1.04,0],[Sp(.05,5,3),.17,.53,.17],[Sp(.05,5,3),-.17,.53,.17]]),gL=join([[Cp(.075,.22),.09,.47,.13,1.45],[Cp(.075,.22),-.09,.47,.13,1.45],[Cp(.062,.20),.09,.26,.29],[Cp(.062,.20),-.09,.26,.29],[Sp(.075,5,3),.09,.08,.33,0,0,1,.7,1.4],[Sp(.075,5,3),-.09,.08,.33,0,0,1,.7,1.4]]),gE=join([[Sp(.026,5,3),.075,1.05,.187],[Sp(.026,5,3),-.075,1.05,.187],[Sp(.022,5,3),0,.965,.187,0,0,1.7,.6,.6]]),gH=join([[Sp(.222,10,5,0,6.3,0,1.55),0,1.075,-.012,-.28],[Sp(.10,6,4),0,1.02,-.17,0,0,1.5,1.3,.8]]),gC=join([[Sp(.226,10,4,0,6.3,0,1.45),0,1.10,0,-.05],[new THREE.CylinderGeometry(.16,.16,.02,12),0,1.13,.18,.12,0,1,1,1.0]]);
  const IM=(g,m)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.receiveShadow=true;return o},skM=std('#fff'),tor=IM(gT,skM),head=IM(gS,std('#fff',{roughness:.65})),legs=IM(gL,std('#fff')),eyes=IM(gE,std('#2b2320',{roughness:.4})),hairI=IM(gH,std('#fff',{roughness:.7})),capI=IM(gC,std('#fff',{roughness:.7}));for(const m of [head,legs,eyes])m.instanceMatrix=tor.instanceMatrix;
  // 들썩임은 그래픽 장치가 계산: 자리마다 다른 박자
  const CU={t:{value:0},h:{value:0}},ph=new THREE.InstancedBufferAttribute(new Float32Array(seats.map(s=>s[3])),1);for(const o of [tor,head,legs,eyes,hairI,capI]){o.geometry.setAttribute('aPh',ph);const m=o.material;if(m.userData.keepShader)continue;m.userData.keepShader=true;const lg=o===legs?'.25':'1.';m.onBeforeCompile=q=>{q.uniforms.cT=CU.t;q.uniforms.cH=CU.h;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float aPh;uniform float cT,cH;').replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.y+=(max(0.,sin(cT*(5.+aPh*.5)+aPh))*.24*cH+sin(cT*1.3+aPh)*.008)*${lg};transformed.x+=sin(cT*.7+aPh*2.)*.035*max(0.,position.y-.4);`)};m.customProgramCacheKey=()=>'crowd'+lg}
  const isCap=seats.map(()=>rnd()<.42);
  const cols=['#e5484d','#f2c14e','#4f7fe0','#58a83b','#ffffff','#8a62cf','#f08a3c'],sk=['#F8D0AC','#F3C39B','#E5B58C','#C98F5E','#A9714A'],hc=['#25232d','#33272a','#4a3024','#7c4a2c','#25232d'],pt2=['#2b3350','#4a5570','#6b5a48','#3c3f48','#8a8f9c'];const C=new THREE.Color(),SHD=[1,.92,.82,.72];
  for(let i=0;i<n;i++){const h=SHD[seats[i][6]];head.setColorAt(i,C.set(sk[rnd()*5|0]).multiplyScalar(h));hairI.setColorAt(i,C.set(hc[rnd()*5|0]).multiplyScalar(h));legs.setColorAt(i,C.set(pt2[rnd()*5|0]).multiplyScalar(h));tor.setColorAt(i,C.set('#fff'));capI.setColorAt(i,C.set('#fff'));eyes.setColorAt(i,C.set('#fff'))}
  // 응원 깃발과 막대풍선
  const nf=64,fi=[...Array(nf)].map(()=>rnd()*n|0),fg=new THREE.PlaneGeometry(.42,.27);fg.translate(.21,.42,0);const flg=new THREE.InstancedMesh(fg,std('#fff',{side:THREE.DoubleSide}),nf),stk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.012,.012,.56,5).translate(0,.28,0),std('#e9e4d6'),nf);flg.frustumCulled=stk.frustumCulled=false;const E3=new THREE.Euler();
  const concM=pbr('conc',[1,1],{side:THREE.DoubleSide,roughness:.9,vertexColors:true}),concM2=concM.clone();
  for(let k=0;k<4;k++){const p=[],id=[];for(let i=0;i<=60;i++){const t=-.76+1.52*i/60,r=wallR(Math.max(-.785,Math.min(.785,t)))+1.9+k*1.05;for(const [dr,y] of [[0,k?ROWY(k-1):0],[0,ROWY(k)],[1.05,ROWY(k)]])p.push(Math.sin(t)*(r+dr),y,-Math.cos(t)*(r+dr));if(i<60){const a=i*3;id.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.flatMap((_,i)=>i%3?[]:[p[i]*.3,(p[i+1]*2+p[i+2])*.3]),2));{const c=[],h=SHD[k];for(let i=0;i<p.length/3;i++){const v=h*(i%3===0?.55:i%3===1?1:.72);c.push(v,v,v)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}g.setIndex(id);g.computeVertexNormals();add(g,k%2?concM2:concM)}
  // 받은 어린이 관중 그림: 자리마다 한 명, 응원할 때 들썩임
  const kg=kidGeo(),kidI=new THREE.InstancedMesh(kg,kidMat().clone(),n);kg.setAttribute('aPh',ph);kg.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(seats.map(()=>rnd()*12|0)),1));kidI.frustumCulled=false;kidI.instanceMatrix=tor.instanceMatrix;kidI.material.userData.keepShader=true;kidI.material.onBeforeCompile=q=>{kidShader(q);q.uniforms.cT=CU.t;q.uniforms.cH=CU.h;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float aPh;uniform float cT,cH;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=max(0.,sin(cT*(5.+aPh*.5)+aPh))*.24*cH+sin(cT*1.3+aPh)*.008;transformed.x+=sin(cT*.7+aPh*2.)*.03;')};kidI.material.customProgramCacheKey=()=>'kids2';for(let i=0;i<n;i++)kidI.setColorAt(i,C.set('#ffffff').multiplyScalar(SHD[seats[i][6]]));
  for(const m of [tor,head,legs,eyes,hairI,capI])m.visible=false;G.add(kidI,flg,stk);const Z0=new THREE.Matrix4().makeScale(0,0,0);
  const crowd={t:0,hype:0,first:1,update(dt){this.t+=dt;this.hype=Math.max(0,this.hype-dt*.35);const h=this.hype;CU.t.value=this.t;CU.h.value=h;if(this.first)for(let i=0;i<n;i++){const s=seats[i];V.set(s[0],s[1],s[2]);Q.setFromAxisAngle(UP,s[4]);Sv.setScalar(s[5]);M.compose(V,Q,Sv);tor.setMatrixAt(i,M);hairI.setMatrixAt(i,isCap[i]?Z0:M);capI.setMatrixAt(i,isCap[i]?M:Z0)}
    const fl_=flg.count;for(let i=0;i<fl_;i++){const s=seats[fi[i]],a=Math.sin(this.t*(2+h*5)+s[3])*(.25+h*.5);E3.set(-.25,s[4],a,'YXZ');Q.setFromEuler(E3);Sv.setScalar(1);const c=Math.cos(s[4]),q=Math.sin(s[4]);V.set(s[0]+c*.2+q*.2,s[1]+.52+h*.25,s[2]-q*.2+c*.2);M.compose(V,Q,Sv);flg.setMatrixAt(i,M);stk.setMatrixAt(i,M)}
    for(const m of this.first?[tor,hairI,capI,flg,stk]:[flg,stk])m.instanceMatrix.needsUpdate=true;this.first=0}};crowd.update(0);
  const crowdCol=(a,b)=>{const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(5);for(let i=0;i<n;i++){const q=R(),h=SHD[seats[i][6]];tor.setColorAt(i,C.set(q<.45?a:q<.70?b:cols[R()*7|0]).multiplyScalar(h));capI.setColorAt(i,C.set(R()<.65?a:b).multiplyScalar(h))}for(let i=0;i<nf;i++)flg.setColorAt(i,C.set(i%3?a:b));tor.instanceColor.needsUpdate=capI.instanceColor.needsUpdate=flg.instanceColor.needsUpdate=true};
  // 의자, 물통, 그물
  const wood=pbr('wood',[3,1],{roughness:.62}),steel=std('#9aa3b2',{metalness:.5,roughness:.4});
  for(const s of [-1,1]){const cx=s*9.4,cz=1.6,ry=s*-.62;const b=new THREE.Group();b.position.set(cx,0,cz);b.rotation.y=ry;const m=(g,mt,p)=>{const o=new THREE.Mesh(g,mt);o.position.set(...p);o.castShadow=o.receiveShadow=true;b.add(o)};const B=new Bag();dugout(B);const o=B.done(b,vc({roughness:.6}),true);if(o)o.receiveShadow=true;m(new THREE.CylinderGeometry(.2,.2,.42,16),std(s>0?'#e8563f':'#2f7fd0',{roughness:.5}),[3.7,.21,0]);G.add(b)}
  const netT=tex(64,64,(x)=>{x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke()},[46,14]);
  const net=new THREE.Mesh(new THREE.CylinderGeometry(11,11,4.6,40,1,true,-.95,1.9),new THREE.MeshBasicMaterial({map:netT,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));net.position.set(0,2.3,-1);G.add(net);net.visible=false;
  // 점수판
  const sc=document.createElement('canvas');sc.width=512;sc.height=224;const st=new THREE.CanvasTexture(sc);st.colorSpace=THREE.SRGBColorSpace;const bx=add(new THREE.BoxGeometry(12,5.2,.5),std('#17255c'),[17,12.6,-58],[0,-.28,0],true);const face=new THREE.Mesh(new THREE.PlaneGeometry(11.4,4.8),new THREE.MeshBasicMaterial({map:st}));face.position.z=.27;bx.add(face);const bxM=bx.material;let bc=['#0f1a45','#ffd15a'],last=null;
  const MK={img:new Image(),of:null};MK.img.onload=()=>{if(last)board(...last)};MK.img.src=new URL('../art/mark.webp',import.meta.url).href;
  let bk0='';const board=(a,b,sa,sb,inn)=>{last=[a,b,sa,sb,inn];const kk=last.join('|')+bc.join()+(MK.of&&MK.img.naturalWidth?1:0);if(kk===bk0)return;bk0=kk;const x=sc.getContext('2d');x.fillStyle=bc[0];x.fillRect(0,0,512,224);x.textBaseline='middle';x.font='700 34px "Hakgyoansim Boardmarker",sans-serif';x.fillStyle=bc[1];x.textAlign='center';x.fillText(inn,256,30);x.fillStyle='#fff';x.textAlign='left';x.font='700 38px "Hakgyoansim Boardmarker",sans-serif';[a,b].forEach((n,j)=>{const k=MK.of&&MK.img.naturalWidth?MK.of(n):-1,y=96+j*74;if(k>=0){x.fillStyle='#fffdf5';x.beginPath();x.roundRect(10,y-34,70,68,14);x.fill();x.fillStyle='#fff'}if(k>=0)x.drawImage(MK.img,k%4*160,(k/4|0)*160,160,160,14,y-31,62,62);x.fillText(n,k>=0?86:22,y,sa===''?410:330)});x.textAlign='right';x.font='800 58px "Hakgyoansim Boardmarker",sans-serif';x.fillStyle=bc[1];x.fillText(sa,490,96);x.fillText(sb,490,170);st.needsUpdate=true};
  /** 하늘과 운동장 색을 담은 주변광 */
  let pm=null,rt=null,RR=null;const env=R=>{RR=R||RR;if(!RR)return;const e=new THREE.Scene(),k=sky.clone();e.add(k);const f=new THREE.Mesh(new THREE.CircleGeometry(280,32),new THREE.MeshBasicMaterial({color:cur?cur.gcol:'#6b8f4a'}));f.rotation.x=-Math.PI/2;f.position.y=-6;e.add(f);const I=cur?cur.envSun:1,su=new THREE.Mesh(new THREE.SphereGeometry(9,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(14*I,12.5*I,10*I)}));su.position.copy(SU.sd.value).normalize().multiplyScalar(150);e.add(su);pm=pm||new THREE.PMREMGenerator(RR);const o=rt;rt=pm.fromScene(e,.02,.1,500);scene.environment=rt.texture;scene.environmentIntensity=cur?cur.env:.62;if(o)o.dispose();f.geometry.dispose();su.geometry.dispose()};
  // ---------- 구장 갈아 끼우기
  let cur=null,pg=null,anim=[];
  const bk=()=>QL.low?QL.t:9;let built=-1;const setPark=(P,L)=>{if(cur===P&&built===bk())return;cur=P;built=bk();if(pg){pg.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.userData.own!==false)[].concat(o.material).forEach(m=>{for(const k of ['map','emissiveMap'])if(m[k]&&(m[k].isCanvasTexture||m[k].userData.shared))m[k].dispose();if(m.normalMap&&m.normalMap.userData.shared)m.normalMap.dispose();m.dispose()})});pg.removeFromParent()}
    const S=P.sky;SU.top.value.set(S.top);SU.hor.value.set(S.hor);SU.cc.value.set(S.cc||'#ffffff');SU.ca.value=S.ca??.9;SU.sd.value.set(...S.sun);SU.sc.value.set(S.sc||'#fff3d0');SU.sg.value=S.sg??.35;SU.au.value=S.au||0;SU.star.value=S.star||0;SU.co.value=P.n.charCodeAt(0)%23;bx.position.y=P.by||12.6;bx.position.z=P.bz||-58;
    const u=gm.userData.u;u.tG.value.setRGB(...(P.grass||[1,1,1]));u.tD.value.setRGB(...(P.dirt||[1,1,1]));u.pat.value=P.pat||0;u.allD.value=P.allDirt?1:0;u.trk.value=P.track===false?0:1;if(tuft){tuft.material.color.set('#7fc45a').multiply(u.tG.value);tuft.visible=!P.allDirt&&!tuft.userData.off}
    drawWall(P.wall);concM.color.set(P.stand[0]);concM2.color.set(P.stand[1]);crowdCol(...P.crowd);bxM.color.set(P.board[0]);bc=[P.board[1],P.board[2]];if(last)board(...last);
    scene.fog=new THREE.Fog(P.fog||S.hor,P.fogN||85,P.fogF||330);if(L)L.set(P.light);
    pg=new THREE.Group();G.add(pg);anim=[];P.build({G:pg,low:QL.low,anim,std,THREE});env();if(QL.v.lite){lite(pg,true);bake()}};
  // 낮은 사양: 바닥 무늬를 한 장으로 미리 그려 두고 씀
  const BK={rt:null,q:null};
  function bake(){if(!RR||!QL.v.lite)return;const W=92,cz=-19;if(!BK.rt){BK.rt=new THREE.WebGLRenderTarget(2048,2048,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});BK.rt.texture.anisotropy=4;BK.b=new THREE.MeshBasicMaterial({toneMapped:false,fog:false});BK.b.onBeforeCompile=q=>{gm.onBeforeCompile(q);q.fragmentShader=q.fragmentShader.replace('#include <colorspace_fragment>','gl_FragColor=vec4(sqrt(clamp(gl_FragColor.rgb,0.,1.)),1.);')};BK.b.map=null;
      const g=new THREE.PlaneGeometry(W,W);g.rotateX(-Math.PI/2);BK.s=new THREE.Scene();const p=new THREE.Mesh(g,BK.b);p.position.set(0,0,cz);BK.s.add(p);BK.c=new THREE.OrthographicCamera(-W/2,W/2,W/2,-W/2,.1,60);BK.c.position.set(0,20,cz);BK.c.up.set(0,0,-1);BK.c.lookAt(0,0,cz);
      const sq=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','vec4 bk=texture2D(map,vMapUv);diffuseColor.rgb*=bk.rgb*bk.rgb;')},bm=new THREE.MeshLambertMaterial({map:BK.rt.texture});bm.onBeforeCompile=sq;bm.userData.nolite=true;const g2=g.clone();BK.q=new THREE.Mesh(g2,bm);BK.q.position.set(0,.0,cz);BK.q.receiveShadow=true;
      const om=new THREE.MeshLambertMaterial({color:'#5f9a48'});om.userData.nolite=true;BK.o=new THREE.Mesh(new THREE.CircleGeometry(150,40),om);BK.o.rotation.x=-Math.PI/2;BK.o.position.y=-.03;G.add(BK.q,BK.o)}
    const o=RR.getRenderTarget();RR.setRenderTarget(BK.rt);RR.render(BK.s,BK.c);const px=new Uint8Array(4);RR.readRenderTargetPixels(BK.rt,60,1100,1,1,px);BK.o.material.color.setRGB((px[0]/255)**2,(px[1]/255)**2,(px[2]/255)**2,THREE.LinearSRGBColorSpace);RR.setRenderTarget(o)}
  const stale=()=>!!cur&&built!==bk();
  /** 화질 등급을 경기장에 적용 */
  const quality=()=>{const v=QL.v,L=!!v.lite;lite(G,L);lawn.visible=!L;if(L)bake();if(BK.q)BK.q.visible=BK.o.visible=L;const c=Math.max(1,Math.round(n*v.crowd));for(const m of [tor,kidI,hairI,capI])m.count=c;eyes.visible=!L;const f=Math.round(nf*Math.min(1,v.crowd));flg.count=stk.count=f;tuft.count=Math.round(tuft.userData.n*v.tuft);tuft.userData.off=!v.tuft;tuft.visible=!!v.tuft&&!(cur&&cur.allDirt);scene.environmentIntensity=cur?cur.env:.62};
  const tickPark=dt=>{SU.tm.value+=dt;for(const f of anim)f(dt,SU.tm.value)};
  const cu=crowd.update.bind(crowd);crowd.update=dt=>{cu(dt);if(dt)tickPark(dt)};
  return {group:G,crowd,board,marks(f){MK.of=f;if(last)board(...last)},bases:bs,lawn,env,setPark,quality,stale,get park(){return cur}};
}
export function lights(scene,low){
  const hemi=new THREE.HemisphereLight('#e6f0ff','#b7a884',.86);scene.add(hemi);const off=new THREE.Vector3(-22,40,16);
  const sun=new THREE.DirectionalLight('#fff1d8',2.6);sun.position.set(-22,40,16);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1024:2048);const c=sun.shadow.camera;c.left=c.bottom=-22;c.right=c.top=22;c.near=5;c.far=110;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
  return {sun,shadow(s){sun.castShadow=!!s;if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.setScalar(s);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}},set(l){sun.color.set(l.c);sun.intensity=l.i;off.set(...l.d);hemi.color.set(l.hs);hemi.groundColor.set(l.hg);hemi.intensity=l.hi},focus(x,z,s=22){sun.target.position.set(x,0,z);sun.position.set(x+off.x,off.y,z+off.z);if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix()}}};
}
