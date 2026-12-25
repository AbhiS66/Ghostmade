import {test} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";

// This suite only ever posts to the development server on this machine.
const port=Number(process.env.PORT??5173);
assert.ok(Number.isInteger(port)&&port>0&&port<=65535);
const origin="http://127.0.0.1:"+port;
const endpoint=new URL("/api/briefs",origin);

const fixture=()=>({
 id:randomUUID(),email:"test-"+randomUUID()+"@example.com",
 project:"Local QA. A menu for a neighbourhood bakery.",plan:"website",
 example:"croissant",extras:["particles","explode"],fax:"",
});
async function send(data,headers={}){
 const result=await fetch(endpoint,{
   method:"POST",redirect:"manual", headers:{origin,"content-type":"application/json",...headers},
   body:typeof data==="string"?data:JSON.stringify(data)
 });
 // The dev server can reject an origin before the JSON route runs.
 if(result.status===403&&!result.headers.get("content-type")?.includes("json")){
   assert.equal((await result.text()).trim(),"Forbidden");
   return result.status;
 }
 const reply=await result.json();
 assert.equal(reply.ok,result.ok);
 assert.deepEqual(Object.keys(reply).filter(key=>!["ok","message"].includes(key)),[]);
 assert.equal(result.headers.get("Cache-Control"),"no-store");
 return result.status;
}

test("only accepts same-site, well formed project briefs",async()=>{
 const data=fixture();
 assert.equal(await send(data,{origin:"https://outside.example"}),403);
 assert.equal(await send(data,{"content-type":"text/plain"}),415);
 assert.equal(await send("{{"),400);
 assert.equal(await send("a".repeat(16001)),413);
 const invalid=[{id:"invalid"},{email:"name@"},{plan:"annual"},{project:"x "},
   {project:"w".repeat(2001)},{extras:["unknown"]},{example:"missing"},{stylePick:"missing"},{fax:"spam"},
   {extras:["particles","particles"]},{capHours:5},{plan:"custom",capHours:0},
   {plan:"custom",capHours:81},{plan:"custom",capHours:1.5}];
 for (const item of invalid){
   assert.equal(await send({...data,...item}),400,Object.keys(item).join());
 }
});
test("does not expose submissions over GET",async()=>{
 const result=await fetch(endpoint, {redirect:"manual"});
 assert.ok([404,405].includes(result.status),"Unexpected status "+result.status);
});
test("the same brief can be retried, and a changed brief needs a new ID",async()=>{
 const data=fixture();
 assert.equal(await send(data),201);
 assert.equal(await send(data),200);
 assert.equal(await send({...data,project:"A different brief using an existing reference."}),409);
});
test("two simultaneous saves of a custom build receive one creation acknowledgement",async()=>{
 const data={...fixture(),plan:"custom",example:null,capHours:8,stylePick:"arcade",extras:["particles","explode","compare","type","paint","torch","handoff","liquid"]};
 const results=await Promise.all([send(data),send(data)]);
 assert.deepEqual(results.sort(),[200,201]);
 assert.equal(await send({...data,capHours:7}),409);
 assert.equal(await send({...data,stylePick:"pop"}),409);
});
test("rate limit applies to new requests while a duplicate can still be acknowledged",async()=>{
 const data=fixture();
 for(let n=0;n<5;n++)assert.equal(await send({...data,id:n===0?data.id:randomUUID()}),201);
 assert.equal(await send({...data,email:data.email.toUpperCase(),id:randomUUID()}),429);
 assert.equal(await send(data),200);
});
