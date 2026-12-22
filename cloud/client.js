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
    '<button class="primary wide">Entrar</button></form></div>'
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
