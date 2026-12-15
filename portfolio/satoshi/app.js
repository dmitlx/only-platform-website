const $ = selector => document.querySelector(selector)
const days = ['Fri 18', 'Sat 19', 'Sun 20']
const bookings = [
 [0,'10:30','Private airport transfer','DXB · Terminal 3','car',450,450,'Your driver will meet you at arrivals with a name sign. Transfer to the hotel takes about 35 minutes.'],
 [0,'15:00','Sunset yacht charter','Dubai Marina · Pier 7','yacht',4500,3000,'Three hours on the water with a private crew. Arrive 20 minutes early and bring your original ID.'],
 [0,'20:30','Dinner at Zuma','DIFC · Gate Village','dinner',600,600,'Table for two in the main dining room. Your deposit goes towards the final bill. Smart casual dress.'],
 [1,'11:00','Beach club day','Jumeirah Beach','coast',1200,1200,'Two loungers and a private cabana are reserved until sunset. Show your booking reference at reception.'],
 [1,'19:30','Chef’s tasting menu','Downtown Dubai','dinner',1400,0,'A seven-course dinner for two. Please share any dietary restrictions with your concierge in advance.'],
 [2,'09:00','Skyline experience','Burj Khalifa · Downtown','sky',850,850,'Meet your guide at the Dubai Mall entrance to At the Top, 15 minutes before your visit.'],
 [2,'14:30','Departure transfer','Hotel lobby · Downtown','car',450,0,'Your driver will meet you at the hotel entrance for the transfer to DXB Terminal 3.']
].map(([day,time,title,place,image,total,paid,note],i)=>({day,time,title,place,image,total,paid,note,ref:'SC-18'+(41+i)}))
const sum = key => bookings.reduce((a,b)=>a+b[key],0)
const total=sum('total'), paid=sum('paid')
const money = n => 'AED '+n.toLocaleString('en-US')
const row = (label,value)=>'<div class="row money"><span class="muted">'+label+'</span><span>'+value+'</span></div>'
const dialog=$('dialog')
function show(html){
 $('#details').innerHTML=html
 if(!dialog.open) dialog.showModal()
 dialog.scrollTop=0
}
function contact(subject){
 const msg='Hi Satoshi Concierge, I have a question about '+subject+'.'
 show('<div class="pad"><div class="eyebrow">Guest support</div><h3>Ask your concierge</h3><p>'+msg+'</p><hr><small>WhatsApp will open with a draft addressed to Satoshi Concierge. Nothing is sent automatically.</small><a target="_blank" rel="noopener" class="primary" href="https://wa.me/971521098333?text='+encodeURIComponent(msg)+'">Open WhatsApp ↗</a></div>')
}
function detail(b){
 show('<img alt="" src="'+b.image+'.jpg"><div class="pad"><div class="eyebrow">Confirmed · '+b.ref+'</div><h3>'+b.title+'</h3><p>'+days[b.day]+' Dec · '+b.time+' · 2 guests</p><p class="muted">'+b.place+'</p><hr>'+b.note+row('Booking total',money(b.total))+row('Paid',money(b.paid))+row('Balance',b.total===b.paid?'Paid in full':money(b.total-b.paid))+'<button class="primary" id="ask">Ask about this booking</button></div>')
 $('#ask').onclick=()=>contact(b.title+' ('+b.ref+')')
}
function render(day){
 const list=$('#list')
 document.querySelectorAll('nav button').forEach((el,i)=>el.setAttribute('aria-pressed',i===day))
 list.replaceChildren()
 bookings.filter(b=>b.day===day).forEach(b=>{
  const el=document.createElement('button')
  el.className='item fade'
  el.innerHTML='<img alt="" src="'+b.image+'.jpg"><span><time>'+b.time+'</time><strong>'+b.title+'</strong><small>'+b.place+'</small></span><b class="arrow">›</b>'
  el.onclick=()=>detail(b)
  list.append(el)
 })
}
days.forEach((day,i)=>{
 const btn=document.createElement('button')
 btn.textContent=day
 btn.onclick=()=>render(i)
 $('nav').append(btn)
})
render(0)
$('aside').innerHTML='<div class="eyebrow">Trip balance</div><div class="amount">'+money(total-paid)+'</div><small>Outstanding · ≈ '+((total-paid)/3.6725).toFixed(2)+' USDT</small><div class="track"><div style="width:'+100*paid/total+'%"></div></div>'+row('Paid',money(paid))+row('Trip total',money(total))+'<button class="primary" id="payments">View payment details</button>'
$('#payments').onclick=()=>{
 show('<div class="pad"><div class="eyebrow">Payment overview</div><h3>Remaining balance</h3>'+bookings.filter(b=>b.paid<b.total).map(b=>row(b.title,money(b.total-b.paid))).join('')+'<hr>'+row('Total due',money(total-paid))+'<small>Illustrative rate · 1 USDT = 3.6725 AED. This preview does not accept payments.</small><button class="primary" id="billing">Ask about payment</button></div>')
 $('#billing').onclick=()=>contact('my Dubai trip balance')
}
$('#theme').onclick=()=>document.body.classList.toggle('light')
$('#contact').onclick=()=>contact('my Dubai itinerary')
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
