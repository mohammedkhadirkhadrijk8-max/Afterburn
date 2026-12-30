// Package the same aircraft, physics and game code for a Worker with static assets.
import {mkdirSync,copyFileSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {dirname} from 'node:path'
function copy(from,to){
  mkdirSync(dirname(to),{recursive:true})
  copyFileSync(from,to)
}
const client='dist/client/'
for(const file of readdirSync('assets')){
  if(file!=='package.json')copy('assets/'+file,client+file)
}
for(const file of ['game.js','flight.js','jets.js','world.js','airport.js','systems.js','room.js','cockpit.js','radar.js','style.css','CREDITS.md','TERRAIN.md']){
  copy('src/'+file,client+file)
}
for(const file of ['build/three.core.js','build/three.module.js',...['loaders/GLTFLoader','loaders/RGBELoader','geometries/RoundedBoxGeometry','math/ImprovedNoise','objects/Water','utils/BufferGeometryUtils'].map(name=>'examples/jsm/'+name+'.js')]){
  copy('node_modules/three/'+file,client+'vendor/'+file)
}
const html=readFileSync('src/index.html','utf8').replace('<html lang="en">','<html lang="en" data-cloud>').replaceAll('node_modules/three/','vendor/')
if(!html.includes('data-cloud'))throw Error('Cloud adapter missing')
writeFileSync(client+'index.html',html)
copy('cloud/worker.js','dist/server/index.js')
for(const file of readdirSync('cloud/drizzle'))copy('cloud/drizzle/'+file,'dist/.openai/drizzle/'+file)
