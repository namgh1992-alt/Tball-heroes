// 규칙 장면: 규칙 하나를 선수들이 직접 보여 주는 짧은 연극
import {teeModel} from './yard.js';
import * as THREE from 'three';
import {Character,propGeo,propMesh,charMat,clipLen} from "./chars.js";
import {D,BASE,wallR} from './stadium.js';
import {POS10,flight,intercept,f as FX} from './rules.js';
import {snd} from './sound.js';
const F={c:'본루수',f1:'1루수',f2:'2루수',f3:'3루수',s1:'제1유격수',s2:'제2유격수',l:'좌익수',m1:'제1중견수',m2:'제2중견수',r:'우익수'};
const CAM={bat:[[2.5,2.3,5.8],[-.3,.9,-4],36],wide:[[0,15.5,17.5],[0,0,-10],43],top:[[0,40,-9],[0,0,-19],52],home:[[4.6,3,5.2],[0,.6,-.5],36],one:[[17.5,4.2,-3.2],[8.6,.6,-9.6],32],two:[[5.5,5,-9],[-.6,.6,-20],36],three:[[-17.5,4.4,-3.2],[-8.6,.6,-9.4],32],deep:[[0,9,-8],[0,.5,-34],42],circle:[[6,6.4,7],[0,0,0],36]};
const V3=THREE.Vector3,lerp=(a,b,t)=>a+(b-a)*t;
export class Stage{
  constructor(o){Object.assign(this,o);this.g=new THREE.Group();this.scene.add(this.g);this.A={};const st=Array(10).fill(60);this.st=st;
    const mk=(k,p,u)=>{const c=new Character(p,u);this.g.add(c.g);this.A[k]={c,k,x:0,z:0,mv:null}};
    Object.keys(F).forEach((k,i)=>mk(k,this.def[i],this.defU));['b','r1','r2','r3','o'].forEach((k,i)=>mk(k,this.off[i],this.offU));
    mk('u',{ty:'만능형',look:{hair:'short',hc:'#25232d',hat:'cap',ext:'none',trail:null,skin:'#E5B58C'}},{a:'#2c2f3a',b:'#9aa3b5'});
    this.ball=new THREE.Mesh(propGeo('Ball'),charMat);this.ball.castShadow=true;this.ball.scale.setScalar(1.35);this.g.add(this.ball);
    this.bat=propMesh('Bat');this.bat.castShadow=true;this.g.add(this.bat);
    this.tee=teeModel();this.tee.position.set(0,0,.75);this.g.add(this.tee);
    this.fxG=new THREE.Group();this.g.add(this.fxG);this.cp=new V3(0,14,15);this.cl=new V3(0,0,-10);this.cf=42;this.camera.position.copy(this.cp)}
  start(fn){this.fn=fn;this.tm=[];this.t=0;this.wait=0;this.done=false;this.bmode='tee';this.fl=null;this.clear();this.ui.cap('');this.reset();this.it=fn(this);this.cam('wide',1);this.next()}
  reset(){for(const k in this.A){const a=this.A[k];a.mv=null;a.c.g.visible=false;a.c.g.position.y=0;a.c.prop({bat:false,glove:false});a.c.hset=[null,null];a.c.moodT=0}
    for(const k in F){const [x,z]=POS10[F[k]];this.put(k,x,z,0,0,'ready');this.A[k].c.prop({glove:true})}
    this.put('u',-2.9,2.6,0,0,'idle');this.put('b',-.78,1.0);this.batter();this.bat.visible=false;this.tee.visible=true;this.ball.visible=true;this.ball.position.set(0,.74,.75);this.bmode='tee'}
  batter(){const a=this.A.b;a.c.prop({bat:true});a.c.g.rotation.y=Math.PI/2;a.c.play('bat_ready',{fade:.1,force:true})}
  next(){const r=this.it.next();if(r.done){this.done=true;this.ui.end();return}this.wait=r.value||0}
  // 무대 지시
  cap(t,x=0){this.ui.cap(t);return 1.3+t.length*.075+x}
  cam(n,now){const c=Array.isArray(n)?n:CAM[n];this.tp=new V3(...c[0]);this.tl=new V3(...c[1]);this.tf=c[2];if(now){this.cp.copy(this.tp);this.cl.copy(this.tl);this.cf=this.tf}}
  hide(...k){k.forEach(q=>this.A[q].c.g.visible=false)}
  put(k,x,z,fx=0,fz=0,clip='idle',glove){const a=this.A[k];a.x=x;a.z=z;a.mv=null;a.c.g.visible=true;a.c.at(x,z);a.c.g.position.y=0;if(fx!==x||fz!==z)a.c.face2(fx-x,fz-z);a.c.play(clip,{fade:.1,force:true,at:clip==='ready'?Math.random():0});if(glove!==undefined)a.c.prop({glove})}
  runner(k,b){const n=BASE[b+1]||BASE[0];this.put(k,BASE[b][0],BASE[b][1]-.1,n[0],n[1],'ready');this.A[k].b=b}
  play(k,clip,o={}){this.A[k].mv=null;this.A[k].c.play(clip,{force:true,fade:.1,...o})}
  face(k,x,z){const a=this.A[k];a.c.face2(x-a.x,z-a.z)}
  go(k,pts,v=4.4,end='ready',run='run'){const a=this.A[k];let L=0,p=[a.x,a.z];for(const q of pts){L+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}a.mv={pts:pts.map(q=>q.slice()),v,end,run};a.c.prop({bat:false});return L/v}
  to(k,b,v=4.2,end='ready'){const a=this.A[k],from=k==='b'&&(a.b===undefined||a.b===0)?0:a.b;const P=[];for(let i=from+1;i<=b;i++)P.push([BASE[i][0],BASE[i][1]-(i<4?.1:0)]);a.b=b;return this.go(k,P,v,end)}
  back(k,b,v=4.6){this.A[k].b=b;return this.go(k,[[BASE[b][0],BASE[b][1]-.1]],v)}
  drop(){const a=this.A.b;a.c.play('bat_drop',{force:true,fade:.06,speed:1.4});this.after(.2,()=>{a.c.prop({bat:false});this.bat.visible=true;this.bat.position.set(-1,.05,.55);this.bat.rotation.set(Math.PI/2,0,.6)})}
  after(t,f){this.tm.push({t:this.t+t,f})}
  /** 치기. run: 1루로 달리는 속도(0이면 그대로) */
  hit(dir,el,v,run=4.0){this.A.b.b=0;this.play('b','swing',{fade:.05});this.after(.215,()=>{snd.bat(Math.min(1,v/20));this.fl=flight(dir,el,v);this.bi=0;this.bmode='path'});this.fl=flight(dir,el,v);this.ht=this.t+.215;this.after(.40,()=>this.drop());if(run)this.after(.62,()=>this.to('b',1,run));return .25}
  /** 야수 k가 타구를 처리. 잡는 데 걸리는 시간 */
  take(k,clip){const a=this.A[k],h=intercept(this.fl,a.x,a.z,this.st);const T=Math.max(.2,this.ht+h.t-this.t);const d=Math.hypot(h.x-a.x,h.z-a.z);if(d>.5)this.go(k,[[h.x-(h.x-a.x)/d*.35,h.z-(h.z-a.z)/d*.35]],Math.max(1.5,d/T),'ready',d/T>2?'run':'jog');
    const c=clip||(h.air?h.y>1.6?'catch_fly':'catch_fly':h.kind==='slide'?'slide':'scoop');this.after(Math.max(0,T-.24),()=>{this.play(k,c)});this.after(T,()=>{this.hold(k);snd.catch()});this.air=h.air;return T+.35}
  hold(k){this.bmode='held';this.own=k}
  cover(k,b,v=4.6){const p=BASE[b],o=b===1?[.2,-.3]:b===4?[.1,-.4]:b===2?[0,-.35]:[-.2,-.3];return this.go(k,[[p[0]+o[0],p[1]+o[1]]],v)}
  throw(k,to,wild){const a=this.A[k],q=this.A[to];a.c.g.rotation.y=Math.atan2(q.x-a.x,q.z-a.z);const d0=Math.hypot(q.x-a.x,q.z-a.z),n=d0<6?'toss':'throw';this.play(k,n);const rel=n==='toss'?.27:.31;const T=d0/(n==='toss'?8:14.5);
    this.after(rel,()=>{snd.whoosh();this.bmode='fly';this.p0=this.ball.position.clone();this.p1=wild?new V3(wild[0],.06,wild[1]):null;this.own=wild?null:to;this.f0=this.t;this.fT=T});if(!wild)this.after(rel+Math.max(0,T-.18),()=>{this.face(to,a.x,a.z);this.play(to,'receive')});return rel+T+.12}
  tag(k,who){const a=this.A[k],r=this.A[who];this.face(k,r.x,r.z);this.play(k,'tag')}
  out(k,t='아웃!'){this.call(t);if(k){this.A[k].mv=null;this.play(k,'sad');this.A[k].c.express('sad',3)}}
  safe(k,t='세이프!'){this.call(t);if(k){this.A[k].c.express('joy',2)}}
  call(t){const o=/아웃|스트라이크|파울|정지/.test(t);this.play('u',/플레이/.test(t)?'ump_play':o?'ump_out':'ump_safe');this.ui.call(t,o);snd.say(t)}
  say(k,t,d=2.4){this.ui.label(this.A[k].c,t,d)}
  mark(x,z,r=.8,col='#ffd23f',w=.14){const m=new THREE.Mesh(new THREE.RingGeometry(r-w,r,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.95,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.07,z);m.renderOrder=6;this.fxG.add(m);return m}
  base(b,col){return this.mark(BASE[b][0],BASE[b][1],.95,col)}
  line(a,b,col='#ffd23f',text,y=.09,w=.16){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new THREE.Mesh(new THREE.PlaneGeometry(L,w),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true,opacity:.95,depthWrite:false}));m.rotation.set(-Math.PI/2,0,-Math.atan2(b[1]-a[1],b[0]-a[0]));m.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);m.renderOrder=6;this.fxG.add(m);if(text)this.ui.spot(new V3((a[0]+b[0])/2,.5,(a[1]+b[1])/2),text);return m}
  area(pts,col,op=.35){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1]))),m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.06;m.renderOrder=5;this.fxG.add(m)}
  spot(x,z,t,y=.6){this.ui.spot(new V3(x,y,z),t)}
  clear(){this.fxG.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});this.fxG.clear();this.ui.clearSpots()}
  update(dt){
    if(!this.fn)return;this.t+=dt;
    const Q=this.tm;this.tm=[];for(const q of Q)q.t<=this.t?q.f():this.tm.push(q);
    if(!this.done){this.wait-=dt;let g=0;while(this.wait<=0&&!this.done&&g++<9)this.next()}
    for(const k in this.A){const a=this.A[k];if(!a.c.g.visible)continue;const m=a.mv;if(m&&m.pts.length){let s=m.v*dt;while(s>0&&m.pts.length){const [x,z]=m.pts[0],d=Math.hypot(x-a.x,z-a.z);if(d<=s){a.x=x;a.z=z;s-=d;m.pts.shift()}else{a.c.face2(x-a.x,z-a.z,Math.min(1,dt*14));a.x+=(x-a.x)/d*s;a.z+=(z-a.z)/d*s;s=0}}if(m.pts.length)a.c.play(m.run,{speed:Math.max(.7,Math.min(1.4,m.v/4.4))});else{a.c.play(m.end,{fade:.15});a.mv=null}}
      a.c.g.position.x=a.x;a.c.g.position.z=a.z;a.c.update(dt)}
    const b=this.ball;if(this.bmode==='path'){this.bi+=dt*60;const P=this.fl.P,i=Math.min(P.length-1,this.bi|0);b.position.set(...P[i]);b.rotation.x-=dt*12}
    else if(this.bmode==='held'&&this.own)this.A[this.own].c.wpos(this.own==='b'?'S_ball':'S_gloveball',b.position);
    else if(this.bmode==='fly'){const k=Math.min(1,(this.t-this.f0)/this.fT),e=this.p1||this.A[this.own].c.wpos('S_gloveball',this._e||(this._e=new V3()));b.position.lerpVectors(this.p0,e,k);b.position.y+=Math.sin(k*Math.PI)*(.3+this.fT*.6);if(k>=1){if(this.own){snd.catch();this.bmode='held'}else this.bmode='rest'}}
    const k=1-Math.exp(-3.2*dt);this.cp.lerp(this.tp,k);this.cl.lerp(this.tl,k);const as=this.camera.aspect,fv=as<1.35?this.tf*Math.min(1.5,1.35/as):this.tf;this.cf+=(fv-this.cf)*k;const C=this.camera;C.position.copy(this.cp);C.lookAt(this.cl);if(Math.abs(C.fov-this.cf)>.01){C.fov=this.cf;C.updateProjectionMatrix()}
    this.light.focus(this.cl.x,Math.min(-2,this.cl.z),this.tp.y>20?34:20);this.stadium.crowd.update(dt)}
  dispose(){for(const k in this.A)this.A[k].c.dispose();this.clear();this.g.removeFromParent();this.fn=null}
}
export {F as POSK,BASE,D,wallR};
