import { lathe, rgb, quad4, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "edison_memorial_tower",
  "title": "Edison Memorial Tower at Menlo Park",
  "anchor": [
    -74.33900832,
    40.56318695
  ],
  "heading": 31,
  "footprint": [
    8.2,
    8.2
  ],
  "camera": [
    0.51,
    0.32
  ],
  "description": "A tapered Art Deco shaft with eight repeated buttresses, a stepped stone terrace and an outsized segmented glass bulb on a ribbed socket.",
  "estimates": [
    "Use the mapped memorial at Edison State Park rather than the rounded Edison Township story location. The northwest steps and Christie Street provide the orientation of the octagonal plan.",
    "Take 117 ft 8 in above the terrace for the shaft and 13 ft 8 in for the bulb. Assume a raised terrace, four stair flights and approximate proportions for the pedestal, ribs and lamp socket. No long-removed laboratory buildings."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/edison-menlo-park-wk",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The memorial tower with an oversized light bulb marks Edison’s Menlo Park laboratory site.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikivoyage.org/?curid=30192",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Edison's Menlo Park Laboratory.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/427497491",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/9617/12338. Element revision not encoded in vector tiles. Memorial point 21 m west and 3 m north of 40.56316, −74.33876. Mapped building roughly eight metres across.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/545335718",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/9617/12338. Element revision not encoded in vector tiles. Four approach stair segments. Northwest steps connect (−34,−10) and (−28,−6) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.menloparkmuseum.org/commemorative-history",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Art Deco commemorative tower, eight concrete buttresses rising from the terrace to the light bulb. Tower height 117 ft 8 in, glass bulb 13 ft 8 in.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "shaft": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "dark": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "base": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  }
};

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
 const pale=rgb('dedfda'),cream=rgb('efeee9'),stone=rgb('c0c2bd'),smoke=rgb('4b4741'),bronze=rgb('977c50'),gold=rgb('f6dc9a'),glass=rgb('fff4cc');
 const cone=(slot,bands,c,n=8)=>lathe(out,slot,[0,0],bands.map(([y,r])=>[y,r,r]),n,c,{rotation:Math.PI/8,capBottom:true});
 cone('base',[[-.47,8.4],[1.15,8.4],[1.31,8.22]],stone,[8,16,30,54][d]);
 cone('stone',[[1.29,4.27],[1.88,4.27],[2.09,4.03],[5.76,3.71]],pale);
 cone('shaft',[[5.54,3.41],[29.78,1.98],[34.69,1.72],[36.33,1.37]],stone);
 cone('dark',[[35.96,1.43],[36.34,1.48],[36.6,.91],[37.17,.87]],bronze);
 const n=[10,18,36,64][d];
 cone('glass',[[37.13,.77],[37.75,.88],[38.76,1.58],[39.41,1.75],[40.13,1.61],[40.83,1.12],[41.21,.58],[41.36,.096]],glass,n);
 const p=(a,y,r)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,F=facade([0,0],[Math.sin(a),-Math.cos(a)]);
  const bx=(slot,x,y,r,w,h,l,c)=>fbox(out,slot,F,x-w/2,x+w/2,y,y+h,r-l/2,r+l/2,c,{bottom:true});
  beam(out,'stone',p(a,2.08,3.64),p(a,35.98,1.38),.61,.81,cream);
  if(j%2===0){
   const m=[3,7,9,10][d];
   for(let k=0;k<m;k++)bx('base',0,-.08,13.98-k*6.31/m,3.86,.081+1.32*(k+1)/m,6.56/m,pale);
  }
  if(!d)continue;
  const b=a+Math.PI/8;
  beam(out,'dark',p(b,1.91,4.01),p(b,13.63,2.97),.78,.65,smoke);
  bx('dark',0,2.19,3.78,1.43,2.78,.23,smoke);
  bx('stone',0,5.12,3.7,1.73,.29,.42,cream);
  bx('stone',0,13.33,2.98,.93,.39,.69,pale);
  beam(out,'dark',p(a,17.83,2.998),p(a,32.18,2.04),.156,.088,bronze);
  if(d>1){
   for(const side of [-1,1]){
    const angle=a+side*.137;
    beam(out,'stone',p(angle,6.2,3.15),p(angle,32.68,1.79),.26,.37,pale);
   }
   for(let k=0;k<6;k++)bx('dark',0,2.74+k*.24,3.921,.83,.053,.061,bronze);
   if(j%2===0)for(const x of [-1.91,1.91])bx('base',x,.17,10.69,.32,1.51,6.75,stone);
  }
 }
 if(d){
  for(let j=0;j<5;j++)cone('dark',[[36.49+.138*j,.96],[36.58+.138*j,.95]],smoke,n);
  for(const [y,r] of [[38.76,1.592],[39.41,1.763],[40.13,1.623]])cone('glass',[[y-.028,r],[y+.032,r]],gold,n);
 }
 if(d>1)for(let j=0;j<(d===2?12:32);j++){
  const a=j*2*Math.PI/(d===2?12:32),rows=[[37.75,.89],[38.76,1.59],[39.41,1.76],[40.13,1.62],[40.83,1.13],[41.2,.56]];
  for(let k=1;k<rows.length;k++)beam(out,'glass',p(a,...rows[k-1]),p(a,...rows[k]),.031,.041,gold);
 }
  function exteriorDetails(){
    {
      cone('base',[[-.161,12.22],[.05,12.219]],rgb('b8bdc2'),[8,20,48,88][d])
      cone('base',[[.024,11.67],[.073,11.67]],rgb('929ca1'),[8,20,48,88][d])
      if(d>1)for(let i=0;i<36;i++){
        let t=i*Math.PI/18
        beam(out,'stone',p(t,.079,8.33),p(t,.079,11.93),.037,.042,pale)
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
