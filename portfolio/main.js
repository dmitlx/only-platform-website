const find=s=>document.querySelector(s)
const labels=[...document.querySelectorAll('[data-en]')]
labels.forEach(el=>el.dataset.ru=el.innerHTML)
const ruTitle=document.title
function language(lang){
 document.documentElement.lang=lang
 document.title=lang==='ru'?ruTitle:'Dmitriy Lomakin — Web developer'
 labels.forEach(el=>el.innerHTML=el.dataset[lang])
 find('#lang').textContent=lang==='ru'?'EN':'RU'
}
language(location.hash==='#ru'||new URLSearchParams(location.search).get('lang')==='ru'?'ru':'en')
find('#lang').onclick=()=>{
 const lang=document.documentElement.lang==='ru'?'en':'ru'
 language(lang)
 const url=new URL(location.href)
 url.searchParams.set('lang',lang)
 history.replaceState(null,'',url)
}
find('#theme').onclick=()=>document.body.classList.toggle('dark')

// Project a trefoil tube, sorting its rings from back to front.
const canvas=find('canvas'), ctx=canvas.getContext('2d')
const tau=2*Math.PI
const rings=Array.from({length:288},(_,i)=>{
 const t=tau*i/288
 return [Math.sin(t)+2*Math.sin(2*t),Math.cos(t)-2*Math.cos(2*t),-Math.sin(3*t)]
})
let angle=.4,drag=null,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true
function paint(){
 const w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h)
 const a=Math.sin(angle),b=Math.cos(angle),scale=h/7.2
 const paths=rings.map(([x,y,z],i)=>{
 const X=x*b-z*a,Z=z*b+x*a,Y=y*.93-Z*.367
 return {x: w/2+(X*.93-Y*.367)*scale,y:h*.48+(Y*.93+X*.367)*scale,z:Z*.93+y*.367,i}
 })
 const ordered=paths.slice().sort((p,q)=>p.z-q.z)
 for(const p of ordered){
 const q=paths[(p.i+1)%paths.length],r=scale*.73
 const dx=q.x-p.x,dy=q.y-p.y,dz=(q.z-p.z)*scale
 const tilt=Math.atan2(dy,dx)
 const v=Math.abs(dz)/Math.hypot(dx,dy,dz)
 const l=42+p.z*6
 const g=ctx.createLinearGradient(p.x-r*.7,p.y-r*.7,p.x+r*.7,p.y+r*.7)
 g.addColorStop(0,'hsl(228,100%,'+(l+21)+'%)')
 g.addColorStop(.5,'hsl(233,100%,'+l+'%)')
 g.addColorStop(1,'hsl(241,98%,'+(l-14)+'%)')
 ctx.beginPath()
 ctx.ellipse(p.x,p.y,Math.max(r*v,scale*.054),r,tilt,0,tau)
 ctx.fillStyle=g
 ctx.fill()
 ctx.lineWidth=w/630
 ctx.strokeStyle='rgba(174,204,255,.76)'
 ctx.stroke()
 }
}
new ResizeObserver(()=>{
 const d=Math.min(devicePixelRatio,2)
 canvas.width=canvas.clientWidth*d
 canvas.height=canvas.clientHeight*d
 paint()
}).observe(canvas)
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(canvas)
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.012;drag=e.clientX;paint()}}
canvas.onlostpointercapture=()=>drag=null
function updatePause(){
 find('#pause').textContent=running?'Ⅱ':'▶'
 find('#pause').setAttribute('aria-label',running?'Пауза / Pause':'Вращать / Play')
}
updatePause()
find('#pause').onclick=()=>{running=!running;updatePause()}
let last=0
function step(time){
 if(time-last>40){
 if(visible&&running&&drag===null){angle+=Math.min(time-last,80)*.00018;paint()}
 last=time
 }
 requestAnimationFrame(step)
}
requestAnimationFrame(step)
