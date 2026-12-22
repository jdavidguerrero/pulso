import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomBytes, randomInt } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('Las cuentas comparten las tareas y el acceso anónimo se rechaza', {timeout:15000}, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'pulso-'))
  const port = randomInt(30000, 49000)
  const origin = 'http://127.0.0.1:' + port
  const child = spawn(process.execPath, ['server.mjs'], {
    env: { ...process.env, PORT:String(port), HOST:'127.0.0.1', ORIGIN:origin, DATA_DIR:dir }
  })
  t.after(async () => {
    if (child.exitCode === null && !child.signalCode) {
      const closed = once(child, 'exit')
      child.kill()
      await closed
    }
    rmSync(dir, {recursive:true, force:true})
  })
  for await (const message of child.stdout) {
    if (message.toString().includes(origin)) break
  }
  const post = (path, body, cookie='') => fetch(origin + path, {
    method:'POST', headers:{origin, cookie, 'X-Pulso':'1'}, body:JSON.stringify(body)
  })
  async function login(role) {
    const code = readFileSync(join(dir,role+'.txt'),'utf8').trim().split('/').pop()
    const res = await post('/login',{role,code,password:randomBytes(24).toString('hex')})
    assert.equal(res.status,200)
    return res.headers.get('set-cookie').split(';')[0]
  }
  assert.equal((await fetch(origin+'/state')).status,401)
  assert.equal((await fetch(origin+'/audio/example')).status,401)
  const artist = await login('Artista')
  const manager = await login('Manager')
  const data = {title:'Probar V2',who:'Artista',due:'2027-01-05',week:'2027-01-04',status:'Pendiente'}
  assert.equal((await post('/save',{kind:'task',data},artist)).status,200)
  const state = await fetch(origin+'/state',{headers:{cookie:manager}})
  assert.equal((await state.json()).rows[0].title,data.title)
  await t.test('Borrador privado, entrega explícita, revisiones y permisos',async()=>{
    const read=cookie=>fetch(origin+'/onboarding',{headers:{cookie}})
    const answers=Array(27).fill('')
    const save=(rev,submit,who=artist)=>post('/onboarding',{rev,answers,submit},who)
    assert.equal((await read('')).status,401)
    assert.equal((await save(0,true)).status,400)
    assert.equal((await save(0,false,manager)).status,403)
    assert.equal((await post('/onboarding',{answers:[],rev:0,submit:false},artist)).status,400)
    answers[0]='Mi idea privada'
    assert.equal((await save(0,false)).status,200)
    assert.deepEqual(await (await read(manager)).json(),{answers:null,submitted:null})
    assert.deepEqual((await (await read(artist)).json()).answers,answers)
    assert.equal((await save(0,true)).status,409)
    assert.equal((await save(1,true)).status,200)
    assert.deepEqual((await (await read(manager)).json()).answers,answers)
    answers[0]='Cambio sin entregar'
    assert.equal((await save(2,false)).status,200)
    assert.equal((await (await read(manager)).json()).answers[0],'Mi idea privada')
    assert.equal((await save(3,true,manager)).status,403)
    assert.equal((await save(3,true)).status,200)
    assert.deepEqual((await (await read(manager)).json()).answers,answers)
    const shared=await (await fetch(origin+'/state',{headers:{cookie:manager}})).text()
    assert(!shared.includes(answers[0]))
  })
  const save=(kind,data,id,rev,who=artist)=>post('/save',{kind,data,id,rev},who)
  const getRows=async()=> (await (await fetch(origin+'/state',{headers:{cookie:manager}})).json()).rows
  await t.test('Plan de 90 días, importación atómica y límite semanal',async()=>{
    const {id}=await (await save('goal',{start:'2027-01-01',title:'Set de prueba'})).json()
    assert.equal((await getRows()).find(r=>r.id===id).due,'2027-03-31')
    const tasks=[1,2,3,4].map(n=>({...data,title:'Tarea '+n,priority:'1',goal:String(id)}))
    const send=()=>post('/batch',{tasks},manager)
    assert.equal((await send()).status,422)
    assert.equal((await getRows()).filter(r=>r.goal==id).length,0)
    tasks.pop()
    assert.equal((await send()).status,200)
    assert.equal((await send()).status,409)
    assert.equal((await getRows()).filter(r=>r.goal==id).length,3)
    assert.equal((await post('/batch',{tasks:[{...data,due:'2027-02-29'}]},artist)).status,400)
    assert.equal((await post('/batch',{tasks})).status,401)
  })
  await t.test('Reloj único por usuario, pausa, permisos y registro manual',async()=>{
    const start={activity:'Producción',date:'2027-01-02',mode:'running'}
    const {id}=await (await save('work',start)).json()
    assert.equal((await save('work',start)).status,409)
    assert.equal((await save('work',{mode:'paused'},id,1,manager)).status,403)
    assert.equal((await save('work',{mode:'paused'},id,1)).status,200)
    assert.equal((await save('work',{mode:'running'},id,2)).status,200)
    assert.equal((await save('work',{mode:'done',result:'V1'},id,3)).status,200)
    assert.equal((await save('work',{mode:'running'},id,4)).status,409)
    assert.equal((await save('work',{...start,mode:'done',seconds:'-10'})).status,400)
    assert.equal((await save('work',{...start,mode:'done',seconds:'2400'})).status,200)
    assert.equal((await getRows()).filter(r=>r.kind==='work'&&r.mode==='done').length,2)
  })
})
