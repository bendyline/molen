import { abox, lathe, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "strataca_salt_museum",
  "title": "Strataca — Kansas Underground Salt Museum",
  "anchor": [
    -97.86767985,
    38.04356525
  ],
  "heading": 0,
  "footprint": [
    37,
    42
  ],
  "camera": [
    -0.74,
    0.42
  ],
  "description": "The surface entrance to the underground Kansas salt museum. A diagonal orange-framed glass lobby fronts a gray industrial hall and an enclosed shaft wing. A short mine train stands on its display track.",
  "estimates": [
    "Use north-up coordinates from the footprint. Set the lobby on the diagonal southwest face and project the 17 m wide service wing to the north. Keep the foundation just below the entrance grade.",
    "The roof heights of 7–13 m, elevator housing, industrial cladding and vehicle proportions are estimates. Portal color blocks suggest the entrance without reproducing branding or murals. No underground geometry is included."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/strataca-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The elevator reaches the salt workings 650 feet below the museum. Surface buildings are the visual reference from above.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=30239217",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Strataca.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/256355888",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/7475/12634. Element revision not encoded in vector tiles. Museum footprint and 3650 address. Exterior 36 by 41 m. Entrance spans (−25,27) to (−16,36) relative to the article. Northern block spans (−9,−5) to (8,13).",
      "date": "2026-12-27"
    },
    {
      "url": "https://underkansas.org/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Glass entry with orange columns, blue upper panel, approach bollards and vintage mine train on display.",
      "date": "2026-12-27"
    },
    {
      "url": "https://underkansas.org/about-strataca/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "3650 East Avenue G. The museum is 650 feet underground.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "wall": {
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
  "iron": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});

export function build(out,d){
 const gray=rgb('abaead'),roof=rgb('d3d2c9'),base=rgb('999992'),dark=rgb('3b464d'),orange=rgb('de672f'),navy=rgb('2d343e'),glass=rgb('48646d'),steel=rgb('737c82'),safety=rgb('df9c39');
 const b=(...args)=>block(out,...args);
 const hall=(x,z,w,l,y)=>{
  b('base',x,-.58,z,w+.21,.97,l+.21,base);
  b('wall',x,.36,z,w,y-.38,l,gray);
  b('roof',x,y-.14,z,w+.45,.39,l+.45,roof);
  if(d){
   for(const s of [-1,1]){
    b('iron',x+s*(w/2+.14),y-.51,z,.22,.48,l+.5,dark);
    b('iron',x,y-.49,z+s*(l/2+.12),w+.44,.42,.2,dark);
   }
  }
 };
 hall(0,5,36,14,7.41);
 hall(5,14.91,26,6.21,7.38);
 hall(6.51,-10.95,17,18.04,9.12);
 b('wall',6.64,9.19,-13.37,9.15,3.71,9.85,gray);
 b('roof',6.64,12.78,-13.37,9.65,.41,10.23,roof);
 // Projecting entrance at the southwest chamfer.
 const F=facade([-13.5,16.5],[1,1]);
 const entry=(slot,x,y,z,w,h,len,c)=>fbox(out,slot,F,x-w/2,x+w/2,y,y+h,z-len/2,z+len/2,c,{bottom:true});
 entry('base',0,-.56,.62,17.11,.67,11.52,roof);
 entry('wall',0,.04,-4.14,12.79,8.51,8.25,dark);
 entry('glass',0,.17,.01,11.64,4.61,.27,glass);
 entry('iron',0,4.69,.17,12.69,3.96,.49,navy);
 entry('roof',0,8.59,-4.04,13.17,.22,9.39,roof);
 entry('iron',0,4.24,.79,13.12,.36,2.11,steel);
 for(const s of [-1,1]){
  entry('iron',5.6*s,.08,.52,.6,4.27,1.28,orange);
  entry('wall',6.23*s,.08,.12,.39,8.42,.64,steel);
 }
 b('glass',5,.94,18.02,22.8,3.89,.21,navy);
 b('iron',17.99,.17,7,.19,4.83,5,dark);
 if(d){
  for(let i=-5;i<=5;i++)entry('iron',i,.11,.164,.092,4.13,.18,steel);
  entry('iron',0,3.01,.21,10.7,.123,.13,steel);
  for(let i=-3;i<=3;i++)if(i!==0)entry('base',i*1.91,.09,4.7,.29,.91,.29,base);
  for(const z of [-17,-13,-9,-5])b('glass',15.014,5.91,z,.159,1.65,2.93,glass);
  for(let i=0;i<8;i++)b('iron',7.02,10.45+i*.21,-18.34,5.21,.086,.19,dark);
  for(const [x,z] of [[1,4],[8,9],[-8,2]]){
   b('iron',x,7.58,z,2.69,1.27,2.12,steel);
   turn(out,'iron',x,z,[[8.74,.81],[8.91,.82]],12,dark);
  }
 }
 // A short mine train on narrow-gauge display rails.
 for(const z of [22.93,23.77])b('iron',3.4,.09,z,11.92,.14,.093,dark);
 for(let i=0;i<3;i++){
  const x=-.1+3.35*i;
  b('iron',x,.53,23.35,3.06,.31,1.39,dark);
  b('iron',x,.82,23.35,2.79,i?.86:.74,1.22,i?steel:safety);
  if(!i){
   b('glass',x+.91,1.54,23.35,.99,.77,1.2,glass);
   b('iron',x+.91,2.27,23.35,1.24,.129,1.47,safety);
  }
  for(const side of [-1,1])for(const z of [22.93,23.77])b('iron',x+side,.19,z,.48,.46,.29,steel);
 }
 if(d>1){
  for(let i=0;i<18;i++)b('base',-2.4+i*.68,-.02,23.35,.23,.145,1.52,base);
  for(let i=0;i<48;i++){
   const z=-1.99+i*.416;
   b('iron',18.034,.43,z,.086,6.41,.051,steel);
  }
  for(let i=0;i<34;i++){
   const x=-1.91+i*.5;
   b('iron',x,.39,-20.024,.063,8.24,.129,steel);
  }
  for(const s of [-1,1])entry('iron',s*.14,.86,.33,.061,.92,.134,roof);
  for(let i=0;i<10;i++)b('iron',-5.4+i*2.32,.8,18.151,.07,4.17,.094,gray);
 }
 if(d===3){
  for(let i=0;i<48;i++)b('roof',-17.64+i*.75,7.644,4.98,.073,.063,13.98,gray);
  for(let i=0;i<24;i++)b('roof',-1.6+i*.69,9.353,-10.88,.062,.057,17.89,gray);
 }
  if(d>1)for(let k=-8;k<=8;k++)entry('iron',k*.664,.317,.196,.072,3.771,.097,steel)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
