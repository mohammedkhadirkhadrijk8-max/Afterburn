// Run the same two-pilot protocol test against an isolated local server.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const port = process.env.TEST_PORT || '18871'
const origin = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['src/server.js'], {
  env: {...process.env, PORT:port, HOST:'127.0.0.1'},
  stdio:['ignore','pipe','inherit']
})
try {
  const ready = await Promise.race([
    once(server.stdout,'data'),
    once(server,'exit').then(()=>null)
  ])
  assert(ready, 'Server failed to start. Set TEST_PORT to a free port.')
  for(const file of ['','healthz','CREDITS.md','ammo.js','waves.png','airport.glb','hornet.glb','sky.hdr','heights.bin','engine.mp3','node_modules/three/build/three.module.js']){
    const response=await fetch(origin+'/'+file,{method:'HEAD'})
    assert.equal(response.status,200,file)
  }
  const test=spawn(process.execPath,['src/match.test.js'],{
    env:{...process.env,GAME_URL:origin},stdio:'inherit',timeout:30000
  })
  assert.equal((await once(test,'exit'))[0],0)
} finally {
  server.kill()
}
