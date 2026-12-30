import assert from 'node:assert/strict'
import worker from './worker.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const db=new DatabaseSync(':memory:')
for(const f of ['0000_pilots','0001_expiry'])db.exec(readFileSync(new URL('drizzle/'+f+'.sql',import.meta.url),'utf8'))
const DB={prepare:sql=>({bind:(...args)=>({run:()=>({results:db.prepare(sql).all(...args)})})}),batch:arr=>arr.map(s=>s.run())}
const room=crypto.randomUUID().slice(0,8).toUpperCase()
const tokens=[crypto.randomUUID(),crypto.randomUUID(),crypto.randomUUID()]
async function query(i,d){
 // Optional second origin checks that invites work across both hosted frontends.
 const origin=(i===1 && process.argv[3])||process.argv[2]||'http://localhost'
 const req=new Request(new URL('/match',origin),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,token:tokens[i],...d})})
 const r=await (process.argv[2]?fetch(req):worker.fetch(req,{DB}))
 if(r.status===409)return 'full'
 if(!r.ok)throw Error('HTTP '+r.status+' '+(await r.text()).slice(0,180))
 return r.json()
}
const one=await query(0,{join:true}),two=await query(1,{join:true})
assert.equal(one.seat,0);assert.equal(two.seat,1);assert(two.peer)
assert.equal(await query(2,{join:true}),'full')
const frame=[130,245,-10,0,0,0,5,1,1,500,0,0,0,0]
await query(1,{frame,fired:1})
assert.deepEqual((await query(0,{frame,hits:10})).peer.frame,frame)
await query(0,{leave:true})
const end=await query(1,{frame})
assert.equal(end.peer.hits,10);assert.equal(end.peer.departed,1)
await query(1,{leave:true})
console.log('PASS: join, full room, pose, victory and disconnect',room)
