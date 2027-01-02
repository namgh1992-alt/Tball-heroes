// 그림 조각: 아이콘 시트와 이름 짝짓기
import {NEW} from './eqnew.js';
const SK=['천둥 스윙','하늘의 한 방','한 방 준비','콕 찌르기','살아남기','담장 바라보기','10초의 고수','별똥별 스윙','빈 곳 돋보기','팔괘 읽기','신나는 박자','-','매의 눈','긴 팔 송구','재빠른 손','우루크의 성벽','쭉 뻗기','홈 지킴이','달빛 그물','쌍둥이 송구','번개 송구','뒤로 달리기','튼튼 글러브','내 공!','폭풍 질주','바람 타기','곧장 지나가기','귀신같은 귀루','끝까지 달리기','첫 임금의 부름','따뜻한 한 끼','-','모두의 주장','괜찮아!','칸텔레의 노래','만 가지 재주'];
const ex={'이어 던지기':19,'한 번에 둘':19},ME=['tut','season','team','dex','gacha','shop','book','set','park'];
const sp=(c,i,nc,nr,x='')=>`<i class="ic ${c} ${x}" style="background-position:${nc>1?i%nc/(nc-1)*100:0}% ${nr>1?(i/nc|0)/(nr-1)*100:0}%" aria-hidden="true"></i>`;
export const icSkill=(n,x)=>{const i=n in ex?ex[n]:SK.indexOf(n);return i<0?'':sp('isk',i,6,6,x)};
export const icClap=x=>sp('isk',31,6,6,x);
export const icStat=(i,x)=>sp('ist',i,5,2,x);
export const icMenu=(k,x)=>{const i=ME.indexOf({meet:'gacha',series:'season',end:'season',mvp:'season',pick:'gacha'}[k]||k);return k==='enh'?`<i class="ic ienh ime2 ${x||''}" aria-hidden="true"></i>`:i<0?'':sp('ime',i,3,3,x)};
export const icBadge=(i,x)=>sp('ibd',i,6,1,x);
export const icCrest=(i,x)=>sp('icr',i??11,4,3,x);
export const icMark=(i,x)=>sp('imk',i??11,4,3,x);
const CA=[/아웃/,/세이프/,/파울/,/스트라이크/,/홈런/,/교대/];
export const icCall=(t,x)=>{const i=CA.findIndex(r=>r.test(t));return i<0?'':sp('icl',i,3,2,x)};
export const icSkillOf=q=>icSkill(q.sk);
// 상점 물건과 스킨 그림
const IT=['깃털 배트(소)','든든 배트(중)','우르릉 배트(대)','찰떡 글러브','날쌘 글러브','넓적 글러브','바람 운동화','눈치 운동화','구름 운동화','집중 모자','응원 모자','햇빛가리개 모자','과녁 손목밴드','로켓 손목밴드','주먹밥','시원한 보리차','바나나','응원 간식 상자','돋보기 렌즈','바람개비','감독님 손짓','침착 호루라기','반짝이 공 꼬리','동물 귀 모자','운동장 꽃길','응원 깃발','유니폼'],
 SN=['나뭇결 배트','사탕 배트','단청 배트','번개 배트','밤하늘 배트','황금 배트','하늘 글러브','딸기 글러브','숲속 글러브','호랑이 글러브','별밤 글러브','황금 글러브','영웅 망토','탐험가 차림','포근한 겨울','축제 리본','음악가 차림','곰 친구'];
/** 새 장비는 실제 3D 모습을 찍어서 보여 줌 */
const EQ3=new Set(NEW.map(e=>e.n)),PX='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
export const icItem=(n,x)=>{if(EQ3.has(n))return `<img class="ic iit eqi ${x||''}" data-pic="eq:${n}" src="${PX}" alt="">`;const i=IT.indexOf(n);return i<0?'':sp('iit',i,6,5,x)};
export const icSkin=(n,x)=>{const i=SN.indexOf(n);return i<0?'':sp('isn',i,5,4,x)};
export const AWB={'규칙 박사상':4,'발전상':3,'좋은 동료상':5,'철벽 수비상':2};
