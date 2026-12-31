// Levo Studio MCP server (Cloudflare Worker + Durable Object)
const cors={'access-control-allow-origin':'*','access-control-allow-methods':'GET,PUT,POST,OPTIONS','access-control-allow-headers':'*'};
const json=(d,status=200)=>new Response(JSON.stringify(d),{status,headers:{...cors,'content-type':'application/json'}});
const vec={type:'array',items:{type:'number'},minItems:3,maxItems:3};
const fields={name:{type:'string'},shape:{enum:['Block','Ball','Cylinder']},pos:vec,size:vec,rot:vec,color:{type:'string',description:'#rrggbb'},anchored:{type:'boolean'},collide:{type:'boolean'},behavior:{enum:['None','Spin','Float','Kill','Bounce','Win']}};
const tool=(name,description,properties={},required=[])=>({name,description,inputSchema:{type:'object',properties,required}});
const tools=[tool('get_place','List every part in the place'),tool('add_parts','Add parts',{parts:{type:'array',items:{type:'object',properties:fields}}},['parts']),tool('update_part','Change one part',{id:{type:'string'},...fields},['id']),tool('delete_part','Delete one part',{id:{type:'string'}},['id'])];
const clean=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>k in fields));
export class Place{
 constructor(state){this.s=state.storage}
 async fetch(req){
  const d=await this.s.get('d')||{ver:0,parts:[]},path=new URL(req.url).pathname;
  const commit=async()=>{d.ver++;await this.s.put('d',d)};
  if(path.startsWith('/sync/')){
   if(req.method!=='PUT')return json(d);
   const b=await req.json();
   if(d.ver>b.ver)return json(d); // an AI changed it first
   d.parts=b.parts;await commit();return json({ver:d.ver});
  }
  if(req.method!=='POST')return new Response(null,{status:405,headers:cors});
  const m=await req.json();if(m.id===undefined)return new Response(null,{status:202,headers:cors});
  const ok=result=>json({jsonrpc:'2.0',id:m.id,result});
  if(m.method==='initialize')return ok({protocolVersion:m.params?.protocolVersion||'2025-03-26',capabilities:{tools:{}},serverInfo:{name:'levo-studio',version:'1.0'}});
  if(m.method==='ping')return ok({});
  if(m.method==='tools/list')return ok({tools});
  if(m.method!=='tools/call')return json({jsonrpc:'2.0',id:m.id,error:{code:-32601,message:'Unknown method'}});
  const {name,arguments:a={}}=m.params;let out='Done';
  if(name==='get_place')out=JSON.stringify(d.parts);
  else if(name==='add_parts'){const n=(a.parts||[]).map(p=>({id:'ai'+crypto.randomUUID().slice(0,8),name:'Part',shape:'Block',pos:[0,2,0],size:[4,2,4],rot:[0,0,0],color:'#a3a7ad',anchored:true,collide:true,behavior:'None',...clean(p)}));d.parts.push(...n);await commit();out='Added '+n.map(p=>p.id).join(', ')}
  else{const p=d.parts.find(p=>p.id===a.id);if(!p)return ok({isError:true,content:[{type:'text',text:'No part with that id'}]});
   if(name==='update_part')Object.assign(p,clean(a));else if(name==='delete_part')d.parts=d.parts.filter(q=>q!==p);else return ok({isError:true,content:[{type:'text',text:'Unknown tool'}]});await commit()}
  return ok({content:[{type:'text',text:out}]});
 }
}
export default{async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 const [,kind,key]=new URL(req.url).pathname.split('/');
 if(!['mcp','sync'].includes(kind)||!key||key.length<30)return new Response('Levo Studio server');
 return env.PLACE.get(env.PLACE.idFromName(key)).fetch(req);
}}
