// 관중석 어린이: 받은 그림 12명을 판 한 장씩에 골라 그림
import * as THREE from 'three';
export const kidShader=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float aK;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((mod(aK,4.)+uv.x)/4.,(2.-floor(aK/4.)+uv.y)/3.);')};
let KM=null;export const kidMat=()=>{if(KM)return KM;const t=new THREE.TextureLoader().load(new URL('../art/kids.webp',import.meta.url).href);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;KM=new THREE.MeshStandardMaterial({map:t,alphaTest:.3,roughness:.9,side:THREE.DoubleSide,color:'#e9e4dc'});KM.userData.keepShader=true;KM.onBeforeCompile=kidShader;KM.customProgramCacheKey=()=>'kids';return KM};
export const kidGeo=()=>{const g=new THREE.PlaneGeometry(.80,.80);g.translate(0,.80,.10);const n=g.attributes.normal;for(let i=0;i<4;i++)n.setXYZ(i,0,.55,.83);return g};
