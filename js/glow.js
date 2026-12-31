// 계산으로 그리는 빛: 공 꼬리, 공 둘레의 빛 번짐(부피 있는 빛), 하늘에서 내리는 빛줄기, 치고 잡는 순간의 섬광, 가죽 질감 공
import * as THREE from 'three';
const V3=THREE.Vector3,N=26,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),C=h=>new THREE.Color(h);
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.3)*.3+ns(p*4.3+3.1)*.15;}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}`;
// 밝은 하늘 앞에서도 보이도록 더하기와 덮기를 섞음
const mat=(u,vs,fs)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'precision highp float;\n'+NOISE+fs,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,toneMapped:false,fog:false});
const KIND={y:['#fffbe8','#ffd873','#ff9a3c'],f:['#ffffff','#ffb43c','#ff3a12'],b:['#f6fcff','#8fd6ff','#2f7dff'],r:['#ffffff','#ffffff','#ffffff']};
const BILL=`uniform vec3 uP;uniform float uS;varying vec2 vP;void main(){vP=position.xy;vec4 m=viewMatrix*vec4(uP,1.);m.xyz+=vec3(position.xy*uS,.22);gl_Position=projectionMatrix*m;}`;
export class Glow{
  constructor(g,tier){this.g=new THREE.Group();g.add(this.g);this.t=0;this.T=[];this.on=0;this.pw=0;this.kind='';this.fl=0;const q=new THREE.PlaneGeometry(2,2);
    // 꼬리: 띠 모양 면에 심지, 번짐, 흩어지는 김을 계산
    const tg=new THREE.BufferGeometry();this.P=new Float32Array(N*6);tg.setAttribute('position',new THREE.BufferAttribute(this.P,3));const uv=[],ix=[];for(let i=0;i<N;i++){const u=1-i/(N-1);uv.push(u,1,u,-1);if(i<N-1){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}tg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));tg.setIndex(ix);
    this.tu={uT:{value:0},uA:{value:0},uK:{value:0},uR:{value:0},c0:{value:C('#fff')},c1:{value:C('#fff')},c2:{value:C('#fff')}};
    this.trail=new THREE.Mesh(tg,mat(this.tu,`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`uniform float uT,uA,uK,uR;uniform vec3 c0,c1,c2;varying vec2 vU;void main(){float u=vU.x,v=vU.y;
      float n=fb(vec2(u*7.-uT*5.,v*1.7+uT*.6)),w=v+(n-.5)*.55*(1.-u);float tp=mix(.16,1.,u);
      float core=exp(-w*w*70./tp)*smoothstep(.0,.55,u),mid=exp(-w*w*11./tp)*pow(u,1.15),halo=exp(-w*w*3.6)*(1.-smoothstep(.72,1.,abs(v)))*pow(u,1.7)*(.45+n*.8);
      vec3 a=c0,b=c1,c=c2;if(uR>.5){b=mix(hue(u*1.3-uT*.6),vec3(1.),.18);c=hue(u*1.3-uT*.6+.12);}
      vec3 L=a*core*1.25+b*mid*.85+mix(c,b,u*u)*halo*(.5+.3*uK);float A=clamp(core+mid*.62+halo*.26,0.,1.);gl_FragColor=vec4(L,A*.72)*uA*smoothstep(0.,.05,1.-u+.05);}`));
    this.trail.frustumCulled=false;this.trail.renderOrder=9;
    // 공 둘레: 옅은 안개 속 점 조명을 시선 방향으로 적분한 값(부피 있는 빛)과 사방으로 뻗는 빛살
    this.hu={uP:{value:new V3()},uS:{value:1},uT:{value:0},uA:{value:0},uK:{value:0},c1:{value:C('#fff')},c2:{value:C('#fff')}};
    this.halo=new THREE.Mesh(q,mat(this.hu,BILL.replace(',.22)',',-.18)'),`uniform float uT,uA,uK;uniform vec3 c1,c2;varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float h=max(r,.035),s=sqrt(max(0.,1.-r*r));
      float sc=atan(s/h)/h*.055,e=1.-smoothstep(.35,1.,r);float a=atan(vP.y,vP.x);
      float ry=pow(ns(vec2(a*3.2+uT*.35,uT*.5))*.55+ns(vec2(a*8.6-uT*.5,3.))*.45,2.6)*3.;float gr=ry*exp(-r*2.7)*smoothstep(.03,.16,r)*(.35+uK*.95);
      float d=.75+.5*fb(vP*3.2+vec2(uT*.8,-uT*.5));vec3 L=c1*sc*d*e+mix(c1,c2,r)*gr*e*.62;float A=clamp((sc*d*.55+gr*.32)*e,0.,.9);gl_FragColor=vec4(L,A)*uA;}`));
    this.halo.frustumCulled=false;this.halo.renderOrder=10;
    // 갓레이: 해가 있는 쪽에서 비스듬히 내려오는 빛기둥. 선수와 관중석에 가려짐
    const M=8,sg=new THREE.BufferGeometry(),p=[],o=[],id=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<M;i++){const a=i/M*6.28+rn(),r=2+rn()*9,w=.7+rn()*1.9,s=rn();for(const [x,y] of [[-1,0],[1,0],[-1,1],[1,1]]){p.push(x,y,0);o.push(Math.cos(a)*r,w,Math.sin(a)*r,s)}const k=i*4;id.push(k,k+1,k+2,k+1,k+3,k+2)}
    sg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));sg.setAttribute('aO',new THREE.Float32BufferAttribute(o,4));sg.setIndex(id);
    this.su={uC:{value:new V3()},uD:{value:new V3(0,1,0)},uT:{value:0},uA:{value:0},c1:{value:C('#fff0c4')}};
    this.shaft=new THREE.Mesh(sg,mat(this.su,`attribute vec4 aO;uniform vec3 uC,uD;varying vec3 vS;void main(){vec3 b=uC+vec3(aO.x,-1.,aO.z)+uD*position.y*42.;vec3 e=normalize(cross(uD,cameraPosition-b));vS=vec3(position.xy,aO.w);gl_Position=projectionMatrix*viewMatrix*vec4(b+e*position.x*aO.y*(1.+position.y*.8),1.);}`,`uniform float uT,uA;uniform vec3 c1;varying vec3 vS;void main(){float x=vS.x,y=vS.y;float g=exp(-x*x*4.2)*(1.-smoothstep(.75,1.,abs(x)));float st=.45+.75*ns(vec2(x*3.4+vS.z*40.,uT*.22+vS.z*9.));float dn=.7+.5*fb(vec2(x*2.+vS.z*8.,y*9.-uT*.16));float br=.65+.35*sin(uT*.7+vS.z*25.);
      float m=smoothstep(.985,1.,h2(floor(vec2(x*16.+vS.z*70.,y*150.-uT*1.6))))*.5;float a=g*st*dn*br*smoothstep(0.,.10,y)*(1.-smoothstep(.35,1.,y))*uA;gl_FragColor=vec4(c1*(a*.60+m*a),a*.22);}`));
    this.shaft.frustumCulled=false;this.shaft.renderOrder=6;
    // 섬광: 네 개를 돌려 씀
    this.B=[];for(let i=0;i<4;i++){const u={uP:{value:new V3()},uS:{value:1},k:{value:1},sd:{value:i*3.7},uK:{value:.5},c1:{value:C('#fff')},c2:{value:C('#fff')}},m=new THREE.Mesh(q,i?this.B[0].m.material.clone():mat(u,BILL,`uniform float k,sd,uK;uniform vec3 c1,c2;varying vec2 vP;void main(){float r=length(vP);if(r>1.)discard;float f=1.-k,e=1.-smoothstep(.55,1.,r),a=atan(vP.y,vP.x)+sd;
        float core=exp(-r*r*(26.+90.*k))*f*f*1.7;float bl=exp(-r*(5.+5.*k))*f*.95;float ry=pow(ns(vec2(a*3.8,sd))*.5+ns(vec2(a*10.5,sd+5.))*.5,3.4)*5.;float rays=ry*exp(-abs(r-k*.42)*4.6)*f*(.35+uK*.6);
        vec2 q=vec2(vP.x*.96+vP.y*.26,vP.y*.96-vP.x*.26);float an=(exp(-abs(q.y)*70.)*exp(-abs(q.x)*4.)+exp(-abs(q.x)*90.)*exp(-abs(q.y)*7.)*.6)*f*f*(.4+uK*.8);float rg=exp(-pow((r-sqrt(k)*.82)/.055,2.))*f*f*.38;
        vec3 L=(vec3(1.)*core+c1*(bl+an+rg)+mix(c1,c2,r)*rays)*e;gl_FragColor=vec4(L,clamp(core+bl*.6+rays*.35+an*.5+rg*.4,0.,1.)*e*.8);}`));if(i)m.material.uniforms=u;m.frustumCulled=false;m.renderOrder=11;m.visible=false;this.B.push({m,u,t:9,d:1})}
    this.trail.visible=this.halo.visible=this.shaft.visible=false;this.g.add(this.trail,this.halo,this.shaft,...this.B.map(b=>b.m));
    // 잔디와 선수 옷에 실제로 비치는 빛
    this.pl=null;if(tier>=2){this.pl=new THREE.PointLight('#ffd89a',0,15,1.7);this.g.add(this.pl)}this.c=new V3();this.s=new V3();this.w=new V3()}
  /** 번쩍이는 빛. k는 세기 0~1 */
  burst(p,size,d,c1='#ffe6a0',c2='#ff9a3c',k=.6){const b=this.B.find(b=>b.t>=b.d)||this.B.reduce((a,b)=>b.t/b.d>a.t/a.d?b:a);b.t=0;b.d=d;b.s=size;b.u.uP.value.copy(p);b.u.uS.value=size;b.u.uK.value=k;b.u.c1.value.set(c1);b.u.c2.value.set(c2);b.u.sd.value=Math.random()*50;this.fl=Math.max(this.fl,4+k*13);if(this.pl){this.pl.position.copy(p);this.pl.color.set(c1)}}
  /** m 경기, fly 공이 나는 중인지, hit 타구인지, k 타격 세기 */
  update(dt,m,fly,hit,k,rainbow,cam,b){this.t+=dt;const T=this.T,kd=!hit?'b':rainbow?'r':k>.8?'f':'y';if(fly){if(kd!==this.kind){this.kind=kd;const c=KIND[kd];this.tu.c0.value.set(c[0]);this.tu.c1.value.set(c[1]);this.tu.c2.value.set(c[2]);this.hu.c1.value.set(kd==='r'?'#fff1ff':c[1]);this.hu.c2.value.set(kd==='r'?'#b58bff':c[2]);T.length=0}
      const l=T[0];if(l&&l.distanceToSquared(b)>36)T.length=0;T.unshift((T.length>=N?T.pop():new V3()).copy(b));this.pw=hit?.45+.55*k:.38}else if(T.length)T.pop();
    this.on+=((fly?1:0)-this.on)*(1-Math.exp(-(fly?22:9)*dt));const on=this.on,pw=this.pw,dst=cam.position.distanceTo(b),z=1+dst*.03;
    this.trail.visible=T.length>2&&on>.02;if(this.trail.visible){const n=T.length-1,A=this.P,w=(hit||kd!=='b'?.27+.20*k:.24)*z;for(let i=0;i<N;i++){const f=i/(N-1)*n,j=Math.min(n-1,f|0),p=this.w.copy(T[j]).lerp(T[j+1],f-j),q=T[Math.min(n,j+1)],o=T[Math.max(0,j-1)];const dx=o.x-q.x,dy=o.y-q.y,dz=o.z-q.z,vx=cam.position.x-p.x,vy=cam.position.y-p.y,vz=cam.position.z-p.z;this.s.set(dy*vz-dz*vy,dz*vx-dx*vz,dx*vy-dy*vx);const L=this.s.length();if(L>1e-6)this.s.multiplyScalar(w*Math.min(1,Math.sqrt(vx*vx+vy*vy+vz*vz)*.13)/L);const s=this.s,a=i*6;A[a]=p.x+s.x;A[a+1]=p.y+s.y;A[a+2]=p.z+s.z;A[a+3]=p.x-s.x;A[a+4]=p.y-s.y;A[a+5]=p.z-s.z}this.trail.geometry.attributes.position.needsUpdate=true;this.tu.uT.value=this.t;this.tu.uA.value=on;this.tu.uK.value=k;this.tu.uR.value=kd==='r'?1:0}
    this.halo.visible=on>.02;if(on>.02){const u=this.hu;u.uP.value.copy(b);u.uS.value=Math.min((hit?.9+.9*k:.6)*(.8+.2*z),dst*.17)*(1+.04*Math.sin(this.t*21));u.uT.value=this.t;u.uA.value=on*(hit?.72+.28*k:.6);u.uK.value=hit?k:.15}
    // 빛기둥: 높이 뜬 공과 홈런에서만 서서히
    const big=fly&&hit&&(m.fl&&m.fl.hr||(m.maxH||0)>4.6),SA=this.su.uA,hr=m.fl&&m.fl.hr&&m.phase==='live';SA.value+=((big||hr?(hr?1:.62):0)-SA.value)*(1-Math.exp(-(big||hr?3.2:1.8)*dt));this.shaft.visible=SA.value>.015&&m.shafts!==false;if(this.shaft.visible){const U=this.su,S=m.light.sun;U.uD.value.subVectors(S.position,S.target.position).normalize();U.uT.value=this.t;const q=U.uC.value;if(SA.value<.05)q.set(b.x,0,b.z);else{const e=1-Math.exp(-2.4*dt);if(big){q.x+=(b.x-q.x)*e;q.z+=(b.z-q.z)*e}}U.c1.value.copy(S.color).lerp(this._w||(this._w=C('#fff3cf')),.5)}
    for(const b of this.B){if(b.t>=b.d){if(b.m.visible)b.m.visible=false;continue}b.t+=dt;b.u.uS.value=Math.min(b.s,cam.position.distanceTo(b.u.uP.value)*.34);b.u.k.value=cl(b.t/b.d,0,1);b.m.visible=b.t<b.d}
    this.fl*=Math.exp(-11*dt);if(this.pl){const I=on*(hit?2.2+6*k:1.6)+this.fl;this.pl.intensity=I<.05?0:I;if(on>.1&&this.fl<4){this.pl.position.set(b.x,Math.max(.35,b.y),b.z);this.pl.color.copy(this.hu.c1.value)}}
    return on}
  dispose(){this.g.removeFromParent();for(const m of [this.trail,this.halo,this.shaft,...this.B.map(b=>b.m)]){m.geometry.dispose();m.material.dispose()}if(this.pl)this.pl.dispose()}
}
// ---------- 가죽 공: 색, 요철, 거칠기를 계산으로 만든 물리 기반 재질
let BT=null;function ballTex(){if(BT)return BT;const W=512,H=256,K=300,S=new Float32Array(K*3),A=.42,cv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};for(let i=0;i<K;i++){const T=i/K*4*Math.PI,a=Math.PI/2-(Math.PI/2-A)*Math.cos(T),b=T/2+A*Math.sin(2*T);S[i*3]=Math.sin(a)*Math.cos(b);S[i*3+1]=Math.cos(a);S[i*3+2]=Math.sin(a)*Math.sin(b)}
  const h=new Float32Array(W*H),col=cv(),nor=cv(),rou=cv(),cx=col.getContext('2d'),D=cx.createImageData(W,H),nx=nor.getContext('2d'),ND=nx.createImageData(W,H),rx=rou.getContext('2d'),RD=rx.createImageData(W,H);
  const hs=(x,y,z)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return q-Math.floor(q)},vn=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=x-X,g=y-Y,e=z-Z;let r=0;for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2;r+=hs(X+a,Y+b,Z+c)*(a?f:1-f)*(b?g:1-g)*(c?e:1-e)}return r};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const th=(y+.5)/H*Math.PI,ph=(x+.5)/W*2*Math.PI,s=Math.sin(th),px=-Math.cos(ph)*s,py=Math.cos(th),pz=Math.sin(ph)*s;let bd=-2,bi=0;for(let i=0;i<K;i++){const d=px*S[i*3]+py*S[i*3+1]+pz*S[i*3+2];if(d>bd){bd=d;bi=i}}
    const d=Math.acos(Math.min(1,bd)),f=bi*.36+d*5.2,st=d>.035&&d<.155&&Math.abs(f-Math.round(f))<.21,g=vn(px*34,py*34,pz*34),gr=vn(px*9,py*9,pz*9);let ht=.5+g*.16;if(d<.022)ht=.12;else if(st)ht=.95;else if(d<.2)ht-=.10*(1-d/.2);const i=y*W+x,k=i*4;h[i]=ht;
    let c=st?[178,36,26]:[240,184,38];const v=st?.9+g*.2:d<.022?.55:.86+g*.12+gr*.12;D.data[k]=Math.min(255,c[0]*v);D.data[k+1]=Math.min(255,c[1]*v);D.data[k+2]=Math.min(255,c[2]*v);D.data[k+3]=255;const r=(st?.78:.46+g*.22)*255;RD.data[k]=RD.data[k+1]=RD.data[k+2]=r;RD.data[k+3]=255}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*4,dx=(h[y*W+(x+1)%W]-h[y*W+(x+W-1)%W])*2.4,dy=(h[Math.min(H-1,y+1)*W+x]-h[Math.max(0,y-1)*W+x])*2.4,l=1/Math.hypot(dx,dy,1);ND.data[k]=(-dx*l*.5+.5)*255;ND.data[k+1]=(dy*l*.5+.5)*255;ND.data[k+2]=(l*.5+.5)*255;ND.data[k+3]=255}
  cx.putImageData(D,0,0);nx.putImageData(ND,0,0);rx.putImageData(RD,0,0);const t=(c,s)=>{const q=new THREE.CanvasTexture(c);if(s)q.colorSpace=THREE.SRGBColorSpace;q.wrapS=THREE.RepeatWrapping;q.anisotropy=4;return q};return BT={c:t(col,1),n:t(nor),r:t(rou),g:new THREE.SphereGeometry(.05,36,24)}}
export function ballMesh(){const t=ballTex(),m=new THREE.Mesh(t.g,new THREE.MeshStandardMaterial({map:t.c,normalMap:t.n,normalScale:new THREE.Vector2(.9,.9),roughnessMap:t.r,roughness:1,metalness:0,emissive:'#ffb648',emissiveIntensity:0,envMapIntensity:1.1}));m.userData.lit=1;return m}
