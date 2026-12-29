import { abox, lathe, rgb, quad4, wallFace, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "fort_san_pedro_iloilo",
  "title": "Fort San Pedro (Iloilo)",
  "anchor": [
    122.58002743,
    10.68790284
  ],
  "heading": -16.6,
  "footprint": [
    64,
    60
  ],
  "camera": [
    0.69,
    0.75
  ],
  "description": "A low, fragmented limestone outline of Iloilo’s waterfront Fort San Pedro, with four angular bastion remnants, an uneven seawall, a small pavilion and a blue devotional figure.",
  "estimates": [
    "Center on the mapped restoration marker. Align the sea-facing side with the waterfront segment running from (6,50) to (26,44) relative to the Qualla pin. Place the low forecourt at terrain grade.",
    "Interpretive ruin scene using the documented square and four bastions. The 47 m square, broken runs, individual stones, small figure and pavilion placement are estimates. No assertion of completed reconstruction or exact remaining fabric."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fort-san-pedro-iloilo-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The ruined fort was severely damaged in the Second World War. The interpretation focuses on the historic waterfront site.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=71462382",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Fort San Pedro (Iloilo).",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/1364913833",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/27541/15405. Element revision not encoded in vector tiles. Restoration marker at (3,17) m from article pin. Protomaps shoreline (6,50) to (26,44).",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/372917306",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/27541/15405. Element revision not encoded in vector tiles. Fort San Pedro ruins at (7,10) m from pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://philhistoricsites.nhcp.gov.ph/registry_database/fort-nuestra-senora-del-rosario-fort-san-pedro/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Quadrangular mortar and stone fort with four bastions.",
      "date": "2026-12-27"
    },
    {
      "url": "https://talapamana.ncca.gov.ph/index.php/component/content/article/talapamana-visayas?Itemid=101&catid=10",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Limestone ruins, waterfront promenade.",
      "date": "2026-12-27"
    },
    {
      "url": "https://dailyguardian.com.ph/fort-san-pedro-restoration-gains-momentum/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Shoreline remnants, blue devotional figure and nearby green roof.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  },
  "cap": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "roof": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "metal": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "yard": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  }
};

function roof(out,x,y,z,w,l,rise,c,inset=0,ridgeX=true){
 const a=(w+.57)/2,b=(l+.57)/2;
 const ring=(x1,z1,h)=>[[-x1,-z1],[-x1,z1],[x1,z1],[x1,-z1]].map(([u,v])=>[x+u,y+h,z+v]);
 const B=ring(a,b,0),A=ring(a,b,.17),T=ring(ridgeX?a-inset:.078,ridgeX?.078:b-inset,rise);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  quad4(out,'roof',B[j],B[k],A[k],A[j],c);
  quad4(out,'roof',A[j],A[k],T[k],T[j],c);
 }
 quad4(out,'roof',...B.reverse(),c);quad4(out,'roof',...T,c);
}
const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

export function build(out,d){
 const stone=rgb('aaa088'),cap=rgb('ccb994'),dark=rgb('70685c'),cream=rgb('e0d3b5'),green=rgb('377966'),blue=rgb('d6d0bd');
 const b=(...a)=>block(out,...a);
 b('yard',0,-.65,0,49,.86,49,rgb('bfab85'));
 for(const [x,z] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
  const h=z>0?3.36:1.32;
  const ring=(y,s)=>[[15,17],[16,27],[26,30.5],[31,25],[26,15],[19,14]].map(([a,c])=>[(22+(a-22)*s)*x,y,(22+(c-22)*s)*z]);
  const A=ring(-1,1),B=ring(h,.86);
  if(x*z<0){A.reverse();B.reverse()}
  for(let i=0;i<6;i++){
   const k=(i+1)%6;quad4(out,'stone',A[i],A[k],B[k],B[i],stone);
   if(d>0)beam(out,'cap',B[i],B[k],.94,.49,cap);
   if(d>1)for(let j=0;j<(d===2?5:12);j++){
    const mix=t=>B[i].map((v,a)=>v+(B[k][a]-v)*t),n=d===2?5:12;
    const p=mix(j/n),q=mix((j+.96)/n);
    p[1]+=.28;q[1]+=.28;beam(out,'cap',p,q,.68,.39+.18*Math.cos(i+j),j%2?stone:cream);
   }
  }
  fan(out,'yard',B,cap);fan(out,'stone',A.reverse(),stone);
 }
 for(const [a,e] of [[[-24,23],[24,23]],[[-23,24],[-23,-24]],[[23,24],[23,-24]],[[-24,-23],[24,-23]]]){
  const F=wallFace(a,e),n=[7,14,22,43][d],w=F.length/n;
  for(let i=0;i<n;i++){
   const t=(i+.5)/n;
   if(a[1]<0&&Math.abs(t-.5)<.143)continue;
   const h=(a[1]===23?2.55:1.24)+.54*Math.sin(17*t+a[0])+.21*Math.cos(i*2.42);
   fbox(out,'stone',F,i*w,(i+1)*w,-.76,h,-1.64,1.64,stone,{bottom:true});
   if(d)fbox(out,'cap',F,i*w,(i+.989)*w,h-.08,h+.19,-1.44,1.41,i%3?cap:dark,{bottom:true});
  }
 }
 
 b('stone',-19,2.94,24,3.16,1.35,3.13,cap);
 b('stone',-19,4.15,24,2.86,.39,2.84,cream);
 b('cap',-19,4.48,24,2.41,.14,2.37,stone);
 for(let s of [-1,1]){
   beam(out,'cap',[-19,7.07,24],[-19+s*1.58,7.38,24],.42,.51,blue);
   if(d>1)beam(out,'cap',[-19+s*1.47,7.35,24],[-19+s*1.97,7.52,24],.24,.2,cream);
 }
 turn(out,'metal',-19,24,[[4.13,1.22],[6.41,.54],[7.22,.71],[7.72,.29]],[6,10,16,23][d],blue);
 turn(out,'cap',-19,24.19,[[7.31,.19],[7.86,.423],[8.17,.21]],8,cream);
 b('stone',9,.16,14,8.19,.53,6.8,cap);
 for(const x of [5.39,12.61])for(const z of [11.12,16.88])b('metal',x,.55,z,.23,3.58,.24,green);
 roof(out,9,4.03,14,9.2,7.5,2.23,green,3.81);
 if(d>1)for(let i=0;i<(d===2?87:179);i++){
  const a=i*2.4,x=(18.27+1.38*Math.cos(i))*Math.cos(a),z=(18.79+1.74*Math.sin(i))*Math.sin(a);
  turn(out,'stone',x,z,[[.13,.61,.42],[.43+.17*Math.sin(i),.44,.29]],6,i%2?cap:stone);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
