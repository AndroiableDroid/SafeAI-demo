const el=id=>document.getElementById(id)
const labels=['Error rate','Requests','Spend']
const num=n=>n.toLocaleString('en-US'),fmt=(v,i)=>v==null?'—':[v.toFixed(2)+'%',num(v),'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})][i]
const sum=(a,k)=>a.reduce((s,r)=>s+r[k],0)
function metrics(a){
 const n=sum(a,'requests')
 return [n?100*sum(a,'errors')/n:null,n,a.some(r=>r.cost_usd!=null)?sum(a,'cost_usd'):null]
}
const partial=(a,k)=>a.some(r=>r[k]==null)?'*':''
const unique=(a,k)=>[...new Set(a.map(r=>r[k]))]
function chart(a,dates,metric){
 const points=dates.map(d=>{
 const rows=a.filter(r=>r.date===d),v=metrics(rows)[metric]
 return {v,label:d+' · '+labels[metric]+' '+fmt(v,metric)+(metric===2?partial(rows,'cost_usd'):'')}
 })
 const top=Math.max(...points.map(p=>p.v))*1.1||1
 const x=i=>dates.length===1?530:78+900*i/(dates.length-1),y=v=>200-174*v/top
 let svg=''
 for(let i=0;i<=4;i++){
 const v=top*i/4
 svg+='<path stroke="#e3e9ef" d="M78 '+y(v)+'H978"/><text x="68" text-anchor="end" y="'+(y(v)+4)+'">'+(metric===0?v.toFixed(2)+'%':(metric===2?'$':'')+Intl.NumberFormat('en',{notation:'compact'}).format(v))+'</text>'
 }
 points.forEach(({v},i)=>{
 const X=x(i),Y=y(v)
 if(i%Math.ceil(points.length/7)===0)svg+='<text x="'+X+'" y="226" text-anchor="middle">'+dates[i].slice(5)+'</text>'
 if(v==null)return
 if(i&&points[i-1].v!=null){
 const A=x(i-1),B=y(points[i-1].v)
 svg+='<polygon fill="url(#wash)" points="'+A+',200 '+A+','+B+' '+X+','+Y+' '+X+',200"/><line stroke="#7354da" stroke-width="3" x1="'+A+'" y1="'+B+'" x2="'+X+'" y2="'+Y+'"/>'
 }
 svg+='<circle tabindex="0" data-i="'+i+'" aria-label="'+points[i].label+'" cx="'+X+'" cy="'+Y+'" r="4" fill="#7354da"><title>'+points[i].label+'</title></circle>'
 })
 const plot=el('plot')
 const markup='<svg viewBox="0 0 1010 240" fill="#52667b" font-size="16"><defs><linearGradient id="wash" gradientUnits="userSpaceOnUse" x2="0" y2="200"><stop stop-color="#a78bfa" stop-opacity=".55"/><stop offset="1" stop-color="#a78bfa" stop-opacity=".04"/></linearGradient></defs>'+svg+'</svg>'
 if(plot.dataset.chart!==markup){
  const previous=plot.querySelector('svg')
  plot.innerHTML=markup
  plot.dataset.chart=markup
  const current=plot.firstElementChild
  if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   transitionChart(previous,current)
  }
 }
 el('readout').textContent=points.at(-1).label
 el('plot').onmouseover=el('plot').onfocusin=e=>{if(e.target.dataset.i)el('readout').textContent=points[e.target.dataset.i].label}
}
function transitionChart(previous,current){
 const timing={duration:380,easing:'cubic-bezier(.22,.75,.25,1)'}
 const oldShapes=[...previous.querySelectorAll('circle,line,polygon')]
 const shapes=[...current.querySelectorAll('circle,line,polygon')]
 const sameGeometry=shapes.length===oldShapes.length&&shapes.every((s,i)=>
  s.tagName===oldShapes[i].tagName&&s.getAttribute('cx')===oldShapes[i].getAttribute('cx'))
 if(!sameGeometry){
  // Different point counts or gaps cannot be interpolated reliably.
  const plot=current.parentElement
  plot.style.display='grid'
  plot.style.gridTemplateColumns='minmax(0,1fr)'
  previous.style.gridArea=current.style.gridArea='1 / 1'
  previous.inert=true
  previous.querySelector('linearGradient').id='oldWash'
  previous.querySelectorAll('polygon').forEach(p=>p.setAttribute('fill','url(#oldWash)'))
  plot.append(previous)
  previous.animate([{opacity:1},{opacity:0}],{...timing,fill:'forwards'}).onfinish=()=>previous.remove()
  current.animate([{opacity:0},{opacity:1}],timing)
  return
 }
 current.querySelectorAll('text').forEach(t=>t.animate([{opacity:0},{opacity:1}],timing))
 const changes=[]
 shapes.forEach((shape,i)=>{
  const old=oldShapes[i]
  const attrs={circle:['cy'],line:['y1','y2'],polygon:['points']}[shape.tagName]
  for(const attr of attrs){
   const from=old.getAttribute(attr).split(/[ ,]+/).map(Number)
   const to=shape.getAttribute(attr).split(/[ ,]+/).map(Number)
   changes.push(progress=>shape.setAttribute(attr,to.map((v,j)=>from[j]+(v-from[j])*progress).join(' ')))
  }
 })
 const start=performance.now()
 function frame(now){
  if(!current.isConnected||current.inert)return
  const t=Math.min(1,Math.max(0,(now-start)/timing.duration))
  changes.forEach(update=>update(1-(1-t)**3))
  if(t<1)requestAnimationFrame(frame)
 }
 frame(start)
}
export {chart,metrics,unique,labels,partial,sum,fmt,num}
