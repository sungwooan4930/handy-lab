import {parseDay,dayMs,plusDay} from './core.js'

// Dates are a 2027 snapshot checked against the Korea Astronomy and Space
// Science Institute calendar. Leave options are generated locally.
export const year=2027
export const holidays={
  '01-01':'새해 첫날',
  '02-06':'설 연휴','02-07':'설날','02-08':'설 연휴','02-09':'설 대체공휴일',
  '03-01':'삼일절',
  '05-01':'노동절','05-03':'노동절 대체공휴일','05-05':'어린이날','05-13':'부처님오신날',
  '06-06':'현충일','07-17':'제헌절','07-19':'제헌절 대체공휴일',
  '08-15':'광복절','08-16':'광복절 대체공휴일',
  '09-14':'추석 연휴','09-15':'추석','09-16':'추석 연휴',
  '10-03':'개천절','10-04':'개천절 대체공휴일',
  '10-09':'한글날','10-11':'한글날 대체공휴일',
  '12-25':'성탄절','12-27':'성탄절 대체공휴일'
}
export const calendar=Array.from({length:365},(_,index)=>{
  const iso=plusDay(year+'-01-01',index),date=new Date(parseDay(iso))
  const weekday=date.getUTCDay(),holiday=holidays[iso.slice(5)]||''
  return {index,iso,month:date.getUTCMonth()+1,day:date.getUTCDate(),weekday,holiday,
    label:(date.getUTCMonth()+1)+'/'+date.getUTCDate()+'('+('일월화수목금토'[weekday])+')',
    off:!!holiday||weekday===0||weekday===6}
})
export function timeOff(days,budget){
  if(!Number.isInteger(budget)||budget<0||budget>7)throw Error('연차 수를 확인하세요.')
  const offers=[]
  for(let i=0;i<days.length;i++){
    const paid=[]
    if(i>0&&days[i-1].off)continue
    for(let j=i;j<days.length;j++){
      if(!days[j].off)paid.push(days[j])
      if(paid.length>budget)break
      // Show only unbroken ranges which cannot be extended by another free day.
      if(days[j+1]?.off)continue
      const duration=j-i+1
      if(duration>=3&&duration>paid.length){
        offers.push({days:days.slice(i,j+1),duration,paid:[...paid],start:days[i],end:days[j]})
      }
    }
  }
  return offers.sort((a,b)=>b.duration-a.duration||a.paid.length-b.paid.length||a.start.index-b.start.index)
}
export function distinctTrips(list,limit=5){
  const best=[]
  for(const o of list){
    if(best.every(p=>p.end.index<o.start.index||o.end.index<p.start.index))best.push(o)
    if(best.length>=limit)break
  }
  return best
}
export const places={
  seoul:['서울',37.5665,126.978,'Asia/Seoul'],
  gangneung:['강릉',37.7519,128.8761,'Asia/Seoul'],
  sokcho:['속초',38.207,128.592,'Asia/Seoul'],
  pohang:['포항',36.019,129.343,'Asia/Seoul'],
  busan:['부산',35.1796,129.0756,'Asia/Seoul'],
  ulsan:['울산',35.539,129.311,'Asia/Seoul'],
  incheon:['인천',37.456,126.705,'Asia/Seoul'],
  daejeon:['대전',36.351,127.385,'Asia/Seoul'],
  daegu:['대구',35.872,128.601,'Asia/Seoul'],
  gwangju:['광주',35.16,126.852,'Asia/Seoul'],
  jeju:['제주시',33.4996,126.5312,'Asia/Seoul'],
  seogwipo:['서귀포',33.254,126.56,'Asia/Seoul'],
  seongsan:['제주 성산',33.458,126.943,'Asia/Seoul'],
  yeosu:['여수',34.76,127.663,'Asia/Seoul'],
  tokyo:['도쿄',35.6762,139.6503,'Asia/Tokyo'],
  osaka:['오사카',34.694,135.502,'Asia/Tokyo'],
  fukuoka:['후쿠오카',33.59,130.402,'Asia/Tokyo'],
  sapporo:['삿포로',43.062,141.354,'Asia/Tokyo'],
  taipei:['타이베이',25.033,121.565,'Asia/Taipei'],
  hongkong:['홍콩',22.32,114.169,'Asia/Hong_Kong'],
  bangkok:['방콕',13.7563,100.5018,'Asia/Bangkok'],
  danang:['다낭',16.054,108.202,'Asia/Ho_Chi_Minh'],
  singapore:['싱가포르',1.3521,103.8198,'Asia/Singapore'],
  bali:['발리 덴파사르',-8.65,115.22,'Asia/Makassar'],
  paris:['파리',48.8566,2.3522,'Europe/Paris'],
  london:['런던',51.5074,-.1278,'Europe/London'],
  rome:['로마',41.9028,12.4964,'Europe/Rome'],
  newyork:['뉴욕',40.7128,-74.006,'America/New_York'],
  la:['로스앤젤레스',34.054,-118.244,'America/Los_Angeles'],
  hawaii:['하와이 호놀룰루',21.307,-157.858,'Pacific/Honolulu'],
  sydney:['시드니',-33.869,151.209,'Australia/Sydney']
}
export function placeToday(zone,now=Date.now()){
  const pieces=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
  return ['year','month','day'].map(k=>pieces.find(p=>p.type===k).value).join('-')
}
export function sunUrl(place,date){
  const [,lat,lng,tz]=places[place]
  const q=new URLSearchParams({lat,lng,tz,date_start:date,date_end:plusDay(date,6)})
  return 'https://api.sunrise-sunset.org/v2?'+q
}
function hhmm(iso,zone){
  if(iso==null)return '—'
  if(typeof iso!=='string'||!Number.isFinite(Date.parse(iso)))throw Error('잘못된 시각')
  return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso))
}
export function solarWeek(data,place,start){
  const zone=places[place][3]
  if(data.tzid!==zone||!Array.isArray(data.days)||data.days.length!==7)throw Error('자료 범위를 확인하세요.')
  return data.days.map((d,i)=>{
    if(d.date!==plusDay(start,i)||!d.sunrise||!d.sunset||!Number.isFinite(d.day_length)||d.day_length<0||d.day_length>dayMs/1000)throw Error('날짜별 정보가 없어요.')
    for(const t of [d.sunrise,d.sunset])if(placeToday(zone,Date.parse(t))!==d.date)throw Error('도시 기준 날짜 오류')
    const clock=t=>hhmm(t,zone)
    const period=t=>t?.begin&&t?.end?[clock(t.begin),clock(t.end)].join(' ~ '):'자료 없음'
    const minutes=Math.round(d.day_length/60)
    return {iso:d.date,day:'일월화수목금토'[new Date(parseDay(d.date)).getUTCDay()],
      rise:clock(d.sunrise),set:clock(d.sunset),noon:clock(d.solar_noon),
      dawn:clock(d.civil_twilight_begin),dusk:clock(d.civil_twilight_end),
      morning:period(d.golden_hour?.morning),evening:period(d.golden_hour?.evening),
      blue:period(d.blue_hour?.evening),length:Math.floor(minutes/60)+'시간 '+minutes%60+'분'}
  })
}
