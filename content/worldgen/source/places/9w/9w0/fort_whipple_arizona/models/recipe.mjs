import { abox, lathe, quad4, rgb, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "fort_whipple_arizona",
  "title": "Fort Whipple, Arizona",
  "anchor": [
    -112.4517961,
    34.554848
  ],
  "heading": 96,
  "footprint": [
    44,
    26
  ],
  "description": "Fort Whipple, Arizona — one post building in the surviving veterans’ campus with a central porch and broad hipped roof.",
  "estimates": [
    "A mapped ancillary building represents the large former fort and hospital. The two-storey porch and brick elevations are interpretive. Approximate plan and orientation informed by the mapped outline."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fort-whipple-arizona-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "A frontier Army post established in 1863 that served as Arizona Territory's first capital, headquarters for the Indian Wars, mustering point for the Rough Riders, and eventually one of the nation's premier tuberculosis sanatoriums for veterans."
    },
    {
      "url": "https://www.openstreetmap.org/way/1166281324",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Building control, projected east/south limits 75, -36, 105, 9 m from story point. Qualla Protomaps z15 archive, OSM sequence 123645 on 2026-10-21. Individual revision unavailable."
    }
  ],
  "wikidata": "Q5472317"
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "brick",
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
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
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
  const shade=rgb('363434'),light=rgb('ebd9b4'),gold=rgb('e3ad45'),stone=rgb('baa487'),glass=rgb('3c5362'),slate=rgb('464e59'),tile=rgb('ad573c'),wood=rgb('63432d'),ivory=rgb('eee4d2');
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

  const bodyHue=rgb("e1e0d2"),edgeHue=rgb("575652");

  const w=22, b=13, stoneColor=bodyHue,clad=edgeHue;
  function range(x,z,X,Z,H,p,bays=4,rows=2,gate=false){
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
  range(0,-2,21.74,9.71,8.34,3.76,11,2,true);box('wall',0,9,6.31,3.51,7.22,7.96,ivory);box('roof',0,9,6.42,3.58,7.91,8.14,edgeHue);for(let j=0;j<4;j++)column(-5.4399999999999995+j*3.6266666666666665,11.64,0,7.6,0.7,ivory);
  function exteriorDetails(){
  for(let x of [-11,11])if(room(24)){
 box('wall',x,-2,.85,.71,10.31,13.14,bodyHue);
 box('trim',x,-2,1.02,.94,12.94,13.33,light);
}
if(d&&room(44)){
 box('wall',0,4,1.12,1.34,9.15,10.98,bodyHue);
 hip(out,'roof',0,4,10.92,1.19,1.32,1.54,.134,1.54,edgeHue);
 box('window',0,5.34,.58,.12,9.67,10.77,glass);
}
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
