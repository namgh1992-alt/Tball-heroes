// 손뼉과 하이파이브: 손목을 돌려 손바닥이 똑바로 마주 닿게 함 (캐릭터 앞이 +z, 오른쪽이 -x)
import * as THREE from 'three';
const V=THREE.Vector3,Q=THREE.Quaternion,ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t),hump=(a,b,c,d)=>t=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
/** n: 손바닥이 향하는 쪽, f: 손가락이 향하는 쪽, w: 시간에 따른 세기, L: 왼손도, gap: 박수 때 손목 사이 반 */
export const PALM={
  five:{aim:[-.02,.34,1],n:[0,0,1],f:[.10,1,-.10],w:hump(.26,.43,.57,.84)},
  ten:{up:.10,aim:[-.10,.42,1],n:[0,0,1],f:[.06,1,-.08],w:hump(.24,.42,.56,.80),L:1},
  low5:{up:.30,aim:[-.02,-.46,1],n:[0,.06,1],f:[-.30,-1,.10],w:hump(.24,.42,.56,.80)},
  clap:{n:[1,0,.05],f:[.04,.62,.78],w:()=>1,L:1,gap:t=>.026+.085*Math.pow(Math.sin(Math.PI*Math.min(1,(t%.36)/.36)),2)}};
const m=new THREE.Matrix4(),a=new V,b=new V,d=new V,q=new Q,p=new Q,r=new Q,g=new Q,B={};
/** 손뼈 안에서 본 손바닥·손가락 방향 */
function base(c,s){if(B[s])return B[s];const h=c.bone,i=h['index_1'+s].position,k=h['pinky_1'+s].position,f=h['middle_1'+s].position.clone().normalize(),n=f.clone().cross(i.clone().sub(k)).normalize();const o=h[s==='L'?'S_gloveball':'S_ball'];if(o){const v=o.position.clone();let u=o.parent;while(u&&u!==h['hand'+s]){v.applyMatrix4(u.matrix);u=u.parent}if(v.dot(n)<0)n.negate()}return B[s]={q:frame(f,n,new Q),mid:h['middle_1'+s].position.clone().multiplyScalar(.62),n}}
function frame(f,n,o){d.copy(f).normalize();a.copy(n).addScaledVector(d,-n.dot(d)).normalize();b.crossVectors(d,a);m.makeBasis(b,d,a);return o.setFromRotationMatrix(m)}
const X=new V,Y=new V;
/** 뼈 o를 돌려 그 끝(e)이 dir 쪽을 보게 함 (w만큼) */
function turn(o,e,dir,w){o.getWorldPosition(X);e.getWorldPosition(Y).sub(X).normalize();dir.normalize();r.setFromUnitVectors(Y,dir);o.parent.getWorldQuaternion(p);o.getWorldQuaternion(q);r.multiply(q);o.quaternion.slerp(p.invert().multiply(r),w);o.updateMatrixWorld(true)}
const T1=new V,T2=new V,T3=new V;
export function palms(c){const P=PALM[c.name];if(!P||!c.act)return;const t=c.act.time,w=P.w(t);if(w<.01||c.see===false)return;c.g.updateMatrixWorld(true);c.g.getWorldQuaternion(g);
  if(P.up){const o=c.bone.spine;o.getWorldPosition(X);T1.set(0,Math.cos(P.up),-Math.sin(P.up)).applyQuaternion(g);r.setFromUnitVectors(T2.set(0,1,0),T1);o.parent.getWorldQuaternion(p);o.getWorldQuaternion(q);r.multiply(q);o.quaternion.slerp(p.invert().multiply(r),w);o.updateMatrixWorld(true)}
  for(const s of P.L?['R','L']:['R']){const h=c.bone['hand'+s],e=c.bone['forearm'+s],z=s==='L'?-1:1,I=base(c,s);
    if(P.aim){ // 팔을 앞으로 뻗음: 위팔과 아래팔을 목표 쪽으로 돌리고 팔꿈치만 조금 굽힘
      const u=c.bone['upper_arm'+s],D=[P.aim[0]*z,P.aim[1],P.aim[2]];
      turn(u,e,T1.set(D[0]-.16*z,D[1]-.24,D[2]).applyQuaternion(g),w);turn(e,h,T1.set(D[0]+.10*z,D[1]+.20,D[2]).applyQuaternion(g),w)}
    if(P.gap){ // 박수: 아래팔을 살짝 돌려 두 손을 가운데로
      turn(c.bone['upper_arm'+s],e,T1.set(z*-.30,-.80,.62).applyQuaternion(g),1);
      const E=c.g.worldToLocal(e.getWorldPosition(T1)),H=c.g.worldToLocal(h.getWorldPosition(T2)),l=E.distanceTo(H),dx=Math.max(-.9,Math.min(.9,(-z*P.gap(t)-E.x)/l)),k=Math.sqrt(1-dx*dx);
      turn(e,h,T3.set(dx,.50*k,.866*k).applyQuaternion(g),1)}
    T1.set(P.f[0]*z,P.f[1],P.f[2]);T2.set(P.n[0]*z,P.n[1],P.n[2]);frame(T1,T2,q);q.premultiply(g).multiply(r.copy(I.q).invert());
    h.parent.getWorldQuaternion(p);h.quaternion.slerp(p.invert().multiply(q),w)}}
/** 손바닥이 at(월드 좌표)에 닿게 함. 손바닥은 n, 손가락은 f, 아래팔은 d 쪽(캐릭터 기준). k: 0이면 위팔부터 쭉 뻗고, 1이면 위팔은 지금 자세로 두고 아래팔과 손만 옮김 */
export function grab(c,s,at,f,n,d,k){const B=c.bone,u=B['upper_arm'+s],e=B['forearm'+s],h=B['hand'+s],I=base(c,s),E=e.userData.p0||(e.userData.p0=e.position.clone());c.g.getWorldQuaternion(g);e.position.copy(E);const up=u.quaternion.clone();
  frame(T1.set(...f),T2.set(...n),q);q.premultiply(g).multiply(r.copy(I.q).invert());const hq=new Q().copy(q),w=at.clone().sub(T3.copy(I.mid).applyQuaternion(hq));
  turn(u,e,T1.copy(w).sub(u.getWorldPosition(new V)),1);u.quaternion.slerp(up,k);u.updateMatrixWorld(true);
  // 아래팔이 손목에서 끝나게 놓음
  const D=T1.copy(w).sub(u.getWorldPosition(new V)).normalize().lerp(T2.set(...d).applyQuaternion(g).normalize(),k).normalize().clone(),el=w.clone().addScaledVector(D,-h.position.length());e.position.copy(u.worldToLocal(el));e.updateMatrixWorld(true);turn(e,h,D,1);
  h.parent.getWorldQuaternion(p);h.quaternion.copy(p.invert().multiply(hq));h.updateMatrixWorld(true)}
/** 손바닥 한가운데의 자리 */
export const palmPos=(c,s='R',o=new V)=>{const I=base(c,s);return c.bone['hand'+s].localToWorld(o.copy(I.mid))};
