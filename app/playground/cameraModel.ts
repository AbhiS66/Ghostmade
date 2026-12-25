import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// The five assemblies travel along the same optical axis.
export function constructCamera(renderer:T.WebGLRenderer) {
  const world=new T.Scene();
  const room=new RoomEnvironment();
  const pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(room,.03);
  world.environment=environment.texture;
  world.environmentIntensity=1.17;
  room.dispose();
  pmrem.dispose();

  const key=new T.DirectionalLight(0xfff9f3,1.64);
  key.position.set(-4,7,3);
  const rim=new T.DirectionalLight(0xffd4a8,2.12);
  rim.position.set(3,2,-5);
  world.add(key,rim);
  const root=new T.Group();
  const body=new T.Group();
  const sensor=new T.Group();
  const iris=new T.Group();
  const barrel=new T.Group();
  const lens=new T.Group();
  const parts=[body,sensor,iris,barrel,lens];
  root.add(...parts);
  world.add(root);

  const textures:T.Texture[]=[];
  function surface(size:number,draw:(c:CanvasRenderingContext2D)=>void, colour=true){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=size;
    draw(canvas.getContext("2d")!);
    const texture=new T.CanvasTexture(canvas);
    if(colour)texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    textures.push(texture);
    return texture;
  }
  const pebble=surface(256,c=>{
    c.fillStyle="#333";c.fillRect(0,0,256,256);
    for(let i=0;i<3800;i++){
      c.fillStyle="hsl(0 0% "+Math.random()*100+"%)";
      c.beginPath();c.arc(Math.random()*256,Math.random()*256,1+Math.random()*1.8,0,Math.PI*2);c.fill();
    }
  },false);
  pebble.wrapS=pebble.wrapT=T.RepeatWrapping;
  pebble.repeat.set(3,2);
  const knurl=surface(512,c=>{
    for(let x=0;x<512;x++){
      c.fillStyle="hsl(0 0% "+(58+Math.sin(x*Math.PI/2)*42)+"%)";
      c.fillRect(x,0,1,512);
    }
  },false);

  const steel=new T.MeshStandardMaterial({color:0xe8e6e1,metalness:.87,roughness:.31});
  const chrome=new T.MeshStandardMaterial({color:0xf8f8f7,metalness:1,roughness:.17});
  const coal=new T.MeshStandardMaterial({color:0x1f2024,roughness:.32,metalness:.54});
  const leather=new T.MeshStandardMaterial({color:0x212225,bumpMap:pebble,bumpScale:.36,roughness:.78});
  const ribbed=new T.MeshStandardMaterial({color:0x29292d,bumpMap:knurl,bumpScale:.55,roughness:.43,metalness:.65});
  const grooves=new T.MeshStandardMaterial({color:0xbfbfc2,bumpMap:knurl,bumpScale:1,roughness:.32,metalness:.9});
  const ink=new T.MeshStandardMaterial({color:0x0c0c0d,roughness:.56});
  const orange=new T.MeshStandardMaterial({color:0xff3c03,roughness:.37});
  const gold=new T.MeshStandardMaterial({color:0xf0b658,metalness:.85,roughness:.32});
  const sapphire=new T.MeshStandardMaterial({color:0x172033,metalness:.74,roughness:.14});
  const glass=new T.MeshPhysicalMaterial({color:0x241349,metalness:.52,roughness:.095,clearcoat:1,clearcoatRoughness:.12,iridescence:1,iridescenceIOR:1.77});

  function object(parent:T.Object3D,geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number) {
    const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  function block(parent:T.Object3D,material:T.Material,w:number,h:number,d:number,r:number,x:number,y:number,z:number){
    return object(parent,new RoundedBoxGeometry(w,h,d,3,r),material,x,y,z);
  }
  function cylinder(parent:T.Object3D,material:T.Material,r:number,d:number,z:number,x=0,y=0){
    const mesh=object(parent,new T.CylinderGeometry(r,r,d,80),material,x,y,z);
    mesh.rotation.x=Math.PI/2;
    return mesh;
  }
  function ring(parent:T.Object3D,material:T.Material,inner:number,outer:number,z:number){
    return object(parent,new T.RingGeometry(inner,outer,96),material,0,0,z);
  }
  function torus(parent:T.Object3D,material:T.Material,r:number,thickness:number,z:number){
    return object(parent,new T.TorusGeometry(r,thickness,12,80),material,0,0,z);
  }
  function button(material:T.Material,x:number,y:number,r:number,h:number,z:number){
    return object(body,new T.CylinderGeometry(r,r,h,60),material,x,y,z);
  }
  // Cast magnesium shell, silver top plate, textured wrap and orange shutter release.
  block(body,steel,3.95,2.46,.99,.19,-.28,.12,0);
  block(body,leather,3.975,1.85,1.02,.135,-.28,-.038,0);
  block(body,coal,3.84,.063,.97,.03,-.28,-1.02,0);
  block(body,leather,.66,1.82,.55,.19,-1.92,-.05,.46);
  block(body,ink,.55,1.54,.035,.017,-1.93,-.035,.73);
  block(body,steel,.065,.81,.045,.025,-2.192,.06,.688);
  block(body,coal,.78,.48,.19,.085,.81,1.096,.46);
  block(body,sapphire,.57,.30,.065,.035,.81,1.10,.55);
  block(body,chrome,.44,.04,.03,.01,.81,1.16,.59);
  block(body,coal,.42,.31,.05,.04,-.18,1.14,.494);
  block(body,steel,.56,.08,.7,.03,-.05,1.38,-.07);
  block(body,ink,.36,.09,.62,.02,-.05,1.4,-.07);
  button(ink,-1.65,1.37,.419,.09,-.005);
  button(grooves,-1.65,1.49,.407,.18,-.005);
  button(steel,-1.65,1.60,.38,.06,-.005);
  button(coal,-1.65,1.626,.28,.063,-.005);
  button(orange,-1.65,1.68,.232,.075,-.005);
  button(coal,-.79,1.431,.278,.185,-.05);
  button(grooves,.97,1.41,.36,.18,-.04);
  button(steel,.97,1.51,.35,.045,-.04);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    block(body,coal,.016,.012,.08,0,.97+.26*Math.sin(a),1.537,-.04+.26*Math.cos(a)).rotation.y=a;
  }
  for (const x of [-2.23,1.66]){
    const strap=object(body,new T.TorusGeometry(.123,.041,10,28),chrome,x,.80,0);
    strap.rotation.y=.4;
  }
  cylinder(body,chrome,.123,.05,.527,-1.28,.49);
  cylinder(body,orange,.100,.056,.54,-1.28,.49);
  // Bayonet mount on the body.
  cylinder(body,ink,.963,.165,.543);
  cylinder(body,chrome,.921,.081,.638);
  cylinder(body,coal,.818,.058,.676);
  cylinder(body,ink,.721,.031,.701);
  block(body,sapphire,.86,.59,.026,.04,0,0,.721);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    cylinder(body,coal,.031,.024,.685,.87*Math.sin(a),.87*Math.cos(a));
  }
  const mark=surface(256,c=>{
    c.fillStyle="#141419";c.font="900 77px Arial";c.textAlign="center";c.fillText("GM-1",128,163);
  });
  object(body,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mark,transparent:true}),-1.31,1.117,.508);

  // Imager and copper contacts.
  block(sensor,coal,1.52,1.17,.19,.06,0,0,0);
  block(sensor,gold,1.28,.9,.058,.03,0,0,.103);
  block(sensor,ink,1.21,.84,.064,.02,0,0,.122);
  const chip=surface(256,c=>{
    const g=c.createLinearGradient(5,230,232,0);
    ["#341e79","#407cb1","#76d2bd","#f5cf76","#c94372","#6d1575"].forEach((color,i)=>g.addColorStop(i/5,color));
    c.fillStyle=g;c.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=5){
      c.fillStyle="#31135c50";c.fillRect(i,0,1,256);c.fillRect(0,i,256,1);
    }
  });
  object(sensor,new T.PlaneGeometry(1.12,.736),new T.MeshBasicMaterial({map:chip}),0,0,.162);
  for(let n=0;n<8;n++)block(sensor,gold,.063,.073,.018,.005,-.38+n*.11,-.51,.099);
  for (const x of [-.68,.68]) for (const y of [-.485,.485]) {
    cylinder(sensor,chrome,.034,.014,.097,x,y);
    block(sensor,ink,.05,.009,.003,0,x,y,.105).rotation.z=.8;
  }
  // A hollow machined mount and nine overlapping diaphragm blades.
  const collar=new T.Shape();
  collar.absarc(0,0,.81,0,Math.PI*2,false);
  const hole=new T.Path();
  hole.absarc(0,0,.61,0,Math.PI*2,true);
  collar.holes.push(hole);
  object(iris,new T.ExtrudeGeometry(collar,{depth:.11,bevelSegments:2,bevelSize:.012,bevelThickness:.012,curveSegments:48}),steel,0,0,-.055);
  torus(iris,gold,.76,.024,.066);
  torus(iris,ink,.615,.032,.065);
  // Shared fan segments keep the blade tips inside the mount at every aperture.
  const leaf=new T.BufferGeometry();
  const edges=new T.BufferAttribute(new Float32Array(12),3);
  leaf.setAttribute("position",edges);
  leaf.setIndex([0,1,2,0,2,3]);
  const graphite=new T.MeshStandardMaterial({color:0x444955,metalness:.68,roughness:.46,side:T.DoubleSide});
  const bladeSeam=new T.BufferGeometry();
  const seamPoints=new T.BufferAttribute(new Float32Array(9),3);
  bladeSeam.setAttribute("position",seamPoints);
  const bevel=new T.LineBasicMaterial({color:0x10141b});
  const angle=Math.PI*2/9;
  for(let n=0;n<9;n++){
    const pivot=new T.Group();
    pivot.rotation.z=n*angle;
    iris.add(pivot);
    cylinder(pivot,coal,.031,.025,.07,0,.687);
    object(pivot,leaf,graphite,0,0,0);
    const line=new T.Line(bladeSeam,bevel);
    line.position.z=.003;
    pivot.add(line);
  }
  const setPoint=(i:number,r:number,a:number)=>edges.setXYZ(i,r*Math.cos(a),r*Math.sin(a),0);
  setPoint(0,.664,0);
  setPoint(1,.664,angle);
  let previousRadius=0;
  function aperture(radius:number){
    if(previousRadius===radius)return;
    previousRadius=radius;
    const twist=1.12-radius;
    setPoint(2,radius,angle+twist);
    setPoint(3,radius,twist);
    edges.needsUpdate=true;
    leaf.computeVertexNormals();
    seamPoints.copyAt(0,edges,0);
    seamPoints.copyAt(1,edges,3);
    seamPoints.copyAt(2,edges,2);
    seamPoints.needsUpdate=true;
  }
  const trace=new T.LineDashedMaterial({color:0xffc17b,dashSize:.078,gapSize:.07,transparent:true,opacity:.9});
  const axis=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,1)]),trace);
  axis.computeLineDistances();
  root.add(axis);

  // Focusing barrel with knurled rings.
  cylinder(barrel,steel,.90,.30,.13);
  cylinder(barrel,coal,.955,.19,.28);
  cylinder(barrel,orange,.956,.051,.36);
  cylinder(barrel,ink,1.02,.70,.70);
  cylinder(barrel,ribbed,1.041,.49,.70);
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.026,.03,.435),coal,96);
  const ridge=new T.Object3D();
  for(let n=0;n<ridges.count;n++){
    const a=n*Math.PI*2/ridges.count;
    ridge.rotation.z=a;
    ridge.position.set(-1.043*Math.sin(a),1.043*Math.cos(a),.70);
    ridge.updateMatrix();
    ridges.setMatrixAt(n,ridge.matrix);
  }
  barrel.add(ridges);
  torus(barrel,orange,1.011,.034,.39);
  torus(barrel,chrome,1.011,.012,.445);
  torus(barrel,coal,1.014,.016,.948);
  torus(barrel,chrome,1.01,.017,1.003);
  cylinder(barrel,coal,.997,.08,1.064);
  cylinder(barrel,ink,.895,.035,1.10);
  ring(barrel,steel,.635,.70,1.135);
  const inner=object(barrel,new T.SphereGeometry(.63,48,26),glass,0,0,1.11);
  inner.scale.z=.145;

  // Last group stays independent so the front glass can turn as the lens opens.
  cylinder(lens,ribbed,1,.32,.16);
  cylinder(lens,coal,.987,.07,.337);
  torus(lens,chrome,.951,.012,.377);
  torus(lens,ink,.704,.058,.38);
  const letters=surface(512,c=>{
    c.translate(256,256);c.textAlign="center";
    const text="G H O S T M A D E   •   3 5 m m   1 : 2 . 0   •   Ø 4 9    •    ";
    c.fillStyle="#fff";c.font='bold 24px Arial';
    for(const char of text){c.fillText(char,0,-205);c.rotate(Math.PI*2/text.length)}
  });
  object(lens,new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:letters,transparent:true}),0,0,.384);
  cylinder(lens,ink,.66,.09,.367);
  torus(lens,sapphire,.608,.031,.422);
  const curved=object(lens,new T.SphereGeometry(.617,64,32),glass,0,0,.412);
  curved.scale.z=.24;
  const sheen=surface(256,c=>{
    const g=c.createRadialGradient(128,128,15,128,128,128);
    g.addColorStop(0,"#030315ec");g.addColorStop(.46,"#100425ae");g.addColorStop(.78,"#3e2c6742");g.addColorStop(1,"#120e264e");
    c.fillStyle=g;c.beginPath();c.arc(128,128,128,0,Math.PI*2);c.fill();
    c.fillStyle="#d5ecffaa";c.beginPath();c.ellipse(171,64,28,12,.42,0,Math.PI*2);c.fill();
    c.fillStyle="#ac89ff84";c.beginPath();c.ellipse(97,169,22,9,.42,0,Math.PI*2);c.fill();
  });
  object(lens,new T.PlaneGeometry(1.222,1.222),new T.MeshBasicMaterial({map:sheen,transparent:true}),0,0,.564);

  const offsets=[new T.Vector3(-.28,.2,0), new T.Vector3(), new T.Vector3(), new T.Vector3(0,0,.56), new T.Vector3(0,0,.22)];
  function pose(open:number,turn:number,focus:number,pitch:number){
    const detail=focus>=0;
    parts.forEach((part,i)=>{part.visible=!detail||focus===i});
    const travel=(delay:number)=>{
      const t=T.MathUtils.clamp((open-delay)/(1-delay),0,1);
      return t*t*(3-2*t);
    };
    const spread=travel(0);
    const yaw=(detail ? .32 : .56+spread*.44)+turn;
    root.rotation.set((detail ? .19 : .31+spread*.076)+pitch,yaw,-.035,"ZXY");
    sensor.position.z=.455+2.02*travel(.20);
    iris.position.z=.645+3.29*travel(.13);
    barrel.position.z=.71+4.39*travel(.07);
    lens.position.z=1.83+5.88*spread;
    lens.rotation.z=.63*spread;
    barrel.rotation.z=-.34*spread;
    aperture(.47-.25*spread+(focus===2 ? .13*Math.sin(turn*2) : 0));
    axis.visible=!detail&&open>.15;
    if(axis.visible){
      trace.scale=axis.scale.z=lens.position.z;
    }
    if(detail){
      root.position.copy(offsets[focus]).add(parts[focus].position).applyQuaternion(root.quaternion).negate();
    }else{
      root.position.set(.12-2.83*spread,.1+.61*spread,0);
    }
    root.updateMatrixWorld(true);
  }
  function dispose(){
    axis.geometry.dispose();
    trace.dispose();
    bevel.dispose();
    bladeSeam.dispose();
    ridges.dispose();
    world.traverse(o=>{
      if(o instanceof T.Mesh){
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      }
    });
    environment.dispose();
    textures.forEach(t=>t.dispose());
    world.clear();
  }
  return {world,pose,dispose,parts};
}
