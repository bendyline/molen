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
  "id": "hannibal_bridge",
  "title": "Hannibal Bridge",
  "description": "Kansas City Hannibal rail crossing, interpreted on the present successor alignment with swing pier and trusses.",
  "anchor": [
    -94.58898785,
    39.11296949
  ],
  "heading": 63.11155,
  "estimates": [
    "Offset from the story by -33.5 m east and -30 m south using the mapped reference. Local X heads 63.11155 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/hannibal-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Hannibal Bridge article coordinate -94.5886,39.1127. The article distinguishes the lost 1869 span and its nearby successor. The latter is modeled here using BNSF tracks. Axis uses mapped endpoints [[-141,-242],[74,182]] in local east and south metres."
    },
    {
      "url": "https://en.wikipedia.org/?curid=5993141",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Hannibal Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/1029494938",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185401583770, BNSF St. Joseph Subdivision bounds -143, -243, -18, -20 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/18417388",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184390506220, BNSF St. Joseph Subdivision bounds -39, -50, 76, 183 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -237.698,
      0,
      0
    ],
    [
      237.698,
      0,
      0
    ]
  ],
  "width": 9,
  "bridgeFeatureIds": [
    35185401583770,
    1029494938,
    35184390506220,
    18417388
  ],
  "fitEndpoints": true
};
const form={"h":16,"style":"rail","span":333,"pierCount":8,"shade":"59483d","girder":1.47,"tower":0};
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
 for(const s of sides){
 const z=s*(width*.5-.11);
 if(d||p.length<=4)line(path,.19,z,.84,.13,C0);
 if(d){
 line(path,.33,z,-.21,.4,C0);
 if(d>1)line(path,.08,z,.48,.07,K);
 const step=Math.max(d===1?8:d===2?3.5:1.86,L/[1,41,150,380][d]);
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
 if(d>1){l(x,u,[[-h-.21,2.76],[-h+1.66,2.73],[-girder-1.57,2.34],[-girder-1.24,2.72],[-girder+.02,2.68]],P,'stone',d===3?34:12);return}
 b(x,-h,u,q,high+.08,width*.66,A,'base');
 if(d){b(x,y-girder-1.42,u,q*1.29,1.46,width*.96,P,'stone');b(x,-h-.15,u,q*1.42,1.81,width*.83,I,'base')}
 if(d>1)for(const s of sides)b(x,-h,u+s*width*.32,q*.49,high,.37,P,'stone')
 };
 for(let i=0;i<N;i++)pier(-half+.95+(L-1.9)*i/Math.max(1,N-1));
 if(d>1&&w>5&&style!=='water'&&style==='road')for(let i=0;i<L-6;i+=Math.max(7,L/90))bar(at(i-half,.018),at(i+3-half,.018),.13,W,'steel',.026);


 const lattice=(x0,x1,y,barHeight,cells,bow=0)=>{
  for(const s of sides){
   const n=cells[d],z=s*v,T0=d?.59:1.28;
   const pt=(i,k=1)=>at(x0+(x1-x0)*i/n,y+k*(barHeight+bow*Math.min(1,4*Math.min(i,n-i)/n)),z);
   if(!bow)bar(pt(0),pt(n),T0,C0);
   if(y<0)bar(pt(0,0),pt(n,0),T0,C0);
   for(let i=0;i<n;i++){
    if(bow)bar(pt(i),pt(i+1),T0,C0);
    bar(pt(i,i%2),pt(i+1,(i+1)%2),d?.45:1.56,C0);
    if(d>1||i===0||d&&i%2===0)bar(pt(i),pt(i,0),d?.47:.89,C0);
    if(d&&s>0&&(d>1||i%2===0)){let a=pt(i);bar(a,[a[0],a[1],-a[2]],.36,C0)}
    if(d===3&&i%2)bar(pt(i,1),pt(i+1,0),.21,A);
   }
   bar(pt(n),pt(n,0),.66,C0);
  }
 };
// Swing span and adjacent through trusses. Tie depth tapers towards each seat.
 for(let j=1;j<=3;j++)lattice((j-2.5)*(L-1.9)/7,(j-1.5)*(L-1.9)/7,0,7.2,[4,6,10,14],j===2?5.84:2.16)
 if(d>0)l(0,0,[[-h-.16,5.16],[-h+1.53,5.02],[-girder-1.34,4.44],[-girder,4.79]],A,'stone',[5,9,16,32][d])
 else pier(0,9.12)
 if(d>1)for(let s of sides){
   let x=s*L*1.5/7
   for(let j of sides)bar(at(x,0,v*j),at(x,7.41,v*j),.93,C0)
   bar(at(x,7.41,-v),at(x,7.41,v),1.04,C0)
 }

for(let u of (w>7?[-1.94,1.94]:[0])){for(let s of sides)line(p,.135,u+s*.72,.13,.2,K);if(d>1)for(let i=-half+.3;i<half-.3;i+=Math.max(.85,L/280))bar(at(i,.086,u-1.31),at(i,.086,u+1.31),.26,T,"wall",.14)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
