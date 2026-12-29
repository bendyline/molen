import { lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "fort_ancient_north_gateway",
  "title": "Fort Ancient — North Fort gateway and Twin Mounds",
  "anchor": [
    -84.08611378,
    39.40830435
  ],
  "heading": 0,
  "camera": [
    0.91,
    0.88
  ],
  "description": "A section of the Fort Ancient ceremonial landscape at the North Fort gateway. Twin grassy mounds flank the road outside two sweeping six-metre banks.",
  "estimates": [
    "Model only the prominent northeastern entrance and the paired mounds outside it. Place the north mound at the mapped point and its southern partner 45 m across SR 350, in a true east and south frame. Leave the present road corridor open.",
    "Estimate the wall alignment west of the mounds and east of the Mound Wall marker. The curved returns, mound diameters around 29 m, mound heights near 3.6 m, exposed limestone and grass variations are interpretive. Level the axes of the local profiles around the road grade."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fort-ancient-lebanon-ohio-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The Ohio hilltop enclosure is a ceremonial earthwork with frequent openings and stone paving by its earthen banks.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=1138135",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Fort Ancient.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/relation/19457683",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8730/12475. Element revision not encoded in vector tiles. Twin Mounds marker at (389,−80) m relative to the article.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/857011990",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8730/12475. Element revision not encoded in vector tiles. SR 350 axis between (342,−59) and (393,−57) m relative to story.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/relation/19457684",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/8730/12475. Element revision not encoded in vector tiles. Mapped Mound Wall feature at (130,−145) m northwest of the gate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://whc.unesco.org/document/192681#page=115",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "North Fort walls approximately 6 m high near the road. Two mounds outside the northeast gateway, 45 m between centers across the road.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "grass": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "stone": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  }
};

// Closed sections through a curved earth bank. The cross section goes up the
// inward face and down the outward side, then underneath to return.
function bank(out,start,end,steps,profile,point,colors){
 const ring=i=>profile.map(([r,y])=>point(start+(end-start)*i/steps,r,y));
 for(let i=0;i<steps;i++){
  const a=ring(i),b=ring(i+1);
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length,c=colors[Math.min(j,colors.length-1)];
   tri(out,'grass',a[j],b[j],b[k],c);
   tri(out,'grass',a[j],b[k],a[k],c);
  }
  if(i===0)fan(out,'grass',a,colors[0]);
  if(i===steps-1)fan(out,'grass',b.reverse(),colors[0]);
 }
}

export function build(out,d){
 const sod=rgb('71854f'),sun=rgb('96a25c'),dark=rgb('62783f'),brown=rgb('8b8157'),stone=rgb('988a76');
 for(const s of [-1,1]){
  const cx=32.15-.85*s,cz=.5+s*22.5,rx=s>0?14.3:15.1,rz=13.6,h=s>0?3.5:3.84;
  const n=[9,21,33,63][d],m=[4,9,17,35][d];
  const point=(i,j)=>{
   const a=2*Math.PI*i/n,f=j/m,r=(.008+.992*f)*(1+.034*Math.sin(3*a+s)+.023*Math.cos(5*a-s));
   return [cx+rx*r*Math.cos(a),h*(1-f**1.86)-.17+.051*Math.cos(s+4*a)*f,cz+rz*r*Math.sin(a)];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),e=point(i,j+1),color=j<m*.34?sun:j<m*.9?sod:dark;
   tri(out,'grass',a,b,c,color);tri(out,'grass',a,c,e,color);
  }
  fan(out,'grass',Array.from({length:n},(_,i)=>point(i,0)).reverse(),sun);
  fan(out,'grass',Array.from({length:n},(_,i)=>[point(i,m)[0],-1.3,point(i,m)[2]]),dark);
  for(let i=0;i<n;i++){
   const a=point(i,m),b=point(i+1,m);
   quad4(out,'grass',[a[0],-1.3,a[2]],a,b,[b[0],-1.3,b[2]],dark);
  }
  // Swept irregular bank with a rounded rise and a broken terminal next to the road.
  const pointOnWall=(t,r,y)=>{
   const f=t*s,curve=(s<0?52:24)*f*f,amp=.18+.82*Math.min(1,Math.sin(f*2.6)*1.75);
   return [-26-curve+1.83*Math.sin(f*6)+r*(.7+.3*amp),y<0?y:y*amp*(.94+.065*Math.sin(f*5)),s*(9+f*61)];
  };
  const section=[[-12,-.28],[-8,2.68],[-4,5.43],[-1,5.96],[2,5.82],[6,4.39],[10,1.76],[12,-.27],[12,-1.42],[-12,-1.42]];
  bank(out,s===1?0:-1,s===1?1:0,[10,22,53,94][d],section,pointOnWall,[dark,sod,sun,sun,sun,sod,dark,brown]);
  if(d)for(let j=0;j<[0,10,31,65][d];j++){
   const t=s*(.09+.61*j/[0,10,31,65][d]),[x,,z]=pointOnWall(t,11.5+.76*Math.sin(j*4),0);
   lathe(out,'stone',[x,z],[[-.29,.72,.48],[.18+.11*Math.sin(j),.55+.16*Math.cos(j),.33+.14*Math.sin(j*5)]],[0,5,7,9][d],j%3?stone:rgb('a79b82'),{capBottom:true,rotation:j*.7});
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
