// 학교 이름과 닉네임 검사: 욕설·비속어, 숫자 끼워 넣기, 자음만 쓰기, 영어 자판으로 친 욕까지 거름
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JONG=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const jamo=s=>[...s].map(c=>{const k=c.charCodeAt(0)-0xAC00;return k<0||k>11171?c:CHO[k/588|0]+JUNG[(k%588)/28|0]+(k%28?JONG[k%28]:'')}).join('');
// 뜻이 전혀 다른 말은 먼저 지우고 검사
const OK=/시발(점|역|택시|야구)|새끼(손|발|고양|강아|돼지|곰|양|사자|호랑|오리|여우|토끼|펭귄|용)|아기새끼|고추(잠자리|장|냉이|밭)|무지개|바보온달|애자일|essex|sussex|보지(마|않|못|도)|자지(마|않|러|도)|(바|무시|해|가|먹어|쳐다|돌아|바라|알아|찾아)보지|잠자지|미친듯|병신년|대가리(뼈|탕)|호로록|개자리|개새우|조개새|베개새|눈깔사탕|걸레질|물걸레|변태동물|등신불|존나단|꺼져가는|assassin|class|glass|grass|pass|bass|asset|classic|scunthorpe|dickens|cocktail|peacock|hancock|shiitake/g;
const KO=[/[시씨쉬슈쒸씌싀][이익]*[발벌팔빨뻘펄바파]*[발벌팔빨뻘펄]/,/[시씨]방새|[시씨]바알/,/[시씨]댕/,/시부[럴랄엉]/,/[씹씝]/,/십[새세쉐]/,/십[팔탱]놈/,/개[새세쉐섀색]/,/[새섀세쉐]끼/,/새[꺄끄]/,/개(놈|년|자식|지랄|같은|돼지|독)/,/[병븅빙뷩][신싄딱]/,/[지쥐]랄/,/[좆좇졷죶]/,/존[나니만맛]/,/졸라/,/[썅쌍][놈년]?$/,/쌍(놈|년|욕)/,/썅/,/미친/,/또라이|돌아이|또라2/,/[닥닭][쳐치]|아가리|주둥이닥/,/꺼져|꺼지[라셈]|뒤져|뒈[져지]|디져/,/죽(여|어버|일놈|을래)/,/자살|살인|자해/,/느금|니애[미비]|니[어엄]미|느그[어엄]|엄창|엠창|애미없|애비없/,/등신|머저리|멍청|바보|찐따|찐찌|호구|쪼다/,/애자|장애인|벙어리|귀머거리|저능/,/한남충|한남$|김치[녀남]|맘충|급식충|틀딱|일베|메갈|(진지|설명|틀니|똥)충/,/홍어|짱[깨꼴개]|쪽[바빠]리|깜둥|검둥|흑형|튀기/,/보지|자지|[꼬고]추|불알|부랄|젖[탱꼭가]|찌찌|가슴만|엉덩이|고환|음경|질싸/,/섹[스시쓰]|쎅|색스|야동|야설|포르노|자위|딸딸|콘돔|강간|성폭|성추행|몸캠|조건만남|변태|노출광/,/창[녀년놈]|걸레|갈보|매춘|룸살롱|원조교제/,/마약|대마초|필로폰|히로뽕|본드흡/,/똥[꼬구]|호로(새|자식)|육갑|염병|엿먹|엿이나|눈깔|대가리|면상|낯짝|쳐[먹맞]|처먹|빡[대치]|빠가|재수없/];
const JA=['ㅅㅂ','ㅆㅂ','ㅄ','ㅂㅅ','ㅈㄹ','ㅈㄴ','ㅈㄲ','ㄷㅊ','ㄲㅈ','ㅁㅊ','ㄴㄱㅁ','ㅅㄲ','ㅆㄴ','ㄱㅅㄲ','ㅈㅅ','ㅗ'],SY=['시발','씨발','병신','지랄','좆','새끼','섹스','보지','자지','존나','미친','썅','니애미','닥쳐','꺼져','개새'].map(jamo);
const EN=/fu+c?k|f+u+k+|sh[i1]+t|b[i1]tch|assh|\bass\b|^ass|dick|pussy|cunt|cock|penis|vagina|sex|porn|nude|rape|slut|whore|bastard|damn|nigg|fag|retard|hitler|nazi|kill|suicide|s+i+b+a+l+|ss?hibal|s+h?i+b+[ae]+l|gaesa|byungsin|byeongsin|jiral|jonna|saekki|saeki|niami|tlqkf|qudtls|wlfkf|whssk|whwsk|whw|tprtm|rotori|roto|qkqh|alcls|Tlqkf|elqkf|tkaRl|toRl/i;
/** 나쁜 말이 들어 있으면 true */
export function rude(t){const n=String(t).replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).normalize('NFC'),lo=n.toLowerCase();const strip=s=>s.replace(OK,'|'),
    a=strip(lo.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g,'')),b=strip(lo.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ]/g,'')),c=strip(lo.replace(/[^a-z0-9]/g,'').replace(/0/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/8/g,'b')),d=strip(lo.replace(/[^a-z]/g,'')),r=b.replace(/(.)\1+/g,'$1');
  if(/18(놈|년|새|넘)|(^|[^0-9])(18|28)[ㄱ-ㅎ]|ㅅ1ㅂ|시8|씨8|십8|10[새세]끼|병1신|ja지|bo지/.test(a))return true;
  for(const s of [a,b,r])for(const k of KO)if(k.test(s))return true;
  if(EN.test(c)||EN.test(d))return true;
  if(/[ㄱ-ㅎㅏ-ㅣ]/.test(b)){const j=jamo(b),q=b.replace(/[^ㄱ-ㅎㅏ-ㅣ]/g,'');for(const k of JA)if(b.includes(k)||q.includes(k))return true;for(const k of SY)if(j.includes(k))return true}
  return false}
/** 닉네임 검사. 괜찮으면 빈 글자, 아니면 알려 줄 말 */
export function nickErr(v){v=String(v).normalize('NFC').trim();if(!v)return'닉네임을 써 주세요.';if(rude(v))return'고운 말로 된 닉네임을 써 주세요.';if(/[ㄱ-ㅎㅏ-ㅣ]/.test(v))return'ㅋㅋ 같은 낱자 말고 완성된 글자로 써 주세요.';if(!/^[가-힣a-zA-Z0-9]+$/.test(v))return'한글, 영어, 숫자만 쓸 수 있어요. 띄어쓰기도 빼 주세요.';if([...v].length<2||[...v].length>8)return'닉네임은 두 글자에서 여덟 글자까지예요.';if(/\d{4,}/.test(v))return'전화번호나 생일처럼 보이는 숫자는 빼 주세요.';if(/^\d+$/.test(v))return'숫자만으로는 만들 수 없어요.';return''}
export function schoolErr(v){v=String(v).normalize('NFC').trim();if(!v)return'학교 이름을 써 주세요.';if(rude(v))return'학교 이름을 바르게 써 주세요.';if(!/^[가-힣a-zA-Z0-9 .-]+$/.test(v)||!/[가-힣a-zA-Z]{2,}/.test(v))return'학교 이름을 글자로 써 주세요.';if([...v].length>30)return'학교 이름은 서른 글자까지예요.';if(/\d{4,}/.test(v))return'학교 이름만 써 주세요.';return''}
