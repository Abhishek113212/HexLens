// Keep Auto Play armed during an interruption, but invalidate all old decisions.
function pauseForBoard(reason){
 if(!match)return
 match.sync={stamp:null,frames:0}
 choice=null;receive=null
 unavailable(reason)
 el('playInfo').textContent='Auto Play paused · waiting to reconnect'
}
function synchronized(next,m){
 const a=match
 if(!a)return true
 if(frameTab?.id!==a.id){stopPlay('Stopped · tab changed');return false}
 const url=new URL(frameTab.url),old=new URL(a.url)
 if(url.origin!==old.origin||url.pathname!==old.pathname){
  stopPlay('Stopped · game changed');return false
 }
 if(!playing(frameTab.url)||frameTab.status==='loading'||navigator.onLine===false){
  pauseForBoard('Waiting for Matiks to reconnect…');return false
 }
 if(a.url!==frameTab.url){a.url=frameTab.url;pauseForBoard('Refreshing game…')}
 const changed=a.previous?.some((v,i)=>v&&next[i]!==v)
 if(!a.sync&&(changed||(a.locked&&m.player&&m.player!==a.owner)))pauseForBoard('Rechecking changed board…')
 if(!a.sync)return true
 const green=next.filter(x=>x===2).length,pink=next.filter(x=>x===1).length
 const turn=green===pink?2:green===pink+1?1:0
 const stamp=next.join('')+':'+m.turn+':'+m.player+':'+!!m.flip
 const sync=a.sync
 if(!turn||turn!==m.turn||!m.player){
  sync.frames=0
  el('playInfo').textContent='Waiting for your turn and color badge…'
  return false
 }
 sync.frames=stamp===sync.stamp?sync.frames+1:1
 sync.stamp=stamp
 if(sync.frames<3){
  el('playInfo').textContent='Checking board · '+sync.frames+'/3'
  return false
 }
 const opened=green+pink===1&&(a.opened||a.pending?.count===0)&&!changed
 match={id:a.id,url:a.url,side:m.player,owner:m.player,opened,previous:null,pending:null,retry:a.retry}
 valid=false
 select(m.player,true)
 el('playInfo').textContent='Board restored · calculating move'
 return true
}
function retryAfterInterruption(a){
 if(match!==a)return
 const stamp=board.join('')+side
 if(a.retry===stamp){stopPlay('Stopped · move still unconfirmed');return}
 a.retry=stamp
 pauseForBoard('Move unconfirmed · rechecking connection…')
}
