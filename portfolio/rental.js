const $=selector=>document.querySelector(selector)
const modal=$('dialog')
const day=86400000
const baliNow=new Date(Date.now()+8*3600000)
const today=Date.UTC(baliNow.getUTCFullYear(),baliNow.getUTCMonth(),baliNow.getUTCDate())
const end=today+5*day
const iso=t=>new Date(t).toISOString().slice(0,10)
const date=t=>new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).replace(' г.','')
const price=n=>new Intl.NumberFormat('ru-RU').format(n*95000)+' IDR'
$('#start').textContent=date(today-9*day)+' · 15:00'
$('#end').textContent=date(end)+' · 15:00'
$('#theme').onclick=()=>document.body.classList.toggle('light')
$('#close').onclick=()=>modal.close()
const k='ride-bali-demo-'+iso(today)
let requests=[]
try{requests=JSON.parse(localStorage.getItem(k)||'[]')}catch{}
function render(){
 const list=$('#history')
 list.replaceChildren()
 $('#reset').hidden=!requests.length
 if(!requests.length)list.innerHTML='<p>Здесь появятся запросы на продление и помощь.</p>'
 requests.forEach(({title,description})=>{
  const div=document.createElement('div')
  div.className='entry'
  const b=document.createElement('b')
  b.textContent=title+' · Демо'
  div.append(b,description)
  list.append(div)
 })
 try{localStorage.setItem(k,JSON.stringify(requests))}catch{}
}
render()
$('#help').onclick=()=>{
 show('Поддержка','<p>Чтобы оставить пробную заявку о неисправности, выберите «Сообщить о проблеме». Статус можно проверить в разделе «Мои заявки».</p><p>Это демонстрация. Обращения не отправляются в прокат.</p><button id="report" class="primary">Сообщить о проблеме</button>')
 $('#report').onclick=()=>$('#issue').click()
}
$('#reset').onclick=()=>{requests=[];render()}
function show(title,html){
 $('#body').innerHTML='<h2>'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function save(title,description){
 requests=requests.filter(r=>r.title!==title)
 requests.unshift({title,description})
 render()
 show('Заявка в деморежиме','<p id="info"></p><p>Запись добавлена в «Мои заявки» только на этом устройстве. Менеджер её не получит. Условия аренды не изменились.</p><button class="primary" id="done">Посмотреть заявки</button>')
 $('#info').textContent=description
 $('#done').onclick=()=>{modal.close();$('#history').scrollIntoView({block:'center'})}
}
$('#extend').onclick=()=>{
 show('Продлить аренду',`<p>Сейчас байк нужно вернуть ${date(end)} в 15:00. Выберите срок продления.</p>
 <form><div class="flex">${[1,3,7,14].map(n=>'<button type="button" data-days="'+n+'">+'+n+' дн.</button>').join('')}</div>
 <label>Новая дата возврата<input type="date" required id="until" min="${iso(end+day)}" max="${iso(end+90*day)}"></label>
 <div class="between" aria-live="polite"><span id="days"></span><b id="total"></b></div>
 <p>Предварительная сумма по демотарифу. Продление требует подтверждения менеджера.</p>
 <button class="primary">Создать демозаявку</button></form>`)
 const until=$('#until')
 function update(){
  const n=(until.valueAsNumber-end)/day
  const valid=Number.isInteger(n)&&n>=1&&n<=90
  $('#days').textContent=valid?n+' × 95 000':'Выберите от 1 до 90 дней'
  $('#total').textContent=valid?price(n):'—'
  $('form .primary').disabled=!valid
  document.querySelectorAll('[data-days]').forEach(b=>b.classList.toggle('active',+b.dataset.days===n))
 }
 document.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{until.value=iso(end+day*b.dataset.days);update()})
 until.oninput=update
 until.value=iso(end+3*day)
 update()
 $('form').onsubmit=e=>{e.preventDefault();if(until.checkValidity())save('Продление','До '+date(until.valueAsNumber)+' в 15:00 · '+$('#total').textContent)}
}
$('#issue').onclick=()=>{
 show('Сообщить о проблеме',`<p>Honda ADV 160 · № RB-2048</p><form><label>Что случилось?<select><option>Не заводится</option><option>Повреждение колеса</option><option>Не работает свет</option><option>Другое</option></select></label>
 <label>Описание<textarea required rows="3" maxlength="350" placeholder="Например, байк не заводится с утра"></textarea></label>
 <label>Район или ориентир<input maxlength="90" placeholder="Например, пляж Бату Болонг"></label>
 <p>Демо без отправки. Для реальной помощи свяжитесь с прокатом.</p><button class="primary">Создать демозаявку</button></form>`)
 $('form').onsubmit=e=>{
 e.preventDefault()
 const t=$('textarea')
 if(!t.value.trim()){t.value='';t.reportValidity();return}
 save('Помощь',[$('select').value,t.value.trim(),$('input').value.trim()].filter(Boolean).join(' · '))
 }
}
