const {test}=require('node:test'),assert=require('node:assert/strict')
const {clean,server}=require('./server')
test('normalize before deduplication and preserve traffic',()=>{
 const r={service:' Search ',requests:20,cost_usd:-1,p95_ms:null}
 assert.deepEqual(clean([r,{...r,service:'search'}]),[{...r,service:'search',cost_usd:null}])
})
test('serve page and cleaned fixture',async t=>{
 server.listen(0,'127.0.0.1')
 await require('node:events').once(server,'listening')
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port
 for(const path of ['/','/app.js'])assert.equal((await fetch(url+path)).status,200)
 const rows=await (await fetch(url+'/api/usage')).json()
 assert.equal(rows.length,240)
 assert.equal(new Set(rows.map(r=>r.service)).size,8)
 assert.equal(rows.filter(r=>r.cost_usd===null).length,1)
 assert.equal(rows.filter(r=>r.p95_ms===null).length,2)
})
