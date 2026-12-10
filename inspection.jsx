import {Search,Store,ChevronRight,ArrowUpRight} from 'lucide-react'
import React,{useState,useEffect} from 'react'
import {ArrowLeft,ScanLine,Send,MessageCircle,RotateCcw,Inbox,ZoomIn,Sparkles,UserRound,Camera,ShieldCheck} from 'lucide-react'
import {Button} from './ui/button'
import {Card} from './ui/card'
import {Badge} from './ui/badge'
import {Input} from './ui/input'
import {Evidence} from './evidence'
const key='relay.inbox.v2'
const owners=['Unassigned','Priya','Sam','Neha']
const stages=['Needs evidence','Awaiting reply','Human review','Resolved']
const paint=['bg-amber-100 text-amber-950','bg-blue-100 text-blue-900','bg-violet-100 text-violet-900','bg-emerald-100 text-emerald-900']
function draft(x){
 const ask=x.mismatch?'The latest label reads ₹'+x.shown+', but the display brief says ₹'+x.price+'. Could you check the shelf and send a fresh photo after correcting the price?':'Glare hides the '+x.product+' price. Could you photograph the full label from the side, with the price in focus?'
 return 'Hi '+x.contact+', '+ask
}
function seed(){
 return [['18','Arjun','Citrus',149,'Priya','Bengaluru'],['24','Meera','Berry',199,'Unassigned','Pune'],['31','Dev','Mint',129,'Sam','Mumbai']].map(([id,contact,product,price,owner,city])=>{
 const x={id,contact,product,price,owner,city,stage:0,auto:false,history:[],note:'',mismatch:false}
 return {...x,draft:draft(x)}
 })
}
function log(x,who,text,changes={},photo){
 return {...x,...changes,history:[...x.history,{who,text,photo,time:new Date().toLocaleString()}]}
}
function send(x,auto){
 return log(x,auto?'Assistant · automatic':'Priya · approved',x.draft.trim(),{stage:1,due:Date.now()+2500,draft:'',auto})
}
function receive(x){
 const mismatch=x.id==='24'&&!x.history.some(h=>h.photo)
 const shown=mismatch?179:x.price
 return log(x,x.contact,'Here is the shelf label. It reads ₹'+shown+'.',{stage:2,shown,mismatch,due:null,owner:x.owner==='Unassigned'?'Priya':x.owner,auto:mismatch?false:x.auto},shown)
}
function summary(x){
 const replies=x.history.filter(h=>h.photo).length
 const issue=x.mismatch?'The latest photo shows ₹'+x.shown+' against a target of ₹'+x.price+'. Automatic requests are paused.':'The original frame has glare over the '+x.product+' price.'
 return [issue+' Check the draft for '+x.contact+'.','A request went to '+x.contact+'. Waiting for a photo before review.',(x.mismatch?issue:'The latest label appears to match ₹'+x.price+'.')+' '+ (x.owner==='Unassigned'?'A reviewer':x.owner)+' should compare the images and record a decision.', 'Priya closed this check as '+x.result+'. '+x.note][x.stage]+' · '+replies+' replacement photo'+(replies===1?'':'s')
}
function Status({x}){return <Badge className={paint[x.stage]}>{stages[x.stage]}</Badge>}
export default function Inspection(){
 const [items,set]=useState(()=>JSON.parse(localStorage.getItem(key)||'null')||seed())
 const [id,choose]=useState('18'),[zoom,Z]=useState(null),[q,Q]=useState(''),[filter,F]=useState('All')
 const visible=items.filter(x=>(filter==='All'||filter===stages[x.stage])&&('store '+x.id+' '+x.owner+' '+x.contact+' '+x.city+' '+x.product).toLowerCase().includes(q.trim().toLowerCase()))
 const x=visible.find(t=>t.id===id)||visible[0]
 const edit=fn=>set(all=>all.map(t=>t.id===x.id?fn(t):t))
 const patch=change=>edit(t=>({...t,...change}))
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(items))
 const pending=items.filter(t=>t.stage===1)
 if(!pending.length)return
 const timer=setTimeout(()=>set(all=>all.map(t=>t.stage===1&&t.due<=Date.now()?receive(t):t)),Math.max(0,Math.min(...pending.map(t=>t.due))-Date.now()))
 return ()=>clearTimeout(timer)
 },[items])
 function retry(){
 edit(t=>{
 const next=log(t,'Priya · review',t.note.trim()||'Another photo needed.',{stage:0,note:'',draft:draft(t)})
 return next.auto?send(next,true):next
 })
 F('All');choose(x.id)
 }
 function resolve(result){
 edit(t=>{if(t.stage!==2||(result==='passed'&&t.mismatch))return t; const note=t.note.trim()||('Shelf price ₹'+t.shown+' matches the expected ₹'+t.price+'.');return log(t,'Priya · decision',result+' · '+note,{stage:3,result,note,auto:false})})
 choose(x.id);F('All')
 }
 const control='w-full rounded-lg border bg-white p-2'
 return <><header className="inspection-header bg-white"><nav className="max-w-7xl mx-auto px-5 py-4 flex items-center gap-3 flex-wrap"><ScanLine className="bg-violet-600 text-white rounded-lg p-1.5 size-9"/><b className="text-lg">Assure × WAWM</b><Badge variant="secondary">Concept demo</Badge><a href="/" className="ml-auto flex gap-2 items-center"><ArrowLeft size={16}/>Relay</a></nav></header>
 <main className="inspection max-w-7xl mx-auto px-4 py-7 space-y-5"><div className="flex items-center justify-between flex-wrap gap-3"><div><h1 className="text-3xl tracking-tight font-semibold">Inspection inbox</h1><p className="text-muted-foreground mt-1">Follow up with stores and verify shelf prices.</p></div><Button variant="outline" onClick={()=>{if(confirm('Clear the demo inbox and decisions?')){set(seed());choose('18');Q('');F('All')}}}><RotateCcw/>Reset demo</Button></div>
 <div className="queue">{stages.map((s,i)=>{return <button key={s} aria-pressed={filter===s} onClick={()=>F(filter===s?"All":s)} className="counter"><strong>{String(items.filter(t=>t.stage===i).length).padStart(2,"0")}</strong><ArrowUpRight size={18}/><span>{s}</span></button>})}</div><p className="text-xs text-muted-foreground">Reviewing as Priya · Local simulation with illustrated photos and scripted replies. Try Store 24 for a price mismatch.</p>
 <div className="workspace">
 <Card><h2 className="flex items-center gap-2"><Inbox size={19}/>Shared inbox</h2>
 <div className="relative"><Search className="absolute left-3 top-2.5 text-zinc-500" size={16}/><Input className="pl-9" type="search" aria-label="Search inbox" placeholder="Search inbox" value={q} onChange={e=>Q(e.target.value)}/></div>
 <select className={control} aria-label="Filter by status" value={filter} onChange={e=>F(e.target.value)}>{['All',...stages].map(s=><option key={s} value={s}>{s} ({items.filter(t=>s==='All'||stages[t.stage]===s).length})</option>)}</select>
 {visible.map(t=><button key={t.id} aria-pressed={x===t} className={'text-left p-3 rounded-lg border space-y-2 '+(x===t?'bg-violet-50 border-violet-400':'hover:bg-muted')} onClick={()=>choose(t.id)}><div className="flex items-center gap-2"><Store size={17}/><b>Store {t.id}</b><ChevronRight className="ml-auto" size={15}/></div><div>{t.city} · {t.product}</div><div className="text-xs text-muted-foreground">{t.contact} · {t.owner==='Unassigned'?t.owner:'Owner '+t.owner}</div><Status x={t}/></button>)}
 {!visible.length&&'No matches. Try another status or search.'}</Card>
 {x&&<><Card><div className="flex items-center justify-between gap-2 flex-wrap"><h2 className="flex items-center gap-2"><span className="avatar">{x.contact[0]}</span><span>{x.contact}<small className="flex items-center gap-1 text-xs font-normal tracking-normal text-emerald-700"><MessageCircle size={13}/>WhatsApp · Store {x.id}</small></span></h2><Status x={x}/></div>
 <div className="brief p-4 break-words leading-relaxed"><strong className="flex items-center gap-2 text-violet-800"><Sparkles size={17}/>Assistant summary</strong><p className="mt-2">{summary(x)}</p></div>
 <div className="event text-xs text-muted-foreground">Assure flagged an unreadable price · Store {x.id}</div>
 {x.history.map((h,i)=><div key={i} className={'rounded-xl p-3 break-words '+(h.photo?'incoming':'outgoing')}><b>{h.who}</b><p>{h.text}</p>{h.photo&&<button className="attachment" onClick={()=>Z({shown:h.photo})}><Camera size={15}/>View attached photo<ArrowUpRight size={14}/></button>}<div className="text-xs text-muted-foreground mt-1">{h.time}</div></div>)}
 {x.stage<3&&<label className="flex gap-2 items-start border-t pt-4"><input type="checkbox" className="mt-1 accent-violet-600" checked={x.auto} disabled={x.mismatch||(x.stage===0&&!x.draft.trim())} onChange={e=>{const auto=e.target.checked;edit(t=>auto&&t.stage===0?send(t,true):{...t,auto});choose(x.id);F('All')}}/><span><b>Automatic requests</b><small className="block text-muted-foreground">{x.mismatch?'Paused for a price mismatch. Review the next request manually.':'Send the pending draft immediately and skip approval for future requests at this store.'}</small></span></label>}
 {x.stage===0&&<><label htmlFor="draft" className="font-medium">Suggested request to {x.contact}</label><textarea id="draft" rows={4} className={control} value={x.draft} onChange={e=>patch({draft:e.target.value})}/><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>patch({draft:draft(x)})}>Restore draft</Button><Button className="primary-action" disabled={!x.draft.trim()} onClick={()=>{edit(t=>send(t,false));choose(x.id);F('All')}}><Send/>Send demo request</Button></div></>}
 {x.stage===1&&<p role="status" className="flex gap-2"><Camera size={18}/>{x.contact} is sending a simulated photo…</p>}
 {x.stage===2&&<a href="#decision" className="text-violet-700 underline">Review evidence and decide</a>}
 </Card>
 <Card><div><h2 className="flex items-center gap-2"><ScanLine size={20}/>Inspection evidence</h2><p className="mt-1 text-muted-foreground">Store {x.id} · {x.city} · {x.product} 500 ml</p></div>
 <label><span className="flex gap-2 mb-2"><UserRound size={17}/>Assigned reviewer</span><select className={control} value={x.owner} disabled={x.stage===3} onChange={e=>{const owner=e.target.value;edit(t=>log(t,'Assignment',t.owner+' → '+owner,{owner}))}}>{owners.map(o=><option key={o}>{o}</option>)}</select></label>
 <div className="prices"><div>Expected price<strong>₹{x.price}</strong></div><div>Latest reading<strong className={x.mismatch?"text-amber-700":x.shown?"text-emerald-700":"text-zinc-500"}>{x.shown?"₹"+x.shown:"Unreadable"}</strong></div></div><div className={x.shown?"grid grid-cols-2 gap-2":"grid"}>
 {[false,...(x.shown?[true]:[])].map(clear=><button className="preview text-left" key={String(clear)} onClick={()=>Z(clear?{shown:x.shown}:{})}><Evidence item={x} clear={clear}/><span className="flex gap-2 mt-1 items-center text-xs"><ZoomIn size={15}/>{clear?'Latest reply · ₹'+x.shown:'Original inspection · glare'}</span></button>)}
 </div>{x.stage===2&&<div id="decision" className="space-y-3"><h2>Reviewer decision</h2>{x.mismatch&&<p className="discrepancy p-3">Price mismatch. Request a correction or record a failed check.</p>}<p id="decision-help" className="text-sm text-muted-foreground">{x.mismatch?"Verification is unavailable until a new photo shows the expected price.":"Verify directly to record the matching price, or add your own note."} A note is required to mark a check failed.</p><textarea className={control} aria-label="Review note" placeholder="Optional for verification" value={x.note} onChange={e=>patch({note:e.target.value})}/><div className="flex flex-wrap gap-2"><Button className="primary-action" disabled={x.mismatch} aria-describedby="decision-help" onClick={()=>resolve('passed')}><ShieldCheck/>Verify and resolve</Button><Button variant="outline" disabled={!x.note.trim()} onClick={()=>resolve('failed')}>Mark failed</Button><Button className={x.mismatch?"primary-action":""} variant="outline" onClick={retry}>{x.auto?'Send another request':'Request another photo'}</Button></div></div>}
 {x.stage===3&&<p className="bg-muted rounded-lg p-4 break-words"><b>{x.result==='passed'?'Verified':'Failed'} by Priya</b><br/>{x.note}</p>}
 </Card></>}</div>
 {zoom&&x&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onCancel={()=>Z(null)} className="m-auto rounded-xl p-4 w-3xl max-w-[95vw] backdrop:bg-black/60"><Evidence item={{...x,...zoom}} clear={!!zoom.shown}/><Button className="mt-3" onClick={()=>Z(null)}>Close</Button></dialog>}
 </main></>
}
