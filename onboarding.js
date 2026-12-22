const intakeQuestions = [["¿Cómo quieres presentarte como artista? ¿Qué te convence de tu alias actual y qué cambiarías?", "Nombre o alias, fecha y comentarios."],
  ["Si pudieras elegir un solo logro para los próximos 90 días, ¿cuál sería? ¿Qué podríamos escuchar o ver para saber que lo lograste?", "Mi prioridad y cómo la comprobaría."],
  ["Imagina una noche en Bogotá en la que toca tu proyecto. ¿Quién está en la pista y qué quieres que pase cuando entre un track tuyo?", "Escribe aquí."],
  ["Elige dos tracks que te inspiren. ¿Qué momento de cada uno te interesa y por qué? Puedes elegir algo fuera del Latin Core o el Latin Bounce.", "Track A y minuto. Track B y minuto. ¿Qué rescatarías de cada uno?"],
  ["¿Qué sonido de tu historia personal te gustaría llevar a la pista? ¿Qué podrías grabar o diseñar en Ableton esta semana para probarlo?", "Escribe aquí."],
  ["¿Qué preferirías dejar fuera de tu proyecto, aunque funcione para tus referentes?", "Escribe aquí."],
  ["¿Cuánta música tienes hoy? Cuenta cada proyecto una vez, según la etapa más avanzada que alcanzó.", "Ideas ___   Demos ___   Listos para probar ___   Terminados ___   Publicados ___"],
  ["En las últimas cuatro semanas, ¿cuántos tracks empezaste y cuántos terminaste? ¿Qué significa para ti que uno está terminado?", "Empecé ___   Terminé ___   Mi criterio es…"],
  ["¿Qué track representa mejor tu sonido actual? ¿En qué parte quieres que me fije?", "Título, versión, minuto y enlace privado o nombre del archivo."],
  ["¿Qué proyecto te gustaría retomar? ¿Dónde te quedaste y qué decisión te ayudaría a avanzar?", "Archivo o enlace, obstáculo y próxima prueba."],
  ["De esas dos piezas, ¿cuál probarías primero en un set? ¿Qué hiciste tú y qué aportaron otras personas?", "Indica también si hay voces o samples cuyos permisos debamos revisar."],
  ["¿Qué puedes hacer con soltura en cabina y qué te gustaría practicar? Si tienes un set grabado, elige una transición para escuchar juntos.", "Fortaleza, reto y minuto del set si lo tienes."],
  ["¿En qué etapa vas en la escuela? ¿Qué sabes de las posibles prácticas en Theatron y qué te falta confirmar?", "Fechas, sala, condiciones para tocar o grabar y alternativa si no hay cupo."],
  ["¿Cuántas sesiones hiciste la semana pasada y qué quedó guardado al final de cada una?", "Producción ___ horas   DJ ___ horas   Clases ___ horas   Resultados…"],
  ["¿Qué horarios ya tienes ocupados este mes? Incluye clases, traslados, otros compromisos y el descanso que quieres proteger.", "Escribe aquí."],
  ["¿Qué tiempo puedes reservar para el proyecto por fuera de clase, incluso en una semana difícil?", "Semana normal ___ horas   Semana difícil ___ horas   Días y bloques concretos…"],
  ["Cuéntame de una sesión reciente que te rindió. ¿Qué te ayudó a empezar y qué harías igual la próxima vez?", "Escribe aquí."],
  ["¿Qué pasó la última vez que se te quedó un proyecto a medias? ¿Qué señal te permitiría pedir ayuda antes?", "Escribe aquí."],
  ["Si pierdes un día de trabajo, ¿qué harías para retomar? ¿Cómo me avisarías si debemos ajustar una entrega?", "Escribe aquí."],
  ["¿Qué te resulta más fácil organizar por tu cuenta y para qué te serviría un recordatorio o una segunda opinión?", "Puedo llevar solo…   Me ayudaría…"],
  ["¿Qué esperas de mí como mentor? ¿En qué momentos prefieres que dejemos los temas del proyecto para otro día?", "Escribe aquí."],
  ["¿Cómo te sirve recibir comentarios sobre una demo? ¿Cuándo podríamos revisarla juntos cada semana?", "Formato, día y hora. Si no coincidimos, prefiero…"],
  ["¿A quién le pedirías una opinión sobre tu música? ¿Qué le preguntarías y qué puedo compartir solo después de consultarte?", "Puede ser un compañero, un profe o un DJ del género."],
  ["¿Qué te gustaría mostrar en redes y qué quieres mantener privado? ¿Te interesa aparecer en cámara o prefieres otro formato?", "Incluye cualquier límite sobre usar tu imagen o contar nuestra historia familiar."],
  ["¿Cómo te gustaría ganar tus primeros ingresos musicales? ¿Qué podrías ofrecer hoy y a quién?", "Si ya cobraste por algún trabajo, cuenta qué hiciste y qué aprendiste."],
  ["¿Qué recurso o gasto te ayudaría más este mes? ¿Cómo resolverías lo mismo con lo que ya tienes?", "Necesidad y costo aproximado en COP, si lo conoces."],
  ["¿Te interesa trabajar juntos durante 90 días? ¿Qué te animas a traer a la primera revisión?", "Mi propuesta, una entrega concreta y la fecha que me funciona."]]

const intakeSections = [
 ['Tu sonido y tu meta',0,6],
 ['Catálogo y cabina',6,13],
 ['Tu semana real',13,20],
 ['Cómo trabajaremos juntos',20,27]
]

async function openIntake(){
 if(modal.open)return
 const artist=role==='Artista'
 modal.innerHTML='<section class="intake"><div class="row"><h2>Onboarding</h2><button id="exitIntake">Cerrar</button></div><p id="err" role="alert"></p><div id="intakeBody">Cargando…</div></section>'
 const panel=$('#intakeBody')
 modal.showModal()
 let dirty=false,busy=false,part=0
 const leave=()=>!busy&&(!dirty||confirm('¿Cerrar sin guardar los últimos cambios?'))
 modal.oncancel=e=>{if(!leave())e.preventDefault()}
 modal.onclose=()=>{modal.oncancel=null;modal.onclose=null;window.removeEventListener('beforeunload',protect)}
 function protect(e){if(dirty||busy){e.preventDefault();e.returnValue=''}}
 window.addEventListener('beforeunload',protect)
 $('#exitIntake').onclick=()=>{if(leave())modal.close()}
 let state
 try{state=await api('onboarding')}catch(e){
  if(panel.isConnected)panel.textContent='No se pudo abrir el cuestionario. Comprueba la sesión y la versión del servidor.'
  return
 }
 if(!panel.isConnected||!modal.open)return
 const answers=state.answers||Array(27).fill('')
 const stamp=()=>new Date(state.submitted).toLocaleString('es-CO',{timeZone:'America/Bogota'})
 const count=()=>answers.filter(a=>a.trim()).length
 const included=new Set(answers.flatMap((v,i)=>v.trim()?[i]:[]))
 function report(){
  return ['Pulso | Diagnóstico inicial del artista','Entrega en Bogotá: '+stamp(),'Selección de '+included.size+' de 27 preguntas.',
   ...intakeSections.flatMap(([title,a,b])=>{
    const lines=[]
    for(let i=a;i<b;i++)if(included.has(i))lines.push((i+1)+'. '+intakeQuestions[i][0]+'\n'+answers[i].trim())
    return lines.length?[title,...lines]:[]
   })].join('\n\n')
 }
 function review(){
  panel.innerHTML='<h3>Revisar antes de compartir</h3><p>Quita nombres, enlaces privados u otros datos que prefieras reservar. Editar esta copia no cambia las respuestas en Pulso. Nada se envía automáticamente.</p><label>Texto para diagnóstico<textarea id="report" rows="14"></textarea></label><div class="row"><button id="return">Volver</button><button class="primary" id="download">Descargar TXT</button></div>'
  const field=$('#report');field.value=report()
  $('#return').onclick=draw
  $('#download').onclick=()=>{
   if(!field.value.trim())return
   const url=URL.createObjectURL(new Blob([field.value],{type:'text/plain;charset=utf-8'}))
   const link=document.createElement('a');link.href=url;link.download='Pulso-diagnostico-'+date(state.submitted)+'.txt'
   link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  modal.scrollTop=0
 }
 async function save(submit=false){
  if(busy)return false
  if(submit&&!confirm('El manager verá '+count()+' de 27 respuestas. Las vacías quedarán pendientes. Esta entrega reemplazará la anterior. ¿Continuar?'))return false
  busy=true;panel.inert=true
  const msg=$('#saveStatus');msg.textContent='Guardando…'
  try{
   state=await api('onboarding',{answers,submit,rev:state.rev})
   dirty=false
   msg.textContent=submit?'Entrega disponible para el manager.':'Borrador guardado.'
   return true
  }catch(e){
   msg.textContent=e.message+' Conserva una copia de tus cambios antes de volver a abrir.'
   msg.scrollIntoView({block:'nearest'})
   return false
  }finally{busy=false;panel.inert=false}
 }
 async function section(n){
  if(busy)return
  if(artist&&dirty&&!await save())return
  part=n;draw()
 }
 function status(){
  $('#intakeProgress').value=count()
  $('#intakeCount').textContent=count()+' de 27 respondidas'
  if(artist){
   $('#saveStatus').textContent=dirty?'Cambios sin guardar':state.submitted&&!state.changed?'Entregado el '+stamp()+' (Bogotá)':state.submitted?'Borrador privado. El manager conserva la entrega del '+stamp():state.rev?'Borrador guardado. Solo tú lo ves en Pulso.':'Tu borrador es privado hasta que lo entregues.'
   if($('#publish'))$('#publish').disabled=!count()||(!dirty&&state.submitted&&!state.changed)
  }else{
   $('#previewReport').textContent='Revisar exportación ('+included.size+')'
   $('#previewReport').disabled=!included.size
  }
 }
 function draw(){
  if(!artist&&!state.submitted){
   panel.innerHTML='<h3>Esperando la primera entrega</h3><p>El artista puede responder por partes. Aquí verás sus respuestas cuando decida entregarlas.</p><button id="reloadIntake">Actualizar</button>'
   $('#reloadIntake').onclick=()=>{modal.close();setTimeout(openIntake,50)}
   return
  }
  let [heading,start,end]=intakeSections[part]||['Revisa tu entrega',0,27]
  const editing=artist&&part<4
  let html='<div class="row"><strong id="intakeCount"></strong><progress id="intakeProgress" max="27"></progress></div>'
  html+='<div class="steps">'+intakeSections.map(([t],i)=>'<button data-part="'+i+'" class="'+(part===i?'active':'')+'">'+(i+1)+'. '+t+'</button>').join('')+'</div><h3>'+heading+'</h3>'
  html+=artist?editing?'<p>Responde a tu ritmo. Al cambiar de sección se guarda el borrador. Puedes dejar preguntas para la reunión.</p>':'<p>Revisa lo que verá el manager. Para corregir una respuesta, vuelve a su sección.</p>':'<p>Entrega del '+stamp()+' (Bogotá). Desmarca las respuestas que quieras excluir de la copia para diagnóstico.</p>'
  for(let i=start;i<end;i++){
   const [q,hint]=intakeQuestions[i]
   html+='<div class="question"><strong>'+ (i+1)+'. '+esc(q)+'</strong>'
   if(editing)html+='<textarea data-answer="'+i+'" aria-label="'+esc(q)+'" maxlength="2000" placeholder="'+esc(hint)+'"></textarea>'
   else html+='<div class="reply">'+esc(answers[i].trim()||'Pendiente para la reunión')+'</div>'
   if(!artist&&answers[i].trim())html+='<label><input data-include="'+i+'" type="checkbox" '+(included.has(i)?'checked':'')+'> Incluir en el diagnóstico</label>'
   html+='</div>'
  }
  html+='<div class="intakeFoot"><small id="saveStatus" role="status"></small><div class="bar">'
  if(part>0)html+='<button data-part="'+(part-1)+'">Anterior</button>'
  if(editing)html+='<button id="saveDraft">Guardar borrador</button>'
  if(part<3||editing)html+='<button class="primary" data-part="'+(part+1)+'">'+(part===3?'Revisar entrega':'Siguiente')+'</button>'
  if(artist&&!editing)html+='<button id="publish" class="primary">Entregar al manager</button>'
  if(!artist)html+='<button id="previewReport" class="accent"></button>'
  panel.innerHTML=html+'</div></div>'
  panel.querySelectorAll('[data-answer]').forEach(field=>{
   const i=Number(field.dataset.answer);field.value=answers[i]
   field.oninput=()=>{answers[i]=field.value;dirty=true;status()}
  })
  panel.querySelectorAll('[data-include]').forEach(box=>{
   const i=Number(box.dataset.include)
   box.onchange=()=>{if(box.checked)included.add(i);else included.delete(i);status()}
  })
  panel.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>section(Number(b.dataset.part)))
  if(editing)$('#saveDraft').onclick=async()=>{if(await save())status()}
  else if(artist)$('#publish').onclick=async()=>{if(await save(true))draw()}
  else $('#previewReport').onclick=review
  status();modal.scrollTop=0
 }
 draw()
}
