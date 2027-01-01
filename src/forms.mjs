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
const priceCard=id=>`<fieldset class="panel price-card stack">
  <legend>상품 ${id}</legend>
  ${input('price-'+id,'묶음 전체 가격 (원)',0,1,100000000)}
  <div class="price-pair">${input('size-'+id,'한 개의 양',1,.001,1000000,.001)}${select('unit-'+id,'단위')}</div>
  <div class="price-qty">${input('count-'+id,'받는 개수',1,1,1000)}
  <div class="row" id="promo-${id}"><button class="chip" data-value="2" aria-label="상품 ${id} 1+1로 수량 설정">1+1</button><button class="chip" data-value="3" aria-label="상품 ${id} 2+1로 수량 설정">2+1</button></div></div>
  <div class="price-pair">${input('discount-'+id,'쿠폰 할인',0,0,100000000)}${select('kind-'+id,'방식')}</div>
  ${input('shipping-'+id,'배송비 (원)',0,0,1000000)}
  <div class="price-total" id="total-${id}"></div>
  <button class="subtle see-unit" id="see-${id}">비교 결과로 이동 ↓</button>
</fieldset>`
export const forms={
  price:`<div class="price-wrap stack">
    <div class="panel stack price-pick">
      <div class="spread"><h2>무엇을 비교할까요?</h2>${btn('sample-price','예시로 복원','subtle')}</div>
      ${pills('family',[['weight','무게'],['liquid','용량'],['count','개수'],['length','길이']])}
      <p id="price-intro"></p><p class="quiet">행사 가격은 결제할 묶음 전체 금액으로, 받는 개수에는 증정분도 포함해요. 1+1과 2+1 버튼은 개수만 바꿉니다.</p>
    </div>
    <div class="work-grid price-products">${priceCard('A')}${priceCard('B')}</div>
    <div class="panel result price-result" tabindex="-1" id="price-results">
      <div class="spread"><h2>단가 비교</h2><label class="check"><input type="checkbox" id="usable-apply"> 쓸 수 있는 양 제한</label></div>
      <label id="usable-label" hidden><span id="usable-title">쓸 수 있는 양</span><input type="number" id="usable" inputmode="decimal" min=".001" max="1000000" step=".001" required></label>
      ${error}<div class="stack" id="offer-rows"></div>
      <strong id="verdict" role="status"></strong><p id="offer-help"></p>
      <div class="row">${copy('비교 결과 복사')}${btn('to-input','가격 수정하기','subtle')}</div>
    </div>
  </div>`,
  cover:`<div class="panel cover-editor stack">
    <div class="spread"><h2>사진 선택</h2><span class="badge">기기 내 처리</span></div>
    <div id="drop" class="upload">${art('cover')}<strong>사진 선택 또는 끌어놓기</strong><small>JPG · PNG · WebP, 최대 25MB</small>
      <input type="file" id="file" accept="image/jpeg,image/png,image/webp" aria-label="가릴 사진 선택"></div>
    <div class="spread"><small id="file-info">최대 1,600만 화소 · 한 변 최대 8,192px</small>${btn('demo','예시로 연습하기','subtle')}</div>
    ${error}
    <div class="stack" id="cover-work" hidden>
      <div class="spread"><div class="row" id="cover-colors" role="group" aria-label="가림 색상"></div>${btn('clear-file','사진 닫기','subtle')}</div>
      <div class="spread cover-options"><p>가릴 영역을 드래그하거나 양쪽 모서리를 차례로 누르세요.</p><label>화면 확대<select id="zoom"><option value="1">맞춤</option><option value="1.5">150%</option><option value="2">200%</option><option value="3">300%</option></select></label></div>
      <button class="chip" id="pan" aria-pressed="false">이동 모드 켜기</button>
      <div class="cover-frame" id="cover-frame">
        <div id="cover-scale">
          <canvas id="surface" width="1" height="1" role="img" aria-label="사진 가림 편집 화면. 키보드에서는 아래 좌표 입력을 이용하세요."></canvas>
          <div id="cover-ghost" hidden></div>
        </div>
      </div>
      <div class="spread"><div class="row" id="cover-actions">${btn('back-cover','한 단계 취소','secondary')}${btn('redo-cover','다시 적용','secondary')}</div><b id="cover-count"></b></div>
      <p class="quiet" id="cover-state" role="status"></p>
      <details id="coords"><summary>좌표로 가리기</summary>
        <div class="coords-form stack"><p class="quiet">사진 왼쪽 위가 (0, 0)입니다. 가릴 네모의 왼쪽과 위쪽 위치, 너비와 높이를 픽셀로 정하세요.</p>
          <div class="duo">${input('left','왼쪽 위치',0,0,8191)}${input('top','위쪽 위치',0,0,8191)}${input('width','너비',1,1,8192)}${input('height','높이',1,1,8192)}</div>
          ${btn('add-box','입력한 영역 가리기','secondary')}<p id="box-error" class="error" role="status" hidden></p>
        </div>
      </details>
      <p>이름, 알림, QR 코드처럼 다시 확인할 곳을 직접 가려 주세요. 자동으로 감지하지 않아요.</p>
      ${btn('render','완성본 만들기')}
      <div id="artifact" class="stack" hidden><h3 tabindex="-1" id="ready-title">저장 전 마지막 확인</h3><p>원하는 부분이 남지 않았는지 아래 완성본을 확인하세요.</p><img id="finished" alt="가림 처리한 PNG 완성본"><span class="quiet" id="result-size"></span><div class="row"><a id="save" class="primary" download="covered.png">PNG 저장하기</a>${btn('edit-again','더 가리기','secondary')}</div></div>
    </div>
  </div>`,
  stroll:`<div class="panel stroll">
    <div class="spread walk-head"><h2 id="walk-title">오늘의 산책</h2><div class="row" id="walk-modes">${btn('daily','오늘','chip')}${btn('practice','연습','chip')}</div></div>
    <div class="row" id="walk-levels" role="group" aria-label="문제 길이">${[5,7,9].map((n,i)=>`<button type="button" class="chip" data-value="${i}">${n}칸</button>`).join('')}</div>
    <div class="walk-counts"><div>합계 <b id="walk-total"></b></div><div>지나온 칸 <b id="walk-steps"></b></div></div>
    <div class="walk-tiles" id="walk-board" role="group" aria-label="숫자 산책 게임판"></div>
    <p id="walk-feedback" role="status" aria-atomic="true"></p>
    <div class="row center" id="walk-tools">${btn('undo','한 칸 뒤로','secondary')}${btn('hint','힌트','primary')}${btn('reset','다시 풀기','secondary')}</div>
    <div class="row center" id="walk-end" hidden>${copy('기록 복사')}${btn('advance','다음 문제')}</div>
    <div class="spread"><small id="walk-info"></small>${btn('another','새 연습 문제','subtle')}</div>
  </div>`,
  pair:`<div class="panel pair-game">
    <div id="pick-theme">
      <div class="pair-symbol">${art('pair')}</div>
      <h2 tabindex="-1" id="theme-title">어떤 하루를 보낼까요?</h2>
      <p>주제를 고르면 두 사람이 번갈아 가며 같은 질문에 답해요.</p>
      <div class="pair-themes"><button id="weekend" class="choice">${art('cafe')}같이 노는 주말</button><button id="trip" class="choice">${art('travel')}둘이 떠난 여행</button></div>
      <p class="quiet">한 기기 · 두 사람 · 각 10문항<br> 마지막에 서로의 답이 공개돼요.</p>
    </div>
    <div id="pair-round" hidden>
      <div class="spread"><span class="badge" id="player"></span><b id="pair-number"></b></div>
      <progress id="pair-meter" max="10" value="1" aria-label="지금 사람의 진행도"></progress>
      <h2 id="pair-question" tabindex="-1"></h2>
      <div class="stack">${btn('option-one','','choice')}${btn('option-two','','choice')}</div>
      <div class="spread">${btn('pair-back','이전 문항','subtle')}${btn('pair-clear','그만하기','subtle')}</div>
    </div>
    <div id="pair-turn" hidden>${art('pair')}<h2 id="turn-title" tabindex="-1"></h2><p id="turn-info"></p>
      ${btn('switch','두 번째 사람 시작하기')}<div>${btn('final-back','마지막 답 바꾸기','subtle')}</div>
    </div>
    <div id="pair-report" hidden>
      <span id="pair-theme" class="badge"></span><h2 id="pair-name" tabindex="-1"></h2>
      <div id="pair-score"></div><div id="pair-dots" aria-hidden="true"></div>
      <p id="pair-match"></p><p id="pair-idea"></p>
      <div class="row center">${copy('일치율과 링크 복사')}${btn('retry','다른 주제 고르기')}</div>
      <h3>우리의 선택 돌아보기</h3><p class="quiet">문항을 열면 두 답과 함께 나눌 질문이 나와요.</p>
      <div id="pair-rows"></div>
    </div>
    <dialog id="confirm-clear" aria-labelledby="clear-title"><h2 id="clear-title">답을 지우고 나갈까요?</h2><p>두 사람의 선택이 모두 사라져요.</p><div class="row center">${btn('keep','이어서 하기')}${btn('discard','지우고 나가기','secondary')}</div></dialog>
  </div>`,
  leave:panel(`<h2>2027년 휴가 조건</h2>
    <div class="duo">${select('max-leave','쓸 수 있는 연차') }${select('period','휴가 시작 월')}</div>
    <div class="spread"><button id="prev" aria-label="이전 달" class="chip">←</button><b id="month-title" tabindex="-1"></b><button id="next" aria-label="다음 달" class="chip">→</button></div>
    <div id="month" aria-label="근무일과 휴일 설정" role="group"></div>
    <div class="cal-key"><span style="--key:#ffb4bb">휴일</span><span style="--key:#86ccba">추천 기간</span><span style="--key:#067561">연차</span><span style="--key:#5054d8">직접 변경</span></div>
    <div id="off-summary"></div>
    <p class="quiet">날짜를 눌러 근무일과 휴일을 바꿔 보세요. 연차를 쓰고 싶은 날은 근무일로 두어야 연차 수에 들어갑니다.</p>
    <div class="spread"><small id="custom"></small>${btn('defaults','휴일 초기화','subtle')}</div>`,
    `<h2>추천 일정</h2><strong id="best" role="status"></strong><div class="stack"><b id="trip-dates"></b><p id="pay-days"></p></div>
    <div class="row">${copy('일정 복사')}${btn('view-trip','달력에서 보기','subtle')}</div>
    <div class="stack"><h3>다른 날짜와 비교</h3>
    <label class="check"><input type="checkbox" id="variants">일부 겹치는 일정도 보기</label><div id="offers"></div></div>
    <small>3일 이상 연속으로 쉬는 조합을 긴 순서로 정렬해 최대 5개, 중복을 허용하면 최대 8개까지 표시해요. 일정은 2027년 안에서만 계산합니다.</small>`),
  sun:panel(`<div class="panel stack sun-input"><h2>여행지와 날짜</h2>
    ${select('location','도시 또는 지역')}<small id="zone"></small><label>여행지 날짜<input type="date" id="date" min="2000-01-01" max="2099-12-31" required></label>
    ${pills('sun-quick',[[0,'현지 오늘'],[1,'내일'],[7,'일주일 뒤']])}
    ${btn('look','7일간 해 뜨고 지는 시간 보기')}
    <small>조회할 때만 지역 대표 좌표와 기간을 보냅니다. 기기의 현재 위치는 요청하지 않아요.</small></div>
    <div class="panel" id="seven" hidden><h3>일주일 비교</h3><div class="sun-head"><span>현지 날짜</span><span>일출</span><span>일몰</span></div><div id="sun-days"></div></div>`,
    `<p id="sun-state" role="status"></p>
    <div id="sun-intro">${art('sun')}<h2>해 질 무렵의 빛을 찾아보세요</h2><p>해가 낮게 뜬 골든아워와 해가 진 뒤 푸른빛이 남는 블루아워를 날짜별로 보여드려요.</p></div>
    <div id="sun-output" hidden><h2 id="sun-date"></h2>
    <div class="duo"><div class="sun-clock">${art('sun')}<span>일출</span><strong id="rise"></strong></div>
    <div class="sun-clock">${art('sunset')}<span>일몰</span><strong id="set"></strong></div></div>
    <div id="sun-table"></div>${copy('이 날짜의 시각 복사')}</div>
    <p class="quiet">자료 제공 · <a href="https://sunrise-sunset.org/" rel="noreferrer">Sunrise-Sunset.org</a></p>
    <p class="quiet">고도와 주변 건물, 산, 구름 때문에 실제로 해가 보이는 시각은 달라질 수 있습니다. 초는 생략합니다.</p>`),
  typing:`<div class="panel stack typing-pad">
    <div class="spread"><div class="row presets" id="type-mode"><button class="chip" aria-pressed="true" data-value="day">오늘의 세 문장</button><button class="chip" aria-pressed="false" data-value="free">새 문제</button></div>
    ${btn('reset','다시 연습','subtle')}</div>
    <div class="spread"><strong id="serial"></strong><small id="elapsed">0.0초</small></div>
    <div id="phrase" class="phrase" aria-label="따라 쓸 문장"></div>
    <label for="typed" class="sr-only">연습 문장 입력</label>
    <input type="text" id="typed" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="100" placeholder="문장을 따라 입력하세요" aria-describedby="type-note">
    <div class="spread"><p id="type-note" class="quiet" role="status">첫 글자를 입력하면 시작해요. 마침표까지 입력하고 Enter를 누르세요.</p>
    <button class="primary" id="grade" disabled>채점하기</button></div>
    <div class="typing-metrics" id="speed"></div>
    <div class="box stack" id="report" hidden><h2 id="report-title"></h2><p id="errors"></p><div id="past"></div><div class="row">${btn('next','다음 문장')}${copy('기록 복사')}</div></div>
  </div>`,
  timer:`<div class="work-grid timer-grid">
    <div class="panel stack clock-face">
      <div class="spread"><span class="badge" id="step"></span><small id="focused"></small></div>
      <div class="dial" id="dial"><div><b id="phase" role="status">집중</b><strong id="time" role="timer">25:00</strong><small id="end-at"></small></div></div>
      <div id="track" class="track" aria-hidden="true"></div>
      <div class="row">${btn('start','집중 시작')}${btn('reset','처음으로','secondary')}<button class="subtle" id="skip" hidden>휴식 건너뛰기</button></div>
      <p class="quiet" id="timer-note" role="status"></p>
    </div>
    <div class="panel controls"><h2>내 공부 루틴</h2>
      ${pills('durations',[[25,'25분 + 5분'],[50,'50분 + 10분'],[15,'15분 + 3분']])}
      <div class="duo">${input('focus','집중 (분)',25,1,120)}${input('rest','휴식 (분)',5,1,60)}</div>
      <label>집중 횟수<select id="rounds">${Array.from({length:8},(_,i)=>`<option value="${i+1}" ${i===3?'selected':''}>${i+1}회</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" id="auto" checked>다음 구간 자동 시작</label>
      <label class="check"><input type="checkbox" id="bell">구간이 끝나면 짧은 알림음</label>
      ${error}<div class="box" id="session-total"></div>
      <p class="quiet">탭을 열어 두세요. 창이 잠들면 알림이 늦을 수 있어요. 초기화하면 시간 설정을 바꿀 수 있습니다.</p>
    </div></div>`,
  speech:panel(`<div class="spread"><h2>발표 대본</h2>${btn('example','예시 넣기','subtle')}</div>
    <label>빈 줄로 슬라이드를 구분하세요<textarea id="script" rows="7" maxlength="40000" placeholder="여기에 발표 대본을 붙여 넣으세요." spellcheck="false"></textarea></label>
    <div class="duo">${input('rate','분당 글자 수',300,30,1200)}${input('pause','전환 시간 (초)',3,0,120)}</div>
    <div class="row">${btn('calibrate','내 말하기 속도 재기','secondary')}${btn('clear-script','대본 비우기','subtle')}</div>
    <div id="cal-box" class="box stack" hidden><b>평소 발표하듯 읽어 보세요</b><p id="cal-text"></p><small>마이크를 사용하지 않아요. 아래 버튼으로 시작과 끝을 알려 주세요.</small>
      <div class="row">${btn('cal-start','읽기 시작')}${btn('cal-close','취소','subtle')}<b id="cal-time"></b></div>
      <p id="cal-msg" role="status"></p></div>
    ${input('budget','목표 시간 (분)',5,1,180)}${pills('goals',[[1,'1분'],[3,'3분'],[5,'5분'],[10,'10분'],[15,'15분']])}
    <p class="quiet">대본은 이 탭에서만 처리합니다. 공백과 문장 부호를 제외하고, 숫자와 알파벳은 한 글자씩 셉니다.</p>`,
    `<h2>예상 발표 시간</h2><strong id="estimate" role="status">대본을 입력하세요</strong>
    ${error}<progress id="extent" aria-label="목표 대비 예상 시간" value="0" max="100"></progress>
    <p id="feedback"></p><div id="speech-stats"></div><div id="timeline" class="timeline"></div>${copy('시간표만 복사')}`),
  planner:panel(`<h2>공부할 범위</h2>
    <label>첫 공부일<input type="date" id="begin" min="1900-01-01" max="2200-12-31" required></label>
    <label>시험일 (진도에서 제외)<input type="date" id="exam" min="1900-01-01" max="2200-12-31" required></label>
    <div class="duo">${input('first','시작 쪽',1,1,50000)}${input('last','마지막 쪽',240,1,50000)}</div>
    <div class="stack"><div class="spread"><b>공부하는 요일</b>${pills('week-choice',[['all','매일'],['work','평일'],['end','주말']])}</div>
    <div class="study-week" id="week">${[1,2,3,4,5,6,0].map(i=>`<button class="chip" data-value="${i}" aria-label="${'일월화수목금토'[i]}요일" aria-pressed="${i>0&&i<6}">${'일월화수목금토'[i]}</button>`).join('')}</div></div>
    ${input('review','마지막에 남길 복습일 (일)',2,0,60)}
    <label for="off">따로 쉴 날</label><div class="off-picker"><input type="date" id="off">${btn('add-off','휴일 추가','secondary')}</div><div class="row" id="off-list"></div>
    <small>공휴일과 다른 시험 날짜는 직접 추가하세요. 추가한 날짜를 누르면 제외 목록에서 뺄 수 있습니다.</small>`,
    `<h2>하루 진도</h2><strong id="load" role="status"></strong>${error}
    <div id="plan-stats"></div><div class="row">${copy('계획표 복사')}${btn('print','인쇄 · PDF','secondary')}</div>
    <div id="plan-rows" class="timeline" tabindex="0" role="region" aria-label="날짜별 계획표"></div>`),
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
