// Run from the repository root with Node and ImageMagick 7.
// magick avatar.png -resize 120x120 -colorspace Gray -depth 8 gray:- | node generate.mjs -
// Without an avatar, reuse the derived dots in the checked-in banner.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

const mint = '#84efd3', blue = '#93b7ff', white = '#ecf3ff', dim = '#a6b7d4', rule = '#2b405f'
const mono = 'ui-monospace,Consolas,Liberation Mono,monospace'
const sequence = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
const line = (d, color=rule, w=1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
function label(x,y,value,size=14,color=dim,attr='') {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${attr}>${value}</text>\n`
}
function panel(name,title,w,h,body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial,Liberation Sans,sans-serif">
<title>${title}</title>
<defs>
  <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".95" fill="#20314e"/></pattern>
</defs>
<rect width="100%" height="100%" rx="15" fill="#080e1e"/>
<rect width="100%" height="100%" rx="15" fill="url(#grid)"/>
${body}
</svg>\n`
  assert(!/NaN|undefined|https?:\/\/(?!www.w3.org)/.test(svg))
  writeFileSync(`assets/${name}.svg`,svg)
}

function portrait(source) {
  if (!source) {
    const banner = readFileSync('assets/identity.svg','utf8')
    return banner.match(/<g id="portrait".*?<!-- end portrait -->/s)[0]
  }
  assert.equal(source, '-', 'Pipe 120x120 grayscale pixels to stdin with the - argument')
  const n = 120
  const pixels = readFileSync(0)
  assert.equal(pixels.length,n*n,'Use a square portrait')
  // Round line caps make a halftone screen. Group dots by tone and diagonal for the wave.
  const tones = ['#334976','#446092','#5679ad','#6994cb','#83afe2','#9bc6f6','#b0d8ff','#cbedff','#e2f7ff','#f5fffe']
  const bands = Array.from({length:48},()=>tones.map(()=>''))
  pixels.forEach((v,i)=>{
    const x=i%n, y=Math.floor(i/n)
    const edge = Math.min(1,x/16,(119-x)/13,Math.max(0,(y-4)/17),(119-y)/13)
    const light = (v/255)**0.8 * edge
    if (light<.08) return
    const band = Math.floor((x+2*y)*48/(3*n))
    bands[band][Math.min(9,Math.floor(light*10))] += `M${x*3} ${y*3}h.01`
  })
  return `<g id="portrait" transform="translate(537 39)" stroke-linecap="round">
${bands.map((band,i)=>`<g class="wave" style="animation-delay:${i*85}ms">${band.map((d,j)=>d && `<path stroke="${tones[j]}" stroke-width="${(1.12+j*.195).toFixed(2)}" d="${d}"/>`).join('')}</g>`).join('\n')}
</g><!-- end portrait -->`
}

// A two-line, chamfered wordmark with the same footprint in every font environment.
const glyph = {
  D:'M0 0H48L64 16V64L48 80H0ZM19 17V63H39L45 57V23L39 17Z',
  A:'M0 80V16L16 0H48L64 16V80H45V52H19V80ZM19 35H45V22L40 17H24L19 22Z',
  K:'M0 0H19V32H24L43 0H64L40 39L65 80H43L24 49H19V80H0Z',
  S:'M64 24H45V20L41 16H23L19 20V28L23 32H51L64 45V67L51 80H13L0 67V56H19V60L23 64H41L45 60V52L41 48H13L0 35V13L13 0H51L64 13Z',
  H:'M0 0H19V31H45V0H64V80H45V49H19V80H0Z',
  V:'M0 0H20L32 56L44 0H64L44 80H20Z',
  E:'M0 0H64V17H19V31H57V48H19V63H64V80H0Z',
  R:'M0 0H51L64 13V39L51 52H48L65 80H43L27 52H19V80H0ZM19 17V35H41L45 31V21L41 17Z',
  M:'M0 0H19L32 28L45 0H64V80H46V36L34 60H30L18 36V80H0Z'
}
const word = (str,y) => sequence(str.length,i=>`<path transform="translate(${i*76} ${y})" d="${glyph[str[i]]}"/>`)
const stats = [['24','PUBLIC REPOS'],['1','STAR'],['146','CONTRIBUTIONS'],['6','FOLLOWERS']]
const bannerStyle = `
<style>
@media (prefers-reduced-motion: no-preference) {
  .wave { animation: scan 8s ease-in-out infinite }
  @keyframes scan {
    0%, 21%, 100% { opacity:1; transform:translateY(0) }
    7% { opacity:.46; transform:translateY(2px) }
    13% { opacity:1; transform:translateY(-1px) }
  }
}
</style>
<defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
<rect width="5" height="5" fill="#101d38"/>${line('M0 5L5 0','#344e75',1.15)}</pattern></defs>`
const portraitArt = portrait(process.argv[2])
assert.equal((portraitArt.match(/class="wave"/g) || []).length,48)
assert(portraitArt.length < 700000)
const nameplate = `<g fill="url(#hatch)" fill-rule="evenodd" stroke="${white}" stroke-width="1.8" stroke-linejoin="round">
${word('DAKSH',0)}${word('VERMA',96)}
</g>`
const snapshot = 'SNAPSHOT  /  30 DEC 2026'
panel('identity','Daksh Verma · Dux',960,514,`${bannerStyle}
<g font-family="${mono}">
${line('M42 34h9v-9h6v9h9v6h-9v9h-6v-9h-9Z',mint,1.6)}
${label(80,43,'DUX  /  @dakshdoesdev',17,mint)}
${label(918,43,'PANIPAT, INDIA',15,dim,'text-anchor="end" letter-spacing="2"')}
</g>
<g transform="translate(44 94) scale(1.13 1.1)">${nameplate}</g>
${label(44,338,'AI-assisted product builder',26,white,'font-weight="bold"')}
${label(44,368,'Applied AI experiments',20,blue,`font-family="${mono}"`)}
${portraitArt}
${line('M538 107V73H572M896 107V73H862M538 337V371H572M896 337V371H862','#6085af',1.4)}
<g font-family="${mono}">
${line('M44 408H650','#475d80')}${label(916,413,snapshot,15,mint,'letter-spacing="1.6" text-anchor="end"')}
${stats.map(([value,title],i)=>`${i?line(`M${i*228+14} 438v49`):''}${label(44+i*228,465,value,35,white)}${label(45+i*228,490,title,15,dim,'letter-spacing="1.5"')}`).join('')}
</g>`)

panel('identity-mobile','Daksh Verma · Dux',480,370,`${bannerStyle}
<g font-family="${mono}">
${label(19,32,'DUX / @dakshdoesdev',17,mint)}
${label(460,32,'PANIPAT, INDIA',16,dim,'text-anchor="end"')}
</g>
<g transform="translate(20 68) scale(.58 .62)">${nameplate}</g>
<g transform="translate(250 45) scale(.6) translate(-537 -39)">${portraitArt}</g>
${label(19,213,'AI-assisted product builder',17,white,'font-weight="bold"')}
${label(19,238,'Applied AI experiments',18,blue)}
<g font-family="${mono}">
${line('M20 280H215','#475d80')}${label(460,285,snapshot,16,mint,'text-anchor="end"')}
${stats.map(([value,title],i)=>{
  const x=[20,157,234,374][i]
  return label(x,326,value,29,white)+label(x,351,title,15,dim)
}).join('')}
</g>`)

function project(file,category,title,lines,art,color=blue) {
  panel(file,title,288,250,`
${art}
<rect y="96" width="288" height="139" fill="#0c1529"/>
<path d="M0 222H288V235Q288 250 273 250H15Q0 250 0 235Z" fill="#0c1529"/>
${line('M0 96H288')}${line('M255 126l12 -12m-11 0h11v11',color,1.8)}
${label(17,126,category,13,color,`font-family="${mono}" letter-spacing="1"`)}
${label(16,159,title,22,white,'font-weight="bold"')}
${lines.map((s,i)=>label(17,184+i*22,s,16,'#c4d2eb')).join('')}`)
}
const {sin,cos,round,PI} = Math
project('recall','SOLO  /  SARVAM','Recall',[
  'Voice hints for Class XII maths.',
  '78 sample checks, 13 chapters',
  'and 47 automated tests.'
],sequence(61,i=>{
  const h=round(1+Math.abs(sin(i*.42)*cos(i*.11))*33*sin(PI*i/60))
  return line(`M${24+4*i} ${48-h}v${2*h}`,i<33?mint:blue,2.5)
}),mint)

project('replay','UNPUBLISHED RESEARCH','Adaptive Sleep Replay',[
  'In one pilot, grouped replay',
  'helped on older tasks but hurt',
  'accuracy on the newest task.'
],sequence(13,i=>`<ellipse cx="${90+9*i}" cy="48" rx="27" ry="34" stroke="${i===12?mint:blue}" fill="none" stroke-opacity="${.35+.05*i}" transform="rotate(-28 ${90+9*i} 48)"/>`)+dot(224,44,4,mint))

project('memory','PAPER QA  /  SMALL PILOT','Dreaming Memory Lab',[
  'Compressed memory raised',
  'literal rubric passes from 5/12',
  'to 10/12. Replay added none.'
],sequence(3,i=>`<g transform="translate(144 ${62-i*14})">
<path d="M-66 0L0 -22L66 0L0 22Z" fill="#101f3a" stroke="${i===2?mint:blue}" stroke-width="1.5"/>
${sequence(9,j=>line(`M${-49+j*5} ${-j*1.68}l40 13`,blue))}</g>`))

project('oncall','TEAM  /  FINALIST','OnCall Gym',[
  'I helped define how agents',
  'respond to simulated outages',
  'and how we score their actions.'
],line('M30 48H82L113 20H180L208 48H256M82 48L113 76H180L208 48M82 48H208','#587bb1',1.6)+
line('M30 48H82L113 20H180L208 48H256',mint,2)+
[[30,48],[82,48],[113,20],[180,20],[208,48],[256,48],[113,76],[180,76],[149,48]].map(([x,y],i)=>dot(x,y,8,'#142642')+dot(x,y,4,i<6?mint:blue)).join(''),mint)

project('kiln','AI IN SPACE  /  PROTOTYPE','KilnWatch',[
  'A local satellite-edge prototype',
  'flags possible brick kilns and',
  'queues image crops for review.'
],sequence(16,i=>line(sequence(46,j=>{
  const x=j*5,y=22+i*4+8*sin(i*.24+x*.06)-16*Math.exp(-(((x-132)/30)**2))
  return (j?'L':'M')+(x+31)+' '+round(y)
}),i%4?'#416193':blue))+
line('M141 29V18H152M184 29V18H173M141 52V63H152M184 52V63H173',mint,2)+dot(162,41,4,mint))

project('chemsmart','FREELANCE  /  REACT','ChemSmart Academy',[
  'Student and teacher dashboards',
  'for a coaching centre. The public',
  'prototype uses sample data.'
],line('M72 14H216V82H72ZM72 30H216M110 30V82M121 41H154V71H121ZM164 41H205V53H164ZM164 61H205V71H164Z',blue,1.6)+
line('M80 42H99M80 51H94M80 60H97M128 64V56M137 64V50M146 64V45',mint,3)+dot(82,22,2,mint)+dot(89,22,2,blue))

// Positions are illustrative. The timeline below carries the dates.
const stars = [
  [118,121,'Recall'],[267,68,'ChemSmart'],[382,173,'OnCall Gym'],
  [148,264,'TerraStride'],[322,307,'N.Planter'],[501,83,'AICatModel'],
  [688,104,'Sleep Replay'],[822,190,'Dreaming Memory'],
  [561,245,'KilnWatch'],[736,307,'Tablet Sunshine']
]
function star(x,y,r,c) {
  return `<g transform="translate(${x} ${y})">
  ${dot(0,0,2.6*r,c+'12')}${dot(0,0,1.5*r,c+'20')}
  <path d="M0 -24Q2 -2 19 0Q2 2 0 24Q-2 2 -19 0Q-2 -2 0 -24" fill="${c}" transform="scale(${r/10})"/>
  ${dot(0,0,r*.38,white)}</g>`
}
panel('projects','Project constellation',960,368,`
<g opacity=".65">
${sequence(350,i=>dot(12+(i*137)%936,12+(i*i*13+i*73)%344,i%7===0?1.35:.75,i%4?blue:white))}
</g>
<g fill="none" stroke="#324970" stroke-dasharray="3 7">
<ellipse cx="478" cy="182" rx="445" ry="125" transform="rotate(-9 478 182)"/>
<ellipse cx="478" cy="182" rx="390" ry="154" transform="rotate(7 478 182)"/>
</g>
${line('M118 121L267 68L382 173L501 83L688 104L822 190L736 307L561 245L382 173L322 307L148 264L118 121M148 264L382 173M561 245L688 104','#496797',1.4)}
${stars.map(([x,y,title],i)=>{
  const primary=[0,1,2,6,7,8].includes(i)
  return star(x,y,primary?12:7,primary?mint:blue)+
    label(x,y+(primary?52:38),title,23,white,'text-anchor="middle" stroke="#080e1e" stroke-width="6" paint-order="stroke"')
}).join('\n')}`)

const milestones = [
  ['ChemSmart','JUL 2025'],['OnCall Gym','APR 2026'],['KilnWatch','MAY 2026'],
  ['Sleep Replay','NOV 2026'],['Recall','DEC 2026']
]
panel('timeline','First visible commits · selected repositories',960,177,`
${line('M42 88H918M908 81L918 88L908 95','#54719d',1.5)}
${milestones.map(([name,date],i)=>{
  const x=106+i*187, y=i%2?133:34
  return line(`M${x} 88v${i%2?18:-18}`,blue)+dot(x,88,11,'#192f4c')+dot(x,88,5,mint)+
    label(x,y,name,25,white,'text-anchor="middle" font-weight="bold"')+
    label(x,y+27,date,22,blue,`font-family="${mono}" text-anchor="middle"`)
}).join('')}`)

function stack(file,title,items) {
  panel(file,title,434,208,`<g font-family="${mono}">
${label(22,34,title,15,mint,'letter-spacing="2"')}
${items.map(([group,tools],i)=>line(`M22 ${53+i*49}H412`)+
  label(22,84+i*49,group,15,blue)+
  label(142,84+i*49,tools,17,white,'font-family="Arial,Liberation Sans,sans-serif"')).join('')}
</g>`)
}
stack('focus','CURRENT FOCUS',[
  ['Education','Voice tutoring · practice'],
  ['Memory','Retrieval · continual learning'],
  ['Evaluation','Agents · computer vision']
])
stack('tools','TOOLS I USE',[
  ['Languages','Python · TypeScript · C · Dart'],
  ['ML / UI','PyTorch · OpenCV · React · Flutter'],
  ['Workspace','Git · Docker · Linux · Figma']
])
