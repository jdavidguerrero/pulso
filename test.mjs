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
})
