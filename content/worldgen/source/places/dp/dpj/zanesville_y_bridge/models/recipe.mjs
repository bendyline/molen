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
  "id": "zanesville_y_bridge",
  "title": "The Y-Bridge of Zanesville",
  "description": "Three concrete road arms converging above the confluence, with a central meeting platform.",
  "anchor": [
    -82.01395426,
    39.94016619
  ],
  "heading": -14.11153,
  "estimates": [
    "Offset from the story by -337.5 m east and -18.5 m south using the mapped reference. Local X heads -14.11153 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/zanesville-y-bridge-wk",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "The Y-Bridge of Zanesville article coordinate -82.01,39.94.  "
    },
    {
      "url": "https://en.wikivoyage.org/?curid=30164",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for The Y-Bridge of Zanesville."
    },
    {
      "url": "https://www.openstreetmap.org/way/292333648",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184664422480, Main Street bounds -368, -49, -248, -41 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/19190348",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184391279180, West Main Street bounds -699, -49, -368, 88 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/19192246",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184391281078, Linden Avenue bounds -388, -132, -368, -49 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -92.285,
      0,
      0
    ],
    [
      -22.143,
      0,
      -37.016
    ],
    [
      92.285,
      0,
      0
    ]
  ],
  "width": 18,
  "bridgeFeatureIds": [
    35184664422480,
    292333648,
    35184391279180,
    19190348,
    35184391281078,
    19192246
  ],
  "fitEndpoints": true
};
const form={"style":"fork","span":0,"tower":0,"pierCount":6,"shade":"e1ddd2","h":12,"fork":-22.14338783578266,"girder":1.49};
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
 if(d>1&&w>5&&style!=='water'&&style!=='rail')for(let i=0;i<L-6;i+=Math.max(7,L/90))bar(at(i-half,.018),at(i+3-half,.018),.13,W,'steel',.026);
const [x,y,z]=at(form.fork);const path=[[x,y,z],[x+1,y,z-42],[x+1.3,y,z-86]];posts(path,w);for(let i=1;i<3;i++){let [a,b0,c]=path[i];b(a,-h,c,12,b0+h-1.2,2.7,A)}l(x,z,[[y-2.69,13],[y+.08,14]],S,'base',10)
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('b9aea0'),primary=C0,depth0=girder;
 const submit=(min,units,put)=>{if(d>=min) {if(triangles+units*12<=budget)put()}};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
  edgeStrip(1,v,-girder-.428,.61,.95,primary,'base')
  for(let i=0;i<N;i++)for(const s of sides){
    const x=-half+.95+(L-1.9)*i/(N-1),z=v*s
    submit(1,4,()=>{
      block(x,-h,s*w*.351,4.21,h-3.47,3.63,flange,'stone')
      block(x,-3.88,s*w*.419,2.05,5.03,2.27,primary,'base')
      block(x,1.13,z,2.422,.39,2.194,primary,'base')
      block(x,1.49,z,.153,4.48,.152,K)
    })
    submit(2,6,()=>{for(const sign of sides){
      block(x+sign*.49,5.41,z,.202,.534,.231,W)
      block(x+sign*.49,5.91,z,.291,.098,.295,K)
      block(x+sign*.24,5.32,z,.63,.121,.126,K)
    }})
    if(i<N-1)for(let j=0;j<12;j++)submit(2,1,()=>{
      const point=k=>at(x+k*(L-1.9)/(N-1)/12,-girder-.51-1.36*(k/6-1)**2,z)
      bar(point(j),point(j+1),.66,primary,'base',.713)
    })
  }
 
 }
 
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
