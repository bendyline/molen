import { abox, lathe, rgb, quad4, facade, fbox, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "us_space_rocket_center",
  "title": "U.S. Space & Rocket Center — Saturn V and Davidson Center",
  "anchor": [
    -86.65591514,
    34.71110143
  ],
  "heading": -28.1,
  "footprint": [
    205,
    82
  ],
  "buildingCutout": {
    "outline": [
      [
        -194,
        -21
      ],
      [
        -38,
        -21
      ],
      [
        -35,
        -4
      ],
      [
        -5,
        10
      ],
      [
        -4,
        41
      ],
      [
        -74,
        47
      ],
      [
        -101,
        37
      ],
      [
        -101,
        17
      ],
      [
        -194,
        17
      ]
    ],
    "minimumCoverage": 0.58,
    "basis": "Replace the footprint of Davidson Center while retaining other Rocket Center buildings."
  },
  "camera": [
    0.63,
    0.36
  ],
  "description": "The Huntsville Saturn V replica, black roll markings, bell cluster and escape tower next to the stepped Davidson Center gallery and a detached F-1 display.",
  "estimates": [
    "Use the outdoor rocket as origin. Turn the hall’s long axis 28.1° north of east. Extrude the mapped 20 m gallery with lower annexes and glazed corners. Embed the display supports and hall base at local grade.",
    "Model the approximately 111 m exterior article with estimated stage heights, bands, support frames, fairings, engine bells and rib details. Glazing colors, mullions and service structures are schematic. The indoor vehicle and other campus exhibits are outside the modeled area."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/u-s-space-rocket-center-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The Davidson Center houses the original Saturn V dynamic test vehicle. The outdoor vertical landmark is a replica.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=988975",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for U.S. Space & Rocket Center.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/304569947",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8496/13011. Element revision not encoded in vector tiles. Height 20 m. Long facade from (−335,109) to (−208,41) m and south annex to (−203,105) m relative to story pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/3091286888",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8496/13011. Element revision not encoded in vector tiles. Saturn V Rocket point at (−160,32) m relative to campus story coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/11977670033",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8496/13011. Element revision not encoded in vector tiles. F-1 display (−165,10) relative to the same coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.rocketcenter.com/Travel",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Outdoor white replica with black bands adjacent to a glazed museum hall.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.hmdb.org/m.asp?m=85601",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Site marker records the 1999 full-scale replica at over 363 ft.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "skin": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  }
};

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
 const white=rgb('eeefeb'),black=rgb('22282e'),gray=rgb('acaeab'),silver=rgb('c7cece'),steel=rgb('616b72'),deep=rgb('333f48'),blue=rgb('667984'),ochre=rgb('ae6548');
 const b=(...a)=>block(out,...a),n=[12,24,40,64][d],tau=2*Math.PI;
 const P=(a,y,r)=>[r*Math.cos(a),y,r*Math.sin(a)];
 // Continuous skin. Alternating panels are part of the cylinder for all views.
 const profile=[[4.8,5.05],[9.3,5.05],[16.24,5.05],[34.9,5.05],[39,5.05],[43,5.05],[57.91,5.05],[60.5,5.05],[66.1,3.32],[69.1,3.32],[79.9,3.32],[82.5,3.32],[90.83,1.97],[95.59,1.97],[99.2,.54]];
 for(let i=0;i<n;i++){
  const a=tau*i/n,u=tau*(i+1)/n,odd=Math.floor(8*i/n)%2;
  for(let j=0;j<profile.length-1;j++){
   const [y,r]=profile[j],[Y,R]=profile[j+1];
   const color=j===12?silver:j===4||j===10||odd&&[0,1,3,6,7,8].includes(j)?black:white;
   quad4(out,'skin',P(a,y,r),P(a,Y,R),P(u,Y,R),P(u,y,r),color);
  }
 }
 fan(out,'skin',Array.from({length:n},(_,i)=>P(tau*i/n,4.8,5.05)),black);
 fan(out,'skin',Array.from({length:n},(_,i)=>P(-tau*i/n,99.2,.54)),white);
 turn(out,'skin',0,0,[[102.83,.39],[109.7,.39],[111.39,.014]],d?12:6,white);
 if(!d)turn(out,'skin',0,0,[[99.1,.49],[102.93,.31]],6,white);
 else for(let i=0;i<4;i++){
  const a=i*tau/4;
  beam(out,'skin',P(a,98.62,.67),P(a,102.95,.32),.096,.107,white);
  for(let j=0;j<4;j++)beam(out,'skin',P(a,98.71+j,.67-j*.088),P(a+tau/4,99.71+j,.58-j*.088),.07,.07,white);
 }
 turn(out,'base',0,0,[[-.8,10.48],[.33,10.47],[.58,9.6]],n,gray);
 for(let i=0;i<5;i++){
  const a=i*tau/4,[x,,z]=P(a,0,i===4?0:3.47);
  turn(out,'trim',x,z,[[1.04,1.68],[2.45,1.36],[3.91,.84],[4.89,1.32]],[5,9,16,22][d],deep);
  if(d>1)for(let k=0;k<5;k++){
   const y=1.15+k*.49,r=1.76-.148*k;
   turn(out,'trim',x,z,[[y,r],[y+.091,r]],14,steel);
  }
  if(i===4)continue;
  const u=a+Math.PI/4;
  beam(out,'base',P(u,.42,6.66),P(u,5.55,4.62),1.37,1.87,steel);
  if(d){
   const f=facade([4.84*Math.cos(u),4.84*Math.sin(u)],[Math.sin(u),-Math.cos(u)]);
   fbox(out,'skin',f,-1.27,1.27,4.83,8.52,-.68,1.31,white,{bottom:true});
   beam(out,'skin',P(u,8.15,5.56),P(u,13.01,4.67),1.82,1.08,white);
   beam(out,'skin',P(u,8.3,5.12),P(u,4.98,8.54),.27,1.13,white);
  }
 }
 if(d)for(const [y,r,color] of [[8.95,5.09,white],[39.3,5.091,black],[42.99,5.12,white],[57.96,5.113,black],[66.19,3.41,white],[79.71,3.39,white],[82.36,3.39,black],[90.91,2.03,gray],[95.57,2.04,silver]]){
  turn(out,'skin',0,0,[[y,r],[y+.19,r]],n,color);
 }
 if(d>1){
  for(let i=0;i<(d===2?56:112);i++){
   const a=tau*(i+.5)/(d===2?56:112);
   for(const [y,h,r] of [[5.4,3.37,5.035],[35,3.88,5.035],[66.41,2.59,3.31]])beam(out,'skin',P(a,y,r),P(a,y+h,r),.074,.089,Math.floor(8*a/tau)%2?black:white);
  }
  for(const a of [0,Math.PI]){
   beam(out,'trim',P(a,11,5.07),P(a,38.62,5.07),.42,.27,silver);
   beam(out,'trim',P(a,43.32,5.07),P(a,57.78,5.07),.41,.29,silver);
  }
 }
 // The F-1 on its own plinth north of the vertical replica.
 if(d){
  b('base',6,-.48,-22,5.54,.93,5.54,gray);
  turn(out,'trim',6,-22,[[.44,1.88],[3,1.21],[3.54,.76],[4.61,.92],[5.26,.69]],16,steel);
  if(d>1)for(let k=0;k<5;k++)turn(out,'trim',6,-22,[[.51+k*.46,1.91-.13*k],[.64+k*.46,1.89-.13*k]],16,ochre);
 }
 // Main 20 m gallery and the stepped south face.
 for(const [x,z,w,l,h] of [[-115.5,-.5,151,29,19.75],[-68.91,24,58,22.19,15.52],[-59.51,39.16,25,9.96,11.47],[-26.89,29.59,26.53,18.68,13.16]]){
  b('base',x,-.72,z,w+.19,1.81,l+.23,gray);
  b('glass',x,.91,z,w,h-1,l,blue);if(d>1)for(let j=-7;j<=7;j++)b('trim',x+j*w*.062,1.118,z+.504*l,.232,h-1.457,.447,white)
  b('roof',x,h-.21,z,w+.81,.53,l+.86,silver);
  if(d){
   for(const s of [-1,1]){
    b('skin',x,h-3.22,z+s*l*.5,w+.35,3.09,.33,white);
    b('skin',x+s*w*.5,h-3.21,z,.42,3.08,l+.38,white);
    const count=Math.ceil(w/(d>1?4:9));
    for(let i=0;i<=count;i++)b('trim',x+w*(i/count-.5),.96,z+s*l*.5,.32,h-3.89,.37,silver);
    if(d>1){
     for(let i=0;i<l;i+=3.35)b('trim',x+s*w*.5,.95,z-l/2+i,.39,h-3.95,.26,silver);
     for(let i=3.89;i<h-3;i+=3.5)b('trim',x,i,z+s*l*.5,w,.213,.32,gray);
    }
   }
  }
 }
 const F=facade([-27,9],[.77,.64]);
 fbox(out,'glass',F,-16,16,.02,13.41,-4,9.11,blue,{bottom:true});
 fbox(out,'roof',F,-16.45,16.45,13.21,13.89,-4.57,9.85,white,{bottom:true});
 if(d===3)for(let j=0;j<12;j++){
  const x=-183+j*12.21;
  b('trim',x,19.99,-.59,3.64,.92,4.19,gray);
  turn(out,'trim',x,-.59,[[20.85,1.22],[21.03,1.21]],16,steel);
  for(let i=0;i<4;i++)b('trim',x+1.52+i*2.73,20.021,-.51,.13,.109,28.98,white);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
