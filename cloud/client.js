import {createClient} from '@supabase/supabase-js'

// Clave publicable. La autorización se comprueba en PostgreSQL y Storage.
const db=createClient('https://rgamsnoytfrpojymundl.supabase.co',
  'sb_publishable_sXMGJTIvL7Mv9_L3Lk-kQA_CjbjdvOi',
  {auth:{storage:sessionStorage,detectSessionInUrl:false}})
const audio=db.storage.from('pulso-audio')
const messages={
  conflict:'Hay cambios recientes o una tarea repetida. Actualiza antes de volver a intentar.',
  priority:'Ya hay tres prioridades esta semana.',
  invalid:'Revisa los datos del formulario.',
  forbidden:'Esta cuenta no tiene acceso a Pulso o a esta acción.'
}
async function request(action,payload){
  if(action==='logout'){
    await db.auth.signOut({scope:'local'})
    sessionStorage.removeItem('sb-rgamsnoytfrpojymundl-auth-token')
    return {}
  }
  const {data:{session}}=await db.auth.getSession()
  if(!session)throw Error('Inicia sesión')
  if(action==='upload'){
    if(!payload.size||payload.size>50000000)throw Error('Usa un audio de hasta 50 MB.')
    const id=crypto.randomUUID()
    const {error}=await audio.upload(id,payload,{contentType:payload.type,upsert:false})
    if(error)throw Error('No se pudo subir el audio. Comprueba el formato y la conexión.')
    return {id}
  }
  const {data,error,status}=await db.rpc('pulso_api',{action,payload:payload??null})
  if(status===401)throw Error('Inicia sesión')
  if(error)throw Error(messages[error.message]||'No se pudo completar la operación. Revisa los datos y la conexión.')
  return data
}

function login(root,brand,refresh,showError){
  root.innerHTML='<div class="login">'+brand+'<h1>Tu estudio</h1><p class="muted">Espacio privado · Bogotá</p><form>'+
    '<label class="wide">Correo<input type="email" name="email" autocomplete="username" required></label>'+
    '<label class="wide">Contraseña<input type="password" name="password" autocomplete="current-password" required></label>'+
    '<button class="primary wide">Entrar</button></form>'+
    '<button class="plain" id="activate">Activar mi cuenta</button></div>'
  root.querySelector('#activate').onclick=()=>activate(root,brand,refresh,showError)
  const form=root.querySelector('form')
  form.onsubmit=async e=>{
    e.preventDefault()
    form.inert=true
    try{
      const {error}=await db.auth.signInWithPassword(Object.fromEntries(new FormData(form)))
      if(error)throw Error('No pudimos iniciar sesión. Verifica tu correo y contraseña.')
      await refresh()
    }catch(err){
      await request('logout')
      showError(err)
    }finally{form.inert=false}
  }
}

function activate(root,brand,refresh,showError){
  root.innerHTML='<div class="login">'+brand+'<h1>Activa tu cuenta</h1>'+
    '<p class="muted">Usa tu código personal una sola vez. Después entrarás con tu correo y contraseña.</p>'+
    '<form><label class="wide">Código de activación<input name="code" required autocomplete="off" autocapitalize="off" spellcheck="false"></label>'+
    '<label class="wide">Contraseña nueva · mínimo 12 caracteres<input type="password" name="password" autocomplete="new-password" required minlength="12" maxlength="72"></label>'+
    '<label class="wide">Repite la contraseña<input type="password" name="repeat" autocomplete="new-password" required></label>'+
    '<button class="primary wide">Crear contraseña y entrar</button></form>'+
    '<button class="plain" id="backLogin">Volver al inicio</button></div>'
  const form=root.querySelector('form')
  const back=root.querySelector('#backLogin')
  back.onclick=()=>login(root,brand,refresh,showError)
  let verified=false
  form.onsubmit=async e=>{
    e.preventDefault()
    const {code,password,repeat}=Object.fromEntries(new FormData(form))
    if(password!==repeat)return showError(Error('Las contraseñas deben coincidir.'))
    if(new TextEncoder().encode(password).length>72)return showError(Error('Usa una contraseña más corta.'))
    form.inert=true
    back.disabled=true
    try{
      if(!verified){
        const {error,data}=await db.auth.verifyOtp({type:'invite',token_hash:code.trim()})
        if(error||!data.session)throw Error('Código inválido o vencido. Solicita uno nuevo al administrador.')
        verified=true
        form.elements.code.value=''
        form.elements.code.disabled=true
        form.elements.code.closest('label').hidden=true
        back.hidden=true
      }
      const {error}=await db.auth.updateUser({password})
      if(error)throw Error('No se guardó la contraseña. Revisa la conexión o usa otra contraseña y vuelve a intentar sin cerrar esta pestaña.')
      await refresh()
    }catch(err){showError(err)}
    finally{form.inert=false;back.disabled=false}
  }
}

async function loadAudio(root){
  const players=[...root.querySelectorAll('audio[data-file]')]
  if(!players.length)return
  const {data}=await audio.createSignedUrls(players.map(a=>a.dataset.file),3600)
  for(const [i,player] of players.entries()){
    if(!player.isConnected)continue
    if(data?.[i]?.signedUrl)player.src=data[i].signedUrl
    else player.replaceWith('Audio no disponible. Vuelve a abrir la ficha.')
  }
}
globalThis.pulsoCloud={request,login,loadAudio}
