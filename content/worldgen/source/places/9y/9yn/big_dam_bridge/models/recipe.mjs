import {abox,lathe,rgb,quad4,tri,fan} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces={
 stone:{slot:'wall',graph:'stone_ashlar',roughness:.92,metallic:0},
 base:{slot:'foundation',graph:'concrete_plain',roughness:.92,metallic:0},
 steel:{slot:'trim',graph:'metal_painted',roughness:.57,metallic:.25},
 glass:{slot:'window',graph:'window_grid',roughness:.28,metallic:.21},
 roof:{slot:'roof',graph:'metal_painted',roughness:.66,metallic:.21},
 wall:{slot:'wall',graph:'concrete_plain',roughness:.91,metallic:0}
}
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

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

// A sealed strip with bisected deck joints to prevent gaps at bends.
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}


export const site={
  "id": "big_dam_bridge",
  "title": "Big Dam Bridge",
  "description": "Pedestrian and cycle crossing with bent approaches, diverting ramp and open overlooks over the Arkansas River.",
  "anchor": [
    -92.35789216,
    34.79285347
  ],
  "heading": -34.26896,
  "estimates": [
    "Offset from the story by 19 m east and 116.5 m south using the mapped reference. Local X heads -34.26896 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/big-dam-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Big Dam Bridge article coordinate -92.3581,34.7939. bridge spanning the Arkansas River between Little Rock and North Little Rock Article dimensions include 4,226 feet, 1,288 meters."
    },
    {
      "url": "https://en.wikipedia.org/?curid=7613458",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Big Dam Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/77002208",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184449091040, Big Dam Bridge bounds -378, -206, 416, 558 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/77002217",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184449091049, Big Dam Bridge bounds 263, -206, 355, -192 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/274787673",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184646876505, Big Dam Bridge bounds -428, 377, -346, 391 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -480.395,
      0,
      0
    ],
    [
      -333.923,
      6,
      134.892
    ],
    [
      -305.525,
      8,
      151.821
    ],
    [
      -256.44,
      10,
      152.594
    ],
    [
      -233.045,
      11,
      143.123
    ],
    [
      -210.668,
      11,
      124.488
    ],
    [
      77.496,
      11,
      -120.841
    ],
    [
      106.485,
      11,
      -134.971
    ],
    [
      123.985,
      11,
      -137.568
    ],
    [
      373.963,
      11,
      -117.291
    ],
    [
      409.943,
      10,
      -109.716
    ],
    [
      436.652,
      8,
      -90.308
    ],
    [
      480.395,
      0,
      0
    ]
  ],
  "width": 4.3,
  "bridgeFeatureIds": [
    35184449091040,
    77002208,
    35184449091049,
    77002217,
    35184646876505,
    274787673
  ],
  "fitEndpoints": true
};
const form={"style":"trail","span":0,"tower":0,"pierCount":18,"shade":"889390","h":22,"fork":-233.04525591854463,"girder":0.62};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 const {deck:p,width:w}=site,{h,span,girder,style,pierCount:N,tower,shade}=form,L=p.at(-1)[0]*2,half=L/2,C0=C(shade),v=w*.48;
 const line=(path,w,z,y,t,c,s='steel')=>ribbon(out,path,s,w,z,y,y+t,c);
 const at=(x,y=0,z=0)=>{let i=Math.max(1,p.findIndex(a=>a[0]>=x-.00001));let a=p[i-1],e=p[i],t=(x-a[0])/(e[0]-a[0]);return [x,y+a[1]+t*(e[1]-a[1]),z+a[2]+t*(e[2]-a[2])]};
 const bar=(a,e,t,c,s='steel',q=t)=>beam(out,s,a,e,t,q,c);
 const posts=(path,width)=>{
 line(path,width,0,-girder,girder,style==='water'?C('527984'):style==='timber'||style==='rope'?T:S,'base');
 const cutoff=width*.83;
 const join=path===p?path.findIndex(a=>Math.abs(a[0]-form.fork)<.01):0;
 const taper=(a,e)=>{let t=cutoff/Math.hypot(a[0]-e[0],a[2]-e[2]);return a.map((k,i)=>k+(e[i]-k)*t)};
 const right=[taper(path[join],path[join+1]),...path.slice(join+1)];
 const left=join>0?[...path.slice(0,join),taper(path[join],path[join-1])]:[];
 for(const interval of (join>0?[left,right]:[right]))for(const s of sides){
 const path=interval;
 const z=s*(width*.5-.11);
 if(d||p.length<=15)line(path,.19,z,.84,.13,C0);
 if(d){
 line(path,.33,z,-.21,.4,C0);
 if(d>1)line(path,.08,z,.48,.07,K);
 if(d===3)for(let j=0;j<5;j++)line(path,.045,z,.263+j*.112,.029,S);
 const step=Math.max(d===1?8:d===2?3.21:.94,L/[1,41,150,944][d]);
 for(let i=1;i<path.length;i++){
 const a=path[i-1],e=path[i],n=Math.ceil(Math.hypot(e[0]-a[0],e[2]-a[2])/step);
 const edge=j=>{let g=path[Math.max(0,j-1)],q=path[Math.min(j+1,path.length-1)],t=Math.atan2(q[2]-g[2],q[0]-g[0]),[x,y,u]=path[j];return [x-z*sin(t),y,u+z*cos(t)]};
 const aa=edge(i-1),bb=edge(i);
 for(let k=0;k<n;k++){let [x,y,u]=aa.map((val,j)=>val+(bb[j]-val)*k/n);b(x,y-.06,u,.108,.99,.108,C0,'steel')}
 }
 }
 }
 };
 posts(p,w);
 const pier=(x,q=w*.28,z=0,width=w)=>{
 let [,y,u]=at(x,0,z);const high=h+y-girder;
 const dam=x> -211&&x<78
 b(x,-h,u,dam?3.6:q,high+.08,dam?4.4:width*.66,A,'base')
 if(dam){
   b(x,-h-.08,u,7.77,h+6.51,9.8,P,'base')
   if(d){
    b(x,5.88,u,8.12,.92,10.23,A,'base')
    for(let s of sides)b(x,6.37,u+2.14*s,1.89,y-6.91,1.19,Q,'stone')
   }
   if(d>1)for(let j=0;j<9;j++)b(x,-h+2.83*j,u,7.84,.168,9.88,S,'base')
 }
 if(d){b(x,y-girder-1.42,u,q*1.29,1.46,width*.96,P,'stone');b(x,-h-.15,u,q*1.42,1.81,width*.83,I,'base')}
 if(d>1)for(const s of sides)b(x,-h,u+s*width*.32,q*.49,high,.37,P,'stone')
 };
 for(let i=0;i<N;i++)pier(-half+.95+(L-1.9)*i/Math.max(1,N-1));
 if(d>1&&w>5&&style!=='water'&&style!=='rail')for(let i=0;i<L-6;i+=Math.max(7,L/90))bar(at(i-half,.018),at(i+3-half,.018),.13,W,'steel',.026);
const [x,y,z]=at(form.fork);const path=[[x,y,z],[x-3,y-1,z+56],[x+81,y-8,z+243],[x+174,y-11,z+351]];posts(path,w);for(let i=1;i<4;i++){const [u,v,a]=path[i];b(u,-h,a,2,v+h,2,A)}for(let i=0;i<6;i++){let [u,a,t]=at((i-2.5)*101);l(u,t,[[a-1,4.04],[a+.12,4.02]],A,'base',8)}
l(x,z,[[y-1.23,w*1.39],[y+.071,w*1.39]],S,'base',10);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
