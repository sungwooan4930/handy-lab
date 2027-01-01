import {sites,items,byId,categories,origin,issues} from './catalog.mjs'
import {icon,scene,art} from './art.mjs'
import {forms} from './forms.mjs'
import {help,related,credits} from './content.mjs'
import {guides} from './guides.mjs'
import {readFileSync} from 'node:fs'
const data=readFileSync(new URL('./assets/population.json',import.meta.url),'utf8')
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c')
function pathTo(path,target){
  const p=path.split('/').filter(Boolean)
  const q=target.split('/').filter(Boolean)
  while(p.length&&q.length&&p[0]===q[0]){p.shift();q.shift()}
  return '../'.repeat(p.length)+(q.length?q.join('/')+'/':p.length?'':'./')
}
function base(path,site){
  const link=to=>pathTo(path,to)
  const prefix=link(sites[site].path)
  function card(t){
    return `<article class="tool-card ${t.color}" data-card="${t.id}">
      <a href="${link(t.path)}"><div class="thumb">${art(t.id)}</div>
      <div class="card-text"><small>${t.tag}</small><h3>${t.title}</h3><p>${t.desc}</p></div></a>
      <button class="save" aria-label="${t.title} 보관함 추가" data-save="${t.id}">${icon('save')}</button>
    </article>`
  }
  const reading=g=>`<a class="reading" href="${link('guides/'+g.id+'/')}"><div class="thumb ${byId[g.tools[0]].color}">${art(g.tools[0])}</div>
    <div><small>${g.group}</small><h3>${g.title}</h3><p>${g.summary}</p></div></a>`
  const crumbs=parts=>`<nav class="crumb" aria-label="현재 위치"><a href="${link('')}">한칸</a>${parts.map(([name,url])=>`<span aria-hidden="true">/</span>${url?`<a href="${link(url)}">${name}</a>`:`<span aria-current="page">${name}</span>`}`).join('')}</nav>`
  return {link,prefix,card,crumbs,reading}
}
function layout(settings){
  const {path,site='home',title,desc,body,tool,script,kind='WebPage',breadcrumbs=[]}=settings
  const {link,prefix}=base(path,site)
  const url=origin+'/'+path
  const guide=guides.find(g=>path==='guides/'+g.id+'/')
  const shareName=tool||(guide?'guide-'+guide.id:site)
  const share=origin+'/assets/share/'+shareName+'.png'
  const name=sites[site].name
  const heading=title+(title.includes(name)?'':' | '+name)
  const catalog=items.map(t=>({...t,url:link(t.path),siteName:sites[t.site].name}))
  const links=[['home','전체',''],...categories.map(k=>[k,sites[k].short,sites[k].path]),['read','읽을거리','guides/']]
  const selected=path.startsWith('guides/')?'read':!path?'home':site==='home'?'':site
  const schema={'@context':'https://schema.org','@type':kind,name:heading,description:desc,url,image:share,inLanguage:'ko-KR',isPartOf:{'@type':'WebSite',url:origin+'/',name:'한칸'}}
  if(kind==='WebSite') {delete schema.isPartOf;schema.name='한칸'}
  if(kind==='Article'){schema.headline=title;schema.author={'@type':'Organization',name:'한칸',url:origin+'/about/'}}
  const crumbSchema=breadcrumbs.length?{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['한칸',''],...breadcrumbs].map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:origin+'/'+(to??path)}))}:null
  return `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(heading)}</title>
<meta name="description" content="${escape(desc)}">
<meta name="theme-color" content="#f8f9fd">
<link rel="canonical" href="${url}">
<meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="${name}">
<meta property="og:title" content="${escape(heading)}"><meta property="og:description" content="${escape(desc)}">
<meta property="og:type" content="${kind==='Article'?'article':'website'}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(heading)}"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/HankanUI.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}assets/style.css">
${['price','cover'].includes(tool)?`<link rel="stylesheet" href="${prefix}assets/everyday.css">`:''}
${['stroll','pair'].includes(tool)?`<link rel="stylesheet" href="${prefix}assets/play.css">`:''}
${['sun','leave'].includes(tool)?`<link rel="stylesheet" href="${prefix}assets/trip.css">`:''}
${site==='study'?`<link rel="stylesheet" href="${prefix}assets/study.css">`:''}
<script type="application/ld+json">${json(schema)}</script>
${crumbSchema?`<script type="application/ld+json">${json(crumbSchema)}</script>`:''}
</head><body class="site-${site}" data-tool="${tool||''}">
<a class="skip" href="#main">본문 바로가기</a>
<header class="header"><div class="wrap headbar">
  <a class="brand" href="${link('')}" aria-label="한칸 홈">${art('home','logo')}한칸</a>
  <nav aria-label="사이트 메뉴" class="top-nav">${links.map(([key,label,target])=>`<a ${selected===key?'aria-current="page"':''} href="${link(target)}">${label}</a>`).join('')}</nav>
  <div class="actions">
    <button id="search-open" aria-label="전체 검색" title="전체 검색 (Ctrl + K)">${icon('search')}</button>
    <button id="saved-open" aria-label="내 보관함" title="내 보관함">${icon('save')}<span>보관함</span><small data-total></small></button>
  </div>
</div></header>
<main class="wrap" id="main">${body}</main>
<noscript><p class="wrap">계산, 검색, 게임을 이용하려면 브라우저에서 자바스크립트를 켜 주세요. 도구 설명과 글은 그대로 읽을 수 있어요.</p></noscript>
<footer><div class="wrap footer-inner"><div><a class="brand" href="${link('')}">${art('home','logo')}한칸</a><p>가벼운 일상 도구와 짧은 놀이</p></div>
<nav aria-label="운영 안내"><a href="${link('about/')}">한칸 소개</a><a href="${link('guides/')}">읽을거리</a><a href="${link('privacy/')}">개인정보 처리방침</a><a href="${link('contact/')}">문의·오류 제보</a></nav></div></footer>
<dialog id="search-dialog"><div class="spread"><h2 id="search-label">전체 검색</h2><button data-dismiss aria-label="검색 닫기">${icon('close')}</button></div>
<input id="search-query" type="search" aria-label="사이트에서 찾기" placeholder="찾을 도구나 게임 이름을 입력하세요" autocomplete="off"><div id="hits"></div></dialog>
<dialog id="manual-dialog"><div class="spread"><h2>선택한 내용을 복사하세요</h2><button data-dismiss aria-label="복사 창 닫기">${icon('close')}</button></div><textarea readonly id="manual" aria-label="복사할 결과"></textarea></dialog>
<div id="notice" role="status" hidden></div>
<script id="catalog" type="application/json">${json(catalog)}</script>
<script type="module" src="${prefix}assets/common.js"></script>
${script?`<script type="module" src="${prefix}assets/${script}.js"></script>`:''}
</body></html>`
}
export function hub(site){
  const o=sites[site],path=o.path,all=site==='home'
  const {link,card,reading}=base(path,site)
  const picks=items.filter(t=>all||t.site===site)
  const selection=guides.filter(g=>all||g.tools.some(id=>byId[id].site===site)).slice(0,3)
  const tabs=[['all','전체'],...(all?categories.map(k=>[k,sites[k].short]):[]),['saved','보관함']]
  const placeholder={home:'사진 압축, 타자, 디데이 검색',lab:'사진, 글자 수, 계산기 검색',travel:'환율, 시차, 준비물 등 검색',study:'타자, 발표, 타이머 검색',play:'퍼즐, 기억력, 테스트 검색'}
  const hero=`<section class="hero">
    <div class="hero-content">
      <h1>${o.headline}</h1><p>${o.summary}</p>
      <div class="finder">${icon('search')}<input type="search" id="finder" autocomplete="off" aria-label="${all?'모든 도구':o.name} 검색" placeholder="${placeholder[site]}"><button id="clear" aria-label="검색어 지우기" hidden>${icon('close')}</button></div>
    </div>${scene(site)}
  </section>`
  return layout({site,path,kind:all?'WebSite':'CollectionPage',title:all?'한칸 · 생활 계산기, 여행 도구, 공부방과 미니게임':o.name+' · '+picks.slice(0,3).map(t=>t.title).join(', '),
    desc:o.summary+' '+picks.slice(0,4).map(t=>t.title).join(', ')+' 등을 회원가입 없이 이용해 보세요.',
    body:`${hero}
    <section class="library"><div class="spread section-head"><h2>${all?'도구 둘러보기':site==='play'?'게임과 테스트':site==='travel'?'여행 준비':site==='study'?'공부 도구':'생활 도구'} <span class="count" id="result-count" role="status">${picks.length}개</span></h2>
    <div class="filters">${tabs.map(([key,name])=>`<button class="filter" data-filter="${key}" aria-pressed="${key==='all'}">${key==='saved'?icon('save'):''}${name}</button>`).join('')}</div></div>
    <div id="results" class="cards">${picks.map(card).join('\n')}</div>
    <div id="empty" hidden class="panel">${art('tools')}<h3 id="empty-title"></h3><p id="empty-hint"></p><button class="secondary" id="reset-filter">전체 보기</button></div></section>
    <section class="more"><div class="spread section-head"><h2>읽을거리</h2><a href="${link('guides/')}">모든 글 보기</a></div>
    <div class="readings">${selection.map(reading).join('')}</div></section>
    <div class="zone-nav">${categories.filter(k=>k!==site).map(key=>`<a href="${link(sites[key].path)}">${art(sites[key].icon)}<b>${sites[key].name}</b></a>`).join('')}</div>`})
}
export function toolPage(t){
  const {site,path,id}=t
  const {link,card,reading,crumbs}=base(path,site)
  const script=['photo','leave','sun','pair','stroll','price','cover'].includes(id)||site==='study'?id:['quiz','cafe'].includes(id)?'quiz':site==='play'?'games':site
  const credit=credits[id]
  const guide=guides.find(g=>g.tools.includes(id))
  const trail=[[sites[site].name,sites[site].path],[t.title]]
  return layout({site,path,tool:id,script,title:t.seo,desc:t.desc+' '+help[id][0][1].split(/(?<=[.!?])\s/)[0],breadcrumbs:trail,
    body:`<div class="tool-wrap">
    ${crumbs(trail)}
    <section class="tool-title">
    <div class="thumb ${t.color}">${art(id)}</div>
    <div><h1>${t.title}</h1><p>${t.desc}</p></div>
    <button class="save" data-save="${id}" aria-label="보관함 추가">${icon('save')}</button></section>
    <section id="work" aria-label="${t.title} 실행">${forms[id]}</section>
    ${id==='population'?`<script id="countries" type="application/json">${json(JSON.parse(data))}</script>`:''}
    <section class="manual"><h2>${site==='play'?'플레이 가이드':'이용 가이드'}</h2>
    ${help[id].map(([q,a],i)=>`<details ${!i?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join('')}
    ${credit?`<p class="source">참고 자료 · <a href="${credit[1]}" rel="noreferrer">${credit[0]}</a>${id==='population'?' · <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a> · 48개국 발췌, 국가명 한글화 및 수치 비교':' '}</p>`:''}
    ${guide?reading(guide):''}
    </section>
    <section class="more"><div class="spread section-head"><h2>함께 써 보세요</h2><a href="${link(sites[site].path)}">${sites[site].name} 전체 보기</a></div>
    <div class="cards related">${related[id].map(k=>card(byId[k])).join('')}</div></section>
    </div>`})
}
export function guidePage(g){
  const path='guides/'+g.id+'/'
  const {card,reading,crumbs}=base(path,'home')
  const trail=[['읽을거리','guides/'],[g.group]]
  return layout({title:g.title,path,desc:g.summary,kind:'Article',breadcrumbs:trail,
    body:`<article class="article">${crumbs(trail)}
    <div class="thumb ${byId[g.tools[0]].color}">${art(g.tools[0])}</div>
    <h1>${g.title}</h1><p class="by">한칸 편집 · ${g.group}</p><p class="lead">${g.lead}</p>
    ${g.blocks.map(([q,...a])=>`<h2>${q}</h2>`+a.map(v=>typeof v==='string'?`<p>${v}</p>`:`<div class="table-wrap"><table aria-label="${q}">${v.map((row,i)=>`<tr>${row.map(c=>i?`<td>${c}</td>`:`<th scope="col">${c}</th>`).join('')}</tr>`).join('')}</table></div>`).join('')).join('')}
    <h2>직접 해보기</h2><div class="inline-tools">${g.tools.map(k=>card(byId[k])).join('')}</div>
    <h2>다음 글</h2>${reading(guides[(guides.indexOf(g)+1)%guides.length])}</article>`})
}
export function guidesPage(){
  const path='guides/',{reading,crumbs}=base(path,'home')
  const trail=[['읽을거리']]
  return layout({path,title:'읽을거리 · 사례로 익히는 생활 도구와 게임',desc:'시험 공부 계획과 발표 준비, 사진 압축, 타일 재단과 시차 계산, 모임 정산과 논리 퍼즐의 실제 예시를 모았어요.',kind:'CollectionPage',breadcrumbs:trail,
    body:`<section class="article">${crumbs(trail)}<h1>읽을거리</h1><p class="lead">도구를 어디에, 어떻게 써야 할지 예시로 알아보세요.</p><div class="stack">${guides.map(reading).join('')}</div></section>`})
}
export function infoPages(){
  return [
   ['about/','한칸 소개','생활에 필요한 계산, 여행 계획과 짧은 놀이를 한곳에서 찾아 쓸 수 있는 한국어 도구 모음입니다.',
    `<h2>잠깐 필요한 도구를 바로 열 수 있도록</h2><p>한칸은 회원가입과 앱 설치 없이 쓰는 한국어 웹 도구 모음입니다. 제출용 사진을 줄이다가 글자 제한을 확인하는 사람, 여행 일정을 짜다 친구와 경비를 나누는 사람처럼 일상에서 이어지는 일을 중심으로 도구를 엮습니다.</p>
    <h2>분야별 도구 모음</h2><div class="stack">${categories.map(k=>`<a class="reading" href="../${sites[k].path}">${art(sites[k].icon)}<div><h3>${sites[k].name}</h3><p>${sites[k].summary}</p></div></a>`).join('')}</div>
    <h2>계산과 자료의 기준</h2><p>결과를 직접 검산할 수 있도록 계산 기준과 예시를 함께 싣습니다. 여행지 일출과 일몰은 Sunrise-Sunset.org의 천문 계산을, 휴일은 한국천문연구원 달력 자료를 참고합니다. 환율은 유럽중앙은행 자료를 Frankfurter에서 받아 현지 가격으로 환산하며, 인구 퀴즈는 세계은행 총인구 자료의 기준연도를 고정해 비교합니다. 오류를 발견하면 재현 조건을 확인한 뒤 계산과 설명을 함께 수정합니다.</p>
    <h2>운영과 제작</h2><p>운영자는 <a href="https://github.com/sungwooan4930">sungwooan4930</a>입니다. 도구와 설명은 AI의 도움으로 제작하며, 공개 저장소에서 변경 사항을 확인할 수 있습니다. 결과는 입력값과 가정에 따라 달라지니 중요한 결정을 하기 전 원자료와 비교해 주세요.</p>
    <p>화면에는 <a href="https://github.com/orioncactus/pretendard">Pretendard Variable</a>에서 필요한 글자만 추려 만든 Hankan UI를 사용합니다. <a href="../assets/fonts/LICENSE.txt">글꼴 라이선스</a>와 <a href="../contact/">수정 요청 방법</a>을 확인할 수 있습니다.</p>`],
   ['privacy/','개인정보 처리방침','한칸에서 입력한 자료의 처리 위치, 브라우저에 보관되는 정보와 외부 서비스 연결을 안내합니다.',
    `<h2>도구에 입력한 내용</h2><p>한칸과 손쉬운 도구실, 여행 수첩, 한칸 공부방, 한판 놀이터는 회원가입을 받지 않습니다. 사용자가 선택한 사진과 가림 위치, 비교할 상품의 가격과 수량, 작성한 글과 발표 대본, 학습 일정, 모임 이름과 지출, 여행 일정, 퀴즈 답변은 페이지 안에서 처리합니다. 해당 내용은 별도 운영 서버로 전송하거나 보관하지 않습니다.</p>
    <h2>브라우저 저장소</h2><p>책갈피로 고른 도구의 식별자, 일부 게임의 최고 기록과 오늘의 퍼즐 완료 날짜만 이 브라우저의 로컬 저장소에 남습니다. 새로고침한 뒤에도 보관함과 기록을 이어 쓰기 위한 용도입니다. 직접 지우거나 브라우저의 사이트 데이터를 삭제할 때까지 유지됩니다.</p>
    <button id="forget" class="secondary">책갈피와 게임 기록 지우기</button><p>다운로드한 파일과 복사한 결과는 기기와 클립보드에 남을 수 있습니다. 위 버튼은 파일이나 클립보드를 지우지 않습니다.</p>
    <h2>호스팅 및 외부 요청</h2><p>공개 사이트는 GitHub Pages를 이용합니다. GitHub는 서비스 제공 및 보안을 위해 접속 IP 등 요청 정보를 처리할 수 있습니다. <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noreferrer">GitHub 개인정보 안내</a>를 참고하세요.</p>
    <p>환율 계산기를 열거나 기준 환율을 다시 조회하면 브라우저가 <a href="https://frankfurter.dev/" rel="noreferrer">Frankfurter</a>에 요청합니다. IP 주소 등 접속 정보와 공통 통화 목록이 전달됩니다. 입력 금액과 추가 수수료는 포함하지 않습니다. 일출·일몰을 조회하면 <a href="https://sunrise-sunset.org/" rel="noreferrer">Sunrise-Sunset.org</a>가 지역의 대표 좌표, 선택한 기간, 시간대와 IP 주소 등 요청 정보를 처리합니다. 기기의 실제 위치나 이름을 요청하지 않습니다. 세계 인구 자료는 미리 내려받아 제공하므로 퀴즈 중에 세계은행으로 접속하지 않습니다.</p>
    <h2>광고와 쿠키</h2><p>현재 공개 페이지에는 광고나 방문 통계 추적 스크립트를 설치하지 않았습니다. 애드센스 소유권 확인용 정보는 광고를 불러오지 않습니다. 광고 기능이 활성화되면 적용되는 쿠키·이용자 선택 절차를 먼저 이곳에 안내합니다. <a href="https://policies.google.com/technologies/partner-sites?hl=ko" rel="noreferrer">Google 파트너 사이트의 데이터 이용 안내</a>도 확인할 수 있습니다.</p>
    <h2>문의와 변경</h2><p>운영자 sungwooan4930에게 <a href="../contact/">오류 또는 개인정보 관련 문의</a>를 남길 수 있습니다. 공개 게시판이므로 이름, 연락처, 사진 원본, 인증 정보를 적지 마세요. 변경 사항은 이 페이지에 게시합니다.</p><p class="by">시행일 2027년 1월 1일</p>`],
   ['contact/','문의·오류 제보','사용 중 발견한 오류나 새로 필요한 도구를 운영자에게 알려 주세요.',
    `<h2>공개 이슈로 남기기</h2><p>한칸 운영자 sungwooan4930이 관리하는 GitHub 이슈에서 모든 도구의 오류 제보와 개선 의견을 받습니다. 계정으로 로그인하면 새 이슈를 작성할 수 있습니다. 게시한 내용은 누구나 볼 수 있어요.</p><a class="primary" href="${issues}">GitHub 문의 게시판 열기</a>
    <h2>계산 결과가 예상과 다르다면</h2><p>도구 이름, 사용한 기기와 브라우저, 재현 방법, 예상한 값과 실제 값을 알려 주세요. 개인 자료를 가상의 숫자나 예문으로 바꿔도 문제가 나타나는지 먼저 확인해 주세요.</p>
    <div class="box"><b>제보 예시</b><p>날짜 계산기에서 2024년 2월 28일을 시작일, 3월 1일을 목표일로 선택했습니다. 양 끝을 포함하면 윤일이 있어 3일이어야 하는데 제 화면에는 2일로 나옵니다.</p></div>
    <h2>개인정보를 보호해 주세요</h2><p>본인이나 다른 사람의 성명, 이메일, 여권번호, 인증 코드, 지원서, 사진을 공개 게시판에 올리지 마세요. 이 브라우저의 기록 삭제는 <a href="../privacy/">개인정보 처리방침</a>에서 바로 할 수 있습니다.</p>`]
  ].map(([path,title,desc,body])=>{
    const trail=[[title]]
    return [path,layout({title,path,desc,kind:path==='contact/'?'ContactPage':path==='about/'?'AboutPage':'WebPage',breadcrumbs:trail,
      body:`<article class="article">${base(path,'home').crumbs(trail)}<h1>${title}</h1><p class="lead">${desc}</p>${body}</article>`})]
  })
}
export function fallback(){
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없습니다 | 한칸</title><link rel="stylesheet" href="/assets/style.css"><main class="article"><h1>페이지를 찾을 수 없어요.</h1><p>주소를 확인하거나 한칸에서 도구 이름을 검색해 보세요.</p><a class="primary" href="/">홈에서 찾기</a></main></html>`
}
