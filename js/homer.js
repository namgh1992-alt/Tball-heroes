// 홈런 뒤의 장면: 환호하며 베이스를 하나씩 밟고, 홈을 밟을 때마다 점수판이 한 점씩 올라감
import * as THREE from 'three';
import {BASE} from './stadium.js';
import {meet} from './ending.js';
const V3=THREE.Vector3,L=14,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/** 베이스 사이를 바깥으로 살짝 부풀려 도는 길. s는 홈에서부터 달린 거리 */
const lane=s=>{s=clamp(s,0,4*L-.001);const i=s/L|0,t=s/L-i,a=BASE[i],b=BASE[i+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2+9.9,l=Math.hypot(mx,mz)||1,k=Math.sin(t*Math.PI)*1.25;return [a[0]+(b[0]-a[0])*t+mx/l*k,a[1]+(b[1]-a[1])*t+mz/l*k]};
const COL=['#ffd23f','#ff6f91','#7fd6ff','#8be08b','#ffffff'];
export const homer={
  hrStart(){
    if(this.fast||this.scenario||this.practice||this.noEnd)return;
    const us=this.isUs(),T=this.tr={n:0,t:0,x:1,v:us?6.9:8.6,end:0,hail:[]};this.tee.visible=false;this.ui.running(this,false);
    for(const r of this.runners){r.s=Math.max(0,r.b*L+r.d);r.over=0;r.delay=0;r.back=false}
    // 홈에서 기다리는 친구들
    const on=new Set(this.runners.map(r=>r.q)),B=[...(this.benchers||[]).filter(q=>!on.has(q)),...this.team[this.bat].filter(q=>!on.has(q)&&!(this.benchers||[]).includes(q))].slice(0,5);
    const P=[[1.95,.25],[1.75,1.45],[2.55,2.0],[-1.45,1.55],[2.75,-.85]];
    B.forEach((q,i)=>{const c=q.c;if(!c.g.visible){c.g.visible=true;c.prop({glove:false,bat:false});c.at(8.4+i*.8,3.2+i*.5);c.g.position.y=0}T.hail.push({q,x:P[i][0],z:P[i][1],w:1.0+i*.16,go:0,next:0})});
    for(const q of this.F){if(q.c.g.visible)q.c.express('wow',2);if(Math.hypot(q.x,q.z)<4.2){q.role='rd';q.rx=-3.6;q.rz=.2;q.rv=2.6}}
    this.hrTap=()=>{if(this.tr&&this.tr.t>.4)this.tr.x=3.2};const cv=this.ui.canvas&&this.ui.canvas();(cv||document).addEventListener('pointerdown',this.hrTap);T.cv=cv||document},
  hrEnd(){if(!this.tr)return;this.tr.cv.removeEventListener('pointerdown',this.hrTap);this.tr=null},
  hrStep(dt0){
    const T=this.tr,dt=dt0*T.x;T.t+=dt;this.stadium.crowd.hype=1;const us=this.isUs();
    if(T.t>1.9&&!T.tip){T.tip=1;this.ui.toast(us?'홈런! 베이스를 하나씩 밟고 홈으로!':'상대 홈런이에요. 베이스를 돌고 있어요.',us?'good':'info')}
    // 달리는 선수들: 앞 주자를 앞지르지 않음
    const A=this.runners.filter(r=>!r.out).sort((a,b)=>b.s-a.s);let lim=1e9;
    for(const r of A){const c=r.q.c;if(r.home){this.hrHail(r,dt);continue}
      const b0=r.s/L|0,v=T.t<1.2?5.6:T.v,s1=Math.min(r.s+v*dt,lim-2.6);if(r.batter&&this.lt<.5){lim=r.s;continue}r.s=Math.max(r.s,s1);lim=r.s;
      const b1=Math.min(4,r.s/L|0);if(r.s>=4*L-.02||b1>b0){r.b=b1>b0?b1:4;const b=BASE[r.b];this.snd.step&&this.snd.step(1);this.fx.sprite('ring',new V3(b[0],.12,b[1]),1.9,.4,{a:.8,c:'#ffd23f',depth:true});this.fx.bits(12,new V3(b[0],.2,b[1]),COL,{s:1.9,up:3.2,d:.7,z:.07,spin:1});
        if(r.b===4){this.hrHome(r);continue}if(r.batter){this.ui.tag(r.b+'루!',r);c.express('joy',9)}}
      const [x,z]=lane(r.s),dx=x-(r.x??x),dz=z-(r.z??z);r.x=x;r.z=z;r.d=r.s-r.b*L;c.g.position.x=x;c.g.position.z=z;c.face2(dx,dz,Math.min(1,dt*14));
      if(r.batter&&this.lt<.75)continue;const near=r.batter&&r.b===3&&r.d>10.6,wave=T.t>1.0&&(r.batter||r.b%2===1);c.play(near?'wave_run':wave?'wave_run':'run',{speed:clamp(v/4.9,.9,1.5)*(T.x>1?1.25:1),fade:.14});if(T.t>.9)c.express('joy',2)}
    // 마중
    for(const h of T.hail){if(T.t<h.w)continue;const c=h.q.c,p=c.g.position,dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz);if(d>.08){const s=Math.min(d,5*dt);p.x+=dx/d*s;p.z+=dz/d*s;c.face2(dx,dz,Math.min(1,dt*12));c.play('run',{speed:1.1});continue}
      const f=A.find(r=>!r.home)||A[A.length-1],g=f.q.c.g.position;if(!(h.five>.3))c.face2(g.x-p.x,g.z-p.z,Math.min(1,dt*8));if(h.five>0){h.five-=dt;continue}h.next-=dt;if(h.next<=0){h.next=.9+R()*.9;const n=['hop','wave_both','clap','hop','cheer'][R()*5|0];c.play(n,{force:true,at:R()*.2,fade:.15});c.express('joy',3)}}
    // 카메라: 옆에서 나란히 → 홈 앞에서 맞이
    const br=this.br;if(T.t>1.9&&!T.done){const s=br.home?4*L:br.s,g=[br.x,br.z],m=9.9,ox=g[0],oz=g[1]+m,l=Math.hypot(ox,oz)||1,ux=ox/l,uz=oz/l;
      if(s<3*L-3){const a=lane(s+3.2);this.camTo([a[0]-ux*3.4,1.75,a[1]-uz*3.4],[g[0],.95,g[1]],42,T.shot==='run'?9:3.2);T.shot='run'}
      else{if(T.shot!=='home')T.shot='home',T.ht=0;T.ht+=dt;this.camTo([3.0,1.95,4.5],[(g[0])*.55,.85,Math.min(.3,g[1]*.55)],44,T.ht<.9?3.2:4)}}
    if(A.every(r=>r.home)){if(!T.done){T.done=1;const g=br.q.c.g.position;this.camTo([.75,1.75,5.7],[.4,.95,.6],40,1.7);for(let k=0;k<3;k++)this.wait(k*.4,()=>{this.fx.cheer(new V3(.5+(R()-.5)*2,1.5+R()*.6,.8),2.4+R(),.8);this.fx.bits(26,new V3(.4,2.4,.8),COL,{s:3,up:3,d:1.5,g:4,z:.09,spin:1})});this.snd.cheer(us?1:.4);
        for(const h of T.hail){h.next=Math.max(0,h.five||0)+.1+R()*.2;if(!(h.five>0))h.five=0}}T.end+=dt;if(T.end>(us?2.3:1.5)){this.finishPlay()}}
    else if(T.t>26)this.finishPlay()},
  /** 홈 밟음: 1점 */
  hrHome(r){const T=this.tr,c=r.q.c,k=T.n++;r.home=true;r.d=0;this.runEv.push({r,t:this.lt});c.g.position.x=r.x=.05;c.g.position.z=r.z=-.05;r.ht=0;const S=[[.55,.95],[-.35,1.15],[1.15,-.25],[.35,.25]];[r.hx,r.hz]=r.batter?[.45,.75]:S[k%3];
    c.play('hop',{force:true,at:0,fade:.08,loop:false});c.express('joy',12);this.snd.coin&&this.snd.coin();this.snd.cheer(.7);this.fx.cheer(new V3(0,1.0,0),2.8,.85);this.ui.score(T.n);this.hud();this.ui.pop&&this.ui.pop(this.bat);
    // 가까운 친구와 하이파이브
    const h=T.hail.filter(h=>!(h.five>0))[k%Math.max(1,T.hail.length)];if(h){r.pal=h;const ux=h.x-r.x,uz=h.z-r.z,e=Math.hypot(ux,uz)||1;r.pu=[ux/e,uz/e];const M=r.pm=meet(c,'five',.47,h,r.pu);r.hx=M.x;r.hz=M.z;c.play('hop',{force:true,at:0,fade:0,loop:false})}},
  hrHail(r,dt){const c=r.q.c,p=c.g.position;r.ht+=dt;if(r.ht<.5)return;if(r.pal&&!r.sat){const M=r.pm=meet(c,'five',.47,r.pal.q.c.g.position,r.pu);r.hx=M.x;r.hz=M.z}const dx=r.hx-p.x,dz=r.hz-p.z,d=Math.hypot(dx,dz);if(d>.012&&!r.sat){const s=Math.min(d,2.6*dt);p.x+=dx/d*s;p.z+=dz/d*s;c.face2(dx,dz,Math.min(1,dt*12));c.play('jog',{speed:1.2});return}
    if(!r.sat){r.sat=1;r.nx=1.0;const h=r.pal;if(h){const q=h.q.c;const [ux,uz]=r.pu;c.face2(ux,uz);c.play('five',{force:true,at:.1,fade:.1});q.face2(-ux,-uz);q.play('five',{force:true,at:.1,fade:.1});h.five=.95;this.wait(.37,()=>{this.snd.catch();this.fx.sprite('pop',new V3(r.pm.cx,r.pm.y,r.pm.cz),.8,.22,{grow:.6})})}return}
    if(this.tr.done&&r.nx<(r.pal?.35:.95))c.face2(.5-p.x*.5,5,Math.min(1,dt*7));r.nx-=dt;if(r.nx<=0){r.nx=1.1+R()*.8;c.play(r.batter?(r.k2=!r.k2)?'pump':'wave_both':['hop','wave_both','clap'][R()*3|0],{force:true,at:0,fade:.15})}}
};
