const ink='#242945', blue='#6673fb', red='#ff786d', mint='#64d5bb', yellow='#ffcb54', lilac='#bca2ff', white='#fffefb'
function r(x,y,w,h,color,rx=5) {return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}"/>`}
function c(x,y,rad,fill=ink) {return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`}
function p(d,fill='none') {return `<path d="${d}" fill="${fill}"/>`}
const g=(transform,content)=>`<g transform="${transform}">${content}</g>`
const face=(x,y)=>g(`translate(${x} ${y})`,c(-8,0,1.65)+c(8,0,1.65)+p('M-3 4Q0 8 3 4'))
const coins=(x,y,color,letter)=>g(`translate(${x} ${y})`,c(0,3,18,'#edaa32')+c(0,0,18,color)+`<text x="0" y="7" text-anchor="middle" font-size="21" font-family="Arial,sans-serif" font-weight="900" fill="${ink}" stroke="none">${letter}</text>`)
const paper=r(15,9,34,46,'#cdb9fc',5)+r(12,6,34,46,white,5)
const bubble=(w=64)=>`<ellipse cx="32" cy="55" rx="${w*.35}" ry="3.5" fill="#22244a" opacity=".12" stroke="none"/>`
const sky=(up)=>c(32,31,17,yellow)+p('M32 4V9M9 13L14 18M50 18L55 13M4 31H9M55 31H60')+p('M6 35H58V46H6Z','#92dcdb')+p('M13 53H27M36 53H50')+p(up?'M32 29V17M26 23L32 17L38 23':'M32 17V29M26 23L32 29L38 23')
const icons = {
 price:p('M6 9H16L23 40H50L59 19H20',mint)+p('M23 40L18 45H50M30 29H46')+c(25,52,4,lilac)+c(47,52,4,lilac)+g('rotate(-12 41 15)',r(26,4,30,20,yellow,6)+c(34,10,1.8)+c(46,17,1.8)+p('M44 8L36 20')),
 cover:r(7,11,49,42,blue,8)+r(5,8,49,42,white,8)+c(21,22,7,yellow)+p('M9 43L22 31L34 41L44 32L51 40V46H9Z',mint)+g('rotate(-7 37 32)',r(18,24,40,13,ink,3)+r(24,29,22,3,white,1)),
 stroll:r(6,7,50,48,'#fffefb',11)+p('M17 43L17 22Q17 18 21 18H28Q32 18 32 22V33Q32 37 36 37H46')+c(17,44,7,yellow)+c(32,25,5,lilac)+p('M46 41V13L57 18L46 24',red),
 pair:g('rotate(-12 22 31)',r(6,11,30,38,lilac,10)+face(21,27))+g('rotate(10 44 35)',r(28,18,29,36,yellow,10)+face(43,34))+p('M37 11V5M46 13L51 7M26 8L29 12'),
 sun:sky(true),sunset:sky(false),
 leave:g('rotate(-7 32 32)',r(7,13,49,43,mint,6)+r(7,10,49,42,white,6)+r(7,10,49,12,blue,5)+p('M18 5V14M45 5V14M15 30H23M15 39H23')+c(44,40,13,yellow)+p('M37 40L42 45L51 35')),
 typing:g('rotate(-7 32 32)',r(3,18,58,34,blue,6)+r(3,14,58,34,white,6)+Array.from({length:10},(_,i)=>r(9+(i%5)*10,20+Math.floor(i/5)*8,6,4,i===2?yellow:lilac,1.5)).join('')+r(17,37,30,5,mint,2)),
 timer:r(26,4,12,9,red,2)+p('M44 16L50 10M47 7L53 13')+c(32,35,23,red)+c(32,33,23,white)+p('M32 33V15A18 18 0 0 1 47 42Z',yellow)+p('M14 33H18M32 47V51')+c(32,33,2),
 planner:g('rotate(-5 32 32)',r(10,12,45,45,blue)+r(8,8,45,45,white)+r(8,8,45,11,mint,4)+p('M18 5V13M42 5V13M15 27H25M15 35H25M15 43H20')+c(43,41,14,yellow)+p('M36 41L41 46L50 36')),
 speech:r(6,6,51,36,white,5)+p('M32 42V48M22 54L32 48L42 54M13 33H34M13 25H30M13 17H25')+g('rotate(12 43 36)',r(40,34,9,23,blue,4)+c(44,28,11,red)+p('M35 30H54M41 23H48')),
 home: r(6,9,51,48,ink,13)+r(6,6,51,48,blue,13)+r(16,16,12,12,white,3)+r(34,16,12,12,yellow,3)+r(16,33,12,12,mint,3)+r(34,33,12,12,white,3),
 tools: r(21,9,22,18,white,4)+r(5,20,54,34,blue,6)+r(5,18,54,18,lilac,5)+r(26,31,12,11,yellow,2),
 game: g('rotate(-10 32 32)',p('M10 22Q13 12 24 15H41Q51 13 54 25L59 45Q59 58 48 54L38 44H26L16 54Q3 58 5 44Z',ink)+p('M10 18Q13 8 24 11H41Q51 9 54 21L59 41Q59 54 48 50L38 40H26L16 50Q3 54 5 40Z',lilac)+p('M15 25H29M22 18V32')+c(41,28,3,white)+c(48,21,3,yellow)),
 travel: g('rotate(9 32 32)',r(24,5,16,19,white,3)+r(9,17,46,39,'#e09e32',6)+r(9,15,46,38,yellow,6)+p('M18 15V53M46 15V53')+c(32,34,9,white)+p('M26 37L32 29L38 37Z',mint)+p('M16 55V58M49 55V58')),
 photo: g('rotate(9 32 32)',r(10,11,46,39,blue))+g('rotate(-10 32 32)',r(7,9,45,40,white)+r(11,13,37,29,'#acd7ff',2)+c(37,21,4,yellow)+p('M11 36L23 22L34 35L40 29L48 37V42H11Z',blue))+c(49,46,11,yellow)+p('M43 40L48 45M44 45H48V41M55 52L50 47M54 47H50V51'),
 color: g('rotate(-8 32 32)', Array.from({length:9},(_,i)=>r(7+i%3*18,7+Math.floor(i/3)*18,14,14,i===5?yellow:red,4)).join('')),
 exchange:coins(23,26,mint,'$')+coins(42,39,yellow,'₩')+p('M43 9Q51 10 55 17M10 46L17 53'),
 text:g('rotate(-7 32 32)',paper+p('M19 17H38M19 25H33M19 33H28M19 41H27'))+g('rotate(33 44 34)',r(39,12,11,36,yellow,2)+p('M39 47L44.5 56L50 47Z',white)+r(39,9,11,8,red,2)),
 floor:g('translate(32 6) scale(1 .6) rotate(45)',p('M0 36L7 43H43V7L36 0V36Z','#3baf9b')+r(0,0,36,36,white,0)+r(0,0,18,18,mint,0)+r(18,18,18,18,mint,0)+p('M0 -6H36M0 -9V-3M36 -9V-3M-6 0V36M-9 0H-3M-9 36H-3')),
 quiz:g('rotate(-8 32 32)',p('M6 13L22 8L40 14L57 9V49L40 55L22 49L6 54Z',white)+p('M6 13L22 8V49L6 54Z',mint)+p('M40 14L57 9V49L40 55Z',yellow)+p('M32 41C30 37 17 25 20 16C24 1 45 3 45 18Q45 26 32 41',red)+c(32,18,5,white)),
 lights:p('M24 44Q24 39 18 32C4 11 31 -6 46 10Q58 22 44 36L40 44Z',yellow)+r(24,43,16,10,lilac,3)+p('M28 55H36M32 43V34M25 29Q32 35 39 29')+face(32,20),
 split:g('rotate(-7 32 32)',p('M11 7H47V52L41 47L34 52L28 47L22 52L16 47L11 52Z',white)+p('M18 17H40M18 25H40M18 33H26'))+g('translate(9 10) scale(.8)',coins(45,41,mint,'₩')),
 clock:c(32,34,25,blue)+c(32,30,25,white)+p('M32 9V13M32 47V51M11 30H15M49 30H53M32 16V30L43 35')+c(32,30,3,red)+c(51,48,8,yellow),
 memory:r(7,9,51,48,ink,11)+r(7,6,51,47,blue,11)+r(14,13,15,13,yellow,3)+r(35,13,15,13,white,3)+r(14,32,15,13,white,3)+r(35,32,15,13,lilac,3),
 days:r(7,13,50,43,red,7)+r(7,10,50,43,white,7)+p('M7 23V17Q7 10 14 10H50Q57 10 57 17V23Z',red)+p('M19 6V15M45 6V15')+p('M32 46L22 37C16 28 28 24 32 32C37 23 48 29 42 37Z',red),
 packing:g('rotate(6 32 32)',r(12,9,40,47,mint,5)+r(16,13,32,39,white,3)+r(23,5,18,11,yellow,3)+p('M21 24L24 27L29 21M21 34L24 37L29 31M33 25H42M33 35H42M21 44H42')),
 population:g('rotate(15 32 32)',c(32,29,23,'#a5d8ff')+p('M11 20Q19 7 34 6L34 15L24 21L23 29L16 30Z',mint)+p('M43 10L39 20L47 27L38 31L36 42L44 48Q64 33 48 12Z',mint)+p('M21 36L27 32L33 38L29 48L24 45Z',mint))+p('M9 41Q20 64 49 54M31 56V60M22 60H41'),
 contrast:c(32,32,24,white)+p('M32 8A24 24 0 0 1 32 56Z',ink)+c(22,32,6,blue)+c(42,32,6,yellow),
 reflex:p('M33 3L10 36H28L21 61L54 24H36L46 3Z','#e9942f')+p('M30 3L7 33H25L21 57L50 21H32L42 3Z',yellow),
 cafe:p('M46 19C68 14 65 42 44 38',white)+p('M10 18H50Q52 50 31 50Q9 50 10 18Z',red)+`<ellipse cx="30" cy="18" rx="20" ry="6" fill="#fff4d7"/>`+p('M18 19Q31 13 42 19M8 51H54')+face(30,32),
 book:g('rotate(-8 32 32)',r(10,12,44,44,white,5)+r(10,7,44,44,lilac,5)+p('M18 7V51M25 20H44M25 27H37')+p('M35 7V17L40 13L45 17V7Z',yellow)),
}
export function art(id,cls='art'){
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${id==='home'?'':bubble()}${icons[id]}</svg>`
}
export function scene(site){
  const objects = {
    home:['tools','photo','game','travel'],lab:['tools','text','floor','photo'],
    study:['book','typing','timer','speech'],travel:['travel','quiz','exchange','clock'],play:['game','lights','color','memory']
  }[site]
  const block=(i,x,y,size,rot)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${size/64})">${icons[objects[i]]}</g>`
  return `<svg class="scene" viewBox="0 0 460 244" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <ellipse cx="236" cy="206" rx="161" ry="20" fill="#242945" opacity=".13" stroke="none"/>
  <path d="M42 159C-22 95 89 -4 184 49S345 163 396 106S391 33 366 35S344 73 427 90" stroke="${ink}" stroke-dasharray="5 9" opacity=".5"/>
  ${block(1,36,55,119,-12)}${block(3,309,18,114,12)}${block(0,100,66,184,-4)}${block(2,267,92,156,9)}
  ${c(82,178,8,white)}${c(217,36,9,yellow)}${c(401,155,6,mint)}${c(38,134,4,red)}</svg>`
}
const paths={
  search:'M20 20L16 16M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5Z',
  save:'M6 3H18Q19 3 19 5V21L12 16L5 21V5Q5 3 6 3Z',
  copy:'M9 8H19Q21 8 21 10V19Q21 21 19 21H10Q8 21 8 19V10Q8 8 9 8ZM15 5V3H3V15H5',
  check:'M4 12L10 18L20 6', close:'M6 6L18 18M6 18L18 6',
  menu:'M4 6H20M4 12H20M4 18H20', add:'M4 12H20M12 4V20',
  grid:'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z',
  list:'M4 5H6M10 5H20M4 12H6M10 12H20M4 19H6M10 19H20',
  lock:'M7 10V7A5 5 0 0 1 17 7V10M5 10H19V21H5ZM12 14V17'
}
export function icon(id) {return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[id]}"/></svg>`}
