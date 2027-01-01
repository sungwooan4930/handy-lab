# 한칸 · 손쉬운 도구실

[전체 도구](https://sungwooan4930.github.io/) · [생활 도구](https://sungwooan4930.github.io/handy-lab/) · [여행 수첩](https://sungwooan4930.github.io/travel-notes/) · [한칸 공부방](https://sungwooan4930.github.io/study-room/) · [한판 놀이터](https://sungwooan4930.github.io/quick-play/)

한국어로 제공하는 생활 계산기, 여행 준비 도구, 짧은 게임과 읽을거리의 원본 저장소입니다. GitHub Pages가 각 저장소의 `main` 브랜치 `docs/`를 배포합니다. 파일, 본문, 금액과 게임 선택지는 브라우저 안에서 처리합니다.

## 로컬 확인

Node.js 22.13 이상에서 별도 패키지 설치 없이 아래 순서로 확인합니다.

```sh
npm run build
npm test
npm run check
npm run preview
```

브라우저에서 [로컬 미리보기](http://127.0.0.1:8721/)를 엽니다. `src/catalog.mjs`가 사이트와 도구 정보, `src/forms.mjs`가 조작부, `src/assets`가 브라우저 코드, `src/content.mjs`와 `src/guides.mjs`가 안내와 사례를 관리합니다. 출력 폴더를 직접 고치면 다음 빌드에서 덮어쓸 수 있습니다.

## 배포 구조

| 원격 저장소 | 작업 폴더 | 맡은 주소 |
|---|---|---|
| sungwooan4930.github.io | portal | / 및 /study-room/ |
| handy-lab | 현재 디렉터리 | /handy-lab/ |
| travel-notes | travel-notes | /travel-notes/ |
| quick-play | quick-play | /quick-play/ |

배포 전에 각 작업 폴더에 해당 저장소를 별도로 체크아웃하고 기존 변경 사항을 확인합니다. `node scripts/build.mjs --release`는 네 프로젝트의 정적 파일을 나눠 생성합니다. `node scripts/validate.mjs --release`가 사이트맵에 들어간 모든 주소와 사이트 사이의 링크를 검사합니다. 소유권 확인 값은 기존 홈페이지의 공개 ads.txt에서 유지합니다. 인증 토큰이나 계정 정보는 소스에 넣지 않습니다.

검색용 [사이트맵 색인](https://sungwooan4930.github.io/sitemap-index.xml)은 홈과 운영 안내, 생활 도구, 여행, 공부방, 게임·테스트, 가이드를 나눠 관리합니다. 기존 통합 사이트맵도 계속 갱신합니다. 검증할 때는 각 대표 주소가 구역별 목록에 정확히 한 번씩 들어갔는지 확인합니다.

공개 반영 후 `node scripts/check-public.mjs`로 각 주소와 리소스를 로컬 배포 파일과 대조합니다. 미리보기나 테스트용으로 애드센스 광고를 호출하지 않습니다.

## 글꼴과 공유 이미지

배포에 쓰는 Hankan UI는 Pretendard Variable을 바탕으로 한 글꼴입니다. 소스에 쓰인 한글과 기호만 남기고 이름을 변경했습니다. 완성된 WOFF2 파일과 1200×630 공유 이미지가 저장소에 포함되어 있어 일반 빌드에는 변환 도구가 필요하지 않습니다. 새 문구, 도구, 삽화를 추가하면 아래 순서로 다시 만든 뒤 빌드합니다.

```sh
python -m pip install --target checks-local/font-deps brotli fonttools
npm install --prefix checks-local/render --ignore-scripts --no-fund --no-audit @resvg/resvg-js@2.6.2
python scripts/subset.py
node scripts/share.mjs
```

## 게임 데이터 확인

`tests/stroll.test.mjs`는 2027년 365일의 세 난이도에서 각각 정답이 하나인지 경로를 열거해 확인합니다. `tests/pair.test.mjs`는 두 주제의 각 문항이 완전한지, 두 사람의 순서를 바꿔도 점수와 일치한 문항이 같은지 검사합니다. 선택 기록은 전송하지 않습니다.

## 자료 및 라이선스

- [Sunrise-Sunset.org](https://sunrise-sunset.org/api) v2 API에서 도시 대표 좌표와 시간대에 따른 일출·일몰 및 사진 촬영 시간대를 조회합니다. 7일을 한 번에 요청하고 같은 탭에서 이전 결과를 재사용합니다.
- 2027년 달력은 [한국천문연구원 달력 자료](https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027)로 날짜를 확인했습니다. 개인의 근무일 변경과 연차 배치는 브라우저 안에서 계산합니다.
- [Frankfurter와 ECB](https://frankfurter.dev/providers/ecb/)에서 동일 기준일의 유로 대비 통화 값을 가져와 참고용으로 원화 환산합니다.
- [세계은행 SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL)의 2024년 자료에서 48개국을 뽑아 한국어로 표시합니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 고정된 연도의 수정치를 갱신하려면 `node scripts/population.mjs`를 실행하고 데이터 차이를 검토합니다.
- [Pretendard Variable](https://github.com/orioncactus/pretendard) 1.3.9. [SIL Open Font License](src/assets/fonts/LICENSE.txt).

[문의·오류 제보](https://github.com/sungwooan4930/handy-lab/issues)는 공개됩니다. 개인 정보 없이 재현 가능한 예시를 남겨 주세요.
