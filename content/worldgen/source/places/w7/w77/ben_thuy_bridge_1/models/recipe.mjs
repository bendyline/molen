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
  "id": "ben_thuy_bridge_1",
  "title": "Bến Thủy Bridge 1",
  "description": "Bến Thủy 1 crosses the Lam with a trussed center section on concrete piers and lower girder approaches.",
  "anchor": [
    105.70854487,
    18.6463832
  ],
  "heading": 31.00816,
  "estimates": [
    "Offset from the story by 19.5 m east and 12 m south using the mapped reference. Local X heads 31.00816 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/ben-thuy-bridge-1-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Bến Thủy Bridge 1 article coordinate 105.70836,18.646491. Thirteen spans reported, 630.5 m. The continuous mapped deck includes some additional approach length. Axis uses mapped endpoints [[-265,-159],[304,183]] in local east and south metres."
    },
    {
      "url": "https://en.wikipedia.org/?curid=69324745",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Bến Thủy Bridge 1."
    },
    {
      "url": "https://www.openstreetmap.org/way/1180367768",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185552456600, Cầu Bến Thủy 1 bounds 5, 9, 238, 152 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1180367768",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185552456600, Cầu Bến Thủy 1 bounds -267, -162, 90, 45 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1180367774",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185552456606, Cầu Bến Thủy 1 bounds -264, -159, 77, 45 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1180367774",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185552456606, Cầu Bến Thủy 1 bounds 18, 9, 238, 144 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/1180367768",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185552456600, Cầu Bến Thủy 1 bounds 202, 113, 308, 190 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -331.936,
      0,
      0
    ],
    [
      331.936,
      0,
      0
    ]
  ],
  "width": 14,
  "bridgeFeatureIds": [
    35185552456600,
    1180367768,
    35185552456606,
    1180367774
  ],
  "fitEndpoints": true
};
const form={"h":18,"style":"road","span":225,"pierCount":14,"shade":"616e70","girder":2.2,"tower":0};
export function build(out,d){
 const target=out,budget=[995,3980,15970,63950][d];let triangles=0;
 const wrap=name=>(slot,material,pts,...args)=>{triangles+=pts.length-2;target[name](slot,material,pts,...args)};
 out={addTriangle:wrap('addTriangle'),addQuad:wrap('addQuad'),addConvexPolygon:wrap('addConvexPolygon')};
 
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
 b(x,-h,u,q,high+.08,width*.66,A,'base');
 if(d){b(x,y-girder-1.42,u,q*1.29,1.46,width*.96,P,'stone');b(x,-h-.15,u,q*1.42,1.81,width*.83,I,'base')}
 if(d>1)for(const s of sides)b(x,-h,u+s*width*.32,q*.49,high,.37,P,'stone')
 };
 for(let i=0;i<N;i++)pier(-half+.95+(L-1.9)*i/Math.max(1,N-1));
 if(d>1&&w>5&&style!=='water'&&style==='road')for(let i=0;i<L-6;i+=Math.max(7,L/90))bar(at(i-half,.018),at(i+3-half,.018),.13,W,'steel',.026);


 const lattice=(x0,x1,y,barHeight,cells,bow=0)=>{
  for(const s of sides){
   const n=cells[d],z=s*v,T0=d?.59:1.28;
   const pt=(i,k=1)=>at(x0+(x1-x0)*i/n,y+k*(barHeight+bow*(1-(2*i/n-1)**2)),z);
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
lattice(-L*2.5/13,L*2.5/13,0,12.91,[16,26,42,57]);for(let s of sides)line(p,2.52,s*4.16,-3.72,1.81,S,'base')
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('c9cfca'),primary=C0,depth0=girder;
 const submit=(min,units,put)=>{if(d>=min) {if(triangles+units*12<=budget)put()}};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
   edgeStrip(1,v,-.397,.52,.657,flange,'base')
   edgeStrip(2,w*.363,.04,.294,.615,flange,'base')
   for(let j=0;j<N;j++){
     const x=(L-1.9)*(j/(N-1)-.5)
     submit(1,2,()=>{for(const s of sides)
      beamAt([x,-girder-6.69,s*2.48],[x,-girder-.49,s*w*.407],1.74,primary,1.727,'base')})
     for(const s of sides){
      const y=8.37,X=x
      if(X>half)continue
      submit(2,4,()=>{
       block(X,.04,s*v,.154,y-.11,.161,primary)
       beamAt([X,y-.09,s*v],[X,y+.51,s*v*.886],.112,primary)
       beamAt([X,y+.51,s*v*.886],[X,y+.64,s*v*.643],.112,primary)
       block(X,y+.5,s*v*.669,.227,.202,.795,flange)
      })
     }
   }
  
 }
 
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
