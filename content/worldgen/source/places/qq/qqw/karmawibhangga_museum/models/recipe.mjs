// The Museum of Hidden Things — The Borobudur museum’s interconnected joglo pavilions surround planted courts. Clay tiles rise in separate tiers over a teak colonnade.
export const site = {
  "id": "karmawibhangga_museum",
  "title": "Karmawibhangga Museum",
  "anchor": [
    110.20463403,
    -7.60412776
  ],
  "heading": 0,
  "description": "The Borobudur museum’s interconnected joglo pavilions surround planted courts. Clay tiles rise in separate tiers over a teak colonnade.",
  "footprint": [
    84,
    94
  ],
  "estimates": [
    "Group the mapped outlines into halls and connecting galleries. Roof pitches, ridge caps, courtyard shrubs and post spacings are illustrative."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/karmawibhangga-museum-wp",
      "license": "Qualla story overlay, factual reference only",
      "facts": "The Karmawibhangga Museum preserves photographs and artifacts from Borobudur's concealed base reliefs -- 160 carved panels depicting karma's workings that were deliberately hidden beneath stone encasement over a thousand years ago. The museum presents the concealed reliefs in a traditional Javanese joglo."
    },
    {
      "url": "https://www.openstreetmap.org/way/1190185642",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps Qualla archive z15, sequence 123645, 2026-10-21. Element revisions unavailable.",
      "facts": "Anchor on the museum compound. Follow the east and south ranges, leaving a center garden."
    },
    {
      "url": "https://www.openstreetmap.org/way/201295576",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps sequence 123645, 2026-10-21, no individual revision.",
      "facts": "Control for the dimensions and alignment of outer halls and connectors."
    },
    {
      "url": "https://www.openstreetmap.org/way/201295578",
      "license": "ODbL 1.0 © OpenStreetMap contributors. Protomaps sequence 123645, 2026-10-21, no individual revision.",
      "facts": "Control for the dimensions and alignment of outer halls and connectors."
    }
  ],
  "camera": [
    0.29,
    0.89
  ]
};
export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_painted_shingle",
    "roughness": 0.83,
    "metallic": 0
  }
};
import { abox, extrude, rgb, tri, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// Local metres. Profiles run from the bottom up with two horizontal radii.
export function build(out, level) {
 const L=level,S=(a,b,c,d)=>[a,b,c,d][L],tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const shade=(color,f=1)=>rgb(color).map(v=>Math.min(1,v*f))
 function box(x,y,z,w,h,d,c,slot='wall'){
   abox(out,slot,[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2],shade(c))
 }
 function profile(x,z,bands,c,n=8,jitter=0,slot='wall',phase=0){
   const rings=bands.map(([y,a,b=a,u=0,v=0],j)=>Array.from({length:n},(_,i)=>{
     const t=phase+tau*i/n,k=1+jitter*(.6*sin(3*t+x)+.3*cos(5*t-z)+.1*cos(j+t*2))
     return [x+u+a*k*cos(t),y,z+v+b*k*sin(t)]
   }))
   for(let i=0;i<n;i++){
     const k=(i+1)%n
     for(let j=1;j<rings.length;j++){
       const a=rings[j-1],b=rings[j],v=shade(Array.isArray(c)?c[(j-1)%c.length]:c,1+jitter*cos(3*i))
       tri(out,slot,a[i],b[i],b[k],v);tri(out,slot,a[i],b[k],a[k],v)
     }
     if(i>0&&i<n-1){
       const a=rings[0],b=rings.at(-1)
       tri(out,slot,a[0],a[i],a[k],shade(Array.isArray(c)?c[0]:c))
       tri(out,slot,b[0],b[k],b[i],shade(Array.isArray(c)?c[(rings.length-2)%c.length]:c))
     }
   }
 }
 function rock(x,y,z,a,h,b,c,n=S(5,8,11,16),j=.14){
   profile(x,z,[[y,a*.92,b*.87],[y+.52*h,a,b],[y+.86*h,a*.79,b*.8,a*.07],[y+h,a*.42,b*.36]],c,n,j)
 }
 function hip(x,y,z,w,h,d,c,top=.54,over=.1){
   const ring=(u,v,t)=>[[-u,-v],[-u,v],[u,v],[u,-v]].map(([a,b])=>[a+x,t+y,b+z])
   const A=ring(w/2,d/2,0),B=ring(w/2,d/2,over),C=ring(w*top/2,d*.09,h)
   for(let i=0;i<4;i++){let j=(i+1)%4
     quad4(out,'roof',A[i],A[j],B[j],B[i],shade(c,.79))
     quad4(out,'roof',B[i],B[j],C[j],C[i],rgb(c))
   }
   quad4(out,'roof',...A.reverse(),rgb(c));quad4(out,'roof',...C,rgb(c))
 }


 const brick='564137',tile='65473c',teak='543824',sand='dfc597'
 for(const [x,z,w,d,high] of [[0,35,20,16,1],[0,-4,21,19,1],[33,-10,13,41,0],[28,18,18,13,0],[21,-40,25,13,0],[-32,8,18,12,0],[-26,24,10,20,0]]){
 const h=high?5.1:3.84
 box(x,-.39,z,w,.91,d,'a08466')
 box(x,.51,z,w-4,h-.58,d-4,sand)
 hip(x,h-.19,z,w+1.5,high?4.217:2.664,d+1.4,brick,.61,.32)
 if(high)hip(x,h+2.09,z,w*.78,5.813,d*.58,tile,.268,.28)
 for(let k of [-1,1]){
 box(x,.63,z+k*(d/2-2),w*.46,h*.67,.14,teak)
 if(L){
 const n=Math.ceil(w/3.67)
 for(let j=0;j<=n;j++){
 const u=x+(w-.94)*(j/n-.5)
 box(u,.47,z+k*(d/2-.45),.32,h-.55,.32,teak)
 if(L>1)box(u,.51,z+k*(d/2-.45),.61,.48,.61,'6a6255')
 }
 box(x,h-.34,z+k*(d/2-.47),w,.21,.32,teak)
 if(L>1)for(let j=1;j<9;j++)box(x+w*.45*(j/9-.5),.69,z+k*(d/2-1.88),.11,h*.66,.15,'bc844b')
 }
 }
 if(L)box(x,h+(high?6.61:2.71),z,w*(high?.45:.64),.33,.51,'6e3627')
 }
 for(let [x,z,w,d] of [[17,-5,15,5],[32,-31,6,12],[-14,5,16,6],[-13,36,14,5],[13,19,5,31]]){
 box(x,-.1,z,w,3.35,d,sand)
 hip(x,3.18,z,w+1,1.4,d+1,tile)
 }
 if(L)for(let i=0;i<S(0,9,23,43);i++){
 let t=tau*i/S(0,9,23,43)
 rock(3+13*cos(t),-.3,-24+7.2*sin(t),2.2,2.2+1.4*sin(7*t),1.91,i%2?'61784b':'465b30')
 }
 for(let i=0;i<3;i++)box(0,-.23,44.1-i*.47,7.5,.39+i*.19,.55,'c6b392')


}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
