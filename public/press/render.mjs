import { landscape } from "./landscape.mjs";

// Feed rows from the bottom. The newest strip slides out from under the print head.
self.onmessage=({data:{width,height,seed,palette}})=>{
  const rows=landscape(seed,palette,width,height);
  let end=height;
  while(end>0){
    const start=Math.max(end-32,0);
    const pixels=rows(start,end-start);
    self.postMessage({start,end,pixels},[pixels.buffer]);
    end=start;
  }
};
