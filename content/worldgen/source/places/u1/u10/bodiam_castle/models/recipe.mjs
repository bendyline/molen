import { abox, lathe, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "bodiam_castle",
  "title": "Bodiam Castle",
  "anchor": [
    0.54353,
    51.00226
  ],
  "heading": 3,
  "footprint": [
    53,
    56
  ],
  "description": "Open court and crenellated curtain with four circular corner towers, projecting square towers and a northern twin gatehouse.",
  "estimates": [
    "Masonry palette, heights above the mapped wall bodies, crenellation count, apertures and ruined internal wall divisions are interpretive. The surrounding moat and long visitor bridge belong to the landscape."
  ],
  "sources": [
    {
      "url": "https://qualla.com/bodiam-castle/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "bodiam-castle-wp places the twin-towered gate and portcullis behind the barbican at the moat."
    },
    {
      "url": "https://www.openstreetmap.org/way/1246123",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Outer footprint approximately 54 by 60 m with slightly clockwise axis. Corner tower footprints on ways 542717496 through 542717499 have diameters near 9 m. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/1535211065",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Northern gatehouse placement and extent. Side projections from ways 1535211075 and 1535211076. Southern postern from way 1535211066. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_ashlar",
    "roughness": 0.83,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_sandstone",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_plain",
    "roughness": 0.83,
    "metallic": 0
  }
};

function walls(x,z,w,b) {
  return [ [facade([x,z+b],[1,0]),w], [facade([x,z-b],[-1,0]),w],
    [facade([x+w,z],[0,-1]),b], [facade([x-w,z],[0,1]),b] ];
}


export function build(out,d) {
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
  const stone=rgb('a18a79'), pale=rgb('bda998'), base=rgb('82765e'), shade=rgb('39352b');
  const block=(x,z,w,b,y,h,color=stone,slot='wall')=>abox(out,slot,[x-w,y,z-b],[x+w,h,z+b],color);
  const slit=(F,x,y,w=.18,h=1.1)=>{
    fbox(out,'window',F,x-w,x+w,y,y+h,-.22,.08,shade,{bottom:true});
    if(d===3) {
      fbox(out,'trim',F,x-w-.14,x+w+.14,y-.14,y,-.18,.18,pale,{bottom:true});
      fbox(out,'trim',F,x-w-.12,x+w+.12,y+h,y+h+.2,-.18,.16,pale,{bottom:true});
    }
  };
  function square(x,z,w,b,h,curtain=false) {
    block(x,z,w,b,.2,h);
    block(x,z,w+.16,b+.16,0,1.16,base,'foundation');
    block(x,z,w+.09,b+.09,h-.43,h-.23,pale,'trim');
    if(!d) return;
    for(const [F,a] of walls(x,z,w,b)){
      if(curtain && a<4)continue;
      const n=Math.max(2,Math.round(2*a/(d===1 ? 3.4 : 2.35))), step=2*a/n;
      for(let i=0;i<n;i++){
        const u=(i+.5)*step-a;
        fbox(out,'wall',F,u-step*.29,u+step*.29,h-.1,h+.84,-.74,.025,i%4===2?pale:stone,{bottom:true});
        if(d>=2 && i%2===1){
          slit(F,u,h-2.7);
          if(!curtain)slit(F,u,h-6.45,.32,1.38);
        }
      }
    }
  }
  // The north curtain stops short of the portcullis on both sides.
  for(const s of [-1,1]) {
    square(21*s,0,1.32,23,9.3,true);
    square(22.5*s,0,3.5,3.45,12.8);
    square(13*s,-23,8,1.24,9.25,true);
    square(5*s,-23.4,3.32,4.45,14.2);
  }
  square(0,23,21,1.26,9.45,true);
  square(0,24.9,4.25,4.5,13.3);
  block(0,-23.4,2,4.22,5.4,12.6);
  block(0,-25,1.74,.19,.1,5.5,rgb('443426'),'door');
  if(d) {
    if(d>=2)for(let i=-5;i<=5;i++)block(i*.29,-25.25,.046,.07,.12,5.5,base,'door');
    for(let j=1;j<7;j++)block(0,-25.38,1.7,.06,.76*j,.76*j+.11,base,'door');
    block(0,-29.3,2.35,2.1,0,.45,base,'foundation');
    // Low ruined shell along the inner edge of the courtyard.
    for (const s of [-1,1]) {
      for(let j=0;j<4;j++)block(s*13,-15+j*10,.5,4,0,1.8+j*.42,base);
      for(let j=0;j<5;j++)block(s*16,-19+j*9.5,3.6,.42,0,2.4-(j%2)*.83);
      block(s*7,15.2,5.4,.52,0,2.92);
    }
  }
  for(const x of [-21,21])for(const z of [-23,23]){
    const n=[10,14,22,32][d], r=4.48;
    lathe(out,'wall',[x,z],[[0,4.92,4.92],[2.7,r,r],[12.9,r,r],[13.25,4.66,4.66],[13.9,4.66,4.66]],n,stone);
    if(!d)continue;
    lathe(out,'trim',[x,z],[[12.78,4.52,4.52],[13.07,4.74,4.74]],n,pale,{capBottom:true});
    for(let j=0;j<12;j++){
      const t=j*Math.PI/6, a=Math.cos(t),b=Math.sin(t);
      const F=facade([x+a*r,z+b*r],[b,-a]);
      fbox(out,'wall',F,-.72,.72,13.8,14.87,-.63,.08,stone,{bottom:true});
      if(d>=2) {
        slit(F,0,10.28);
        if(j%2===0)slit(F,0,5.7,.23,1.36);
      }
    }
  }
  function exteriorDetails(){
  if(!d)return;
 for(let s of [-1,1]){
   for(let z of [-23,23])if(room(52))lathe(out,'trim',[21*s,z],[[2.42,4.67,4.67],[2.76,4.38,4.38]],14,pale,{capBottom:true});
   if(d>1)for(let j=-3;j<4&&room(24);j++){
     block(5*s+j*.84,-27.88,.18,.19,11.98,12.86,pale,'trim');
     block(5*s+j*.84,-27.97,.25,.28,12.81,13.18,pale,'trim');
   }
 }
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
