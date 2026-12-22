import { build } from 'esbuild'
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs'

// Solo publicar los recursos de interfaz. La versión local no carga el cliente remoto.
mkdirSync('dist',{recursive:true})
for(const name of ['style.css','app.js','onboarding.js','studio.js'])
  copyFileSync(name,'dist/'+name)
await build({entryPoints:['cloud/client.js'],bundle:true,minify:true,outfile:'dist/cloud.js',platform:'browser'})
writeFileSync('dist/index.html',readFileSync('index.html','utf8')
  .replace('<script src="/app.js">','<script src="/cloud.js"></script><script src="/app.js">'))
