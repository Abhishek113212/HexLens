function readBoard({data,width:w,height:h},meta={}){
 const mask=new Uint8Array(w*h), queue=new Int32Array(w*h), cells=[]
 for(let i=0;i<mask.length;i++){
  const r=data[4*i],g=data[4*i+1],b=data[4*i+2]
  mask[i]=r>180&&g<115&&b>90&&b<190?1:g>190&&r>120&&r<215&&b<155?2:
    r>=19&&r<=28&&Math.abs(g-r)<4&&Math.abs(b-r)<4?3:0
 }
 function add(i,t){if(mask[i]===t){mask[i]=0;queue[end++]=i}}
 let end
 for(let i=0;i<mask.length;i++){
  const t=mask[i]; if(!t)continue
  end=0;add(i,t)
  let l=w,r=0,u=h,d=0
  for(let k=0;k<end;k++){
   const j=queue[k],x=j%w,y=(j-x)/w
   l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y)
   if(x)add(j-1,t);if(x<w-1)add(j+1,t);add(j-w,t);add(j+w,t)
  }
  const a=r-l+1,b=d-u+1
  if(b>=10&&a/b>1.04&&a/b<1.28&&end/a/b>.66&&end/a/b<.84)
   cells.push({x:(l+r)/2,y:(u+d)/2,b})
 }
 // Infer spacing from pairs in the same column, then vote for the grid origin.
 let best=0,grid
 for(const p of cells){
  const col=cells.filter(q=>Math.abs(q.x-p.x)<p.b*.08&&Math.abs(q.b-p.b)<p.b*.2).sort((a,b)=>a.y-b.y)
  if(col.length<5||p!==col[0])continue
  const last=col.at(-1),span=Math.round((last.y-p.y)/(p.b*1.09))
  if(span<4||span>10)continue
  const s=(last.y-p.y)/span,dx=s*Math.sqrt(.75)
  for(let c=0;c<11;c++)for(let row=0;row<=10-span;row++){
   const x=p.x-c*dx,y=p.y-(row+c/2)*s
   if(x<0||x+10*dx>=w||y<0||y+15*s>=h)continue
   let score=0
   for(const q of cells){
    const a=(q.x-x)/dx,j=Math.round(a),b=(q.y-y)/s-j/2
    if(a>-.2&&a<10.2&&b>-.2&&b<10.2&&Math.abs(a-j)<.12&&Math.abs(b-Math.round(b))<.12)score++
   }
   if(score>best){best=score;grid={x,y,s,dx}}
  }
 }
 if(best<75)return null
 const {x,y,s,dx}=grid,board=[]
 for(let i=0;i<121;i++){
  const c=i%11,k=4*(Math.round(x+c*dx)+w*Math.round(y+s*(Math.floor(i/11)+c/2)))
  const r=data[k],g=data[k+1],b=data[k+2]
  // Anti-aliased arrows may cover the exact center of the opening stone.
  if(i===60){
   let hits=0
   for(let j=0;j<12;j++){
    const angle=j*Math.PI/6
    if(color(x+5*dx+.375*s*Math.cos(angle),y+7.5*s+.375*s*Math.sin(angle))===2)hits++
   }
   if(hits>=9){board.push(2);continue}
  }
  if(r>180&&g<115&&b>90)board.push(1)
  else if(g>185&&b<160)board.push(2)
  else if(Math.max(r,g,b)<55)board.push(0)
  else {
   // A cursor preview is smaller and dimmer than a played stone.
   const preview=(r>90&&r<180&&r>g*1.6&&b>g)||(g>90&&g<190&&g>b*1.6&&r>b)
   const delta=4*Math.round(s*.43)
   if(!preview||![-delta,delta].every(off=>Math.max(data[k+off],data[k+off+1],data[k+off+2])<55))return null
   board.push(0)
  }
 }
 // The opening swap glyph can cover the green stone's center.
 if(!board.some(Boolean)){
  for(let i=0;i<121;i++){
   const cx=x+(i%11)*dx,cy=y+s*(Math.floor(i/11)+(i%11)/2)
   let greenRing=0
   for(let j=0;j<12;j++){
    const theta=j*Math.PI/6
    if(color(cx+.375*s*Math.cos(theta),cy+.375*s*Math.sin(theta))===2)greenRing++
   }
   if(greenRing>=9)board[i]=2
  }
 }
 // Read fixed colored edge segments, away from stone centers.
 function color(px,py){
  const k=4*(Math.round(px)+w*Math.round(py))
  const r=data[k],g=data[k+1],b=data[k+2]
  return r>184&&g<110&&b>90&&b<190?1:g>195&&r>120&&r<215&&b<150?2:0
 }
 let pink=0,green=0
 for(let j=0;j<11;j++){
  for(let q=-.045;q<=.046;q+=.015){
   if(color(x-dx/2+s*q,y+s*(j-.25))===1){pink++;break}
  }
  for(let q=-.045;q<=.046;q+=.015){
   if(color(x+j*dx,y+s*(j/2-.5+q))===2){green++;break}
  }
 }
 // Only the opening F6 stone can trigger our swap. Check the dark arrows
 // inside the green stone, independent of the pixel at its exact center.
 if(board[60]===2&&board.filter(Boolean).length===1){
  let dark=0,greenPixels=0
  for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
   const px=x+5*dx+i*s/25,py=y+7.5*s+j*s/25
   const k=4*(Math.round(px)+w*Math.round(py))
   if(Math.max(data[k],data[k+1],data[k+2])<85)dark++
   if(color(px,py)===2)greenPixels++
  }
  meta.flip=dark>=20&&greenPixels>=100
 }
 let dimGreen=0
 const badge=[0,0,0]
 for(let a=-1.15;a<.35;a+=.04)for(let b=16.4;b<17.85;b+=.04){
  const px=x+s*a,py=y+s*b
  if(px>=0&&px<w&&py<h){
   badge[color(px,py)]++
   const k=4*(Math.round(px)+w*Math.round(py))
   if(data[k+1]>44&&data[k+1]>data[k]+7&&data[k+1]>data[k+2]+17)dimGreen++
  }
 }
 Object.assign(meta,{x,y,s,dx,w,h,greenBadge:dimGreen>22&&!badge[1],turn:pink>=6&&green<4?1:green>=6&&pink<4?2:0,
  player:badge[1]>22&&!badge[2]?1:badge[2]>22&&!badge[1]?2:0})
 return board
}





