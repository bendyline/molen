import { abox, lathe, rgb, facade, fbox, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "fort_ross",
  "title": "Fort Ross",
  "anchor": [
    -123.243584,
    38.5142192
  ],
  "heading": 26,
  "footprint": [
    86,
    97
  ],
  "description": "Timber stockade at Fort Ross with opposing blockhouses, an Orthodox chapel and a cluster of plank barracks around an open parade ground.",
  "estimates": [
    "The stockade follows mapped corners with a central opening on its south side. Reconstructed roof pitches, timber bays, shutter positions and cupola proportions are estimates. The chapel uses a wood-toned cap. No historic copper covering or external orchard is depicted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/fort-ross/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The story identifies the stockade, commandant’s house, barracks and onion-domed chapel."
    },
    {
      "url": "https://qualla.com/fort-ross-california/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The reconstructed chapel lacks the historic red and copper roof finishes."
    },
    {
      "url": "https://www.openstreetmap.org/way/112515244",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "The fort center is about 77 m west and 9 m south of the first story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1019363996",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "West and south fence return give a 26-degree rotation. Opposite blockhouse footprints follow ways 282843256 and 282843255. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/282841076",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Chapel at the northeastern corner. Other building footprints on ways 282841081, 282841079, 282841077 and 282841085. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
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
  const pine=rgb('8f7865'),oak=rgb('694932'),ash=rgb('a58868'),grey=rgb('665345'),glass=rgb('33434b'),slate=rgb('544b45');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  box('wall',0,-53,43.25,.39,0,4.15,pine);
  for(const s of [-1,1]){
    box('wall',s*42.6,-5.5,.38,47.6,0,4.12,pine);
    box('wall',s*22.58,42,20.44,.4,0,4.2,pine);
    const x=s*44.1,z=s<0?-55.2:46.1,n=s<0?8:6;
    lathe(out,'wall',[x,z],[[0,4.12,4.12],[3.28,4.12,4.12],[3.84,5,5],[7.42,5,5]],n,oak);
    lathe(out,'roof',[x,z],[[7.33,5.75,5.75],[10.7,.27,.27]],n,grey,{capBottom:true});
    if(d)for(let k=0;k<n;k++) {
      const a=(k+.5)*Math.PI*2/n,X=Math.cos(a),Z=Math.sin(a),v=5*Math.cos(Math.PI/n);
      band('window',facade([x+v*X,z+v*Z],[Z,-X]),0,.58,4.68,5.76,glass,.11);
    }
    box('door',s*1.08,42,1.05,.29,0,3.53,oak);
  }
  box('trim',0,42,2.64,.5,3.34,4.49,ash);
  const houses=[[0,-41.7,9.83,6.87,7.12],[-34.8,-16.16,4.1,8.54,4.18],[-34.77,18.26,5.4,8.67,4.34],[-15,34.29,11,3.91,4.19],[36,-47,4.81,3.96,5.1]];
  for(const [x,z,w,b,h] of houses){
    box('wall',x,z,w,b,0,h,pine);
    hip(out,'roof',x,z,h,3.24,w+.57,b+.57,w>b?w+.57:.15,w>b?.15:b+.57,grey,.24);
    if(!d)continue;
    for(const [F,a] of walls(x,z,w,b)){
      const count=Math.max(2,Math.round(a/1.76));
      for(let j=0;j<count;j++){
        const u=a*((j+.5)*2/count-1);
        band('window',F,u,.55,h-2.64,h-1.14,glass);
        if(d>=2){
          band('trim',F,u,.067,h-2.71,h-1,ash,.21);
          band('trim',F,u,.6,h-2.12,h-2.03,ash,.23);
          if(h>6)band('window',F,u,.6,1.11,2.61,glass);
        }
      }
      if(d>=2)for(let y=.54;y<h-.34;y+=.41)band('trim',F,0,a,y,y+.06,oak,.052);
    }
  }
  // Octagonal drum and a swelling timber cupola.
  lathe(out,'wall',[37.4,-47],[[6,1.83,1.83],[9.58,1.83,1.83]],8,ash);
  lathe(out,'roof',[37.4,-47],[[9.46,1.87,1.87],[10.36,2.15,2.15],[11.21,1.9,1.9],[12.28,.48,.48],[12.81,.13,.13]],8,slate,{capBottom:true});
  box('trim',37.4,-47,.1,.09,12.68,14.72,oak);
  box('trim',37.4,-47,.11,.81,13.77,13.96,oak);
  box('wall',31.7,-47,1.51,1.72,3.9,8.46,oak);
  hip(out,'roof',31.7,-47,8.44,2.52,1.95,2.14,.1,.1,slate);
  if(!d)return;
  for(const [F,a] of walls(0,-5.5,42.99,47.93)) {
    for(let i=-a+1;i<a;i+=5.8)band('trim',F,i,.15,0,4.38,oak,.2,-.29);
    if(d>=2)for(let i=-a+.31;i<a-.19;i+=.79){
      if(F.normal[1]===1&&Math.abs(i)<2.3)continue;
      band('wall',F,i,.095,0,4.18,ash,.08,-.14);
      if(d===3)band('wall',F,i+.27,.074,0,4.05,oak,.11,-.1);
    }
  }
  function exteriorDetails(){
  if(d<2)return;
 for(let i=-78;i<=78&&room(12);i++)box('wall',i*.54,-53.393,.2,.063,0,4.21+.069*Math.sin(i*6.84),i%4?pine:ash);
 for(let i=-94;i<76&&room(24);i++)for(let s of [-1,1])box('wall',s*42.975,i*.55,.075,.212,0,4.18+.068*Math.cos(i*2.27),i%5?pine:ash);
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
