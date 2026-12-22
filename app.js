const $=s=>document.querySelector(s),root=$('#root'),modal=$('#modal'),toast=$('#toast')
let rows=[],role='',page=4,focusId=0,actions=[],timer,activation=location.hash.slice(1).split('/')
history.replaceState(null,'','/')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const all=k=>rows.filter(r=>r.kind===k),by=id=>rows.find(r=>r.id==id),name=id=>by(id)?.title||'',versions=t=>all('version').filter(v=>v.track==t).reverse(),vn=v=>name(v.track)+' · V'+(versions(v.track).indexOf(v)+1)
const date=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(d),today=()=>date(new Date()),plus=(s,n)=>new Date(Date.parse(s)+86400000*n).toISOString().slice(0,10),monday=s=>plus(s,-((new Date(s).getUTCDay()+6)%7)),week=()=>monday(cursor),short=s=>new Date(s+'T12:00Z').toLocaleDateString('es-CO',{day:'numeric',month:'short',timeZone:'America/Bogota'}),time=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
const brand='<div class="brand"><span class="logo">'+[12,24,34,18,9].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</span>Pulso</div>'
const wave='<svg viewBox="0 0 360 160" preserveAspectRatio="none">'+Array.from({length:90},(_,i)=>{let h=(12+Math.abs(Math.sin(i*.122))*110)*(.35+.65*Math.abs(Math.cos(i*1.9)));return '<rect rx="2" x="'+i*4+'" y="'+(80-h/2)+'" width="2.5" height="'+h+'" fill="'+(i<47?'#c8fb85':'#b7a0ff')+'"/>'}).join('')+'</svg>'
function btn(t,fn,c=''){return '<button type="button" class="'+c+'" data-act="'+(actions.push(fn)-1)+'">'+esc(t)+'</button>'}
document.addEventListener('click',e=>{let a=e.target.dataset.act;if(a!=null)Promise.resolve().then(actions[a]).catch(error)})
function error(e){if(modal.open){$('#err').textContent=e.message;return}toast.hidden=false;toast.textContent=e.message;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,5000)}
async function api(path,data){
 if(globalThis.pulsoCloud){
  try{return await pulsoCloud.request(path,data)}
  catch(e){
   if(e.message==='Inicia sesión'||(path==='state'&&!role)){role='';rows=[];modal.close();login()}
   throw e
  }
 }
 const raw=data instanceof File,r=await fetch('/'+path,data?{method:'POST',headers:{'X-Pulso':'1'},body:raw?data:JSON.stringify(data)}:{})
 if(!r.ok){if(r.status===401){role='';modal.close();login()}throw Error(({401:'Inicia sesión',403:'Verifica tu cuenta, contraseña o enlace.',409:'Hay cambios recientes. Cierra y actualiza.',413:'Archivo demasiado grande. Máximo 300 MB.',415:'Usa audio MP3, WAV o M4A.',422:'Ya hay tres prioridades esta semana.',429:'Demasiados intentos. Espera diez minutos.'})[r.status]||'Revisa los campos y vuelve a intentar.')}
 return r.json()
}
function login(){
 if(globalThis.pulsoCloud)return pulsoCloud.login(root,brand,refresh,error)
 const code=activation[1]
 root.innerHTML='<div class="login">'+brand+'<h1>'+(code?'Activa tu cuenta':'Tu estudio')+'</h1><p class="muted">Espacio privado · Bogotá</p><form><label class="wide">Cuenta<select '+(code?'disabled':'')+'><option>Artista</option><option>Manager</option></select></label><label class="wide">'+(code?'Crea una contraseña de 12 caracteres o más':'Contraseña')+'<input type="password" required minlength="12" maxlength="256"></label><button class="primary wide">'+(code?'Crear contraseña y entrar':'Entrar')+'</button></form></div>'
 if(code)$('select').value=activation[0]
 $('form').onsubmit=async e=>{e.preventDefault();try{await api('login',{role:$('select').value,password:$('input').value,code});activation=[];await refresh()}catch(e){error(e)}}
}
async function refresh(){let s=await api('state');role=s.role;rows=s.rows;render()}
function go(p,id=0){selectedVersion=null;page=p;focusId=id;render();scrollTo(0,0)}
const tag=(s,c='')=>'<span class="tag '+c+'">'+esc(s)+'</span>',row=(a,b='')=>'<div class="row">'+a+b+'</div>',line=s=>'<div class="line">'+s+'</div>',empty=s=>'<p class="muted">'+esc(s)+'</p>',card=(title,body,action='')=>'<article>'+row('<h2>'+esc(title)+'</h2>',action)+body+'</article>',hero=(t,b='')=>'<div class="hero">'+wave+'<small>ESTUDIO PRIVADO　/　BOGOTÁ</small><h1>'+esc(t)+'</h1>'+b+'</div>'
const stages=['Idea','Producción','Revisión','Ajustes','Listo para DJ','En prueba','Aprobado','Publicado','Archivado'],scores=['groove','identity','hook','dj','mix','structure'],labels={goal:'Meta a 90 días',start:'Inicio del plan',aim:'Objetivo',blocker:'Bloqueo',result:'Resultado',title:'Nombre',who:'Responsable',due:'Fecha límite',status:'Estado',track:'Track',set:'Set',tag:'Etiqueta',priority:'Prioridad',wins:'Logros',pending:'Pendientes',help:'Ayuda solicitada',next:'Próxima acción',date:'Fecha',consistency:'Constancia',autonomy:'Autonomía',evolution:'Evolución musical',type:'Tipo',stage:'Etapa',bpm:'BPM',key:'Tonalidad',ref:'Referencia',samples:'Situación de samples',decision:'Decisión',file:globalThis.pulsoCloud?'Audio privado · hasta 50 MB':'Audio privado · hasta 300 MB',note:'Comentario',sec:'Tiempo (mm:ss)',version:'Versión',groove:'Groove',identity:'Identidad',hook:'Gancho',dj:'Uso en cabina',mix:'Mezcla',structure:'Estructura',place:'Lugar',link:'Enlace',moment:'Momento del set',transition:'Transición',response:'Respuesta observada',feedback:'Feedback externo',likes:'Qué me gusta',different:'Qué haría diferente',experiment:'Qué probar',resource:'Recursos propios',keep:'Qué conservar',discard:'Qué descartar'}
const schema={
 task:['Tarea','title! who! due! status priority tag goal track set'],goal:['Meta a 90 días','title! start! status'],close:['Cierre semanal','wins* pending* help* next!'],month:['Revisión mensual','date! consistency* autonomy* evolution*!'],track:['Ficha del track','title! type stage bpm key ref samples decision next'],version:['Subir versión','file! note*'],comment:['Comentar','sec! note*!'],resolve:['Resolver con versión','version!'],rating:['Valoración · 1 a 5',scores.map(s=>s+'!').join(' ')+' note*'],set:['Set o práctica','title! date! type place link file'],test:['Prueba en set','set! version! moment transition response* feedback* next'],dna:['ADN sonoro','title! link likes* different* experiment* resource track keep discard']}
async function save(kind,data,old={}){return api('save',{kind,data,id:old.id,rev:old.rev})}
function edit(k,r={},extra={}){
 const [title,fields]=schema[k],v={start:k==='goal'&&r.due?goalStart(r):today(),who:'Artista',date:today(),due:k==='goal'?plus(today(),90):page===0?cursor:today(),...r,...extra}
 const opts={goal:all('goal').map(x=>[x.id,x.title]),type:k==='set'?['Casa','Escuela','Theatron','Otro']:['Original','Idea','DJ tool'],stage:stages,who:['Artista','Manager'],status:['Pendiente','En curso','Bloqueada','En revisión','Hecha'],priority:[['0','Normal'],['1','★ Prioridad semanal']],tag:[...new Set(['General',...library.map(item=>item[1])])],track:all('track').map(x=>[x.id,x.title]),set:all('set').map(x=>[x.id,x.title+' · '+x.date]),version:all('version').filter(x=>k!=='resolve'||(x.track===by(by(extra.comment).version).track&&x.id>=+by(extra.comment).version)).map(x=>[x.id,vn(x)])}
 modal.innerHTML='<form>'+row('<h2>'+title+'</h2>',btn('Cerrar',()=>modal.close()))+fields.split(' ').map(f=>{
 let key=f.replace(/[*!]/g,''),required=f.includes('!'),area=f.includes('*'),val=esc(v[key]),choices=opts[key]||(scores.includes(key)?['1','2','3','4','5']:null),attrs=' name="'+key+'" '+(required?'required':'')
 const type=['due','date','start'].includes(key)?'date':key==='link'?'url':key==='file'?'file':'text'
 return '<label class="'+(area||['title','file','version','next'].includes(key)?'wide':'')+'">'+labels[key]+(required?' *':'')+(choices?'<select'+attrs+'>'+(['goal','track','set','version',...scores].includes(key)?'<option value="">Seleccionar</option>':'')+choices.map(c=>{let [i,t]=Array.isArray(c)?c:[c,c];return '<option value="'+esc(i)+'" '+(i==v[key]?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select>':area?'<textarea maxlength="4000"'+attrs+'>'+val+'</textarea>':'<input type="'+type+'" '+(type==='file'?'accept="audio/*"':'value="'+val+'" maxlength="500"')+attrs+'>')+'</label>'
 }).join('')+'<p id="err" class="wide"></p><button class="primary wide" type="submit">Guardar</button></form>'
 if(k==='goal'){
  const start=modal.querySelector('[name=start]'),hint=modal.querySelector('#err')
  start.oninput=()=>{hint.textContent=start.value?'Día 90 · '+plus(start.value,89):'';hint.style.color='#495849'}
  start.oninput()
 }
 modal.showModal()
 const form=modal.querySelector('form'),submit=form.querySelector('[type=submit]')
 form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;submit.textContent='Guardando…'
 try{
 let d={...extra,...Object.fromEntries(new FormData(form))}
 if(k==='goal')d.due=plus(d.start,89)
 if(k==='task')d.week=monday(d.due)
 if(k==='comment'){if(!/^\d+:[0-5]\d$/.test(d.sec))throw Error('Usa minutos y segundos, por ejemplo 00:42');let [m,s]=d.sec.split(':');d.sec=String(+m*60 + +s)}
 if(d.file instanceof File){if(d.file.size)d.file=(await api('upload',d.file)).id;else delete d.file}
 let result=await save(k,d,r)
 if(['track','set'].includes(k))focusId=result.id
 if(k==='task'&&page!==4){page=0;focusId=0;cursor=d.due;if(owner!=='Todos'&&owner!==d.who)owner='Todos';if(d.priority!=='1')starred=false}
 modal.close();await refresh()
 }catch(e){error(e)}finally{submit.disabled=false;submit.textContent='Guardar'}}
}
const info=(r,keys)=>keys.split(' ').filter(k=>r[k]).map(k=>'<p><small>'+labels[k]+'　</small>'+esc(r[k])+'</p>').join(''),editBtn=r=>btn('Editar',()=>edit(r.kind,r)),openTrack=id=>btn('♫ '+name(id),()=>go(1,+id)),openSet=id=>btn(name(id),()=>go(2,+id)),details=(title,s)=>'<details><summary>'+esc(title)+'</summary>'+s+'</details>',audio=v=>'<audio controls preload="metadata" id="a'+v.id+'" '+(globalThis.pulsoCloud?'data-file="'+esc(v.file)+'"':'src="/audio/'+v.file+'"')+'></audio>',link=r=>/^https?:\/\//i.test(r.link)?'<p><a target="_blank" rel="noopener" href="'+esc(r.link)+'">Abrir enlace ↗</a></p>':''
function task(r){return line(row('<b>'+(r.priority==='1'?'★ ':'')+esc(r.title)+'</b>',btn(r.status,()=>edit('task',r),r.status==='Hecha'?'ok':r.status==='Bloqueada'||r.due<today()?'warn':''))+'<small>'+esc(r.who)+' · '+short(r.due)+' · '+esc(r.tag)+'</small> '+(r.track?openTrack(r.track):'')+(r.set?openSet(r.set):''))}
const resolution=c=>all('resolve').find(x=>x.comment==c.id),comments=v=>all('comment').filter(c=>c.version==v.id)
let cursor=today(),view='Kanban',owner='Todos',anyDate=false,starred=false,dragId
const states=['Pendiente','En curso','En revisión','Bloqueada','Hecha']
const days=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']
function jump(d,v=view){cursor=d;view=v;render()}
function shift(n){
 if(view!=='Calendario')return jump(plus(cursor,n*(view==='Día'?1:7)))
 let d=new Date(cursor.slice(0,7)+'-01')
 d.setUTCMonth(d.getUTCMonth()+n)
 jump(d.toISOString().slice(0,10))
}
function newTask(d=cursor,status='Pendiente',priority=starred?'1':'0'){
 edit('task',{}, {due:d,status,priority,who:owner==='Todos'?role:owner})
}
function tile(t,mini=false){
 const idx=states.indexOf(t.status),done=idx===4,late=!done&&t.due<today()
 const title=(t.priority==='1'?'★ ':'')+t.title
 const attr=' draggable="true" data-task="'+t.id+'" title="'+esc(title+' · '+t.status+' · '+t.who)+'"'
 if(mini)return '<div'+attr+' class="event s'+idx+'">'+btn(title,()=>edit('task',t))+'</div>'
 return '<div'+attr+' class="tile s'+idx+'">'+
 (view==='Kanban'?'':'<span class="pill">'+esc(t.status)+'</span>')+
 btn(title,()=>edit('task',t),'subject')+
 (t.track?btn('♫ '+name(t.track),()=>go(1,+t.track),'ref'):'')+
 (t.set?btn('◉ '+name(t.set),()=>go(2,+t.set),'ref'):'')+
 (t.tag&&t.tag!=='General'?'<small>'+esc(t.tag)+'</small>':'')+
 '<div class="meta"><span class="person '+(t.who==='Manager'?'mentor':'')+'">'+esc(t.who)+'</span><span class="'+(late?'late':'')+'">'+(late?'! ':'')+(t.due===today()?'Hoy':short(t.due))+'</span></div></div>'
}
const firstWeekTasks=[
 [0,'Manager','Invitar al artista a responder en Onboarding y reservar 45 min para la reunión de arranque'],
 [1,'Artista','Entregar el cuestionario en Onboarding y proponer una meta para los 90 días',true],
 [2,'Artista','Contar proyectos por etapa y subir a Música dos demos, una representativa y otra por terminar',true],
 [2,'Artista','Guardar dos referencias en ADN sonoro con minuto y una idea para probar'],
 [3,'Manager','Revisar Onboarding y comentar un momento concreto de cada demo en Música'],
 [3,'Artista','Confirmar con la escuela las condiciones de práctica en Theatron o anotar qué falta confirmar'],
 [4,'Artista','Registrar en Sets una mezcla de 5 minutos en casa y vincular la versión probada',true],
 [4,'Manager','Revisar juntos el set y registrar la meta, los horarios y la próxima entrega en el cierre semanal']
]
const library=[
 ['Inicio del proyecto','Inicio',firstWeekTasks],
 ['Producción de un track original','Producción',[
  [0,'Artista','Definir el momento del set y elegir dos referencias'],
  [1,'Artista','Guardar un loop de 16 compases con un motivo propio'],
  [3,'Artista','Completar el arreglo y subir V1 a Música',true],
  [4,'Manager','Escuchar V1 y comentar dos momentos concretos',true],
  [6,'Artista','Subir V2 y documentar los cambios y los samples',true]]],
 ['ADN sonoro','ADN sonoro',[
  [0,'Artista','Guardar dos referencias con minuto exacto en ADN sonoro'],
  [1,'Artista','Grabar una textura propia y crear dos variantes en Ableton',true],
  [2,'Manager','Comparar las variantes a igual volumen y explicar qué distingue a cada una'],
  [3,'Artista','Anotar qué conservar y aplicar el recurso a una demo',true]]],
 ['Preparación de un DJ set','DJ',[
  [0,'Artista','Definir duración, público y recorrido de energía'],
  [1,'Artista','Preparar la selección y marcar entradas y salidas del track propio'],
  [2,'Artista','Ensayar dos transiciones y grabar el set',true],
  [3,'Manager','Señalar un acierto y una transición para repetir con su minuto'],
  [4,'Artista','Subir el set ajustado y registrar qué versión sonó',true]]],
 ['Validación de un track','Validación',[
  [0,'Artista','Subir la versión de prueba y formular una pregunta de escucha'],
  [1,'Manager','Valorar la demo y comentar el minuto que requiere un ajuste',true],
  [2,'Artista','Grabar una transición con la demo entre dos referencias',true],
  [3,'Artista','Registrar la prueba en Sets y anotar la próxima acción'],
  [4,'Manager','Acordar si ajustar, aprobar o archivar el track',true]]],
 ['Prácticas en Theatron','DJ',[
  [0,'Artista','Confirmar con la escuela el horario, la sala y los permisos'],
  [1,'Artista','Preparar la biblioteca y una copia de respaldo'],
  [2,'Artista','Realizar la práctica autorizada o ensayar en casa',true],
  [3,'Artista','Registrar el set, las transiciones y las observaciones en Pulso'],
  [4,'Manager','Revisar los aprendizajes y elegir un ejercicio de cabina',true]]],
 ['Creación de contenido','Contenido',[
  [0,'Artista','Elegir un fragmento y definir qué mostrar del proceso'],
  [1,'Artista','Grabar y editar un clip del estudio a la cabina',true],
  [2,'Manager','Revisar créditos, permisos y privacidad con el artista'],
  [3,'Artista','Decidir si publicar o guardar el clip y registrar el resultado',true]]],
 ['Campaña de DJ Support','Promoción',[
  [0,'Manager','Proponer tres DJs afines y explicar por qué encaja el track'],
  [1,'Artista','Preparar un enlace privado y definir qué se puede compartir',true],
  [2,'Manager','Con aprobación del artista, enviar mensajes personalizados',true],
  [7,'Manager','Registrar respuestas y distinguir descargas de pruebas reales'],
  [8,'Artista','Decidir qué ajustar con el feedback recibido']]],
 ['Preparación de lanzamiento','Lanzamiento',[
  [0,'Artista','Confirmar versión final y preparar audio y metadatos',true],
  [1,'Manager','Verificar créditos, acuerdos y permisos de samples',true],
  [3,'Artista','Preparar portada y fragmento promocional'],
  [4,'Manager','Comparar sello y distribución independiente y proponer fechas'],
  [6,'Artista','Aprobar el material y acordar si se programa el lanzamiento',true]]],
 ['Evaluación mensual','Revisión',[
  [0,'Artista','Resumir avances, bloqueos y decisiones tomadas por cuenta propia'],
  [1,'Manager','Revisar compromisos, sets y oportunidades del mes'],
  [2,'Artista','Comparar dos versiones y elegir una mejora audible'],
  [3,'Manager','Completar juntos la revisión mensual en Pulso',true],
  [4,'Artista','Definir las próximas tres prioridades con fechas',true]]]
]
function templatePicker(){
 modal.innerHTML='<section class="templates">'+row('<h2>Plantillas de trabajo</h2>',btn('Cerrar',()=>modal.close()))+
 '<small>Elige un plan. Podrás cambiar cada tarea antes de asignarla.</small><div class="choices">'+
 library.map(([title,,tasks],i)=>btn(title+' ('+tasks.length+')',()=>draftTasks(i))).join('')+'</div>'+btn('Importar plan JSON',importPlan,'accent')+'</section>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function draftTasks(index,imported){
 const [title,tagName,defaultTasks]=imported?['Plan importado','General',imported.tasks]:library[index]
 let start=imported?imported.start:cursor<today()?today():cursor
 if(index===0&&monday(start)!==start)start=plus(monday(start),7)
 const scope=k=>'<label>'+labels[k]+' opcional<select name="'+k+'"><option value="">Sin vincular</option>'+all(k).map(x=>'<option value="'+x.id+'">'+esc(x.title)+(k==='set'?' · '+esc(x.date):'')+'</option>').join('')+'</select></label>'
 modal.innerHTML='<form class="templates">'+row('<h2>'+esc(title)+'</h2>','<button type="button" id="back">Volver</button>')+
 '<label class="wide">Fecha de inicio<input type="date" min="2000-01-01" max="2099-12-31" name="start" required value="'+start+'"></label><small class="wide">Si cambias el inicio, todas las fechas se desplazan el mismo número de días. Los vínculos aplican al grupo completo.</small>'+
 scope('track')+scope('set')+scope('goal')+'<div class="wide" id="batch"></div><button type="button" class="wide" id="extra">+ Añadir tarea</button>'+
 '<div class="wide confirmBar"><small id="counts"></small><p id="err" role="alert"></p>'+row('<button type="button" id="cancel">Cancelar</button>','<button class="primary" type="submit"></button>')+'</div></form>'
 const form=modal.querySelector('form'),batch=$('#batch'),submit=form.querySelector('[type=submit]'),dateInput=form.elements.start
 let saving=false,dirty=false
 const abandon=()=>!saving&&(!dirty||confirm('¿Descartar los cambios de esta plantilla?'))
 $('#back').onclick=()=>{if(abandon())templatePicker()}
 $('#cancel').onclick=()=>{if(abandon())modal.close()}
 modal.oncancel=e=>{if(form.isConnected&&!abandon())e.preventDefault()}
 modal.onclose=()=>{modal.oncancel=null;modal.onclose=null}
 function add(name,who,due,priority){
  const el=document.createElement('div')
  el.className='draftTask'
  el.innerHTML='<label class="draftName">Tarea<textarea required maxlength="500" rows="2"></textarea></label><label>Responsable<select><option>Artista</option><option>Manager</option></select></label><label>Fecha límite<input required type="date" min="2000-01-01" max="2100-12-31"></label><div class="bar"><label><input type="checkbox"> Prioridad</label><button type="button" class="plain">Quitar</button></div>'
  el.querySelector('textarea').value=name
  el.querySelector('select').value=who
  el.querySelector('[type=date]').value=due
  el.querySelector('[type=checkbox]').checked=priority
  el.querySelector('button').onclick=()=>{el.remove();dirty=true;update()}
  batch.append(el)
  return el
 }
 function collect(){
  return [...batch.children].map(el=>{
   const due=el.querySelector('[type=date]').value
   return {title:el.querySelector('textarea').value.trim(),who:el.querySelector('select').value,due,week:due?monday(due):'',priority:el.querySelector('[type=checkbox]').checked?'1':'0',tag:tagName,goal:form.elements.goal.value,status:'Pendiente',track:form.elements.track.value,set:form.elements.set.value}
  })
 }
 const key=t=>JSON.stringify([t.title.trim().toLowerCase(),t.due,t.who,String(t.track||''),String(t.set||'')])
 const existing=()=>all('task')
 function update(){
  const tasks=collect(),seen=new Set(existing().map(key)),counts=new Map()
  let issue=tasks.length>60?'Máximo 60 tareas por lote.':tasks.length?'':'Añade al menos una tarea.'
  for(const t of [...existing(),...tasks]){
   if(t.priority==='1')counts.set(t.week,(counts.get(t.week)||0)+1)
  }
  for(const t of tasks){
   if(!t.title||!t.due){issue='Completa el nombre y la fecha de cada tarea.';break}
   if(seen.has(key(t))){issue='Ya existe o se repite «'+t.title+'» para esa persona y fecha. Quita la copia o edítala.';break}
   seen.add(key(t))
   if(counts.get(t.week)>3)issue='Máximo tres prioridades en la semana del '+short(t.week)+', incluidas las del tablero.'
  }
  const a=tasks.filter(t=>t.who==='Artista').length
  $('#counts').textContent='Artista '+a+' · Manager '+(tasks.length-a)+' · Prioridades '+tasks.filter(t=>t.priority==='1').length
  $('#err').textContent=issue
  submit.disabled=saving||!!issue
  submit.textContent=saving?'Asignando…':'Asignar tareas ('+tasks.length+')'
  return !issue
 }
 const available=new Map()
 for(const [offset,who,name,star] of defaultTasks){
  const due=plus(start,offset),w=monday(due)
  if(!available.has(w))available.set(w,3-existing().filter(t=>t.week===w&&t.priority==='1').length)
  const priority=!!star&&(imported||available.get(w)>0)
  if(priority)available.set(w,available.get(w)-1)
  add(name,who,due,priority)
 }
 form.oninput=()=>{dirty=true;update()}
 dateInput.onchange=()=>{
  if(!dateInput.validity.valid)return
  const delta=(Date.parse(dateInput.value)-Date.parse(start))/86400000
  for(const field of batch.querySelectorAll('[type=date]'))if(field.value)field.value=plus(field.value,delta)
  start=dateInput.value;dirty=true;update()
 }
 $('#extra').onclick=()=>{dirty=true;add('',role,start,false).querySelector('textarea').focus();update()}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(saving||!update())return
  const tasks=collect()
  saving=true;form.inert=true;update()
  try{
   const state=await api('state')
   rows=state.rows
   if(!update())return
   await api('batch',{tasks})
   cursor=tasks.map(t=>t.due).sort()[0];owner='Todos';starred=false;anyDate=false;view='Semana'
   page=0;modal.close();await refresh()
  }catch(err){
   if(!modal.open){error(err);return}
   saving=false;update()
   $('#err').textContent='Comprueba el tablero antes de reintentar. '+err.message
   return
  }finally{
   saving=false;form.inert=false
   if(modal.open)submit.textContent='Asignar tareas ('+batch.children.length+')'
  }
 }
 update();modal.scrollTop=0
}
function planner(){
 const w=monday(cursor),month=cursor.slice(0,7),board=view==='Kanban',calendar=view==='Calendario',daily=view==='Día',global=board&&anyDate
 const pool=all('task').filter(t=>(owner==='Todos'||t.who===owner)&&(!starred||t.priority==='1')).sort((a,b)=>a.due.localeCompare(b.due)||b.priority-a.priority)
 const list=pool.filter(t=>global||(daily?t.due===cursor:calendar?t.due.startsWith(month):t.week===w))
 const textDate=new Date(cursor+'T12:00Z').toLocaleDateString('es-CO',{timeZone:'America/Bogota',month:'long',year:'numeric',...(daily?{day:'numeric',weekday:'long'}:{})})
 const heading=global?'Todas las fechas':daily||calendar?textDate:short(w)+' – '+short(plus(w,6))+' · '+plus(w,6).slice(0,4)
 let result='<div class="planner">'+row('<h1>Tareas</h1>','<div class="bar">'+btn('Plantillas',templatePicker,'accent')+btn('+ Tarea',()=>newTask(),'primary')+'</div>')+
 row('<div class="views">'+['Kanban','Semana','Día','Calendario'].map(v=>btn(v,()=>jump(cursor,v),v===view?'chosen':'')).join('')+'</div>',
 '<div class="bar filters">'+btn('★ Prioridades',()=>{starred=!starred;render()},starred?'active':'')+'<select id="owner" aria-label="Responsable">'+['Todos','Artista','Manager'].map(o=>'<option '+(owner===o?'selected':'')+'>'+o+'</option>').join('')+'</select></div>')+
 '<div class="row period"><div class="bar">'+(global?'':btn('‹',()=>shift(-1))+btn('Hoy',()=>jump(today()))+btn('›',()=>shift(1)))+'<strong>'+esc(heading)+'</strong></div><div class="bar"><small>'+list.filter(t=>t.status==='Hecha').length+' de '+list.length+' hechas</small>'+(board?btn(global?'Ver semana':'Todas las fechas',()=>{anyDate=!anyDate;render()}):'')+'</div></div>'
 if(board)result+='<div class="board">'+states.map((s,i)=>{
 let items=list.filter(t=>t.status===s)
 return '<section class="lane s'+i+'" data-status="'+s+'">'+row('<span class="pill">'+s+' · '+items.length+'</span>',btn('+',()=>newTask(cursor,s),'quick'))+items.map(t=>tile(t)).join('')+btn('+ Añadir tarea',()=>newTask(cursor,s),'add')+'</section>'
 }).join('')+'</div>'
 else if(calendar){
 let start=monday(month+'-01')
 let n=35
 if(plus(start,35).startsWith(month))n=42
 result+='<div class="calendar">'+days.map(d=>'<b>'+d+'</b>').join('')+Array.from({length:n},(_,i)=>{
 const d=plus(start,i),items=pool.filter(t=>t.due===d)
 return '<section data-due="'+d+'" class="cell '+(d.startsWith(month)?'':'outside')+' '+(d===today()?'now':'')+'">'+row(btn(String(+d.slice(-2)),()=>jump(d,'Día'),'num'),btn('+',()=>newTask(d),'quick'))+items.map(t=>tile(t,true)).join('')+'<button class="dots" data-act="'+(actions.push(()=>jump(d,'Día'))-1)+'">'+items.map(t=>'<i class="s'+states.indexOf(t.status)+'"></i>').join('')+'</button></section>'
 }).join('')+'</div><small>Pulsa el número del día para ver sus tareas.</small>'
 }else result+='<div class="agenda '+(daily?'':'compact')+'">'+Array.from({length:daily?1:7},(_,i)=>{
 const d=daily?cursor:plus(w,i),items=list.filter(t=>t.due===d)
 return '<section data-due="'+d+'" class="day '+(d===today()?'now':'')+'">'+btn(days[daily?(new Date(d).getUTCDay()+6)%7:i]+' '+Number(d.slice(-2)),()=>jump(d,'Día'),'num')+'<div class="dayitems">'+(items.map(t=>tile(t)).join('')||'<small>Sin tareas</small>')+'</div>'+btn('+',()=>newTask(d),'quick')+'</section>'
 }).join('')+'</div>'
 return result+'<p class="hint">Pulsa una tarea para editarla.'+(daily?'':' En computador puedes arrastrarla a '+(board?'otro estado.':'otra fecha.'))+'</p></div>'
}
document.addEventListener('change',e=>{if(e.target.id==='owner'){owner=e.target.value;render()}})
const target=e=>e.target.closest('[data-status],[data-due]')
document.addEventListener('dragstart',e=>{
 const element=e.target.closest('[data-task]')
 if(!element)return
 dragId=+element.dataset.task
 e.dataTransfer.setData('text/plain',String(dragId))
 e.dataTransfer.effectAllowed='move'
})
function clean(){document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'))}
document.addEventListener('dragover',e=>{if(dragId&&target(e)){e.preventDefault();clean();target(e).classList.add('over')}})
document.addEventListener('dragend',()=>{clean();dragId=null})
document.addEventListener('drop',async e=>{
 const dest=target(e),t=by(dragId)
 if(!dest||!t)return
 e.preventDefault();clean();dragId=null
 const {status,due}=dest.dataset
 try{await save('task',status?{status}:{due,week:monday(due)},t);if(due)cursor=due;await refresh()}catch(err){error(err)}
})

function weekly(){
 const w=week(),tasks=all('task').filter(t=>t.week===w).sort((a,b)=>b.priority-a.priority||a.due.localeCompare(b.due)),done=tasks.filter(t=>t.status==='Hecha').length,urgent=all('task').filter(t=>t.status!=='Hecha'&&(t.status==='Bloqueada'||t.due<today()||t.status==='En revisión')),listen=toReview(),unresolved=all('comment').filter(c=>!resolution(c)),closes=all('close')
 const stats=[[tasks.length?Math.round(100*done/tasks.length)+'%':'—','Cumplimiento'],[all('track').filter(t=>['Aprobado','Publicado'].includes(t.stage)).length,'Terminados'],[all('test').length,'Pruebas'],[listen.length,'Por revisar']]
 return planner()+ '<div class="summary">'+row('<b>Resumen semanal · '+short(w)+'</b>',stats.map(([n,t])=>'<small><b>'+n+'</b> '+t+'</small>').join(''))+'</div>'+
 details('Seguimiento, cierres y metas','<div class="grid"><section>'+card('Prioridades · '+tasks.filter(t=>t.priority==='1').length+'/3',tasks.filter(t=>t.priority==='1').map(task).join('')||empty('Elige hasta tres tareas prioritarias para esta semana.'),tasks.filter(t=>t.priority==='1').length<3?btn('+ Prioridad',()=>newTask(cursor,'Pendiente','1')):'')+
 card('Cierre semanal',closes.slice(0,1).map(c=>line('<b>'+short(c.week)+' · '+esc(c.author)+'</b>'+info(c,'wins pending help next'))).join('')+details('Historial ('+closes.length+')',closes.map(c=>line(esc(c.week)+' · '+c.author+info(c,'wins pending help next'))).join('')),btn('+ Cierre',()=>edit('close',{}, {week:w})))+
 card('Revisión mensual',empty('Reflexión independiente del porcentaje de tareas.')+all('month').map(c=>details(c.date+' · '+c.author,info(c,'consistency autonomy evolution'))).join(''),btn('+ Revisión',()=>edit('month')))+'</section><section>'+
 card('Escuchar y resolver',(listen.map(t=>line(openTrack(t.id)+' '+tag('Escuchar'))).join('')+unresolved.map(c=>line(openTrack(by(c.version).track)+' '+time(c.sec)+' · '+esc(c.note))).join('')+urgent.map(task).join(''))||empty('Sin escuchas, bloqueos ni atrasos.'))+
 planCard()+empty('Cumplimiento semanal por tareas hechas. El resto de cifras abarca todo el proyecto. Terminados incluye aprobados y publicados.')+'</section></div>')
}
function versionCard(v){
 return card(vn(v),'<small>'+v.author+' · '+date(v.created)+'</small>'+audio(v)+info(v,'note')+row(btn('+ Comentar',()=>edit('comment',{}, {version:String(v.id),sec:time(Math.floor($('#a'+v.id).currentTime))}),'primary'),btn('Valorar',()=>edit('rating',{}, {version:String(v.id)})))+
 comments(v).map(c=>{let z=resolution(c);return line(row(btn(time(c.sec),()=>{const a=$('#a'+v.id);a.currentTime=+c.sec;return a.play()},'stamp'),'<small>'+c.author+'</small>')+'<p>'+esc(c.note)+'</p>'+(!z?btn('+ Tarea',()=>edit('task',{}, {title:c.note.slice(0,450)+' ('+time(c.sec)+')',track:String(v.track),who:'Artista'})):'')+(z?tag('Resuelto · '+vn(by(z.version))+' · '+z.author,'ok'):btn('Resolver',()=>edit('resolve',{}, {comment:String(c.id)}))))}).join('')+
 all('rating').filter(r=>r.version==v.id).map(r=>line('<b>'+r.author+' · '+date(r.created)+'</b><p>'+scores.map(k=>labels[k]+' '+esc(r[k])).join(' · ')+'</p>'+info(r,'note'))).join(''))
}
function test(r){let v=by(r.version);return line(row('<b>'+esc(vn(v))+'</b>',editBtn(r))+row(page===1?openSet(r.set):openTrack(v.track),'<small>'+esc(by(r.set).date)+'</small>')+info(r,'moment transition response feedback next')+btn('+ Tarea desde feedback',()=>edit('task',{}, {title:r.next||r.feedback||'Ajustar '+name(v.track),track:v.track,set:r.set})))}
function catalog(){
 let t=by(focusId),tracks=all('track'),warning=tracks.filter(t=>t.stage==='Producción').length>3?tag('Más de tres en producción · considera terminar uno antes de abrir otro.','warn'):''
 if(!t)return hero('Música')+row(warning||'<b>Inventario · '+tracks.length+'</b>',btn('+ Track',()=>edit('track'),'primary'))+card('Catálogo',tracks.map(t=>line(row(btn(t.title,()=>go(1,t.id)),tag(t.stage))+'<small>'+esc(t.type)+' · '+versions(t.id).length+' versiones</small>'+info(t,'next'))).join('')||empty('Añade un original, una idea o una DJ tool.'))
 return row(btn('‹ Música',()=>go(1)),btn('+ Versión',()=>edit('version',{}, {track:String(t.id)}),'primary'))+warning+card(t.title,tag(t.stage)+' '+esc(t.type)+info(t,'bpm key ref samples decision next'),editBtn(t))+'<div class="grid"><section>'+(versions(t.id).reverse().map(versionCard).join('')||empty('Sube V1 para empezar a escuchar.'))+'</section><section>'+card('Pruebas',all('test').filter(r=>by(r.version).track==t.id).map(test).join('')||empty('Registra una prueba desde Sets.'))+card('Tareas',all('task').filter(r=>r.track==t.id).map(task).join(''),btn('+ Tarea',()=>edit('task',{}, {track:String(t.id)})))+card('ADN sonoro',all('dna').filter(r=>r.track==t.id).map(r=>line(esc(r.title)+info(r,'experiment resource keep discard'))).join(''))+'</section></div>'
}
function sets(){
 let s=by(focusId)
 if(!s)return hero('Sets y prácticas')+card('Sesiones',all('set').map(r=>line(row(openSet(r.id),esc(r.date)+' · '+esc(r.type)))).join('')||empty('Guarda una sesión en casa, escuela o cabina.'),btn('+ Set',()=>edit('set'),'primary'))
 return btn('‹ Sets',()=>go(2))+card(s.title,tag(s.type)+' '+esc(s.date)+info(s,'place')+link(s)+(s.file?audio(s):''),editBtn(s))+card('Tracks probados',all('test').filter(r=>r.set==s.id).map(test).join('')||empty('Elige la versión que sonó en esta sesión.'),all('version').length?btn('+ Prueba',()=>edit('test',{}, {set:String(s.id)}),'primary'):btn('Sube una versión en Música',()=>go(1)))+card('Tareas',all('task').filter(r=>r.set==s.id).map(task).join(''))
}
function dna(){return hero('ADN sonoro')+card('Referentes sugeridos',empty('Latin Core · Latin Bounce · Latin Club')+'<div class="bar">'+['NORO$T','PETERBLUE','Noise Mafia','CRRDR','240 KM/H'].map(title=>btn('+ '+title,()=>edit('dna',{}, {title}))).join('')+'</div>',btn('+ Entrada',()=>edit('dna'),'primary'))+all('dna').map(r=>card(r.title,link(r)+info(r,'likes different experiment resource keep discard')+(r.track?openTrack(r.track):''),editBtn(r))).join('')}
function render(){
 actions=[]
 root.innerHTML='<header>'+brand+'<nav>'+[['Inicio',4],['Tareas',0],['Música',1],['Sets',2],['ADN sonoro',3]].map(([n,i])=>btn(n,()=>go(i),i===page?'active':'')).join('')+'</nav><div class="bar">'+tag(role)+btn('Salir',async()=>{await api('logout',{});location.reload()},'plain')+'</div></header><main>'+[weekly,catalog,sets,dna,dashboard][page]()+'</main>'
 globalThis.pulsoCloud?.loadAudio(root).catch(error)
}
if(activation[1])login();else refresh().catch(e=>{if(e.message!=='Inicia sesión')error(e)})
setInterval(async()=>{if(!role||document.hidden||modal.open)return;try{let s=await api('state');if(!dragId&&!modal.open&&role===s.role&&JSON.stringify(s.rows)!==JSON.stringify(rows)&&![...document.querySelectorAll('audio')].some(a=>!a.paused||a.currentTime)&&!$('details[open]')){rows=s.rows;render()}}catch(e){error(e)}},6000)
