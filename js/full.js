// 휴대폰과 태블릿을 가로로 돌리면 전체화면, 세로로 돌리면 원래 화면
const D=document,R=D.documentElement,O=screen.orientation;
const cur=()=>D.fullscreenElement||D.webkitFullscreenElement||null;
export const canFull=()=>!!((D.fullscreenEnabled||D.webkitFullscreenEnabled)&&(R.requestFullscreen||R.webkitRequestFullscreen));
export const touchy=()=>matchMedia('(hover:none) and (pointer:coarse)').matches;
export const isPhoneApple=()=>/iPhone|iPod/.test(navigator.userAgent);
// 자판이 올라와 화면이 낮아진 것을 가로로 잘못 알지 않게 기기 방향으로 판단
const wide=()=>O&&O.type?O.type.startsWith('landscape'):typeof orientation==='number'?Math.abs(orientation)===90:innerWidth>innerHeight;
export function autoFull(on){
  let mine=false,left=false,busy=false;
  const typing=()=>!!D.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea');
  const enter=()=>{if(busy||left||cur()||!on()||!touchy()||!canFull()||!wide()||typing())return;busy=true;
    let p;try{p=R.requestFullscreen?R.requestFullscreen({navigationUI:'hide'}):R.webkitRequestFullscreen()}catch{}
    Promise.resolve(p).then(()=>{mine=true},()=>{}).finally(()=>{busy=false;if(!wide())leave()})};
  const leave=()=>{if(cur()&&mine){const p=(D.exitFullscreen||D.webkitExitFullscreen).call(D);p&&p.catch&&p.catch(()=>{})}};
  const turn=()=>{if(wide())enter();else{left=false;leave()}};
  O&&O.addEventListener?O.addEventListener('change',turn):addEventListener('orientationchange',()=>setTimeout(turn,60));
  // 돌릴 때 바로 못 바꾸는 브라우저에서는 다음에 누를 때 바뀜
  addEventListener('click',enter,true);
  // 가로에서 직접 나갔으면 다시 돌릴 때까지 그대로 둠
  const ch=()=>{if(cur())return;if(mine&&wide())left=true;mine=false};
  D.addEventListener('fullscreenchange',ch);D.addEventListener('webkitfullscreenchange',ch);
  return {off(){leave()},again(){left=false}}}
