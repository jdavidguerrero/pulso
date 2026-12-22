import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import fs from 'node:fs'
import {pipeline} from 'node:stream/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
process.umask(0o077)
const dir=process.env.DATA_DIR||'datos',port=Number(process.env.PORT||4381),base=process.env.ORIGIN||'http://127.0.0.1:'+port
fs.mkdirSync(dir,{recursive:true})
const db=new DatabaseSync(dir+'/pulso.db'),run=(q,...a)=>db.prepare(q).run(...a),get=(q,...a)=>db.prepare(q).get(...a)
db.exec('CREATE TABLE IF NOT EXISTS users(role TEXT PRIMARY KEY,invite TEXT,salt TEXT,key TEXT);CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,role TEXT,exp INTEGER);CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY,kind TEXT,author TEXT,created INTEGER,data TEXT,rev INTEGER);CREATE TABLE IF NOT EXISTS audio(id TEXT PRIMARY KEY,mime TEXT,owner TEXT)')
const token=()=>randomBytes(32).toString('hex'),hash=s=>createHash('sha256').update(s).digest('hex'),derive=promisify(scrypt)
for(const role of ['Artista','Manager']){
 if(!get('SELECT role FROM users WHERE role=?',role)||process.argv[2]===role){
 const code=token()
 run('INSERT OR REPLACE INTO users VALUES(?,?,NULL,NULL)',role,hash(code))
 run('DELETE FROM sessions WHERE role=?',role)
 fs.writeFileSync(dir+'/'+role+'.txt',base+'/#'+role+'/'+code+'\n')
 console.log('Enlace personal de un uso en '+dir+'/'+role+'.txt')
 }}
const fields={
task:'title who due status track set tag week priority',close:'week wins pending help next',month:'date consistency autonomy evolution',goal:'title due status',track:'title type stage bpm key ref next samples decision',version:'track file note',comment:'version sec note',resolve:'comment version',rating:'version groove identity hook dj mix structure note',set:'title date type place link file',test:'set version moment transition response feedback next',dna:'title link likes different experiment resource track keep discard'}
const attempts=new Map()
setInterval(()=>attempts.clear(),600000).unref()
http.createServer(async(req,res)=>{
 const path=req.url,post=req.method==='POST'
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; style-src 'self' 'unsafe-inline'")
 res.setHeader('Referrer-Policy','no-referrer')
 const send=(o,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(o))}
 const check=(x,status=400)=>{if(!x)throw status}
 async function body(){let s='';req.setEncoding('utf8');for await(const part of req){s+=part;check(s.length<64000,413)}return JSON.parse(s)}
 try{
 check(post||req.method==='GET',405)
 if(post)check(req.headers.origin===base&&req.headers['x-pulso']==='1',403)
 const asset={'/':['index.html','text/html'],'/app.js':['app.js','text/javascript'],'/style.css':['style.css','text/css']}[path]
 if(asset&&!post){res.setHeader('Content-Type',asset[1]+'; charset=utf-8');return res.end(fs.readFileSync(asset[0]))}
 const sid=hash(req.headers.cookie?.match(/(?:^|; )pulso=([a-f0-9]{64})/)?.[1]||'')
 if(path==='/login'&&post){
 const {role,password,code}=await body()
 check(typeof password==='string'&&password.length>=12&&password.length<=256&&typeof role==='string')
 const u=get('SELECT * FROM users WHERE role=?',role)
 check(u,403)
 const n=attempts.get(role)||0;check(n<12,429);attempts.set(role,n+1)
 const salt=u.salt||token(),key=await derive(password,salt,64)
 if(u.invite){
 check(typeof code==='string'&&hash(code)===u.invite,403)
 check(run('UPDATE users SET salt=?,key=?,invite=NULL WHERE role=? AND invite=?',salt,key.toString('hex'),role,u.invite).changes,403)
 fs.rmSync(dir+'/'+role+'.txt',{force:true})
 }else check(!code&&timingSafeEqual(key,Buffer.from(u.key,'hex')),403)
 attempts.delete(role)
 const id=token()
 run('DELETE FROM sessions WHERE exp<?',Date.now())
 run('INSERT INTO sessions VALUES(?,?,?)',hash(id),role,Date.now()+604800000)
 res.setHeader('Set-Cookie','pulso='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800'+(base.startsWith('https:')?'; Secure':''))
 return send({role})
 }
 const role=get('SELECT role FROM sessions WHERE id=? AND exp>?',sid,Date.now())?.role
 check(role,401)
 if(path==='/logout'&&post){run('DELETE FROM sessions WHERE id=?',sid);return send({})}
 if(path==='/state'&&!post)return send({role,rows:db.prepare('SELECT * FROM records ORDER BY id DESC').all().map(r=>({...r,...JSON.parse(r.data),data:undefined}))})
 if(path==='/upload'&&post){
 const mime=req.headers['content-type'],size=Number(req.headers['content-length'])
 check(/^audio\/(mpeg|mp3|wav|x-wav|mp4|x-m4a|aac|flac|ogg|webm|aiff|x-aiff)$/.test(mime),415)
 check(size>0&&size<=300*1024**2,413)
 const id=token()
 try{await pipeline(req,fs.createWriteStream(dir+'/'+id))}catch(e){fs.rmSync(dir+'/'+id,{force:true});throw e}
 run('INSERT INTO audio VALUES(?,?,?)',id,mime,role);return send({id})
 }
 if(path.startsWith('/audio/')&&!post){
 const id=path.slice(7),a=get('SELECT mime FROM audio WHERE id=?',id);check(a,404)
 const file=dir+'/'+id,size=fs.statSync(file).size,m=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 const start=m?+m[1]:0,end=m&&m[2]?Math.min(+m[2],size-1):size-1
 check(start<=end,416)
 res.writeHead(m?206:200,{'Content-Type':a.mime,'Content-Length':end-start+1,'Accept-Ranges':'bytes',...(m?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})})
 return fs.createReadStream(file,{start,end}).pipe(res)
 }
 if(path==='/save'&&post){
 const {kind:k,id,rev,data:d}=await body()
 check(Object.hasOwn(fields,k)&&d&&typeof d==='object')
 const row=i=>get('SELECT * FROM records WHERE id=?',Number(i))
 const old=id&&row(id)
 if(id)check(old?.kind===k&&['task','track','goal','set','dna','test'].includes(k),403)
 const obj=old?JSON.parse(old.data):{}
 for(const [f,v] of Object.entries(d)){
 check(fields[k].split(' ').includes(f)&&typeof v==='string'&&v.length<=4000)
 if(v&&['track','set','version','comment'].includes(f))check(row(v)?.kind===f)
 if(f==='file'&&v)check(get('SELECT owner FROM audio WHERE id=?',v)?.owner===role)
 obj[f]=v
 }
 for(const f of ({task:['title','due','who'],track:['title'],version:['track','file'],comment:['version','note','sec'],resolve:['comment','version'],test:['set','version'],rating:['version'],set:['title','date'],goal:['title'],dna:['title'],close:['week','next'],month:['date','evolution']}[k]))check(obj[f]?.trim())
 if(k==='comment')check(Number.isInteger(+obj.sec)&&+obj.sec>=0)
 if(k==='task'&&obj.priority==='1')check(get("SELECT count(*) n FROM records WHERE kind='task' AND json_extract(data,'$.priority')='1' AND json_extract(data,'$.week')=? AND id!=?",obj.week,id||0).n<3,422)
 if(k==='resolve'){
 const src=row(JSON.parse(row(obj.comment).data).version)
 check(JSON.parse(src.data).track===JSON.parse(row(obj.version).data).track&&+obj.version>=src.id)
 }
 const json=JSON.stringify(obj)
 if(id){check(run('UPDATE records SET data=?,rev=rev+1 WHERE id=? AND rev=?',json,id,rev).changes,409);return send({id})}
 return send({id:run('INSERT INTO records(kind,author,created,data,rev) VALUES(?,?,?,?,1)',k,role,Date.now(),json).lastInsertRowid})
 }
 throw 404
 }catch(e){if(!res.headersSent)send({},typeof e==='number'?e:400)}
}).listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Pulso · '+base))
