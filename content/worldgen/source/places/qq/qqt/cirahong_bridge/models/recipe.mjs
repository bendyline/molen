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
  "id": "cirahong_bridge",
  "title": "The Double Life of Cirahong Bridge",
  "description": "Double-level through truss carrying rails above a narrow roadway and tall stone piers.",
  "anchor": [
    108.3172668,
    -7.33992525
  ],
  "heading": -82.56859,
  "estimates": [
    "Offset from the story by 14 m east and -15 m south using the mapped reference. Local X heads -82.56859 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/cirahong-railway-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "The Double Life of Cirahong Bridge article coordinate 108.31714,-7.34006.  "
    },
    {
      "url": "https://en.wikipedia.org/?curid=81047664",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for The Double Life of Cirahong Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/444214366",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184816303198, Jalan Raya Cirahong bounds 2, -107, 26, 77 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/444214358",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 35184816303190, Jalur Kereta Api Padalarang–Kasugihan bounds 0, -292, 250, 85 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -92.779,
      0,
      0
    ],
    [
      92.779,
      0,
      0
    ]
  ],
  "width": 5.2,
  "bridgeFeatureIds": [
    35184816303198,
    444214366,
    35184816303190,
    444214358
  ],
  "fitEndpoints": true
};
const form={"style":"double","span":184,"tower":0,"pierCount":4,"shade":"55726e","h":61,"fork":0,"girder":0.62};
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

 const a=span/2,hh=Math.min(16,span*.108);
 if(style==='swing')pier(0,w*.88);
 if(style==='lift'||style==='rail'){
 for(const s of sides){
 pier(a*s,w*.78);
 for(const e of sides){
 const z=e*v;
 for(const u of sides)bar(at(a*s+u*3,-1,z),at(a*s+u*3,tower,z),1.86,C0);
 if(d)for(let i=0;i<7;i++)for(const u of sides)bar(at(a*s+u*3,i*tower/7,z),at(a*s-u*3,(i+1)*tower/7,z),.4,C0)
 }
 b(a*s,tower-2,0,9,3,w+2,C0,'steel');b(a*s,tower-7,0,5,4.7,w*.73,I,'steel')
 }
 }
 if(style!=='lift'){
 for(const s of sides){
 let n=[13,28,35,35][d],z=v*s;
 const pt=i=>at((2*i/n-1)*a,hh*(style==='swing'?1.11-.53*Math.abs(2*i/n-1):1),z);
 for(let i=0;i<n;i++){
 const p0=pt(i),p1=pt(i+1);
 bar(p0,p1,.47,C0);bar(i%2?p0:p1,at(i%2?p1[0]:p0[0],0,z),.36,C0);
 if(!d&&i%2)bar(p0,at(p0[0],0,z),.42,C0);if(d){bar(p0,at(p0[0],0,z),.29,C0);if(s>0)bar(p0,[p0[0],p0[1],-z],.26,C0)}
 }
 for(const i of [0,n])bar(pt(i),at(pt(i)[0],0,z),.46,C0)
 }
 }
 if(style==='rail'||style==='double'){
 const height=style==='double'?hh:0;
 if(height)line(p,w,0,height-.45,.64,S);
 for(let z of [-.74,.74])line(p,.13,z,height+.14,.19,K);
 if(d>1)for(let i=-half;i<half;i+=Math.max(.89,L/220))b(...at(i,height+.018),.26,.17,w*.86,T);
 }

 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('a3b6a5'),primary=C0,depth0=girder;
 const submit=(min,units,put)=>{if(d>=min) {if(triangles+units*12<=budget)put()}};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
  
  
  edgeStrip(1,v,.051,.44,.39,flange)
  const n=[6,28,35,35][d]
  for(let j=0;j<=n;j++){
    const u=2*j/n-1,x=span*u/2,H=hh*1
    submit(2,4,()=>{for(const s of sides)for(const y of [H,0])block(x,y-.41,v*s,.876,.861,.658,primary)})
    if(j<n)submit(2,2,()=>{for(const s of sides)
      beamAt([x,H,v*s],[x+span/n,H,v*-s],.192,flange)})
    submit(3,32,()=>{for(const s of sides)for(const y of [H,0])for(let k=0;k<8;k++)
      block(x+.336*cos(k*tau/8),y+.324*sin(k*tau/8)-.038,s*(v+.342),.084,.078,.083,flange)})
  }
  
  
  for(let j=1;j<N-1;j++)for(const s of sides){
    const x=(L-1.9)*(j/(N-1)-.5)
    submit(0,1,()=>beamAt([x,-h,s*3.81],[x,-girder,s*1.61],1.47,flange,2.12,'base'))
    for(let i=0;i<7;i++)submit(2,1,()=>beamAt([x,-h+i*8,s*(3.81-.292*i)],[x,-h+(i+1)*8,-s*(3.52-.292*i)],.29,primary))
  }
 
 }
 
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
