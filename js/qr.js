// 기록을 QR로 옮기기: 기록을 줄여 여러 장의 QR로 나눠 보여 주고, 새 기기가 카메라로 모음. 서버를 거치지 않음
const N=560,MS=230,H=8,enc=new TextEncoder(),dec=new TextDecoder();
const crc=b=>{let c=~0;for(const x of b){c^=x;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xedb88320:0)}return ~c>>>0};
const thru=async(b,T)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer());
/** 기록 → QR 한 장씩의 내용. 앞의 8바이트: 'TH', 묶음 번호 둘, 전체 장수 둘, 몇 번째 둘 */
export async function pack(o){const raw=enc.encode(JSON.stringify(o));let z=0,b=raw;if(self.CompressionStream){try{b=await thru(raw,new CompressionStream('deflate-raw'));z=1}catch{b=raw}}
  const c=crc(b),p=new Uint8Array(b.length+5);p[0]=z;new DataView(p.buffer).setUint32(1,c);p.set(b,5);const t=Math.ceil(p.length/N),L=[];
  for(let i=0;i<t;i++){const d=p.subarray(i*N,i*N+N),f=new Uint8Array(H+d.length);f.set([84,72,c&255,c>>8&255,t>>8,t&255,i>>8,i&255]);f.set(d,H);L.push(f)}return L}
/** 찍은 QR을 모음. 다 모이면 o에 기록이 들어감 */
export class Bag{constructor(){this.id=-1;this.t=0;this.m=new Map()}
  add(b){if(!b||b.length<=H||b[0]!==84||b[1]!==72)return false;const id=b[2]|b[3]<<8,t=b[4]<<8|b[5],i=b[6]<<8|b[7];if(!t||t>400||i>=t)return false;if(id!==this.id||t!==this.t){this.id=id;this.t=t;this.m.clear()}this.m.set(i,Uint8Array.from(b.slice(H)));return true}
  get n(){return this.m.size}
  async open(){if(!this.t||this.n<this.t)return null;const L=[];for(let i=0;i<this.t;i++)L.push(...this.m.get(i));const p=Uint8Array.from(L),b=p.subarray(5);if(crc(b)!==new DataView(p.buffer).getUint32(1))throw Error('crc');
    return dec.decode(p[0]?await thru(b,new DecompressionStream('deflate-raw')):b)}}
/** 판에 QR을 차례로 그림. 반환: 멈추기 */
export async function play(cv,L,say){const q=(await import('../lib/qrgen.min.js')).default;q.stringToBytes=s=>Array.from(s,c=>c.charCodeAt(0));const g=cv.getContext('2d');let i=0,im=[];
  const at=k=>{if(im[k])return im[k];const r=q(0,'L');let s='';for(const x of L[k])s+=String.fromCharCode(x);r.addData(s,'Byte');r.make();return im[k]=r};
  const draw=()=>{const r=at(i),n=r.getModuleCount(),u=Math.max(3,Math.floor(720/(n+8))),W=(n+8)*u;if(cv.width!==W)cv.width=cv.height=W;g.fillStyle='#fff';g.fillRect(0,0,W,W);g.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(r.isDark(y,x))g.fillRect((x+4)*u,(y+4)*u,u,u);say&&say(i,L.length);i=(i+1)%L.length};
  draw();const t=L.length>1?setInterval(draw,MS):0;return ()=>clearInterval(t)}
/** 영상(카메라나 찍어 둔 동영상)에서 QR을 찾음. 반환: 멈추기 */
export async function scan(v,bag,say,done){const jsQR=(await import('../lib/jsqr.min.js')).default,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=c.height=640;let on=true,k=0,last=-1;
  const go=async()=>{if(!on)return;if(v.readyState>=2&&v.videoWidth&&(v.bitmap?k<2:v.currentTime!==last)){last=v.currentTime;const s=Math.min(v.videoWidth,v.videoHeight),f=[1,.72][k++%2],w=s*f;g.drawImage(v.bitmap||v,(v.videoWidth-w)/2,(v.videoHeight-w)/2,w,w,0,0,640,640);const r=jsQR(g.getImageData(0,0,640,640).data,640,640,{inversionAttempts:'dontInvert'});
      if(r&&on){const a=bag.add(r.binaryData);say(a?'ok':'other');if(a&&bag.n>=bag.t){try{const o=await bag.open();if(on){on=false;return done(o)}}catch{bag.m.clear();say('again')}}}}
    setTimeout(go,v.paused?60:12)};go();return ()=>{on=false}}
