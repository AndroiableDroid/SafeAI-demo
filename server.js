const http=require('node:http'), fs=require('node:fs')
function clean(input){
 const seen=new Set(),rows=[]
 for(const raw of input){
  const r={...raw,service:raw.service.trim().toLowerCase()}
  const key=JSON.stringify(r)
  if(seen.has(key))continue
  seen.add(key)
  if(r.cost_usd<0)r.cost_usd=null
  rows.push(r)
 }
 return rows.sort((a,b)=>a.date.localeCompare(b.date))
}
const rows=clean(require('./service-usage.json'))
const server=http.createServer((req,res)=>{
 const url=req.url.split('?')[0]
 const path=url==='/inspection'?'/':url
 if(path==='/api/usage'){
  res.setHeader('Content-Type','application/json')
  return res.end(JSON.stringify(rows))
 }
 if(path!=='/'&&path!=='/app.js'&&path!=='/app.css'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',path==='/'?'text/html; charset=utf-8':path==='/app.css'?'text/css':'text/javascript; charset=utf-8')
 res.end(fs.readFileSync(__dirname+(path==='/'?'/index.html':path)))
})
if(require.main===module)server.listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
module.exports={clean,server}
