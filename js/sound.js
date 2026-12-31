// 소리 파일 없이 브라우저가 직접 만드는 효과음
import {VOICE} from './voice.js';
let ac,out,nb;export const opt={on:true,voice:true,bgm:true};
/** 직접 만든 소리 파일이 생기면 여기에 이름을 적어요. 예: ump_out:'sounds/ump_out.mp3'
    적힌 소리는 파일로, 없는 소리는 아래 코드가 만든 소리로 나와요. */
export const FILES={};
/** 심판 음성: 미리 풀어 두고, 새로 외치면 앞의 외침은 끊음 */
const vb={};let vs=null;function voices(){for(const k in VOICE)if(!vb[k]){const b=Uint8Array.from(atob(VOICE[k]),c=>c.charCodeAt(0)).buffer;vb[k]=new Promise(r=>{try{const q=ac.decodeAudioData(b,r,()=>r(null));if(q&&q.catch)q.catch(()=>r(null))}catch{r(null)}})}}
function shout(k,t){if(!VOICE[k]||!ok())return false;voices();const at=ac.currentTime;vb[k].then(b=>{if(!b)return speak(t,false,UMP[t]);if(ac.currentTime-at>1)return;try{vs&&vs.stop()}catch{}try{speechSynthesis.cancel()}catch{}const s=vs=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=1.7;s.connect(g).connect(out);s.start(ac.currentTime+.05)});return true}
const buf={};async function getBuf(k){if(!FILES[k])return null;if(buf[k]===undefined)buf[k]=fetch(FILES[k]).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>null);return buf[k]}
function file(k,v=1){if(!FILES[k]||!ac)return false;getBuf(k).then(b=>{if(b){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;s.connect(g).connect(out);s.start()}});return true}
export function unlock(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{}}if(ac&&ac.state==='suspended')ac.resume();if(ac)voices();music()}
const ok=()=>opt.on&&ac&&ac.state==='running';
function tone(f,t,d,v=.2,type='sine',f2){const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.006);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(out);o.start(n);o.stop(n+d+.02)}
function noise(t,d,v,f,q=1,f2,at=.004){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+t;s.buffer=nb;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+d);b.Q.value=q;g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(b).connect(g).connect(out);s.start(n,Math.random());s.stop(n+d+.03)}
const w=f=>(...a)=>{if(ok())f(...a)};
const sfx=(k,f)=>w((...a)=>{if(!file('sfx_'+k))f(...a)});
export const snd={
 bat:sfx('bat',(p=1)=>{noise(0,.05,.9*p,1900,.8);tone(310,0,.09,.5*p,'triangle',150);tone(980,0,.05,.22*p,'square',500)}),thud:sfx('thud',(v=1)=>{noise(0,.07,.5*v,240,1)}),catch:sfx('catch',()=>{noise(0,.06,.55,900,1.1);tone(170,0,.07,.35,'sine',90)}),
 whoosh:sfx('whoosh',()=>noise(0,.2,.25,500,1.2,1800,.08)),slide:sfx('slide',()=>noise(0,.45,.4,700,.6,300,.05)),whistle:sfx('whistle',()=>{tone(2300,0,.12,.10,'square');tone(2300,.16,.3,.10,'square')}),soft:w(()=>tone(1700,0,.1,.07,'square')),
 out:sfx('out',()=>{tone(523,0,.1,.18,'triangle');tone(392,.1,.2,.18,'triangle')}),tick:w(()=>tone(880,0,.05,.12,'triangle')),good:sfx('good',()=>{[659,784,1047].forEach((f,i)=>tone(f,i*.08,.2,.16,'triangle'))}),bad:sfx('bad',()=>{tone(300,0,.16,.14,'triangle',240)}),coin:sfx('coin',()=>{tone(988,0,.07,.13,'square');tone(1319,.07,.2,.11,'square')}),
 cheer:sfx('cheer',(v=.6)=>{for(let i=0;i<4;i++)noise(i*.07,1.1+i*.12,.16*v,700+i*420,.7,900+i*300,.25);for(let i=0;i<9;i++)noise(.1+Math.random()*1,.03,.18*v,2300,1)}),
 step:w((k=0)=>{tone(520+k*420,0,.06,.15,'triangle');noise(0,.03,.12,1800,1.2)}),roll:w((d=1)=>{for(let i=0;i<d*22;i++)noise(i/22,.05,.05+.10*i/(d*22),260,1.4)}),heart:w(()=>{tone(74,0,.16,.55,'sine',48);tone(66,.24,.20,.42,'sine',42)}),pop:w((k=0)=>{tone(392*Math.pow(1.122,k*2),0,.13,.16,'triangle')}),beam:w(()=>{noise(0,.5,.4,300,.7,2400,.02);tone(196,0,.6,.22,'triangle',392)}),
 fanfare:w((g=1)=>{const L=[[523,659,784],[587,740,880],[659,831,988],[784,988,1175,1568]][Math.min(3,g)];L.forEach((f,i)=>tone(f,i*.12,.5,.17,'triangle'));tone(L[L.length-1]*2,L.length*.12,.7,.08)}),
 say(t){if(!opt.voice)return;const k={'플레이!':'ump_play','아웃!':'ump_out','세이프!':'ump_safe','스트라이크!':'ump_strike','파울!':'ump_foul','홈런!':'ump_homerun','2루타!':'ump_double','공수 교대!':'ump_change','페어!':'ump_fair','정지!':'ump_dead','잔루!':'ump_lob','런다운!':'ump_rundown','콜드게임!':'ump_cold'}[t];if(ok()){if(!VOICE[k]){tone(392,0,.07,.06,'triangle',523)}duck(1.2)}if(k&&(file(k,1.25)||shout(k,t)))return;speak(t,false,UMP[t])},
 mood(hot){if(want==='match'||want==='tense')music(hot?'tense':'match')}};
/** 심판의 외침: 소리 내는 말, 빠르기, 높이 */
const UMP={'세이프!':['세이프.',.98,1.12],'런다운!':['런다운.',1,1.12],'콜드게임!':['콜드게임.',.98,1.12]};
/** 외칠 때 배경음악을 잠깐 줄임 */
function duck(d){if(!bus)return;const g=bus.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(.30,n+.06);g.setValueAtTime(.30,n+d);g.linearRampToValueAtTime(1,n+d+.4)}
let vo=null;function koVoice(){if(!vo)try{const L=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));const best=v=>(/SunHi|Yuna|Heami|Sora|JiMin|SeoHyeon|여/i.test(v.name)?4:0)+(/natural|neural|online|enhanced|premium/i.test(v.name)?3:0)+(/google/i.test(v.name)?2:0);vo=L.sort((a,b)=>best(b)-best(a))[0]||null}catch{}return vo}
/** 기기에 들어 있는 한국어 목소리로 말하기 */
export function speak(t,calm,U){try{speechSynthesis.cancel();if(!t)return;const u=new SpeechSynthesisUtterance(U?U[0]:t);u.lang='ko-KR';const v=koVoice();if(v)u.voice=v;u.rate=U?U[1]:calm?.95:1.2;u.pitch=U?U[2]:calm?1.05:1.2;u.volume=1;speechSynthesis.speak(u)}catch{}}
// ---------- 배경음악: 코드가 직접 연주하는 짧은 곡 (여덟 마디 반복)
const N=t=>t.trim().split(/\s+/).map(x=>x==='.'?0:+x);
const SONG={
 home:{bpm:116,v:.085,lead:N('72 . 76 . 79 . 76 . 81 . 79 76 . 72 . . 77 . 81 . 84 . 81 77 79 . . 74 79 . . . 76 . 79 . 84 . 79 . 83 . 79 76 . 71 . . 77 79 81 . 79 77 74 . 72 . . 67 72 . . .'),ch:[[48,64,67],[45,60,64],[53,65,69],[43,62,67],[48,64,67],[52,64,67],[53,65,69],[48,64,67]],dr:'k.hhs.h.'},
 match:{bpm:124,v:.05,lead:N('. . 69 . 72 . 74 . 76 . . 74 72 . . . . . 69 . 72 . 74 . 79 . . 76 74 . . . . . 77 . 76 . 72 . 74 . . 72 69 . . . 67 . 69 . 72 . 69 . 69 . . . . . . .'),ch:[[45,60,64],[45,60,64],[53,60,65],[43,59,62],[53,60,65],[50,62,65],[43,59,62],[45,60,64]],dr:'k.h.s.hh'},
 tense:{bpm:138,v:.06,lead:N('69 . . 69 . . 71 . 72 . . 71 . . 69 . 69 . . 69 . . 71 . 74 . . 72 . . 71 .'),ch:[[45,57,60],[45,57,60],[53,57,60],[52,56,59]],dr:'k.k.s.k.'},
 gacha:{bpm:104,v:.07,lead:N('76 . 79 83 . 79 76 . 74 . 77 81 . 77 74 . 72 . 76 79 . 76 72 . 74 . 71 . 67 . . .'),ch:[[48,64,67],[50,65,69],[45,60,64],[43,59,62]],dr:'h.h.h.h.'},
 win:{bpm:126,v:.09,lead:N('72 72 72 76 79 . 76 79 84 . . 83 84 . . . 81 81 81 84 86 . 84 81 79 . . 76 79 . . .'),ch:[[48,64,67],[48,64,67],[53,65,69],[43,62,67]],dr:'k.hhs.hh'},
 lose:{bpm:92,v:.07,lead:N('76 . 74 . 72 . 74 . 76 . . . 72 . . . 77 . 76 . 74 . 72 . 74 . . . 79 . . .'),ch:[[48,64,67],[45,60,64],[53,65,69],[43,59,62]],dr:'h...h...'}};
let want='',playing='',tmr=0,nextT=0,st=0,bus=null,loopSrc=null;const hz=m=>440*2**((m-69)/12);
function v1(f,t,d,v,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.03)}
function drum(k,t,v){if(k==='k'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(v*2.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(bus);o.start(t);o.stop(t+.18);return}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='highpass';f.frequency.value=k==='s'?1500:6500;const d=k==='s'?.12:.04;g.gain.setValueAtTime(v*(k==='s'?1.1:.45),t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+d+.02)}
function sched(){const S=SONG[playing];if(!S||!ac)return;const dt=30/S.bpm;if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.35){const L=S.lead.length,i=st%L,b=(i/8|0)%S.ch.length,q=i%8,c=S.ch[b];const n=S.lead[i];if(n){v1(hz(n),nextT,dt*1.9,S.v,'triangle');v1(hz(n+12),nextT,dt*.8,S.v*.18,'sine')}if(q===0||q===4)v1(hz(c[0]),nextT,dt*3,S.v*1.1,'triangle');if(q%4===2){v1(hz(c[1]),nextT,dt*1.4,S.v*.35,'square');v1(hz(c[2]),nextT,dt*1.4,S.v*.35,'square')}const d=S.dr[q];if(d!=='.')drum(d,nextT,S.v);st++;nextT+=dt}}
/** 배경음악 바꾸기. 이름 없이 부르면 설정만 다시 살핌 */
export function music(n){if(n)want=n;if(!ac||ac.state==='closed')return;const p=opt.bgm&&document.visibilityState==='visible'?want:'';if(p===playing)return;playing=p;clearInterval(tmr);if(loopSrc){try{loopSrc.stop()}catch{}loopSrc=null}if(bus){const b=bus;b.gain.linearRampToValueAtTime(0,ac.currentTime+.25);setTimeout(()=>b.disconnect(),400)}bus=null;if(!p)return;bus=ac.createGain();bus.gain.value=1;bus.connect(out);
  if(FILES['bgm_'+p]){getBuf('bgm_'+p).then(b=>{if(b&&playing===p){loopSrc=ac.createBufferSource();loopSrc.buffer=b;loopSrc.loop=true;const g=ac.createGain();g.gain.value=.5;loopSrc.connect(g).connect(bus);loopSrc.start()}});return}
  st=0;nextT=ac.currentTime+.08;sched();tmr=setInterval(sched,120)}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>music());
