// 선수마다 다른 눈과 눈썹: 시트에서 따 온 윤곽(faces.js)에 맞춰 기본 얼굴의 점을 옮김
import {FACE,LIKE,FH} from './faces.js';
const {F,E,S,nx,nz,x0,x1,z0,z1,h}=FH,EX=.247*F,CZ=E+.018*F,IX=.199*F,K=1.05;   // K: 시트의 얼굴 너비에 견준 눈 크기에 맞춤
// 기본 얼굴의 눈 윤곽(반지름, 72개)
const EYE=[1393,1400,1405,1408,1409,1408,1404,1400,1394,1386,1378,1368,1358,1348,1337,1327,1317,1307,1300,1294,1292,1293,1297,1302,1307,1312,1317,1321,1323,1325,1326,1329,1333,1340,1350,1363,1379,1397,1417,1437,1456,1472,1484,1492,1493,1487,1473,1452,1424,1393,1365,1341,1324,1312,1305,1301,1300,1302,1306,1311,1317,1321,1325,1326,1327,1329,1334,1342,1352,1364,1375,1384].map(v=>v/1e4);
const T2=Math.PI*2,ring=(R,a)=>{const i=((a%T2+T2)%T2)/T2*R.length,j=Math.floor(i),f=i-j;return R[j%R.length]*(1-f)+R[(j+1)%R.length]*f},lp=(X,Y,t)=>{let i=0;while(i<X.length-2&&t>X[i+1])i++;const k=Math.max(0,Math.min(1,(t-X[i])/(X[i+1]-X[i])));return Y[i]+(Y[i+1]-Y[i])*k};
/** 얼굴 면의 앞뒤 높이 */
function H(x,z){const u=Math.max(0,Math.min(nx-1.001,(x-x0)/(x1-x0)*(nx-1))),v=Math.max(0,Math.min(nz-1.001,(z-z0)/(z1-z0)*(nz-1))),i=u|0,j=v|0,a=u-i,b=v-j,q=(j*nx+i);return ((h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+nx]*(1-a)+h[q+nx+1]*a)*b)/1e4}
// 눈썹: 기본 선과 두께
const N=60,B0=Array.from({length:N+1},(_,i)=>{const t=i/N;return [lp([0,.25,.5,.75,1],[.134,.195,.260,.327,.388],t)*F,E+lp([0,.12,.25,.5,.75,1],[.244,.254,.260,.254,.228,.186],t)*F]}),BP=q=>q<.12?.55+.45*q/.12:q<.5?1:1-.62*((q-.5)/.5)**1.6;
const nrm=(P,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [-z/l,x/l]};
export const browOf=n=>{const f=FACE[n]||FACE[LIKE[n]];return FACE[n]?'#'+f[4]:null};
/** g: 합친 얼굴, part: 점마다의 재질 번호(1 흰자, 2 속눈썹·선, 3 눈동자, 4 눈썹) */
export function shapeFace(g,part,n){
  const f=FACE[n]||FACE[LIKE[n]];if(!f)return g;const [cx,cz,R0,b]=f,m0=R0.reduce((a,v)=>a+v)/R0.length,R=R0.map(v=>v/1000*Math.max(131,Math.min(146,m0))/m0),cxx=cx/1000*F*K,czz=E+cz/1000*F*K,mean=R.reduce((a,v)=>a+v)/R.length,ik=Math.max(.9,Math.min(1.12,mean/.1385))*K;
  const [xi,xo,zi,zm,zo,w,ro,ri]=b.map((v,i)=>v/1000*(i<6?K:1)),B1=Array.from({length:N+1},(_,i)=>{const t=i/N;return [(xi+(xo-xi)*t)*F,E+(zi*(1-t)*(1-2*t)+zm*4*t*(1-t)+zo*t*(2*t-1))*F]}),pr=t=>t<.12?.42+.58*Math.sqrt(t/.12):t<.5?1:1-(1-ro*.8)*((t-.5)/.5)**1.6;
  const P=g.attributes.position,M=g.morphAttributes.position||[];let lo=1e9;for(let i=0;i<P.count;i++)if(part[i]===1){const o=P.getZ(i)-H(P.getX(i),P.getY(i));if(o>-.01)lo=Math.min(lo,o)}
  const eye=(x,z)=>{const s=x<0?-1:1,dx=x*s-EX,dz=z-CZ,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx),k=K*ring(R,a)/ring(EYE,a);return [s*(cxx+dx*k),czz+dz*k]},iris=(x,z)=>{const s=x<0?-1:1;return [s*(IX*K+(x*s-IX)*ik),E+(z-E)*ik]};
  const brow=(x,z)=>{const s=x<0?-1:1,u=x*s;let bi=0,bd=1e9;for(let i=0;i<=N;i++){const d=(B0[i][0]-u)**2+(B0[i][1]-z)**2;if(d<bd){bd=d;bi=i}}const n0=nrm(B0,bi),o=(u-B0[bi][0])*n0[0]+(z-B0[bi][1])*n0[1],t=bi/N,n1=nrm(B1,bi),q=o/(15.4*S/2*BP(t))*(w*F/2)*pr(t);return [s*(B1[bi][0]+n1[0]*q),B1[bi][1]+n1[1]*q]};
  for(let i=0;i<P.count;i++){let k=part[i];if(!k)continue;const x=P.getX(i),y=P.getY(i),z=P.getZ(i),off=z-H(x,y);if(k===1&&off>lo+.0032)k=3;if(k===3&&off<-.01)k=2;const W=k===4?brow:k===3?iris:eye,[a,c]=W(x,y),nz_=z+H(a,c)-H(x,y)+(k===4?0:.0022+Math.max(0,Math.abs(a)/F-.33)*.03);P.setXYZ(i,a,c,nz_);
    for(const m of M){const mx=x+m.getX(i),my=y+m.getY(i),mz=z+m.getZ(i);let e,d;if(k===4){e=a+mx-x;d=c+my-y}else[e,d]=W(mx,my);m.setXYZ(i,e-a,d-c,mz+H(e,d)-H(mx,my)+(k===4?0:.0022+Math.max(0,Math.abs(e)/F-.33)*.03)-nz_)}}
  return g}
export const PART=n=>n==='eye_white'?1:n==='lash'||n==='crease'?2:n==='iris'||n==='iris2'||n==='pupil'?3:n==='hair'?4:0;
