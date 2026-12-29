import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "chateau_of_the_dukes_of_bourbon",
  "title": "Château of the Dukes of Bourbon",
  "anchor": [
    2.60355,
    46.3400461
  ],
  "heading": 85,
  "footprint": [
    52,
    20
  ],
  "description": "Château of the Dukes of Bourbon — ducal hall with steep slate gables, a projecting stair turret and square end tower.",
  "estimates": [
    "Facade details, minor projections, roof pitches and unsurveyed heights are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/chateau-of-the-dukes-of-bourbon-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A castle in Montlucon that survived the Hundred Years' War and English occupation, only to be sold for barracks and subjected to demolitions more destructive than any siege."
    },
    {
      "url": "https://www.openstreetmap.org/way/72608735",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits -8, -20, 12, 31 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    },
    {
      "url": "https://www.openstreetmap.org/way/72608735",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "yes control at east/south bounds 2, 1, 2, 1 m. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "slate",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_granite",
    "roughness": 0.83,
    "metallic": 0
  }
};

// Short vertical fascia beneath a four-sided sloping roof. Half spans in metres.
function hip(out, slot, x, z, y, h, w, b, a, c, color, lip = .13) {
  const ring = (Y, X, Z) => [[x-X,Y,z-Z],[x+X,Y,z-Z],[x+X,Y,z+Z],[x-X,Y,z+Z]];
  const low=ring(y-lip,w,b), mid=ring(y,w,b), high=ring(y+h,a,c);
  quad4(out,slot,...low,color);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad4(out,slot,low[i],mid[i],mid[j],low[j],color);
    quad4(out,slot,mid[i],high[i],high[j],mid[j],color);
  }
  quad4(out,slot,...high.reverse(),color);
}

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}

export function build(out,d){
  const ranges=[],towers=[],openings=[];
  const sink=out;
  let used=0;
  const room=count=>used+count<=[1000,4000,16000,64000][d];
  out={
    addTriangle(...a){used++;sink.addTriangle(...a)},
    addQuad(...a){used+=2;sink.addQuad(...a)},
    addConvexPolygon(...a){used+=a[2].length-2;sink.addConvexPolygon(...a)}
  };
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});
  const cyl=(slot,x,z,y,h,r,c,n=10,R=r)=>lathe(out,slot,[x,z],[[y,r,r],[h,R,R]],n,c,{capBottom:true});
  // Solid relief aperture. Both caps and each jamb are wound for one-sided rendering.
  function arch(F,u,y,w,h,c,slot='window',offset=.13,rise=Math.min(w,h*.45)){
    const loop=[[u-w,y],[u+w,y]],n=[3,4,6,10][d];
    for(let j=0;j<=n;j++){
      const a=j*Math.PI/n;
      loop.push([u+Math.cos(a)*w,y+h-rise+rise*Math.sin(a)]);
    }
    const ring=z=>loop.map(([x,b])=>F.P(x,b,z)),a=ring(offset),b=ring(-.12);
    fan(out,slot,a,c);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad4(out,slot,a[i],b[i],b[j],a[j],c);
    }
    fan(out,slot,b.reverse(),c);
  }
  function roundel(F,u,y,r,depth,c,slot='trim'){
    const n=[8,12,20,28][d],ring=v=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;
      return F.P(u+r*Math.cos(a),y+r*Math.sin(a),v);
    });
    const front=ring(depth),back=ring(-.04);
    fan(out,slot,front,c);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      quad4(out,slot,front[i],back[i],back[j],front[j],c);
    }
    fan(out,slot,back.reverse(),c);
  }
  const shade=rgb('363434'),light=rgb("d8cdb8"),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
  const n=[6,10,16,24][d];
  function column(x,z,y,h,r,c=stone){
    cyl('wall',x,z,y,h,r,c,n,r*.86);
    if(d){
      cyl('trim',x,z,y,y+r*.56,r*1.22,c,n);
      cyl('trim',x,z,h-r*.76,h+.15*r,r*1.31,c,n);
    }
  }
  function cap(x,z,y,r,h,c){
    lathe(out,'roof',[x,z],[[y,r,r],[y+.5*h,r*.88,r*.88],[y+.82*h,r*.59,r*.59],[y+h,.07,.07]],n,c,{capBottom:true});
  }
  function windowBay(F,u,y,w,h,arched=true,c=light){
    if(arched)arch(F,u,y,w,h,glass);
    else band('window',F,u,w,y,y+h,glass);
    if(d>=2){
      band('trim',F,u,w+.11,y-.15,y+.03,c,.23);
      band('trim',F,u,.055,y,y+h-.11,c,.19);
      if(d===3)band('trim',F,u,w+.02,y+h*.45,y+h*.45+.086,c,.21);
    }
  }
  const radial=(x,z,r,a)=>facade([x+r*Math.sin(a),z+r*Math.cos(a)],[Math.cos(a),-Math.sin(a)]);

  const w=26, b=10, stoneColor=rgb("b8ab93"),clad=rgb("5f5050");
  function range(x,z,X,Z,H,p,bays=4,rows=2,gate=false){
    ranges.push({x,z,X,Z,H,p,rows});
    box('wall',x,z,X,Z,0,H,stoneColor);
    if(p)hip(out,'roof',x,z,H+.03,p,X+.35,Z+.35,Math.max(.12,X-Z*.76),Math.max(.13,Z-X*.76),clad);
    if(!d)return;
    box('trim',x,z,X+.21,Z+.21,H-.57,H-.11,stoneColor);
    for(let [idx,[F,u]] of walls(x,z,X,Z).entries()){
      const nBay=d===1?Math.min(3,bays):idx<2?bays:Math.min(6,Math.max(1,Math.round(Z/2.2)));
      if(!p&&d>1)for(let j=0;j<Math.min(18,2*nBay+1);j++){
        let step=2*u/Math.min(18,2*nBay+1);
        band('trim',F,-u+(j+.5)*step,step*.29,H-.18,H+.94,stoneColor,.07,-.68);
      }
      if(gate&&idx===0)arch(F,0,.1,Math.min(X*.42,2.42),Math.min(6,H*.68),shade,'door',.38);
      for(let row=0;row<rows;row++)for(let j=0;j<nBay;j++){
        const pos=u*((2*j+1)/nBay-1),y=H*(row+.23)/rows,r=Math.min(.7,u*.42/nBay),h=H*.47/rows;
        if(gate&&idx===0&&y<6&&Math.abs(pos)<3)continue;
        openings.push({F,pos,r,y,h});
        band('window',F,pos,r,y,y+h,glass,.13);
        if(d>1){
          band('trim',F,pos,r+.13,y-.17,y+.05,light,.23);
          band('trim',F,pos,.057,y,y+h,light,.21);
          if(d===3)band('trim',F,pos,r+.03,y+h*.54,y+h*.54+.1,light,.22);
        }
      }
    }
  }
  function turret(x,z,r,h,p,sides=n){
    towers.push({x,z,r,h,p,sides});
    cyl('wall',x,z,0,h,r,stoneColor,sides);
    if(p)cyl('roof',x,z,h-.13,h+p,r+.47,clad,sides,.11);
    if(!d)return;
    cyl('trim',x,z,h-.75,h-.24,r+.28,stoneColor,sides);
    for(let j=0;j<8;j++){
      const F=radial(x,z,r,j*Math.PI/4);
      if(!p)band('trim',F,0,r*.18,h-.32,h+.88,stoneColor,.02,-.53);
      if(d>1||j%2===0){
        arch(F,0,h*.69,r*.124,h*.18,shade,'door',.12);
        if(d>=2)band('window',F,0,r*.09,h*.32,h*.41,glass);
      }
    }
  }
  function court(R,H,p,open=false){
    range(0,-b+R,w,R,H,p,Math.min(11,Math.round(w/2.42)),2);
    if(!open)range(0,b-R,w,R,H-.32,p,Math.min(11,Math.round(w/2.42)),2,true);
    for(let s of [-1,1])range(s*(w-R),open?R:0,R,b-(open?1:2)*R+.38,H-.62+s*.12,p*.93,2,2);
  }
  range(0,0,25,7.87,13.2,8.63,10,2);turret(-9,7.6,3.8,16.22,8.45,8);range(19,1,6.11,8.3,22,.6,1,3);
  function stack(x,z,y,h,r){
    if(!room(12))return;
    box('wall',x,z,r,r*.82,y,h,stoneColor);
    if(d&&room(24)){
      box('trim',x,z,r+.15,r*.82+.15,h-.23,h+.06,light);
      box('trim',x,z,r+.08,r*.82+.08,h-.66,h-.54,light);
      if(d>=2&&room(64))for(let s of [-1,1])cyl('trim',x+s*.46*r,z,h+.03,h+.62,r*.32,shade,8);
    }
  }
  function gable(x,z,y,r,h){
    if(!room(32))return;
    hip(out,'wall',x,z,y,h,r,1.18,.09,1.07,stoneColor);
    box('trim',x,z,r+.29,1.36,y-.44,y+.09,light);
    if(d&&room(20))hip(out,'trim',x,z+1.15,y+.26,h-.54,r-.53,.13,.07,.12,light);
    if(d>1&&room(20))hip(out,'wall',x,z+1.28,y+.72,h-1.65,r-1.42,.081,.08,.061,stoneColor);
  }
  if(room(140)){
    box('trim',19,1,6.46,8.62,21.51,22.37,light);
    cyl('wall',19,1,22,23.55,3.21,light,8);
    cyl('window',19,1,23.51,26.77,2.87,shade,8);
    cyl('roof',19,1,26.72,29.46,3.67,clad,8,.42);
  }
  if(d&&room(224)){
    const F=facade([19,9.3],[1,0]);
    roundel(F,0,18.33,2.18,.27,clad);
    roundel(F,0,18.33,1.94,.34,ivory);
    if(room(24)){
      band('trim',F,0,.08,18.2,19.94,shade,.41);
      band('trim',F,.54,.61,18.27,18.41,shade,.42);
    }
  }
  if(room(52)){
    box('trim',-6,9.47,18.41,1.87,6.77,7.27,wood);
    box('wall',-6,8.16,18.41,.37,7.24,12.03,shade);
    hip(out,'roof',-6,9.41,11.94,1.92,18.9,2.27,17.8,.43,clad);
    if(d)for(let j=0;j<10;j++)if(room(24)){
      box('wall',-23.6+j*3.91,10.75,.48,.51,.06,6.78,light);
      box('trim',-23.6+j*3.91,10.75,.16,.17,7.25,12.15,wood);
    }
  }
  if(d&&room(96))for(let i=0;i<8;i++)box('trim',19+2.88*Math.sin(i*Math.PI/4),1+2.88*Math.cos(i*Math.PI/4),.21,.21,23.54,26.86,light);
  if(d)for(const {x,z,X,Z,H,p} of ranges)if(p>4){
    const turn=Z>X;
    const u=Math.max(X,Z),delta=Math.min(2,Math.min(X,Z)*.24);
    const count=Math.max(1,Math.round(u*.25));
    for(let j=0;j<count&&room(44);j++){
      const t=u*.72*((j+.5)*2/count-1);
      const dx=x+(turn?X-delta:t),dz=z+(turn?t:Z-delta);
      const h=H+p*.42;
      box('wall',dx,dz,turn?1.28:.91,turn?.91:1.28,H-.03,h,stoneColor);
      hip(out,'roof',dx,dz,h,1.15,turn?1.46:1.11,turn?1.11:1.46,turn?1.32:.081,turn?.081:1.32,clad);
      const F=facade([dx+(turn?1.28:0),dz+(turn?0:1.28)],turn?[0,-1]:[1,0]);
      band('window',F,0,.55,h-1.59,h-.16,glass);
      if(d>=2&&room(24)){
        band('trim',F,0,.07,h-1.59,h-.16,light,.16);
        band('trim',F,0,.71,h-1.72,h-1.52,light,.18);
      }
    }
  }
  if(d>=1)for(const {x,z,X,Z,H,p} of ranges)if(room(24)){
    box('trim',x,z,X+.31,Z+.31,H-.24,H-.01,light);
    box('foundation',x,z,X+.19,Z+.19,.03,Math.min(H*.085,.79),stoneColor);
  }
  if(d>1)for(let {F,pos,r,y,h} of openings)if(room(36)){
    band('trim',F,pos,r+.18,y+h-.04,y+h+.21,light,.25);
    for(const s of [-1,1])band('trim',F,pos+s*(r+.046),.089,y+.015,y+h+.021,light,.18);
  }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
