import {test} from "node:test";
import assert from "node:assert/strict";
import {landscape,palettes} from "../public/press/landscape.mjs";

const width=54,height=96;
const print=(seed,palette)=>landscape(seed,palette,width,height)(0,height);

test("each palette creates a full opaque RGBA print",()=>{
 for(const palette of palettes.keys()){
  const pixels=print(23,palette);
  assert.ok(pixels instanceof Uint8ClampedArray);
  assert.equal(pixels.length,width*height*4);
  for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],255);
 }
});
test("a given print is repeatable and changing either input changes the artwork",()=>{
 const first=print(23,0);
 assert.deepEqual(first,print(23,0));
 assert.notDeepEqual(first,print(24,0));
 for(let p=1;p<palettes.length;p++)assert.notDeepEqual(first,print(23,p));
});
test("the worker emits each row once, even for a final strip shorter than 32 pixels",async()=>{
 const strips=[];
 const worker={postMessage:({start,end,pixels})=>strips.push([start,end,pixels.length])};
 globalThis.self=worker;
 try {
  await import("../public/press/render.mjs");
  worker.onmessage({data:{seed:1,palette:2,width,height:105}});
  assert.deepEqual(strips,[[73,105,32*width*4],[41,73,32*width*4],[9,41,32*width*4],[0,9,9*width*4]]);
 } finally {delete globalThis.self}
});
