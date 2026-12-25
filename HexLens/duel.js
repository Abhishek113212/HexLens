// Match the controls on every result card, regardless of the title. Look for the
// New Hex Duel button beside Rematch, or centered at full width after an abort.
function duelButton({width:w,height:h,data}){
 function accent(x,y){
  const i=4*(y*w+x)
  return (data[i]>190&&data[i+1]<100&&data[i+2]<105)||data[i]>115&&data[i]<212&&data[i+1]>188&&data[i+2]<153&&data[i+1]>data[i]+39
 }
 for(let y=h-1;y>h*.48;y-=3){
  let run=0
  for(let x=0;x<=w;x++){
   if(x<w&&accent(x,y)){run++;continue}
   const n=run;run=0
   if(n<Math.max(100,w*.06)||n>w*.7)continue
   const cx=x-n/2
   const centered=Math.abs(cx-w/2)<.055*n; if(!centered&&Math.abs(cx-w/2-.275*n)>.12*n)continue
   let top=y,bottom=y
   const probe=Math.round(cx-.33*n)
   while(top>0&&accent(probe,top-1))top--
   while(bottom+1<h&&accent(probe,bottom+1))bottom++
   const cy=(top+bottom)/2
   if((bottom-top)/n<(centered ? .08 : .125)||(bottom-top)/n>.19)continue
   const scale=(bottom-top+1)/49
   if(Math.abs(n/scale-(centered?503:324))>(centered?30:23))continue
   function count(a,b,c,d,test){
    let hits=0
    for(let j=Math.max(0,Math.round(cy+b*scale));j<Math.min(h,cy+d*scale);j++)
     for(let i=Math.max(0,Math.round(cx+a*scale));i<Math.min(w,cx+c*scale);i++)
      if(test(i,j))hits++
    return hits/(scale*scale)
   }
   const dark=(i,j)=>Math.max(data[(j*w+i)*4],data[(j*w+i)*4+1])<115
   if(count(-82,-10,-61,10,dark)<25||count(-56,-11,83,11,dark)<150)continue
   if((!centered&&count(-296,-17,-214,17,accent)<65)||count(-85,-11,85,11,dark)<230)continue
   return {x:cx,y:cy,w,h,scale,centered}
  }
 }
 return null
}
async function clickDuel(url,{x,y,w,h,offset=0}){
 const clientX=(x+offset)*innerWidth/w,clientY=y*innerHeight/h
 function hit(){
  if(document.hidden||location.href!==url)return 'page changed'
  if(Math.abs(innerWidth*h/innerHeight-w)>w*.025)return 'viewport changed'
  let node=document.elementFromPoint(clientX,clientY)
  for(let depth=0;node&&depth<10;depth++){
   if(node.closest('input,textarea,select,iframe,[contenteditable=true],[aria-disabled=true],:disabled'))return 'blocked control'
   const child=node.shadowRoot?.elementFromPoint?.(clientX,clientY)
   if(!child||child===node)break
   node=child
  }
  if(!node||['HTML','BODY'].includes(node.tagName))return 'no target'
  // Some game renderers expose only a drawing surface or transparent event layer.
  // The full result card was verified on two frames before this function ran.
  const button=node.closest('button,[role=button],a')
  const label=[button?.innerText,button?.getAttribute?.('aria-label'),node.innerText,node.getAttribute?.('aria-label')]
   .filter(Boolean).join(' ').replace(/[^a-z]/gi,'').toLowerCase()
  if(label.includes('rematch')&&!label.includes('newhexduel'))return 'rematch blocked'
  if(button&&label&&!label.includes('newhexduel'))return 'different button'
  if(button?.tagName==='A'&&!label.includes('newhexduel'))return 'different link'
  return node
 }
 for(const type of ['pointermove','mousemove','pointerdown','mousedown','pointerup','mouseup','click']){
  if(location.href!==url)return true
  const target=hit()
  if(typeof target==='string')return target
  const E=type.startsWith('pointer')?PointerEvent:MouseEvent
  target.dispatchEvent(new E(type,{view:window,clientX,clientY,button:0,buttons:type.endsWith('down')?1:0,
   bubbles:true,composed:true,cancelable:true,pointerId:1,pointerType:'mouse',isPrimary:true,detail:1}))
  if(type==='mousemove'||type==='mousedown')await new Promise(resolve=>setTimeout(resolve,40))
 }
 return true
}
async function handleResult(frame){
 const a=match
 if(!a||frameTab?.id!==a.id||video.srcObject)return false
 const url=frameTab.url,u=new URL(url),old=new URL(a.url)
 const same=u.origin===old.origin&&u.pathname===old.pathname
 const result=same&&u.searchParams.get('phase')==='result'
 if(!result&&!a.queued)return false
 const enabled=el('nextDuel').checked
 if(!enabled){stopPlay('Game finished');return true}
 if(a.queued){
  // A match may end before any playing frame reaches the panel.
  if(!same&&isResult(url)&&duelButton(frame)?.centered){
   match={id:a.id,url,side,previous:null,pending:null}
   el('playInfo').textContent='Aborted duel · checking New Hex Duel'
   return true
  }
  if(!same&&playing(url)){
   match={id:a.id,url,side,previous:null,pending:null,loading:Date.now()}
   el('playInfo').textContent='New duel · checking your color'
   return false
  }
  if(!result){a.departed=true;return true}
  const visible=duelButton(frame)
  if(!visible){a.departed=true;return true}
  if(!a.departed&&Date.now()-a.queued>4500){
   if(a.attempts>=3){statusLine.textContent='New Hex Duel still visible after three attempts';return true}
   a.queued=null;a.point=null
   el('playInfo').textContent='Rechecking New Hex Duel…'
  }
  return true
 }
 valid=false;key='';choice=null;worker?.terminate()
 el('move').textContent='—';el('reason').textContent='Game finished'
 statusLine.textContent='Looking for New Hex Duel…'
 a.resultAt??=Date.now()
 const point=duelButton(frame)
 if(!point){
  a.point=null
  if(Date.now()-a.resultAt>6000)el('playInfo').textContent='Waiting for the result buttons…'
  return true
 }
 if(!a.point||a.point.centered!==point.centered||Math.hypot(point.x-a.point.x,point.y-a.point.y)>3){a.point=point;return true}
 a.attempts=(a.attempts||0)+1
 // Alternate between the label and clear space inside the same wide button.
 point.offset=[0,109,-110][a.attempts-1]*(point.scale||1)
 a.queued=Date.now()
 statusLine.textContent='Waiting for new duel'
 el('playInfo').textContent='Starting New Hex Duel…'
 const [r]=await chrome.scripting.executeScript({target:{tabId:a.id},func:clickDuel,args:[url,point]})
 if(match===a&&r?.result!==true){
  el('playInfo').textContent='New Hex Duel · '+(r?.result||'target not ready')
  if(a.attempts<3){a.queued=null;a.point=null}
  else statusLine.textContent='Could not activate New Hex Duel'
 }
 return true
}





