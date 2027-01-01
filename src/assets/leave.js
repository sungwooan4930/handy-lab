import {$,el,show,value,listen,copy,opts} from './ui.js'
import {calendar,year,timeOff,distinctTrips} from './trip-core.js'

const overrides=new Set()
let current,month=1,days
const range=o=>o.start.label+' ~ '+o.end.label
const paid=o=>o.paid.length?o.paid.map(d=>d.label).join(', '):'연차 없이 쉬는 일정'
const label=d=>overrides.has(d.index)?d.off?'직접 지정한 휴일':'직접 지정한 근무일':d.holiday||(d.off?'주말':'평일')
const holidayList=d=>d.holiday&&d.off?d.label+' '+d.holiday:d.off&&overrides.has(d.index)?d.label+' 별도 휴일':''
function paintMonth(){
  const list=days.filter(d=>d.month===month)
  show('month-title',year+'년 '+month+'월')
  $('prev').disabled=month===1;$('next').disabled=month===12
  $('month').replaceChildren(...Array.from('일월화수목금토',s=>el('b','week-label',s)))
  for(const d of list){
    const annual=current?.paid.some(p=>p.index===d.index)
    const trip=current&&current.start.index<=d.index&&d.index<=current.end.index
    const b=el('button','calendar-day'+(d.off?' off':'')+(trip?' away':'')+(annual?' annual':'')+(overrides.has(d.index)?' override':''),d.day)
    if(d.day===1)b.style.gridColumnStart=String(d.weekday+1)
    b.title=d.label+' '+label(d)+(annual?' · 연차':'')
    b.ariaLabel=b.title+' · '+(d.off?'근무일로 변경':'휴일로 변경')
    b.setAttribute('aria-pressed',String(d.off))
    b.dataset.day=d.index
    b.onclick=()=>{
      if(overrides.has(d.index))overrides.delete(d.index)
      else overrides.add(d.index)
      compute(true);$('month').querySelector('[data-day="'+d.index+'"]')?.focus({preventScroll:true})
    }
    $('month').append(b)
  }
  const note=list.filter(d=>d.holiday||overrides.has(d.index))
  $('off-summary').replaceChildren(...note.map(d=>el('span','',d.day+'일 '+(d.holiday||'')+(overrides.has(d.index)?' · '+label(d):''))))
  if(!note.length)show('off-summary','이 달은 주말 외에 지정된 휴일이 없습니다.')
  show('custom',overrides.size?'직접 바꾼 날 '+overrides.size+'개':'토·일요일과 공휴일에 쉬는 기준')
  $('defaults').disabled=!overrides.size
}
function choose(o,keepMonth=false){
  current=o
  for(const b of $('offers').children)b.setAttribute('aria-pressed',String(b.dataset.start===String(o?.start.index)&&b.dataset.end===String(o?.end.index)))
  if(!keepMonth)month=Number(value('period'))||o?.start.month||1
  paintMonth()
  if(!o){
    show('best','맞는 일정이 없어요');show('trip-dates','');show('pay-days','연차 한도나 시작 월을 바꿔 보세요.')
    $('copy').disabled=true;return
  }
  $('copy').disabled=false
  show('best','연차 '+o.paid.length+'일로 '+o.duration+'일 휴식')
  show('trip-dates',range(o));show('pay-days',o.paid.length?'연차 신청일 · '+paid(o):paid(o))
  $('copy').onclick=()=>copy([year+'년 휴가 계획 · '+range(o),$('best').textContent,$('pay-days').textContent,
    ...o.days.map(holidayList).filter(Boolean),overrides.size?'개별 휴무일 반영':'주말 및 공휴일 휴무 기준',location.origin+location.pathname].join('\n'))
}
function compute(keepMonth=false){
  days=calendar.map(d=>overrides.has(d.index)?{...d,off:!d.off}:d)
  const period=Number(value('period')),limit=Number(value('max-leave'))
  const offers=timeOff(days,limit).filter(o=>!period||o.start.month===period)
  const list=$('variants').checked?offers.slice(0,8):distinctTrips(offers)
  $('offers').replaceChildren(...list.map(o=>{
    const b=el('button','trip-option')
    b.dataset.start=o.start.index;b.dataset.end=o.end.index
    b.append(el('b','',range(o)),el('span','','연차 '+o.paid.length+'일 · '+o.duration+'일 휴식'))
    b.onclick=()=>choose(o)
    return b
  }))
  choose(list[0],keepMonth)
}
opts('max-leave',Object.fromEntries(Array.from({length:8},(_,i)=>[i,i?i+'일 이내':'연차 없이'])),2)
opts('period',Object.fromEntries(Array.from({length:13},(_,i)=>[i,i?i+'월':'1월 ~ 12월'])),0)
for(const id of ['max-leave','period','variants'])listen(id,()=>compute(),'change')
listen('prev',()=>{if(month>1){month--;paintMonth()}})
listen('next',()=>{if(month<12){month++;paintMonth()}})
listen('defaults',()=>{overrides.clear();compute()})
listen('view-trip',()=>{month=current?.start.month||Number(value('period'))||1;paintMonth();$('month-title').focus()})
compute()
