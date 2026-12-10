import Inspection from './inspection'
import React,{useState,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Activity,ArrowRight,TriangleAlert,Layers,Search,RotateCcw,DollarSign,ChartNoAxesCombined,Database,TrendingUp} from 'lucide-react'
import {Card} from './ui/card'
import {Button} from './ui/button'
import {Badge} from './ui/badge'
import {Input} from './ui/input'
import {NativeSelect,NativeSelectOption} from './ui/native-select'
import {Table,TableHeader,TableBody,TableRow,TableHead,TableCell} from './ui/table'
import {chart,metrics,unique,labels,partial,sum,fmt,num} from './chart'
const colors=['#7354da','#0284ad','#0b9674']
function Spark({values,i}){
 const valid=values.filter(v=>v!=null),lo=Math.min(...valid),span=Math.max(...valid)-lo||1
 return <svg aria-hidden="true" className="w-24 shrink-0" viewBox="0 0 104 42"><path fill="none" stroke={colors[i]} strokeWidth="2" strokeLinejoin="round" d={values.map((v,j)=>v==null?'':(values[j-1]==null?'M':'L')+(2+100*j/Math.max(1,values.length-1))+' '+(38-33*(v-lo)/span)).join(' ')}/></svg>
}
function Dashboard({data}){
 const min=data[0].date,max=data.at(-1).date
 const [service,S]=useState(''),[start,A]=useState(min),[end,B]=useState(max),[query,Q]=useState(''),[metric,M]=useState(0)
 const select=s=>{S(s);Q('');window.scrollTo(0,0)}
 const rows=data.filter(r=>(!service||service===r.service)&&r.date>=start&&r.date<=end)
 const dates=unique(rows,'date'),daily=dates.map(d=>metrics(rows.filter(r=>r.date===d)))
 const groups=unique(rows,'service').map(s=>rows.filter(r=>r.service===s)).sort((a,b)=>metrics(b)[0]-metrics(a)[0])
 const visible=groups.filter(g=>(g[0].service+' '+g[0].region).includes(query.trim().toLowerCase()))
 const watch=dates.length<14?null:groups.map(g=>{
 const before=metrics(g.slice(-14,-7))[0],after=metrics(g.slice(-7))[0]
 return {name:g[0].service,before,after,delta:after-before}
 }).filter(w=>w.delta>0).sort((a,b)=>b.delta-a.delta)[0]
 useLayoutEffect(()=>{if(rows.length)chart(rows,dates,metric)},[service,start,end,metric])
 return <><header className="border-b bg-white"><nav className="max-w-7xl mx-auto px-5 flex items-center gap-3 h-16"><Activity className="bg-violet-600 text-white rounded-lg p-1.5 size-9"/><strong className="text-xl tracking-tight">Relay</strong><span className="ml-3 border-l pl-5 text-zinc-500 hidden sm:block">Operations</span><a className="ml-auto text-violet-700 font-medium" href="/inspection">Inspection demo ↗</a><Badge variant="outline" className="hidden sm:flex gap-2"><Database size={14}/> October 2026 snapshot</Badge></nav></header>
 <main className="max-w-7xl mx-auto px-5 py-8 space-y-5">
 <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-semibold tracking-tight">Service overview</h1><p className="text-muted-foreground mt-1">Traffic, reliability and spend across your services.</p></div>
 <div className="flex items-center flex-wrap gap-2"><NativeSelect aria-label="Service" className="bg-white" value={service} onChange={e=>S(e.target.value)}><NativeSelectOption value="">All services</NativeSelectOption>{unique(data,'service').sort().map(s=><NativeSelectOption key={s}>{s}</NativeSelectOption>)}</NativeSelect>
 {[[start,A,'From'],[end,B,'To']].map(([v,set,label])=><Input key={label} aria-label={label} title={label} className="w-auto bg-white" type="date" min={min} max={max} value={v} onChange={e=>set(e.target.value)}/>)}
 <Button variant="outline" size="icon" aria-label="Reset filters" title="Reset filters" onClick={()=>{select('');A(min);B(max);M(0)}}><RotateCcw/></Button></div></div>
 {!rows.length?<Card>No matching dates. Adjust the range or reset filters.</Card>:<>
 <div className="grid md:grid-cols-3 gap-4">{metrics(rows).map((v,i)=>{
 const Icon=[TriangleAlert,Layers,DollarSign][i]
 return <Card key={i}><div className="flex items-center gap-2 font-medium"><Icon size={18} color={colors[i]}/>{['Error rate','Total requests','Total spend'][i]}</div><div className="flex flex-wrap items-center justify-between gap-1"><strong className="text-3xl tracking-tight font-semibold">{fmt(v,i)}</strong><Spark i={i} values={daily.map(d=>d[i])}/></div><small className="text-muted-foreground">{[num(sum(rows,'errors'))+' failed requests',dates.length+' days · '+groups.length+' service'+(groups.length===1?'':'s'),partial(rows,'cost_usd')?'USD · Partial total, see data notes':'USD'][i]}</small></Card>
 })}</div>
 <div className="grid lg:grid-cols-[minmax(0,2.5fr)_minmax(285px,1fr)] gap-4"><Card><div className="flex flex-wrap items-center justify-between gap-2"><h2>Daily trend</h2><div className="bg-muted rounded-lg p-1">{labels.map((l,i)=><Button key={l} size="sm" variant="ghost" aria-pressed={metric===i} className={metric===i?'bg-white shadow-sm':'text-muted-foreground'} onClick={()=>M(i)}>{l}</Button>)}</div></div><div id="plot"/><div id="readout"/></Card>
 <Card><div className="flex items-center gap-2"><TrendingUp size={19}/><h2>Weekly watch</h2></div>{watch?<><Badge className="bg-amber-50 text-amber-800 border-amber-200">Largest error rate increase</Badge><strong className="text-xl">{watch.name}</strong><div className="flex items-center gap-3 text-2xl font-semibold"><span className="text-zinc-500">{fmt(watch.before,0)}</span><ArrowRight size={19}/>{fmt(watch.after,0)}</div><p className="text-muted-foreground">Up {watch.delta.toFixed(2)} percentage points in the last 7 selected days compared with the previous 7.</p><Button className="mt-auto" onClick={()=>{select(watch.name);M(0);A(dates.at(-14))}}>Inspect last 14 days <ArrowRight/></Button></>:<p>{dates.length<14?'Select at least 14 days to compare weeks.':'No service had a higher weekly error rate.'}</p>}</Card></div>
 <Card><div className="flex flex-wrap justify-between items-center gap-3"><div><h2>Service breakdown <Badge variant="secondary">{visible.length}</Badge></h2><p className="text-muted-foreground">Ranked by error rate</p></div><label className="relative"><Search className="absolute left-3 top-2.5 text-zinc-500" size={16}/><Input type="search" className="pl-9" aria-label="Search services or regions" placeholder="Search services or regions" value={query} onChange={e=>Q(e.target.value)}/></label></div>
 <Table><TableHeader><TableRow className="bg-muted/60">{['Service','Region','Requests','Errors','Error rate','Peak daily p95','Spend'].map((l,i)=><TableHead key={l} className={i>1?'text-right':'text-left'}>{l}</TableHead>)}</TableRow></TableHeader><TableBody>{visible.map(g=>{
 const r=g[0],[rate,n,c]=metrics(g),p=g.map(x=>x.p95_ms).filter(x=>x!=null)
 return <TableRow key={r.service} className="text-right"><TableCell className="text-left"><Button variant="link" className="px-0" onClick={()=>select(r.service)}><ChartNoAxesCombined className="text-violet-600"/>{r.service}</Button></TableCell><TableCell className="text-left text-muted-foreground">{r.region}</TableCell><TableCell>{num(n)}</TableCell><TableCell>{num(sum(g,'errors'))}</TableCell><TableCell><Badge variant="secondary">{fmt(rate,0)}</Badge></TableCell><TableCell>{p.length?Math.max(...p)+' ms':'—'}{partial(g,'p95_ms')}</TableCell><TableCell>{fmt(c,2)}{partial(g,'cost_usd')}</TableCell></TableRow>
 })}</TableBody></Table>{!visible.length&&'No matching services.'}</Card></>}
 <details className="text-muted-foreground"><summary>Data notes and calculations</summary><p className="mt-2">We normalized payments-api capitalization and removed its duplicate October 12 entry. The October 9 search charge of −$130.28 may be a credit and is excluded pending verification. Missing latency readings for media-resize on October 5 and auth-api on October 15 are skipped. * marks partial coverage. Peak latency is the maximum daily p95. Error rate is total errors divided by total requests.</p></details></main></>
}
const root=createRoot(document.getElementById('root'))
if(location.pathname==='/inspection'){document.title='Inspection follow-up';root.render(<Inspection/>)}else fetch('/api/usage').then(r=>r.json()).then(data=>root.render(<Dashboard data={data}/>)).catch(()=>root.render('Unable to load usage. Reload to retry.'))
