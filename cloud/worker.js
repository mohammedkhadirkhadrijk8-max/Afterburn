const reply=(d,status=200)=>Response.json(d,{status,headers:{'Cache-Control':'no-store'}})
async function match(request,db){
  if(request.method!=='POST'||!request.headers.get('Content-Type')?.startsWith('application/json')||+(request.headers.get('Content-Length')||0)>2048)return reply({},400)
  const d=await request.json().catch(()=>null)
  if(!d||typeof d.room!=='string'||!/^[A-Z0-9]{1,8}$/.test(d.room)||typeof d.token!=='string'||!/^[a-f0-9-]{36}$/.test(d.token))return reply({},400)
  const {room,token,frame,hits=0,fired=0}=d
  const now=Date.now(),cutoff=now-24000
  const q=(sql,...args)=>db.prepare(sql).bind(...args)
  if(d.leave){
    await q('UPDATE pilots SET departed=1 WHERE room=? AND token=?',room,token).run()
    return reply({})
  }
  if(frame!==undefined&&(!Array.isArray(frame)||frame.length!==14||!frame.every(x=>Number.isFinite(x)&&Math.abs(x)<100000)))return reply({},400)
  if(!Number.isInteger(hits)||hits<0||hits>10||!Number.isSafeInteger(fired)||fired<0)return reply({},400)
  const batch=[]
  if(d.join){
    batch.push(q('DELETE FROM pilots WHERE seen<?',cutoff),
      q('DELETE FROM pilots WHERE room=? AND departed=1',room),
      q(`INSERT OR IGNORE INTO pilots (room,seat,token,seen)
        SELECT ?,CASE WHEN EXISTS(SELECT 1 FROM pilots WHERE room=? AND seat=0) THEN 1 ELSE 0 END,?,?
        WHERE NOT EXISTS(SELECT 1 FROM pilots WHERE room=? AND token=?)`,room,room,token,now,room,token))
  }
  batch.push(q('UPDATE pilots SET seen=?,frame=?,hits=?,fired=?,crashed=? WHERE room=? AND token=? AND departed=0',
    now,JSON.stringify(frame||null),hits,fired,d.crashed?1:0,room,token),
    q('SELECT * FROM pilots WHERE room=? AND seen>=?',room,cutoff))
  const rows=(await db.batch(batch)).at(-1).results
  const me=rows.find(p=>p.token===token)
  if(!me)return reply({},409)
  const other=rows.find(p=>p.seat!==me.seat)
  const peer=other?{frame:JSON.parse(other.frame),hits:other.hits,fired:other.fired,crashed:other.crashed,departed:other.departed}:null
  return reply({seat:me.seat,peer})
}
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname
    if(path==='/match')return match(request,env.DB)
    if(path==='/healthz')return reply({ready:true})
    return env.ASSETS.fetch(request)
  }
}
