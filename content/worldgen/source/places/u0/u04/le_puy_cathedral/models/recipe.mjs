import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, lathe, rgb, facade, fbox, quad4, opening } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "le_puy_cathedral",
  "title": "Le Puy Cathedral",
  "anchor": [
    3.884805,
    45.045585
  ],
  "heading": -3,
  "footprint": [
    84,
    39
  ],
  "description": "Striped western portals at the head of a long stair, stepped terracotta roofs, octagonal crossing lantern and seven-stage eastern bell tower.",
  "estimates": [
    "Ground plane at foot of exterior stair. Nave heights, stair pitch, lantern, facade pattern and arcades are stylized. Adjacent cloister and interior staircase omitted."
  ],
  "sources": [
    {
      "url": "https://qualla.com/le-puy-cathedral/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "le-puy-cathedral-wp describes 60 exterior steps, alternating sandstone and volcanic masonry, and a seven-story bell tower 56 m high."
    },
    {
      "url": "https://www.openstreetmap.org/way/86359613",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Cathedral plan approximately 84 by 39 m. West front and transept axis imply an anchor 310 m north of the story point, 24 m east. Eastern extension sets belfry location. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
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
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "tile_ceramic",
    "roughness": 0.83,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_basalt",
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


export function build(out,d) {
  const stone=rgb('bc9d80'), pale=rgb('eddbb9'), ash=rgb('625453'), tile=rgb('ae583b'), black=rgb('352c29');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const arch=(F,u,y,w,h,detail,depth=.12)=>opening(out,F,u,y,w,h,{
    head:'round',glassSlot:'window',frameSlot:'trim',frame:pale,glass:black,d:depth,
    frameWidth:detail?.24:0,frameDepth:depth+.24,sill:detail
  });
  box('foundation',-8,0,33.85,12.8,0,9.83,ash);
  box('wall',-8,0,33.8,12.72,9.6,22.44,stone);
  box('wall',-8,0,33.76,5.92,22,29.91,stone);
  hip(out,'roof',-8,0,29.82,4.27,34.21,6.31,34.21,.09,tile);
  for(const sign of [-1,1]){
    hip(out,'roof',-8,sign*9.25,22.37,3.28,34.1,3.94,34.1,.09,tile);
    box('wall',10,sign*14.3,5.7,5.15,0,25.56,stone);
    hip(out,'roof',10,sign*14.3,25.45,4.88,6.14,5.42,.08,5.42,tile);
  }
  lathe(out,'wall',[10,0],[[26,7.8,7.8],[35.6,7.8,7.8]],8,stone);
  lathe(out,'roof',[10,0],[[35.54,8.3,8.3],[40,1.2,1.2]],8,tile,{capBottom:true});
  box('trim',10,0,.16,.16,39.6,42.8,pale);
  box('trim',10,0,.18,1.11,41.43,41.72,pale);
  for(let i=0;i<7;i++) {
    const r=6.05-i*.42, y=i*7.42;
    box('wall',30,-5,r,r,y,y+7.23,stone);
    box('trim',30,-5,r+.29,r+.29,y+7.1,y+7.52,pale);
    if(!d)continue;
    for(const [F,a] of walls(30,-5,r,r)){
      const n=i<2?1:i<5?2:3;
      for(let j=0;j<n;j++)arch(F,((j+.5)*2/n-1)*a,y+1.68,Math.min(2.32,1.33*a/n),4.54,d>=2);
    }
  }
  hip(out,'roof',30,-5,52.02,3.98,3.98,3.98,.12,.12,tile);
  box('wall',38,-5,3.75,3.53,0,18.65,stone);
  hip(out,'roof',38,-5,18.54,2.9,4,3.81,4,.1,tile);
  const F=facade([-41.86,0],[0,1]);
  const n=[5,15,60,60][d];
  for(let j=0;j<n;j++)
    fbox(out,'foundation',F,-11.22,11.22,0,9.6*(n-j)/n,j*20/n,(j+1)*20/n,stone,{bottom:true});
  for(const u of [-8.67,0,8.67]) {
    const r=u===0?3.74:2.64,h=u===0?10.12:8.16;
    arch(F,u,9.57,r*2,h,d>=1,d===1?.34:.62);
    if(!d)continue;
    arch(F,u,u===0?21.4:18.72,u===0?3.27:2.26,u===0?5.81:3.27,d>=2,.7);
    if(d<2)continue;
    // Alternate volcanic blocks in the portal voussoirs.
    const P=(a,R)=>F.P(u+R*Math.cos(a),9.57+h-r+R*Math.sin(a),1.03);
    for(let k=0;k<17;k++) {
      const t=k*Math.PI/17, v=(k+1)*Math.PI/17;
      quad4(out,'trim',P(t,r-.03),P(t,r+.64),P(v,r+.64),P(v,r-.03),k%2?ash:pale);
    }
  }
  // Three gables with alternating voussoirs and nested blind arcades.
  const dark=rgb('3f393c'),pink=rgb('af8475')
  const band=(x,y,r,w,z,n)=>{
    const p=(i,b,l)=>F.P(x+b*Math.cos(i*Math.PI/n),y+b*Math.sin(i*Math.PI/n),l)
    for(let i=0;i<n;i++){
      const col=i%2?ash:pale
      quad4(out,'trim',p(i,r,z),p(i,r+w,z),p(i+1,r+w,z),p(i+1,r,z),col)
      if(d>=2){
        quad4(out,'trim',p(i,r,z-.27),p(i,r,z),p(i+1,r,z),p(i+1,r,z-.27),col)
        quad4(out,'trim',p(i,r+w,z),p(i,r+w,z-.27),p(i+1,r+w,z-.27),p(i+1,r+w,z),col)
      }
    }
  }
  const trim=(x,y,w,h,z,c)=>fbox(out,'trim',F,x-w/2,x+w/2,y,y+h,z-.23,z,c,{bottom:true})
  for(const x of [-9.24,0,9.24]){
    const central=x===0,a=central?5.94:3.27,b=central?29.71:22.26
    if(!central)trim(x,b-.18,5.85,3.04,.37,stone)
    const y=central?b:b+2.81
    trim(x,y-.2,a*2,.24,.77,pale)
    for(let k=0;k<(d<2?5:15);k++){
      const n=d<2?5:15
      trim(x,y+k*a*.66/n,2*a*(1-k/n),a*.66/n+.012,.44,k%2?stone:pink)
    }
    if(!d)continue
    for(const s of [-1,1]){
      const p=(u,r)=>F.P(x+s*a*u,y+.66*a*(1-u)+r,.84)
      quad4(out,'trim',p(0,0),p(1,0),p(1,.26),p(0,.26),dark)
    }
    const R=central?1.55:1.06
    band(x,y+.34,R,.41,.97,13)
    if(d<2)continue
    if(!central)arch(F,x,y-2.64,1.79,3.9,true,.58)
    const count=central?5:3,step=1.81*a/count
    for(let j=0;j<count;j++){
      const u=x+(j-(count-1)/2)*step
      if(!central||j!==2){
        trim(u,b-3.69,step*.86,2.88,.41,pink)
        band(u,b-1.44,step*.38,.29,.85,11)
      }
      for(const s of [-1,1]){
        const X=u+s*step*.43
        trim(X,b-3.93,.19,2.56,.84,ash)
        trim(X,b-1.64,.31,.24,.94,pale)
      }
    }
    if(d===3){
      for(let k=0;k<11;k++)for(let j=-17;j<=17;j++){
        if(Math.abs(j)>(11-k)*1.55)continue
        const u=x+.319*j+.142*(k%2),v=y+.26*k
        if(Math.abs(u-x)<R+.5||Math.abs(u-x)>a*(1-.26*k/(a*.66))-.12)continue
        quad4(out,'trim',F.P(u-.105,v,.46),F.P(u,v+.113,.46),F.P(u+.105,v,.46),F.P(u,v-.113,.46),dark)
      }
    }
  }
  if(d>=2)for(const u of [-8.67,0,8.67]){
    const r=u===0?3.74:2.64,h=u===0?10.12:8.16
    for(let i=0;i<(d===3?4:2);i++)band(u,9.57+h-r,r-.09+.21*i,.205,1.16+.061*i,19)
    if(d===3){
      for(const sign of [-1,1])for(let i=0;i<3;i++)
        trim(u+sign*(r+.19+i*.23),9.63,.19,h-r,1.14+i*.096,i===1?ash:pale)
      for(let i=-3;i<=3;i++)trim(u+i*.52,10,.045,h-r+.86,1.04,dark)
    }
  }



  if(!d)return;
  for(let i=0;i<16;i++) {
    const y=9.88+i*1.24, a=y<22.35?12.7:5.89;
    fbox(out,'trim',F,-a,a,y,y+.47,-.11,.23,ash,{bottom:true});
  }
  for(const u of [-12.36,-5.26,5.26,12.36]){
    fbox(out,'wall',F,u-.54,u+.54,8.84,22.26,-.14,.98,pale,{bottom:true});
    if(d>=2)for(let j=0;j<8;j++)
      fbox(out,'trim',F,u-.56,u+.56,10+j*1.5,10.48+j*1.5,.88,1.09,ash,{bottom:true});
  }
  for(const s of [-1,1]){
    const side=facade([-18,s*12.72],[s,0]);
    for(let i=-3;i<=3;i++) {
      arch(side,i*6,12.34,2.22,6.86,d>=2);
      fbox(out,'wall',side,i*6+2.46,i*6+3.47,0,21.64,-.14,.74,stone,{bottom:true});
      if(d===3)arch(facade([-18,s*5.92],[s,0]),i*6,26.07,1.35,3.14,true);
    }
  }
}

// Adding depth at the facade exposes the rear of some reveals. Check the resulting surfaces again.
const facing=(build,options)=>{
  const first=outward(build,options)
  return outward(out=>first({addQuad:out.addQuad,addTriangle:out.addTriangle,addConvexPolygon:out.addConvexPolygon}),options)
}
export const skyline = facing((out)=>build(out,0),{maxTriangles:1000});
export const district = facing((out)=>build(out,1),{maxTriangles:4000});
export const street = facing((out)=>build(out,2),{maxTriangles:16000});
export const closeup = facing((out)=>build(out,3),{maxTriangles:64000});
export const buildMaster = closeup;
