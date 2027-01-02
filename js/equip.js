// 상점 장비의 겉모습: 받은 배트·글러브 그림을 입체로 옮김. 스킨을 끼면 같은 모양에 스킨 무늬를 입힘
import * as THREE from 'three';
import {BATS,GLOVES} from './eqdata.js';
import {NQ,patOf} from './eqnew.js';
const BN=['기본 배트','깃털 배트(소)','든든 배트(중)','우르릉 배트(대)'],GN=['기본 글러브','찰떡 글러브','날쌘 글러브','넓적 글러브'];
const ix=(L,n)=>Math.max(0,L.indexOf(n)),url=f=>new URL('../art/'+f,import.meta.url).href,G={},M={},T={},Q={};
const img=f=>Q[f]||(Q[f]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url(f)}));
const ready=new Set();export const maskReady=()=>ready.has('s');
/** 그림에서 한 칸을 떼어 무늬로. 불러오기 전에는 비슷한 단색 */
function sheet(key,w,h,base,file,draw){if(T[key])return T[key];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:!!key.startsWith('s')});x.fillStyle=base;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=THREE.RepeatWrapping;img(file).then(i=>{if(i){draw(x,i);t.needsUpdate=true}ready.add(key[0])});return T[key]=t}
const BC=['#dc2f34','#f3ecdf','#223c7c','#f98a1f'],GC=['#9a5230','#efe3cd','#1f7279','#cf8527'];
function batGeo(i){if(G['b'+i])return G['b'+i];const P=BATS[i].map(p=>new THREE.Vector2(p[0],p[1])).reverse(),g=new THREE.LatheGeometry(P,22),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setY(k,(p.getY(k)+.169)/.81);return G['b'+i]=g}
export function batMesh(eq,skin){const q=NQ[eq],i=q?q.i:ix(BN,eq),g=batGeo(i);if(skin)return new THREE.Mesh(g,skin);
  if(q)return new THREE.Mesh(g,M[eq]||(M[eq]=new THREE.MeshStandardMaterial({map:patOf(eq),roughness:.6,envMapIntensity:.85})));
  return new THREE.Mesh(g,M['b'+i]||(M['b'+i]=new THREE.MeshStandardMaterial({map:sheet('b'+i,256,512,BC[i],'eqbat.webp',(x,m)=>x.drawImage(m,i*256+3,0,250,512,0,0,256,512)),roughness:.86,envMapIntensity:.7})))}
/** 글러브: 윤곽 안을 앞뒤 두 겹으로 부풀리고, 가운데는 오목한 주머니로 */
const SC=.00084;
function gloveGeo(i){if(G['g'+i])return G['g'+i];const {w,h,nb,p,t}=GLOVES[i],n=p.length/3,pos=[],uv=[],id=[],S=384,pad=8,I=S-2*pad;
  const cx=w*.52,cy=h*.60,at=(X,Y,d)=>{const r=Math.hypot((X-cx)/(w*.50),(Y-cy)/(h*.60)),rim=Math.min(1.25,r),m=.066*rim*rim*rim-.012+(Y<h*.35?.018*Math.pow((h*.35-Y)/(h*.35),2):0);const e=Math.sqrt(1-Math.pow(1-Math.min(1,d/20),2)),hand=Math.exp(-(Math.pow((X-w*.52)/(w*.24),2)+Math.pow((Y-h*.80)/(h*.26),2)));return[m+.024+(.0135+.017*hand)*e,m+.024-(.0135+.044*hand)*e]};
  for(const s of [0,1])for(let k=0;k<n;k++){const X=p[k*3],Y=p[k*3+1],d=p[k*3+2],z=at(X,Y,d)[s];pos.push(-(X-w*.53)*SC,(h-Y)*SC-.022,z);uv.push((pad+X/w*I)/S,1-(s*S+pad+Y/h*I)/(2*S))}
  for(let k=0;k<t.length;k+=3){const [a,b,c]=[t[k],t[k+1],t[k+2]];id.push(a,b,c,n+a,n+c,n+b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();
  // 앞뒤가 만나는 가장자리는 법선을 바깥으로 이어 줌
  const N=g.attributes.normal;for(let k=0;k<nb;k++){const a=new THREE.Vector3().fromBufferAttribute(N,k).add(new THREE.Vector3().fromBufferAttribute(N,n+k));a.x+=(pos[k*3]-.01)*.6;a.y+=(pos[k*3+1]-.11)*.6;a.z+=.02;a.normalize();N.setXYZ(k,a.x,a.y,a.z);N.setXYZ(n+k,a.x,a.y,a.z)}
  return G['g'+i]=g}
export function gloveMesh(eq,s,pat){const q=NQ[eq];let i=q?q.i:ix(GN,eq);if(q&&!s){s={n:eq,l:q.l};pat=patOf(eq)}if(!s)return new THREE.Mesh(gloveGeo(i),M['g'+i]||(M['g'+i]=new THREE.MeshStandardMaterial({map:sheet('g'+i,384,768,GC[i],'eqglove.webp',(x,m)=>x.drawImage(m,i*384,0,384,768,0,0,384,768)),roughness:.72,envMapIntensity:.8})));
  i=i===3?3:1;const key='s'+i+s.n;if(!M[key]){const f='#'+new THREE.Color(s.l).getHexString(),c=document.createElement('canvas');const paint=()=>{const q=T[key];if(!q||!q.mask)return;const x=q.image.getContext('2d');for(const r of [0,1])x.drawImage(pat.image,0,0,512,512,0,r*384,384,384);const a=x.getImageData(0,0,384,768),d=a.data,m=q.mask,L=new THREE.Color(s.l).convertLinearToSRGB();for(let k=0;k<d.length;k+=4){const v=m[k]/255*1.25,l=m[k+1]/255;d[k]=(d[k]*(1-l)+L.r*255*l)*v;d[k+1]=(d[k+1]*(1-l)+L.g*255*l)*v;d[k+2]=(d[k+2]*(1-l)+L.b*255*l)*v}x.putImageData(a,0,0);q.needsUpdate=true};
    sheet(key,384,768,f,'eqmask.webp',(x,m)=>{x.drawImage(m,(i===3?1:0)*384,0,384,768,0,0,384,768);T[key].mask=x.getImageData(0,0,384,768).data;paint()});(pat.userData.re=pat.userData.re||[]).push(paint);
    M[key]=new THREE.MeshStandardMaterial({map:T[key],roughness:s.m?.38:.66,metalness:s.m?.2:0,envMapIntensity:.9})}
  return new THREE.Mesh(gloveGeo(i),M[key])}
