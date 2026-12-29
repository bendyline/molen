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
  "id": "thomas_viaduct",
  "title": "Thomas Viaduct",
  "description": "Eight curved masonry arches carry two rail lines over Maryland’s Patapsco valley.",
  "anchor": [
    -76.713171,
    39.22146904
  ],
  "heading": 102.43956,
  "estimates": [
    "Offset from the story by 14 m east and 22 m south using the mapped reference. Local X heads 102.43956 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/thomas-viaduct-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Thomas Viaduct article coordinate -76.71333333333334,39.22166666666667. Mapped Capital Subdivision curve, 26 ft wide stone deck. Eight openings. Axis uses mapped endpoints [[36.5,-80],[-8.5,124]] in local east and south metres."
    },
    {
      "url": "https://en.wikipedia.org/?curid=4638720",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Thomas Viaduct."
    },
    {
      "url": "https://www.openstreetmap.org/way/24513958",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184396602790, Capital Subdivision bounds -13, -81, 193, 640 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -104.452,
      0,
      0
    ],
    [
      -85.697,
      0,
      6.103
    ],
    [
      -49.264,
      0,
      13.427
    ],
    [
      -19.983,
      0,
      16.184
    ],
    [
      11.797,
      0,
      16.342
    ],
    [
      45.1,
      0,
      14.117
    ],
    [
      79.709,
      0,
      8.53
    ],
    [
      104.452,
      0,
      0
    ]
  ],
  "width": 7.92,
  "bridgeFeatureIds": [
    35184396602790,
    24513958
  ],
  "fitEndpoints": true
};
const form={"h":18.8,"style":"rail","span":0,"pierCount":0,"shade":"75695d","girder":1.14,"tower":0,"arcades":8,"vault":8.1};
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


 const depth=form.vault,n=[4,8,12,20][d],m=form.arcades,dl=L/m;
 const edge=(x,y,t)=>{
 const a=at(x),r=at(Math.min(half,x+.1)),l=at(Math.max(-half,x-.1)),u=Math.atan2(r[2]-l[2],r[0]-l[0]);
 return [a[0]-t*w*.51*sin(u),a[1]+y,a[2]+t*w*.51*cos(u)]};
 for(let i=0;i<m;i++){
 const base=-half+dl*i;
 for(let j=0;j<n;j++){
 const points=(k)=>{let x=base+dl*k/n,v=2*k/n-1,y=-girder-.31-depth*(1-Math.sqrt(Math.max(0,1-v*v)));
 return [edge(x,y,1),edge(x,y,-1),edge(x,-girder+.12,-1),edge(x,-girder+.12,1)]};
 const a=points(j),e=points(j+1);
 for(let u=0;u<4;u++){let h=(u+1)%4;tri(out,'stone',a[u],a[h],e[h],C0);tri(out,'stone',a[u],e[h],e[u],C0)}
 if(j===0)quad4(out,'stone',...a.reverse(),C0);if(j===n-1)quad4(out,'stone',...e,C0)
 if(d>1)for(let s of [0,1])bar(points(j)[s],points(j+1)[s],.47,C('988b7b'),'stone');
 }
 let x=base+(i===0?1:0),[u,y,z]=at(x);
 b(u,-h,z,dl*.19,h+y-girder,w*1.05,C0,'stone');
 if(d)l(u,z,[[-h,dl*.143,w*.66],[-girder-depth,dl*.108,w*.57]],A,'stone',d>1?10:6);
 }
 b(...at(half-1,-h),dl*.19,h-girder,w*1.05,C0,'stone');
 for(let s of sides)line(p,.54,s*.487*w,-.21,1.11,C0,'stone');

for(let u of (w>7?[-1.94,1.94]:[0])){for(let s of sides)line(p,.135,u+s*.72,.13,.2,K);if(d>1)for(let i=-half+.3;i<half-.3;i+=Math.max(.85,L/280))bar(at(i,.086,u-1.31),at(i,.086,u+1.31),.26,T,"wall",.14)}
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('988b7b'),primary=C0,depth0=girder;
 const submit=(min,units,put)=>{if(d>=min) {if(triangles+units*12<=budget)put()}};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
   edgeStrip(1,.489*w,.877,.635,.147,flange,'stone')
   edgeStrip(1,.492*w,-.344,.713,.18,flange,'stone')
   for(let i=0;i<m;i++)for(const s of sides){
     const x=-half+i*dl
     submit(2,2,()=>{
      block(x+.51,-girder-depth,s*w*.515,.893,girder+depth+1.32,.533,primary,'stone')
      block(x+.51,1.235,s*w*.515,1.057,.22,.655,flange,'stone')
     })
     const N=d===3?39:16
     for(let j=0;j<N;j++)submit(2,1,()=>{
       const point=k=>edge(x+dl*k/N,-girder-.128-depth*(1-Math.sqrt(Math.max(0,1-(2*k/N-1)**2))),s)
       bar(point(j+.051),point(j+.949),.549,j%4?flange:primary,'stone',.573)
     })
     if(d===3)for(let j=0;j<24;j++)for(let t=0;t<3;t++)submit(3,1,()=>{
      const a=x+dl*(j+.016)/24,e=a+dl*.955/24,y=t*.281+.101
      bar(edge(a,y,s),edge(e,y,s),.531,(j+t)%7?primary:flange,'stone',.27)
     })
   }
   edgeStrip(2,.49*w,1.421,.083,.082,I)
   for(let j=0;j<85;j++)submit(2,2,()=>{for(const s of sides)block(L*((j+.5)/85-.5),1.01,.49*w*s,.081,.471,.086,I)})
  
 }
 
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
