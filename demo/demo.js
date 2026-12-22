const records=[], w=week(),media={}
let user='Manager'
function add(kind,data,author='Artista'){
 const r={kind,id:records.length+1,created:Date.now(),author,...data}
 records.unshift(r);return String(r.id)
}
function beat(v){
 const rate=22050,n=rate*56,buf=new ArrayBuffer(44+n*2),dv=new DataView(buf)
 function str(i,s){for(let c of s)dv.setUint8(i++,c.charCodeAt(0))}
 str(0,'RIFF');dv.setUint32(4,36+n*2,true);str(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);str(36,'data');dv.setUint32(40,n*2,true)
 for(let i=0;i<n;i++){
 let t=i/rate,b=t*140/60,s=Math.floor(b*4),x=b%1,y=b*4%1,f=[220,330,261.63,196,220,392,330,293.66][Math.floor(s/3)%8]
 let kick=Math.sin(145*x-8*Math.exp(-30*x))*Math.exp(-6*x),hat=(Math.random()-.5)*Math.exp(-12*y)*(s%4===2?.45:.16),synth=Math.sin(6.283*f*y*3/28)*Math.exp(-4*y)*(s%3===0?.3:0),bass=Math.sin(148*x)*Math.sin(x*Math.PI)*(v===1?.21:.32)
 dv.setInt16(44+i*2,16000*(kick+hat+synth+bass)*Math.min(1,56-t),true)
 }
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}
const track=add('track',{title:'Bajo la lluvia',stage:'Revisión',type:'Original',bpm:'140',key:'La menor',ref:'Latin Bounce',next:'Escuchar V2 y decidir si el bajo deja espacio al kick.'})
const t2=add('track',{title:'Calle 72',stage:'Producción',type:'DJ tool',bpm:'145',next:'Extender la intro a 16 compases.'})
add('track',{title:'Madrugada',stage:'Aprobado',type:'Original',bpm:'138'})
media.a=beat(1);media.b=beat(2)
const first=add('version',{track,file:'a',note:'Primer boceto con percusión sincopada.'})
const comment=add('comment',{version:first,sec:'42',note:'Aquí se pierde el golpe. Prueba acortar el bajo.'},'Manager')
const version=add('version',{track,file:'b',note:'Acorté el bajo en el segundo drop.'})
add('resolve',{comment,version})
add('comment',{version,sec:'42',note:'¿Cómo se siente esta entrada en cabina?'})
add('rating',{version,groove:'4',identity:'3',hook:'4',dj:'4',mix:'3',structure:'4',note:'La entrada respira mejor.'})
const set=add('set',{title:'Práctica de transiciones',type:'Casa',date:w,place:'Bogotá'})
add('test',{set,version,moment:'Minuto 12',transition:'Entrada con filtro',response:'El bajo entra limpio, pero la salida se siente corta.',next:'Probar una salida de 16 compases.'})
const demoGoal=add('goal',{start:plus(w,1),title:'Terminar tres originales para un set propio',due:plus(w,90),status:'En curso'})
add('dna',{track,title:'Percusión de Latin Bounce',likes:'El diálogo entre el bajo y los tambores.',experiment:'Desplazar la segunda conga una semicorchea.',keep:'El silencio antes del drop.',resource:'Palmas grabadas en casa'})
add('close',{week:plus(w,-7),wins:'Grabé mi primera prueba de mezcla.',pending:'Revisar la entrada del bajo.',next:'Comparar dos versiones en audífonos.'})
for(let [title,who,status,d,t] of [['Preparar la intro de Calle 72','Artista','Pendiente',5,t2],['Escuchar V2 y dejar feedback','Manager','En curso',4,track],['Exportar la segunda versión','Artista','Hecha',0,track]])add('task',{goal:demoGoal,title,who,status,due:plus(w,d),track:t,week:w,priority:'1',tag:'General'})
for(const [title,status,d,who] of [["Grabar un clip del set","Pendiente",6,"Artista"],["Ajustar la salida del drop","En curso",3,"Artista"],["Validar el uso del sample","Bloqueada",3,"Manager"],["Revisar la mezcla en audífonos","En revisión",2,"Manager"],["Grabar prueba en casa","Hecha",0,"Artista"]])add("task",{title,who,status,due:plus(w,d),track,week:w,priority:"0",tag:title.includes("clip")?"Contenido":"General"})
let intakeDemo={draft:null,delivered:null,submitted:null,rev:0}
async function api(path,data){
 if(path==='onboarding'){
  const d=intakeDemo
  if(data){
   if(user!=='Artista'||data.rev!==d.rev)throw Error('Revisa la sesión')
   d.draft=data.answers.slice();d.rev++
   if(data.submit){d.delivered=d.draft.slice();d.submitted=Date.now()}
  }
  const shared={answers:d.delivered,submitted:d.submitted}
  return user==='Manager'?shared:{...shared,answers:d.draft?.slice(),rev:d.rev,changed:JSON.stringify(d.draft)!==JSON.stringify(d.delivered)}
 }
 if(path==='batch'){for(const t of data.tasks)add('task',t,user);return {count:data.tasks.length}}
 if(path==='state')return {role:user,rows:records.slice()}
 if(path==='upload'){let id=String(Date.now());media[id]=URL.createObjectURL(data);return {id}}
 if(path==='save'){
 const {kind,id,data:d}=data
 if(kind==='work'){
  const old=id&&by(id)
  d.seconds=String(old?elapsed(old):Number(d.seconds||0))
  d.since=d.mode==='running'?String(Date.now()):''
 }
 if(kind==='task'&&d.priority==='1'&&records.filter(r=>r.kind==='task'&&r.week===d.week&&r.priority==='1'&&r.id!==id).length>=3)throw Error('Ya hay tres prioridades esta semana.')
 if(id){Object.assign(by(id),d);return {id}}
 return {id:+add(kind,d,user)}
 }
}
refresh()
