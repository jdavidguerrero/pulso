import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const tmp=mkdtempSync(join(tmpdir(),'pulso-postgres-'))
const pg=(cmd,...args)=>execFileSync(cmd,args,{stdio:'inherit'})
try {
 pg('initdb','-D',tmp,'-A','trust','--no-locale','-E','UTF8')
 pg('pg_ctl','-D',tmp,'-o',"-h '' -k "+tmp,'-l',join(tmp,'pg.log'),'-w','start')
 try{
  pg('psql','-X','-h',tmp,'-d','postgres','-v','ON_ERROR_STOP=1',
   '-f','cloud/fixture.sql','-f','supabase/migrations/20261222163000_pulso.sql','-f','cloud/test.sql')
 }finally{pg('pg_ctl','-D',tmp,'-w','stop')}
}finally{rmSync(tmp,{recursive:true,force:true})}
