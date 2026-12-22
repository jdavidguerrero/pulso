// Pulso 2.0. The dashboard reads the same records as the planner and catalog.
const goalStart=g=>g.start||plus(g.due,-89)
const weekTasks=()=>all('task').filter(t=>t.week===monday(today()))
const activeWork=()=>all('work').find(s=>s.author===role&&s.mode!=='done')
const elapsed=s=>Number(s.seconds||0)+(s.mode==='running'?Math.max(0,Math.floor((Date.now()-Number(s.since))/1000)):0)
const duration=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n%60)].map(i=>String(i).padStart(2,'0')).join(':')
const latest=t=>versions(t.id).at(-1)
function toReview(){
 return all('track').filter(t=>{
  const v=latest(t)
  return t.stage==='Revisión'||(v&&v.author==='Artista'&&stages.indexOf(t.stage)<4&&
    ![...comments(v),...all('rating').filter(r=>r.version==v.id)].some(r=>r.author==='Manager'))
 })
}
function goalLine(g){
 const start=goalStart(g),tasks=all('task').filter(t=>t.goal==g.id)
 const done=tasks.filter(t=>t.status==='Hecha').length
 return line(row('<b>'+esc(g.title)+'</b>',editBtn(g))+
 '<small>'+short(start)+' – '+short(g.due)+' · '+esc(g.status)+'</small>'+
 (tasks.length?'<progress aria-label="Tareas completadas" value="'+done+'" max="'+tasks.length+'"></progress><small>'+done+' de '+tasks.length+' tareas hechas</small>':empty('Vincula tareas para ver el avance.'))+
 details('Revisiones y tareas','<p>'+[30,60,90].map(d=>'Día '+d+' · '+short(plus(start,d-1))).join('<br>')+'</p>'+tasks.map(task).join('')+btn('+ Tarea para esta meta',()=>edit('task',{}, {goal:String(g.id),due:today()<start?start:today()}))))
}
function planCard(){
 const goals=all('goal').filter(g=>g.due)
 const current=goals.filter(g=>g.status!=='Hecha')
 const past=goals.filter(g=>g.status==='Hecha')
 return card('Plan de 90 días',current.map(goalLine).join('')+(current.length?'':empty('Acuerden un resultado que puedan escuchar o comprobar.'))+(past.length?details('Metas cerradas',past.map(goalLine).join('')):''),btn('+ Meta',()=>edit('goal')))
}
function showPlanner(mine=false){
 cursor=today();owner=mine?role:'Todos';anyDate=false;starred=false;view='Semana';go(0)
}
function dashboard(){
 const manager=role==='Manager',pending=all('task').filter(t=>t.status!=='Hecha')
 const mine=pending.filter(t=>t.who===role).sort((a,b)=>a.due.localeCompare(b.due)||b.priority-a.priority)
 const attention=manager?pending.filter(t=>['Bloqueada','En revisión'].includes(t.status)||t.due<today()||t.who===role):mine
 const list=[...attention].sort((a,b)=>a.due.localeCompare(b.due)||b.priority-a.priority)
 const w=weekTasks(),done=w.filter(t=>t.status==='Hecha').length
 const primary=manager?inbox():workCard()
 const feedback=all('comment').filter(c=>!resolution(c)&&c.author!==role)
 const actions=card(manager?'Necesitan tu atención':'Mis próximas tareas',
  list.slice(0,4).map(task).join('')||empty(manager?'Sin bloqueos ni tareas por revisar.':'Tu lista está libre. Elige tu próxima entrega en Tareas.'),
  btn('Ver semana',()=>showPlanner(!manager)))
 const notes=feedback.length?card('Comentarios abiertos',feedback.slice(0,3).map(c=>{
  const v=by(c.version)
  return line(row(openTrack(v.track),tag(time(c.sec)))+esc(c.note))
 }).join('')):''
 const extras=all('goal').length?details('Herramientas del proyecto','<div class="bar">'+btn('Onboarding',openIntake)+btn('Importar plan',importPlan)+'</div>'):''
 return '<div class="studio">'+row('<div><small>'+esc(role)+' · '+short(today())+'</small><h1>'+(manager?'Revisión del proyecto':'Mi estudio')+'</h1></div>',btn('Reportes',reports))+
 '<p class="muted">'+(w.length?done+' de '+w.length+' tareas del equipo completadas esta semana.':'Aún no hay tareas para esta semana.')+'</p>'+
 '<div class="grid"><section>'+primary+actions+notes+'</section><section>'+
 (!all('goal').length?card('Primeros pasos',empty(manager?'Consulta la entrega del artista antes de definir la meta.':'Responde el cuestionario a tu ritmo y prepara dos demos.'),btn('Onboarding',openIntake,'accent')):'')+
 planCard()+(manager?workHistory():'')+extras+'</section></div></div>'
}
function workHistory(){
 const logs=all('work').filter(s=>s.mode==='done').sort((a,b)=>b.date.localeCompare(a.date))
 return logs.length?details('Sesiones registradas ('+logs.length+')',logs.map(s=>line('<b>'+esc(s.activity)+'</b> · '+duration(elapsed(s))+'<br><small>'+esc(s.date)+' · '+esc(s.author)+'</small>'+info(s,'aim result blocker next')+(s.task?esc(name(s.task)):'')+(s.track?openTrack(s.track):''))).join('')):''
}
function workCard(){
 const s=activeWork()
 const body=s?'<h3>'+esc(s.activity)+'</h3><p>'+esc(s.aim)+'</p><strong id="clock">'+duration(elapsed(s))+'</strong><div class="bar">'+
 btn(s.mode==='running'?'Pausar':'Reanudar',async()=>{await save('work',{mode:s.mode==='running'?'paused':'running'},s);await refresh()})+
 btn('Finalizar',()=>workDialog('finish',s),'accent')+'</div>':
 '<p>Elige una tarea o registra el tiempo que ya dedicaste al estudio.</p><div class="bar">'+btn('Iniciar sesión de trabajo',()=>workDialog('start'),'accent')+btn('Registrar tiempo',()=>workDialog('manual'))+'</div>'
 return '<div class="workStart"><h2>Sesión de trabajo</h2>'+body+'</div>'+workHistory()
}
setInterval(()=>{const c=$('#clock'),s=activeWork();if(c&&s)c.textContent=duration(elapsed(s))},1000)
function workDialog(mode,s){
 const finish=mode==='finish',manual=mode==='manual'
 const choices=k=>'<label>'+labels[k]+'<select name="'+k+'"><option value="">Sin vincular</option>'+all(k).filter(t=>k!=='task'||t.status!=='Hecha').map(t=>'<option value="'+t.id+'">'+esc(t.title)+'</option>').join('')+'</select></label>'
 const fields=finish?'<p class="wide">'+esc(s.activity)+' · '+duration(elapsed(s))+'</p>':
 '<label class="wide">Actividad<select name="activity">'+['Producción','Diseño sonoro','Mezcla y mastering','Práctica DJ','Investigación','Formación','Contenido','Contactos'].map(a=>'<option>'+a+'</option>').join('')+'</select></label>'+choices('task')+choices('track')+'<label class="wide">Objetivo<input name="aim" maxlength="500"></label>'
 modal.innerHTML='<form>'+row('<h2>'+(finish?'Cerrar sesión de trabajo':manual?'Registrar tiempo':'Nueva sesión de trabajo')+'</h2>',btn('Cerrar',()=>modal.close()))+fields+
 (manual?'<label>Fecha<input name="date" type="date" required max="'+today()+'" value="'+today()+'"></label><label>Minutos<input type="number" required min="1" max="1440" name="minutes"></label>':'')+
 (manual||finish?['result','blocker','next'].map(k=>'<label class="wide">'+labels[k]+'<input maxlength="500" name="'+k+'"></label>').join(''):'')+
 '<p class="wide" id="err"></p><button class="primary wide" type="submit">'+(finish||manual?'Guardar sesión':'Empezar')+'</button></form>'
 const f=modal.querySelector('form')
 if(!finish)f.elements.task.onchange=()=>{f.elements.track.value=by(f.elements.task.value)?.track||''}
 f.onsubmit=async e=>{
  e.preventDefault()
  const d=Object.fromEntries(new FormData(f))
  if(!finish)d.date=d.date||today()
  if(manual){d.seconds=String(Number(d.minutes)*60);delete d.minutes}
  d.mode=mode==='start'?'running':'done'
  f.inert=true
  try{await save('work',d,s);modal.close();await refresh()}catch(err){error(err)}finally{f.inert=false}
 }
 modal.showModal()
}
let selectedVersion=null
function inbox(){
 const queue=toReview().map(latest).filter(Boolean)
 const recent=by(selectedVersion)
 if(recent&&recent.kind==='version'&&latest(by(recent.track))?.id===recent.id&&!queue.includes(recent)&&
    ['Idea','Producción','Revisión'].includes(by(recent.track).stage))queue.push(recent)
 const i=Math.max(0,queue.findIndex(v=>v.id==selectedVersion)),v=queue[i]
 if(!v)return card('Bandeja de escucha',empty('No hay versiones pendientes de escucha.'),btn('Ir a Música',()=>go(1)))
 selectedVersion=v.id
 const t=by(v.track),previous=versions(t.id).at(-2)
 const move=n=>{selectedVersion=queue[(i+n+queue.length)%queue.length].id;render()}
 const decide=async stage=>{await save('track',{stage},t);selectedVersion=null;await refresh()}
 return '<div class="inbox">'+row('<h2>Bandeja de escucha</h2>',tag((i+1)+' de '+queue.length))+
 (queue.length>1?row(btn('Anterior',()=>move(-1)),btn('Siguiente',()=>move(1))):'')+
 versionCard(v)+(previous?details('Comparar con '+vn(previous),audio(previous)):'')+
 '<div class="bar">'+btn('Aprobar',()=>{if(confirm('¿Aprobar '+vn(v)+'?'))return decide('Aprobado')},'accent')+
 btn('Pedir ajustes',()=>edit('track',t,{stage:'Ajustes'}))+openTrack(t.id)+'</div></div>'
}
document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true)

function downloadText(filename,value,type='text/plain'){
 const url=URL.createObjectURL(new Blob([value],{type:type+';charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function reportData(day,monthly){
 const start=monthly?day.slice(0,7)+'-01':monday(day)
 const end=monthly?plus(plus(start,32).slice(0,7)+'-01',-1):plus(start,6)
 const within=d=>d>=start&&d<=end
 const tasks=all('task').filter(t=>within(t.due)).sort((a,b)=>a.due.localeCompare(b.due))
 const work=all('work').filter(s=>s.mode==='done'&&within(s.date))
 const sets=all('set').filter(s=>within(s.date))
 const versionsInPeriod=all('version').filter(v=>within(date(v.created)))
 const done=tasks.filter(t=>t.status==='Hecha').length
 return {periodo:{inicio:start,fin:end,zona:'America/Bogota'},resumen:{tareas:tasks.length,hechas:done,cumplimiento:tasks.length?Math.round(done*100/tasks.length):null,
  minutos:Math.round(work.reduce((n,s)=>n+elapsed(s),0)/60),versiones:versionsInPeriod.length,sets:sets.length,pruebas:all('test').filter(t=>sets.some(s=>s.id==t.set)).length},
  tareas:tasks.map(t=>({fecha:t.due,responsable:t.who,tarea:t.title,estado:t.status,meta:name(t.goal)})),
  sesiones:work.map(s=>({fecha:s.date,autor:s.author,actividad:s.activity,segundos:elapsed(s),resultado:s.result,bloqueo:s.blocker,siguiente:s.next})),
  cierres:all('close').filter(c=>within(c.week)).map(c=>({semana:c.week,logros:c.wins,pendientes:c.pending,ayuda:c.help,siguiente:c.next})),
  revisiones:all('month').filter(m=>within(m.date)).map(m=>({fecha:m.date,constancia:m.consistency,autonomia:m.autonomy,evolucion:m.evolution}))}
}
function reports(){
 modal.innerHTML='<form>'+row('<h2>Reportes</h2>',btn('Cerrar',()=>modal.close()))+
 '<label>Periodo<select name="period"><option>Semana</option><option>Mes</option></select></label><label>Fecha de referencia<input required type="date" name="day" value="'+today()+'"></label>'+
 '<small class="wide">Datos del equipo por vencimiento y actividad. Revisa el contenido antes de compartirlo. No incluye onboarding, audios ni enlaces de archivos.</small>'+
 '<textarea class="wide" aria-label="Vista previa" id="reportView" readonly></textarea><p class="wide" id="err"></p><button type="button" id="txt" class="primary">Descargar TXT</button><button type="button" id="json">Descargar JSON</button></form>'
 const f=modal.querySelector('form')
 function preview(){
  const d=f.elements.day.value
  if(!d){$('#reportView').value='Elige una fecha';return}
  const data=reportData(d,f.elements.period.value==='Mes'),r=data.resumen,period=data.periodo
  const file='Pulso-'+period.inicio+'-'+period.fin
  const text=['Pulso · '+period.inicio+' al '+period.fin+' · Bogotá',r.hechas+' de '+r.tareas+' tareas · '+(r.cumplimiento===null?'Sin vencimientos':r.cumplimiento+' %'),
  r.minutos+' min de trabajo · '+r.versiones+' versiones · '+r.sets+' sets · '+r.pruebas+' pruebas']
  for(const [k,label] of Object.entries({tareas:'Tareas',sesiones:'Sesiones',cierres:'Cierres',revisiones:'Revisiones'})){
   if(data[k].length)text.push('',label,...data[k].map(x=>Object.entries(x).filter(([,v])=>v).map(([field,v])=>field+': '+v).join(' · ')))
  }
  $('#reportView').value=text.join('\n')
  $('#txt').onclick=()=>{if(f.reportValidity())downloadText(file+'.txt',text.join('\n'))}
  $('#json').onclick=()=>{if(f.reportValidity())downloadText(file+'.json',JSON.stringify(data,null,2),'application/json')}
 }
 f.oninput=preview;f.onsubmit=e=>e.preventDefault();preview();modal.showModal()
}

function parsePlan(text){
 const input=JSON.parse(text)
 const validDate=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&plus(s,0)===s
 if(!input||!validDate(input.inicio)||!Array.isArray(input.tareas)||input.tareas.length<1||input.tareas.length>60)
  throw Error('Indica inicio en formato AAAA-MM-DD y de 1 a 60 tareas.')
 if(Object.keys(input).some(k=>!['inicio','tareas'].includes(k)))throw Error('Usa solo inicio y tareas en el plan. Revisa el ejemplo.')
 const tasks=input.tareas.map((t,i)=>{
  if(!t||Object.keys(t).some(k=>!['tarea','dia','fecha','responsable','prioridad'].includes(k))||typeof t.tarea!=='string'||!t.tarea.trim()||t.tarea.length>500||!['Artista','Manager'].includes(t.responsable)||
    (t.prioridad!==undefined&&typeof t.prioridad!=='boolean')||
    (t.fecha!==undefined?!validDate(t.fecha)||t.dia!==undefined:!Number.isInteger(t.dia)||t.dia<0||t.dia>365))
   throw Error('Revisa la tarea '+(i+1)+'. Usa responsable Artista o Manager, prioridad booleana y fecha o día relativo.')
  const offset=t.fecha!==undefined?(Date.parse(t.fecha)-Date.parse(input.inicio))/86400000:t.dia
  if(offset<0||offset>365||!validDate(plus(input.inicio,offset)))throw Error('Fecha fuera del plan en la tarea '+(i+1))
  return [offset,t.responsable,t.tarea.trim(),!!t.prioridad]
 })
 return {start:input.inicio,tasks}
}
function importPlan(){
 const example={inicio:today(),tareas:[{dia:0,responsable:'Artista',tarea:'Subir la primera demo',prioridad:true},{dia:2,responsable:'Manager',tarea:'Comentar la entrada del bajo',prioridad:false}]}
 modal.innerHTML='<form>'+row('<h2>Importar plan JSON</h2>',btn('Cerrar',()=>modal.close()))+
 '<small class="wide">Carga un archivo o pega el contenido. Día 0 es la fecha de inicio. Podrás editar antes de asignar.</small>'+
 '<label class="wide">Archivo JSON<input type="file" accept=".json,application/json"></label><label class="wide">Contenido<textarea id="planSource" maxlength="120000" required></textarea></label>'+
 '<button type="button" id="sample" class="wide">Descargar ejemplo</button><p class="wide" id="err"></p><button class="primary wide" type="submit">Revisar tareas</button></form>'
 const f=modal.querySelector('form'),input=$('#planSource')
 input.placeholder=JSON.stringify(example,null,2)
 $('#sample').onclick=()=>downloadText('Ejemplo-plan.json',input.placeholder,'application/json')
 f.querySelector('input').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  input.value=''
  try{if(file.size>120000)throw Error('Máximo 120 KB');input.value=await file.text();$('#err').textContent=''}catch(e){error(e)}
 }
 f.onsubmit=e=>{
  e.preventDefault()
  try{draftTasks(-1,parsePlan(input.value))}catch(err){error(err instanceof SyntaxError?new Error('JSON no válido. Revisa el ejemplo.'):err)}
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
