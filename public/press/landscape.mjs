// Procedural print generator. All units below use the width of a 9:16 portrait.
export const palettes = [
  // sky, low sky, light, far ridge, near ridge, lake, highlight, paper
  ["181539","a64562","ff8654","eb6245","4b2851","191a39","ffb168","fff4d6"],
  ["0b2249","5048a5","ff9c95","a473c3","313479","151549","91d9fb","fff2dc"],
  ["062535","286460","f5b452","78a884","16535a","0b2744","aef5c3","fff1cf"]
];
const PI=Math.PI;
const TAU=PI*2;
const sat=v=>Math.max(0,Math.min(v,1));
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const smooth=t=>t*t*(3-2*t);
const ease=(a,b,t)=>smooth(sat((t-a)/(b-a)));
const rgb=str=>[0,2,4].map(i=>parseInt(str.slice(i,i+2),16));

function randomFor(seed){
  let s=seed|0;
  return ()=>{
    s=Math.imul(s,1664525)+1013904223|0;
    return (s>>>0)/4294967296;
  };
}
function noiseFor(rng) {
  const grid=new Float32Array(256*256);
  for(let i=0;i<grid.length;i++)grid[i]=rng()-.5;
  function noise(x,y){
    const X=Math.floor(x),Y=Math.floor(y);
    const fx=smooth(x-X),fy=smooth(y-Y);
    const a=X&255,b=(X+1)&255,c=(Y&255)*256,d=((Y+1)&255)*256;
    return lerp(lerp(grid[c+a],grid[c+b],fx),lerp(grid[d+a],grid[d+b],fx),fy);
  }
  function clouds(x,y){
    return noise(x,y)+.48*noise(x*2.3,y*2.3)+.24*noise(x*4.65,y*4.65)+
      .12*noise(x*9.3,y*9.3)+.061*noise(x*19.2,y*19.2)+.03*noise(x*40,y*40);
  }
  return {noise,clouds};
}

export function landscape(seed,palette,width,height){
  const rng=randomFor(seed);
  const {noise,clouds}=noiseFor(rng);
  const [sky,glow,light,far,near,sea,glint,paper]=palettes[palette].map(rgb);
  const horizon=1.095;
  const moonX=.43+rng()*.14,moonY=.603+rng()*.078;
  const moonR=.167+rng()*.048;
  const angle=(rng()-.5)*.84;
  const sn=Math.sin(angle),cs=Math.cos(angle);
  const asX=.42+.16*rng();
  const asY=.92+rng()*.025;
  const facing=asX>.5?-1:1;
  const starMap=new Map();
  const whiteStars=5+Math.floor(rng()*5);
  for(let i=0;i<whiteStars;i++){
    const x=.05+.9*rng(),y=.16+.47*rng();
    const r=.013+.026*rng();
    for(let row=Math.floor((y-r)*width);row<(y+r)*width;row++){
      if(!starMap.has(row))starMap.set(row,[]);
      starMap.get(row).push({x,y,r});
    }
  }
  const hills=Array.from({length:6},(_,layer)=>{
    const altitude=new Float32Array(width);
    const shade=blend(far,near,(layer/5)**.85);
    const offset=rng()*1000;
    for(let col=0;col<width;col++){
      const x=col/width;
      const side=layer%2===0?x:1-x;
      altitude[col]=.79+layer*.057+Math.sin(x*4+offset)*.028+
        Math.cos((x-.5)*4)*.078-side*.11+clouds(x*4+offset,layer*14)*.175;
    }
    return {altitude,shade};
  });

  function sprite(x,y){
    const dx=x-asX,dy=y-asY;
    const u=(cs*dx-sn*dy)*facing;
    const v=sn*dx+cs*dy;
    const w=.095;
    if(v<-.11||v>.123||Math.abs(u)>.13)return null;
    const xx=u-.21*Math.max(0,v);
    const d=v<0?Math.hypot(u,v)-w:Math.max(Math.abs(xx)-w,v-.099+.01*Math.cos(xx*PI*3/w));
    if (d>0)return null;
    // Capsule-shaped eyes and a little curved smile.
    const eye=(ax)=>Math.hypot(u-ax,Math.max(0,Math.abs(v-.001)-.012));
    if(eye(-.019)<.0105||eye(.043)<.0105)return sky;
    if(Math.abs(u-.012)<.014&&Math.abs(v-.039+32*(u-.012)**2)<.0033)return sky;
    return blend(paper,glint,.4*ease(.02,.125,v-u*.46));
  }

  function sample(x,y,col,stars){
    const dx=x-moonX,dy=y-moonY;
    const d=Math.sqrt(dx*dx+dy*dy);
    if(y<horizon) {
      const ghost=sprite(x,y);
      if(ghost)return ghost;
      const haze=clouds(x*3+noise(2*x,y*5)*.35,y*5+noise(x*3,y*3));
      const altitude=sat(y/horizon+.09*haze);
      let colour=blend(sky,glow,ease(.07,.77,altitude));
      colour=blend(colour,light,.98*ease(.35,.84,altitude));
      const belt=y*29+2.1*Math.sin(6*x+angle)+haze*2.95;
      const cirrus=clouds(3.1*x+20,belt);
      colour=blend(colour,glint,.31*ease(.22,.72,cirrus)*ease(.08,.67,altitude));
      if(d<moonR){
        colour=blend(paper,glint,ease(-moonR,moonR*1.2,dy));
      }else{
        colour=blend(colour,glint,.64*Math.exp((moonR-d)*8.9));
        if(d>moonR+.035 && d<moonR+.037)colour=blend(colour,paper,.51);
        if(y<.78){
          const sx=x*82,sy=y*82;
          const k=gridHash(Math.floor(sx),Math.floor(sy),seed);
          if(k>.963){
            const radius=.022+.073*(k-.963)*27;
            if((sx%1-.5)**2+(sy%1-.5)**2<radius*radius)colour=blend(colour,paper,.85);
          }
          if(stars)for(const star of stars) {
            const ax=Math.abs((x-star.x)/star.r),ay=Math.abs((y-star.y)/star.r);
            if(ax<.54&&ay<1&&Math.sqrt(1.78*ax)+Math.sqrt(ay)<1)colour=paper;
          }
        }
      }
      if(y>.39){
        for(let i=0;i<hills.length;i++){
          const {altitude,shade}=hills[i];
          const distance=y-altitude[col];
          if(distance<0) continue;
          const ridge=distance+.035*noise(x*34,y*57)+.01*noise(x*87,y*84);
          const lightness=.19*ease(.01,.14,ridge)+Math.max(0,noise(x*11,y*16))*.09;
          colour=blend(shade,light,lightness);
          if(Math.abs(altitude[col]-y)<.001)colour=blend(shade,glint,.3);
        }
      }
      if(y>horizon-.003)colour=near;
      return colour;
    }
    const t=(y-horizon)*1.45;
    const strip=noise(x*4,y*270)+.35*noise(x*11,y*600);
    const surfaceY=y*31+strip*2+noise(7*x,y*57)*3.2;
    const water=clouds(x*5,surfaceY);
    let colour=blend(near,sea,sat(t*1.57+water*.31));
    colour=blend(colour,far,Math.max(0,.29-t*.37+water*.31));
    const reflection=((x-moonX)-water*(.09+.31*t));
    const shine=(.91-t*.58)*Math.exp(-Math.abs(reflection)*5.5);
    colour=blend(colour,light,shine*ease(-.36,.27,strip));
    if(water+.8*strip> .39+Math.abs(reflection)*.63){
      colour=blend(colour,glint,ease(.78,0,t)*.6+.1);
    }
    if(Math.abs(reflection)<(.095+.14*t)*Math.max(.1,water+.8) && strip>.025){
      colour=blend(colour,paper,.83*(1-t*.94));
    }
    if(y>1.57+.2*Math.cos(x*4-2.3)+water*.078+t*.086)colour=sea;
    return colour;
  }
  return function rows(first,count) {
    const out=new Uint8ClampedArray(width*count*4);
    for(let row=first;row<first+count;row++){
      const v=(row+.5)/width;
      const stars=starMap.get(row);
      for(let col=0;col<width;col++){
        const u=(col+.5)/width;
        const offset=((row-first)*width+col)*4;
        const [r,g,b]=sample(u,v,col,stars);
        const grain=(rng()+rng()+rng()-1.5)*31;
        out[offset]=r+grain;
        out[offset+1]=g+grain;
        out[offset+2]=b+grain;
        out[offset+3]=255;
      }
    }
    return out;
  };
}

function gridHash(x,y,seed) {
  let h=Math.imul(x,15382881)^Math.imul(y,16528137)^seed;
  h=Math.imul(h^(h>>>15),0x21f0aaad);
  return ((h^(h>>>16))>>>0)/4294967296;
}
