import {writeFile} from 'node:fs/promises'

// Fixed year across all pairs so every player is comparing the same period.
const year = 2024
const names = {
  KOR:'대한민국', JPN:'일본', CHN:'중국', USA:'미국', GBR:'영국', DEU:'독일',
  FRA:'프랑스', ESP:'스페인', ITA:'이탈리아', IND:'인도', IDN:'인도네시아', VNM:'베트남',
  TUR:'튀르키예', CAN:'캐나다', MEX:'멕시코', BRA:'브라질', ARG:'아르헨티나', CHL:'칠레',
  THA:'태국', PHL:'필리핀', AUS:'호주', NZL:'뉴질랜드', NLD:'네덜란드', GRC:'그리스',
  PRT:'포르투갈', POL:'폴란드', IRL:'아일랜드', NOR:'노르웨이', DNK:'덴마크',
  FIN:'핀란드', SWE:'스웨덴', CHE:'스위스', AUT:'오스트리아', EGY:'이집트',
  KEN:'케냐', ZAF:'남아프리카공화국', NGA:'나이지리아', PAK:'파키스탄', BGD:'방글라데시',
  SGP:'싱가포르', MYS:'말레이시아', MNG:'몽골', PER:'페루', COL:'콜롬비아',
  BEL:'벨기에', HUN:'헝가리', CZE:'체코', ISL:'아이슬란드'
}
const source = 'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?date='+year+'&format=json&per_page=400'
const res = await fetch(source,{signal:AbortSignal.timeout(75000)})
if (!res.ok) throw Error('World Bank '+res.status)
const [meta,rows] = await res.json()
const countries = Object.entries(names).map(([code,name])=>{
  const row = rows.find(r=>r.countryiso3code===code && +r.date===year)
  if (!row || !Number.isSafeInteger(row.value) || row.value<=0 || row.indicator.id!=='SP.POP.TOTL') throw Error(code)
  return {code,name,population:row.value}
})
await writeFile(new URL('../src/assets/population.json',import.meta.url),JSON.stringify({year,source,revision:meta.lastupdated,countries},null,2)+'\n')
console.log(year,countries.length,'countries',meta.lastupdated)
