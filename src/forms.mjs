import {icon,art} from './art.mjs'
const input=(id,label,value,min=1,max=10000,step=1)=>`<label>${label}<input type="number" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" required inputmode="${step===1?'numeric':'decimal'}"></label>`
const select=(id,label)=>`<label>${label}<select id="${id}"></select></label>`
const btn=(id,text,cls='primary')=>`<button type="button" id="${id}" class="${cls}">${text}</button>`
const copy=(text='결과 복사',id='copy')=>btn(id,icon('copy')+text,'secondary')
const panel=(a,b)=>`<div class="work-grid"><div class="panel controls">${a}</div><div class="panel result">${b}</div></div>`
const pills=(id,v)=>`<div class="row presets" id="${id}">${v.map(([x,y])=>`<button class="chip" data-value="${x}">${y}</button>`).join('')}</div>`
const error=`<p role="status" class="error" id="error" hidden></p>`
const quiz=id=>`<div class="panel quiz" id="quiz">
  <div class="spread"><span class="badge" id="counter"></span>${btn('restart','처음부터','subtle')}</div>
  <progress id="meter" max="6" value="1" aria-label="진행도"></progress>
  <div id="quiz-main">${art(id)}<h2 id="question" tabindex="-1">나의 선택은?</h2>
  <div class="stack" id="choices"><button id="a" class="choice"></button><button id="b" class="choice"></button></div>
  ${btn('back','이전 선택 바꾸기','subtle')}</div>
  <div hidden id="result"><p class="eyebrow" id="pretitle"></p><h2 id="type" tabindex="-1"></h2><p id="about-type"></p>
  <div class="box stack" id="breakdown"></div><h3 id="advice"></h3><p id="route"></p>
  <div class="row center">${copy('결과와 링크 복사')}${btn('retry','다시 해보기')}</div></div>
</div>`
const game=(title,initial,content,buttons,description)=>`<div class="panel game">
  <div class="spread game-top"><div><span class="eyebrow">${title}</span><strong id="score">${initial}</strong></div><span id="side" class="badge"></span></div>
  <div id="stage">${content}</div><p id="message" role="status">${description}</p>
  <div class="row center">${buttons}<button class="secondary" id="copy" hidden>${icon('copy')}기록 복사</button></div>
</div>`
const board=`<div class="tiles" id="board"></div>`
const start=btn('start','시작하기')
export const forms={
  photo:panel(`
    <div class="upload" id="drop">${art('photo')}<strong>사진 선택 또는 끌어놓기</strong><small>JPG · PNG · WebP, 최대 25MB</small>
    <input type="file" id="file" accept="image/jpeg,image/png,image/webp" aria-label="사진 선택"></div>
    <div class="spread"><span id="file-info" class="quiet">선택한 파일이 없습니다.</span>${btn('demo','예시 사용','subtle')}</div>
    <div class="duo">${input('kb','최대 용량 (KB)',100,5,25000)}${input('px','긴 변 상한 (px)',1920,50,4096)}</div>
    ${pills('sizes',[100,200,500,1000].map(v=>[v,v+'KB']))}
    ${btn('compress','JPG로 압축하기')}${error}
  `,`<div class="spread"><h2>압축 미리보기</h2><span class="badge">기기 내 처리</span></div>
    <div class="preview" id="preview">
      <span id="hint">사진을 올리거나 예시를 선택하세요.</span>
      <img id="original" alt="원본 미리보기" hidden><img id="compressed" alt="압축된 사진" hidden>
    </div>
    <label hidden id="comparison"><span class="spread">원본<span>압축본</span></span><input type="range" id="slider" min="0" max="100" value="50" aria-label="원본과 압축본 경계"></label>
    <strong id="status" role="status">용량과 해상도를 조정해요.</strong>
    <div id="stats"></div>
    <a class="primary" download="compressed.jpg" id="save" hidden>JPG 다운로드</a>
    <small>가로세로 비율을 유지하고, 투명한 부분은 흰색으로 바뀝니다.</small>`),
  text:panel(`<label>글자 수를 셀 문장<textarea id="text" rows="10" placeholder="글을 입력하거나 붙여 넣으세요." spellcheck="false" autocomplete="off"></textarea></label>
    <div class="spread">${btn('example','예문 넣기','subtle')}${copy('본문 복사')}</div>
    <div class="duo">${input('limit','목표 분량',500,1,10000000)}<label>기준<select id="metric"><option value="chars">공백 포함</option><option value="compact">공백 제외</option><option value="bytes">UTF-8 바이트</option></select></label></div>
    <label class="check"><input type="checkbox" id="crlf">바이트 계산 시 줄바꿈을 CRLF로 처리</label>`,
    `<h2>분량 확인</h2><strong id="remaining" role="status"></strong><progress id="bar" max="500" value="0" aria-label="목표 대비 분량"></progress><div id="stats"></div><small>새로고침하면 입력 내용이 사라집니다. 본문을 복사해 두세요.</small>`),
  floor:panel(`<h2>방 실측치</h2><div class="duo">${input('w','가로 (cm)',365,1,5000,.1)}${input('h','세로 (cm)',280,1,5000,.1)}</div>
    <h2>타일 규격</h2>
    ${pills('sizes',[[30,'30 × 30'],[60,'60 × 60'],[3060,'30 × 60']])}
    <div class="duo">${input('tw','가로 (cm)',60,5,500,.1)}${input('th','세로 (cm)',60,5,500,.1)}</div>
    <div class="duo">${input('extra','예비 (%)',10,0,100)}${input('box','한 박스 (장)',4,1,1000)}</div>
    <label class="check"><input id="center" type="checkbox">양쪽 가장자리 폭 맞추기</label>${error}`,
    `<div class="spread"><h2>예상 배치</h2><span class="badge">진한 칸은 재단</span></div>
    <strong id="area" role="status"></strong><canvas width="840" height="478" id="plan" aria-label="바닥 타일 배치도"></canvas>
    <div id="stats"></div>${copy('배치 결과 복사')}`)+
    `<div class="panel convert"><h2>면적만 변환하기</h2><div class="duo">${input('m2','제곱미터 (㎡)',84,0,1000000,'any')}${input('py','평',25.41,0,1000000,'any')}</div><small id="unit">최근 입력한 면적을 기준으로 변환합니다.</small></div>`,
  split:panel(`<div class="spread"><h2>참여자</h2><div class="row"><button class="secondary step" id="less" aria-label="인원 줄이기">−</button><b id="size"></b><button class="secondary step" id="more" aria-label="인원 늘리기">＋</button></div></div>
    <div class="duo" id="names"></div><h2>지출 항목</h2><div class="stack" id="bills"></div>
    ${btn('new-bill',icon('add')+'결제 추가','secondary')}${error}`,
    `<h2>보낼 금액</h2><strong id="total" role="status"></strong><div id="payments"></div><h3>개인별 부담액</h3><div id="costs"></div>${copy('정산 내역 복사')}<small>처음에는 예시 금액이 들어 있습니다. 이니셜이나 별명을 사용하세요.</small>`),
  days:panel(`<div class="spread"><h2>기간 계산</h2>${btn('today','시작일을 오늘로','subtle')}</div>
    <label>시작일<input id="from" type="date" min="1900-01-01" max="2200-12-31" required></label>
    <label>목표일<input id="to" type="date" min="1900-01-01" max="2200-12-31" required></label>
    ${pills('quick',[[7,'7일 후'],[30,'30일 후'],[99,'100일째'],[365,'365일 후']])}
    <small>오늘은 한국 표준시를 기준으로 합니다. 주말을 뺀 날에는 공휴일이 포함됩니다.</small>${error}`,
    `<h2>시작일 기준</h2><strong id="gap" role="status"></strong><div id="stats"></div><h3>시작일을 1일로 센 기념일</h3><div id="anniversary"></div>${copy()}`),
  contrast:panel(`<h2>색 선택</h2>
    ${[['fg','글자색','#6c759a'],['bg','배경색','#ffffff']].map(([id,name,hex])=>`<label>${name}<span class="pair"><input type="color" id="${id}" value="${hex}" aria-label="${name} 선택"><input id="${id}hex" value="${hex}" maxlength="7" aria-label="${name} HEX 코드" spellcheck="false"></span></label>`).join('')}
    ${btn('swap','글자색과 배경색 바꾸기','secondary')}${error}
    <label>미리보기 문구<input id="sample" maxlength="56" value="읽기 좋은 한 줄의 힘"></label>`,`<div id="swatch"><h2 id="headline"></h2><p>작은 글씨도 또렷하게 읽히나요?</p></div>
    <strong id="ratio" role="status"></strong><div id="stats"></div><div id="recommend"></div>${copy('색상과 결과 복사')}`),
  exchange:panel(`<h2>현지 가격</h2>${select('currency','통화')}<div class="duo">${input('amount','금액',5000,0,10000000000,'any')}${input('fee','추가 수수료 (%)',0,0,100,'any')}</div>
    <div class="spread"><h3>적용 환율</h3>${btn('refresh','기준 환율 조회','subtle')}</div>
    <label><span id="caption">현지 통화 1단위당 원화</span><input type="number" inputmode="decimal" id="rate" min="0.000001" max="1000000" step="any" required placeholder="직접 입력 가능"></label>
    <small id="date" role="status">참고 환율을 조회하고 있어요.</small>${error}`,`<h2>예상 원화 금액</h2><strong id="sum" role="status"></strong><div id="stats"></div>
    <h3>현지 가격표</h3><div id="price"></div>${copy('가격표 복사')}<small>자료 제공 <a href="https://frankfurter.dev/providers/ecb/" rel="noreferrer">Frankfurter · ECB</a> 유로 기준 환율로 재계산합니다. 은행의 실제 거래 가격과 다를 수 있어요.</small>`),
  clock:panel(`<div class="spread"><h2>서울 출발 시간</h2>${btn('now','지금 시간','subtle')}</div>
    <div class="duo"><label>서울 날짜<input id="date" type="date" min="2000-01-01" max="2099-12-31" required></label><label>서울 시간<input id="time" type="time" required></label></div>
    ${select('city1','비교 도시 1')}${select('city2','비교 도시 2')}
    <small>각 도시의 서머타임 규칙은 기기의 시간대 데이터를 따릅니다.</small>${error}`,
    `<h2>같은 순간의 현지 시각</h2><div id="stats" aria-live="polite"></div><h3>세 도시에서 연락하기 편한 시간</h3>
    <div id="slots"></div><small>선택한 서울 날짜에서 세 도시 모두 오전 8시부터 오후 10시 전까지인 정각만 보여드려요.</small>${copy('시간 비교 복사')}`),
  packing:panel(`<h2>여행 조건</h2>
    <label>목적지<select id="region"><option value="overseas">해외</option><option value="local">국내</option></select></label>
    ${input('days','총 여행 일수',3,1,60)}
    <div class="stack">${[['water','물놀이'],['cold','추운 지역'],['work-trip','업무 일정'],['wash','3일마다 세탁 가능']].map(([id,label])=>`<label class="check"><input id="${id}" type="checkbox">${label}</label>`).join('')}</div>
    <label>개인 준비물 추가<span class="pair"><input type="text" id="extra" maxlength="40" placeholder="예시 · 귀마개">${btn('add','추가','secondary')}</span></label>
    <small>체크 상태는 이 페이지에만 유지됩니다. 떠나기 전에 복사하거나 인쇄하세요.</small>${error}`,
    `<div class="spread"><h2>나의 짐 목록</h2><b id="count" role="status"></b></div><progress id="bar" max="1" value="0" aria-label="짐 챙기기 진행도"></progress>
    <div class="stack" id="list"></div><div class="row">${copy('목록 복사')}${btn('print','인쇄','secondary')}</div>`),
  quiz:quiz('quiz'),cafe:quiz('cafe'),
  color:game('다른 색 찾기','0점',board,start,'게임을 시작하면 30초 동안 시간이 흘러요. 틀리면 1초가 줄어요.'),
  lights:game('오늘의 5 × 5','0회',board,btn('hint','힌트','secondary')+btn('undo','한 수 취소','secondary')+btn('reset','다시 풀기','secondary')+btn('next','새 문제'),'노란 불을 모두 끄세요. 누른 칸과 상하좌우가 바뀝니다.'),
  memory:game('순서 기억하기','1단계',board,start,'보라색 칸이 빛나는 순서를 보고 그대로 따라 누르세요.'),
  reflex:game('반응속도','0 / 5회',`<button class="signal" id="signal" disabled>초록색이 되면 누르세요</button><div id="times" class="row center"></div>`,start,'시작한 뒤 ‘지금!’이 보이면 신호판을 클릭하거나 스페이스를 누르세요.'),
  population:game('세계 인구 퀴즈','1 / 10',`<div class="duo" id="country"><button id="country0" class="nation"></button><button id="country1" class="nation"></button></div><div id="fact"></div>`,btn('next','다음 문제'),'2024년 인구가 더 많았던 나라를 선택하세요.')
}
