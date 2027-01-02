// 시상식: 우승팀이 시상대에 서고 주장이 트로피를 들어 올림. 구장 위에 잠깐 세우는 무대라 경기 계산과는 관계없음
import * as THREE from 'three';
import {Character} from './chars.js';
import {trophy,NB,NL} from './trophy.js';
import {grab} from './palm.js';
// SC: 트로피 크기, NK: 손으로 잡는 목 한가운데의 높이, NR: 목의 반지름
const SC=.74,NK=(NB+NL*.5)*SC,NR=.066*SC,tA=new THREE.Vector3(),UP=['shoulderL','upper_armL','shoulderR','upper_armR'];
export class Ceremony{
  constructor({scene,stadium,light,team,low,calm,snd,kind}){Object.assign(this,{scene,stadium,light,calm,snd,t:0,up:0,fire:1.2});this.g=new THREE.Group();this.g.position.set(0,0,-7);scene.add(this.g);
    const P=team.players.slice().sort((a,b)=>b.st.reduce((x,y)=>x+y)-a.st.reduce((x,y)=>x+y)),n=P.length,B=n>6?5:3,col=new THREE.Color(team.uni.a),box=(w,h,d,y,z,c)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.7}));o.position.set(0,y,z);o.castShadow=o.receiveShadow=true;this.g.add(o)};
    const W=B*1.02+.5;box(W+.5,.28,3.5,.14,-.25,'#f4efe2');box(W,.72,1.15,.64,-1.15,col);box(1.5,.30,1.2,.15,2.0,'#ffcf3f');
    // 뒷줄, 앞줄, 가운데 주장
    const S=[[0,.30,2.0]],F=n-1-B;for(let i=0;i<B;i++)S.push([(i-(B-1)/2)*1.02,1.0,-1.15]);for(let i=0;i<F;i++){const k=i-(F-1)/2;S.push([(k+Math.sign(k)*.30)*1.06,.28,.25])}
    this.c=P.map((p,i)=>{const c=new Character(p,team.uni);c.prop({});const [x,y,z]=S[i];c.at(x,z);c.g.position.y=c.y0=y;c.g.rotation.y=-x*.05;c.play(i?i%3?'clap':'idle':'idle',{at:i*.27});c.smile&&c.smile();this.g.add(c.g);return c});
    {const c=this.c[0];c.play('cheer',{fade:0,force:true});c.mixer.update(.24);this.hi=UP.map(b=>c.bone[b].quaternion.clone());c.play('idle',{fade:0,force:true});c.hset=['ball','ball']}this.tr=trophy(kind);this.tr.scale.setScalar(SC);this.g.add(this.tr);
    // 종이 꽃가루
    this.N=low?70:200;const cs=['#ff5a5f','#ffd23f','#3ec1d3','#7bd389','#a06cd5','#ffffff'];this.cf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.055),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),this.N);this.cf.frustumCulled=false;this.q=Array.from({length:this.N},(_,i)=>{this.cf.setColorAt(i,new THREE.Color(cs[i%6]));return [(Math.random()-.5)*9,Math.random()*6.5,(Math.random()-.5)*5+1,Math.random()*6.3,.55+Math.random()*.6]});this.g.add(this.cf);this.o=new THREE.Object3D();this.update(0)}
  update(dt){const t=this.t+=dt,c0=this.c[0];
    if(t>1.7&&!this.up){this.up=1;c0.express('wow',.8);this.snd&&this.snd.fanfare(3)}
    if(t>2.45&&this.up===1){this.up=2;this.c.forEach((c,i)=>{if(i){c.play(['hop','cheer','clap','wave_both','pump','heart'][i%6],{force:true,at:(i*.17)%.5,loop:true});c.express('joy',90)}});c0.express('joy',90);this.snd&&this.snd.cheer(1)}
    // 주장: 가슴 앞에 든 트로피를 머리 위로 번쩍. 그다음에는 발을 구르며 기뻐함
    const k=Math.min(1,Math.max(0,(t-1.7)/.75)),e=k<1?k*k*(3-2*k)+Math.sin(k*Math.PI)*.10:1,w=Math.max(0,t-2.6),jump=this.up>1?Math.abs(Math.sin(w*3.6))*.10*Math.min(1,w):0;
    for(const c of this.c){if(this.up>1&&c!==c0&&c.name!=='hop'&&c.name!=='cheer'){const i=this.c.indexOf(c);c.g.position.y=c.y0+Math.abs(Math.sin(w*3.3+i))*.07}c.update(dt)}
    c0.g.position.y=c0.y0+jump;const ry=c0.g.rotation.y=Math.sin(w*.9)*.18*Math.min(1,w*.5);
    // 목이 가슴 앞(0)에서 이마 앞(1)으로. 손은 늘 목의 양옆을 잡음
    const q=Math.min(1,e),L=(a,b)=>a+(b-a)*e,y=L(.64,1.235+NK),f=L(.29,.31)+Math.sin(Math.min(1,k)*Math.PI)*.14,p=c0.g.position;this.tr.position.set(p.x+Math.sin(ry)*f,p.y+y-NK,p.z+Math.cos(ry)*f);this.tr.rotation.y=ry;UP.forEach((b,i)=>c0.bone[b].quaternion.slerp(this.hi[i],q));this.g.updateMatrixWorld(true);
    for(const s of ['L','R']){const z=s==='L'?1:-1;grab(c0,s,this.tr.localToWorld(tA.set(z*NR/SC,NK/SC,.01)),[z*-.35,.12,1],[-z,0,-.1],[z*-.25,.35,1],q)}
    if(this.up>1&&(this.fire-=dt)<0){this.fire=3.4;this.stadium.celebrate&&this.stadium.celebrate()}
    const on=t>2.3?1:0;this.q.forEach((q,i)=>{if(on){q[1]-=dt*q[4];q[3]+=dt*2.4;if(q[1]<0)q[1]=6.5}this.o.position.set(q[0]+Math.sin(q[3])*.25,on?q[1]:-9,q[2]);this.o.rotation.set(q[3]*1.3,q[3],i);this.o.updateMatrix();this.cf.setMatrixAt(i,this.o.matrix)});this.cf.instanceMatrix.needsUpdate=true;this.stadium.crowd.hype=1;this.stadium.crowd.update(dt)}
  /** 트로피를 가까이 보다가 팀 전체로 물러남 */
  view(cam,w,h){const t=this.t,k=this.calm?1:Math.min(1,Math.max(0,(t-1.3)/1.5)),e=k*k*(3-2*k),as=w/h,tall=as<.9,z=this.g.position.z,f=tall?50:36,L=(a,b)=>a+(b-a)*e;
    if(cam.view&&cam.view.enabled)cam.clearViewOffset();cam.aspect=as;cam.fov=f;const tn=Math.tan(f/2*Math.PI/180),D=Math.max((this.c.length>6?tall?1.5:1.7:1.3)/tn/as,(tall?1.3:1.62)/tn),s=this.calm?0:Math.sin(t*.25)*.45*e;
    cam.position.set(s,L(1.35,1.5),z+2+L(2.5/Math.min(1,as*1.35),D));cam.lookAt(0,L(1.0,tall?1.3:1.58),z+1.2);cam.updateProjectionMatrix();this.light.focus(0,z+1,9)}
  dispose(){this.c.forEach(c=>c.dispose());this.g.removeFromParent();this.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){o.geometry.dispose();o.material.dispose()}})}
}
