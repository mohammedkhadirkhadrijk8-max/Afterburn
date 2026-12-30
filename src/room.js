// One outstanding state exchange at a time. Keep only the freshest pose during a slow round trip.
export class CloudRoom {
  constructor(room){
    this.room=room
    this.token=crypto.randomUUID()
    this.readyState=0
    this.hits=this.fired=this.seenFire=0
    this.leave=()=>this.close()
    window.addEventListener('pagehide',this.leave,{once:true})
    queueMicrotask(()=>{this.readyState=1;this.onopen?.()})
  }
  hit(){this.hits=Math.min(10,this.hits+1)}
  send(raw){
    const d=JSON.parse(raw)
    if(d.jet)return this.sync()
    this.frame=d.state
    if(d.fire)this.fired++
    if(d.crash)this.crashed=true
  }
  emit(d){this.onmessage?.({data:JSON.stringify(d)})}
  async sync(){
    if(this.readyState!==1)return
    try{
      const {room,token,frame,hits,fired,crashed}=this
      const response=await fetch('/match',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({room,token,frame,hits,fired,crashed,join:!this.joined}),signal:AbortSignal.timeout(8000)})
      if(this.readyState!==1)return
      if(response.status===409)return this.onclose?.({code:4001})
      if(!response.ok)throw Error('Room unavailable')
      const d=await response.json()
      this.joined=true;this.failures=0
      if(d.peer){
        if(!this.started){this.started=true;this.emit({start:true,slot:d.seat,jet:'F/A-18'})}
        const peer=d.peer
        const hp=crashed?0:100-peer.hits*10,target=peer.crashed?0:100-hits*10
        this.emit({state:peer.frame,fire:peer.fired>this.seenFire,hp,target})
        this.seenFire=peer.fired
        if(!hp||!target)return this.emit({end:hp?'Victory':'Aircraft lost'})
        if(peer.departed)return this.emit({end:'Pilot disconnected'})
      }else if(this.started)return this.emit({end:'Pilot disconnected'})
    }catch{
      this.failures=(this.failures||0)+1
      if(this.failures>=4)return this.onclose?.({code:1006})
    }
    if(this.readyState===1)this.timer=setTimeout(()=>this.sync(),this.failures?750:this.started?60:950)
  }
  close(){
    clearTimeout(this.timer);this.readyState=3
    window.removeEventListener('pagehide',this.leave)
    navigator.sendBeacon('/match',new Blob([JSON.stringify({room:this.room,token:this.token,leave:true})],{type:'application/json'}))
  }
}
