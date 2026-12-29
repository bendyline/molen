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
  "id": "sault_ste_marie_international_bridge",
  "title": "Sault Ste. Marie International Bridge",
  "description": "Steel arches in two groups, one in Canada and two clearing the Soo Locks in Michigan.",
  "anchor": [
    -84.36130695,
    46.50669762
  ],
  "heading": 105.88891,
  "estimates": [
    "Offset from the story by 1 m east and 37 m south using the mapped reference. Local X heads 105.88891 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/sault-ste-marie-international-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Sault Ste. Marie International Bridge article coordinate -84.36132,46.50703. Water crossing between the two long land approaches. A Canadian single arch and US paired truss arches are described. The north and south land ramps remain outside this section. The modeled centreline runs between local east and south offsets [[268,-901],[-266,975]] m relative to the article."
    },
    {
      "url": "https://en.wikipedia.org/?curid=514712",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Sault Ste. Marie International Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/17765499",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184389854331, major_road bounds -220, 107, -31, 774 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/17765499",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184389854331, major_road bounds -39, -161, 46, 133 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/17365421",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184389454253, International Crossing bounds 46, -735, 211, -161 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/17765499",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184389854331, major_road bounds -266, 668, -193, 975 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/17365421",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184389454253, International Crossing bounds 204, -1343, 644, -709 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -975.26,
      0,
      0
    ],
    [
      -863.321,
      5,
      9.726
    ],
    [
      -202.755,
      10,
      10.926
    ],
    [
      76.086,
      11,
      11.613
    ],
    [
      688.163,
      11,
      14.14
    ],
    [
      975.26,
      0,
      0
    ]
  ],
  "width": 9.81,
  "fitEndpoints": true,
  "bridgeFeatureIds": [
    35184389854331,
    17765499,
    35184389454253,
    17365421
  ]
};
const form={"h":37.5,"g":2.91,"mode":"road","paint":"59665f"};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('bb3e2a'),Y=C('dca845'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 // House elements keep useful features at a distance. Complete groups of smaller details
 // enter with the remaining budget, in the order skyline trim, bays, roof and masonry.
 const phases=Array.from({length:8},()=>[]),defer=(p,n,f)=>phases[p].push([n,f]);
 const fill=()=>{for(let list of phases)for(let [cost,put] of list)if(room(cost))put()};
 const shade=(color,a)=>color.map(v=>a*v);
 const blue=C('46697e'),ash=C('a99886'),oak=C('78513a'),dusk=C('364248'),cream=C('e3cb9e'),russet=C('a34e32'),mint=C('78a794');

 const {deck:p,width:w}=site,{h,g,mode,paint}=form,ink=C(paint),half=p.at(-1)[0],L=2*half,v=w*.468;
 const at=(x,y=0,z=0)=>{
 let i=p.findIndex(pt=>pt[0]>=x-1e-7);
 if(i<0)i=p.length-1;
 let a=p[Math.max(0,i-1)],e=p[Math.max(1,i)],q=(x-a[0])/(e[0]-a[0]),t=Math.atan2(e[2]-a[2],e[0]-a[0]);
 return [x-z*sin(t),a[1]+q*(e[1]-a[1])+y,a[2]+q*(e[2]-a[2])+z*cos(t)]
 };
 const bar=(A,B,w,c=ink,s='steel',h=w)=>beam(out,s,A,B,w,h,c);
 const line=(w,z,y,height,c,s='steel')=>ribbon(out,p,s,w,z,y,y+height,c);
 const wood=mode==='wood',rail=mode==='rail',canal=mode==='water',stone=mode==='stone';
 line(w,0,-g,g,canal?G:wood?oak:stone?Q:S,'base')
 const pier=(x,dx,depth=w*.83,height=h,drop=g,stone=false)=>{
 let [u,y,z]=at(x),top=y-drop,slot=stone?'stone':'base';
 b(u,-height,z,dx,height+top+.09,depth,stone?ink:A,slot)
 let step=Math.min(1.36,dx*.31);
 defer(0,24,()=>{b(u,top-step,z,dx*1.26,step+.12,depth*1.16,stone?P:Q,slot);b(u,-height-.13,z,dx*1.34,step,depth*1.19,I,slot)})
 for(let s of sides){
 defer(2,12,()=>b(u,-height,z+s*depth*.496,dx*.66,height+top,.23,stone?P:S,slot))
 let M=Math.min(66,Math.ceil((height+top)/(stone?.51:1.38)));
 for(let j=0;j<M;j++)defer(5,12,()=>b(u,-height+(height+top)*(j+.37)/M,z+s*depth*.501,dx,.067,.21,stone?Q:shade(A,.87),slot))
 }
 };
 const fittings=()=>{
 let count=Math.max(5,Math.min([12,44,128,344][d],Math.round(L/1.55)));
 for(let s of sides){
 let z=s*(w*.5-(stone?.22:.12));
 let cost=8*(p.length-1)+4;
 if(stone)defer(0,cost,()=>line(.49,z,-.11,1.06,ink,'stone'));
 else defer(0,cost,()=>line(.164,z,.91,.135,ink));
 defer(1,cost,()=>line(.31,z,-.23,.43,ink));
 defer(2,cost,()=>line(.102,z,.49,.088,stone?P:ink));
 for(let j=0;j<count;j++){
 let x=L*((j+.5)/count-.5);
 if(stone){
 defer(2,12,()=>bar(at(x-L*.491/count,1.019,z),at(x+L*.491/count,1.019,z),.591,P,'stone',.169))
 for(let row=0;row<4;row++)defer(4,12,()=>bar(at(x-L*.493/count,.129+row*.226,z),at(x+L*.493/count,.129+row*.226,z),.524,shade(ink,.96+.093*sin(j*63+row*55)),'stone',.213))
 }else{
 defer(1,12,()=>b(...at(x,-.044,z),.123,1.05,.135,ink,'steel'))
 if(d>=2){
 defer(4,12,()=>b(...at(x,.008,z),.26,.22,.252,K,'steel'))
 for(let j=1;j<=6;j++)defer(6,12,()=>b(...at(x+(j-3.5)*L/count/7,.11,z),.055,.85,.057,ink,'steel'))
 }
 }
 if(d>0&&mode==='road'&&w>6&&j%12===5){
 let H=Math.max(4,Math.min(9,w*.46));
 defer(3,36,()=>{bar(at(x,0,z),at(x,H,z),.127,I);bar(at(x,H,z),at(x,H+.36,z-s*1.21),.113,I);b(...at(x,H+.21,z-s*1.19),.264,.23,.58,W,'steel')})
 }
 }
 }
 if(rail){
 let q=w>7?[-1.92,1.92]:[0];
 for(let z of q)for(let s of sides)defer(0,8*p.length-4,()=>line(.139,z+s*.721,.118,.183,K));
 let num=Math.min(501,Math.round(L/.686));
 for(let z of q)for(let i=0;i<num;i++)defer(3,12,()=>{let x=L*((i+.5)/num-.5);bar(at(x,.054,z-1.28),at(x,.054,z+1.28),.241,oak,'wall',.151)})
 }
 if(mode==='road'&&w>5){
 let n=Math.ceil(L/7);
 for(let i=0;i<n;i++){
 let x=L*((i+.5)/n-.5);
 defer(2,12,()=>bar(at(x-L*.238/n,.022),at(x+L*.238/n,.022),.126,W,'steel',.038))
 }
 }
 if(wood){
 let n=Math.min(712,Math.ceil(L/.22));
 for(let i=0;i<n;i++){let x=L*((i+.5)/n-.5);defer(3,12,()=>bar(at(x,.006,-v),at(x,.006,v),L*.965/n,shade(T,.87+.117*sin(i*11)),'wall',.083))}
 }
 };

 // Through, bow, and deck trusses share panel joints. Ties across paired trusses connect at the same stations.
 const truss=(x0,x1,lower,depth,bow,panels,t,z=v,open=false,c=ink)=>{
 let n=typeof panels==='number'?panels:panels[d],dl=(x1-x0)/n;
 const y=j=>lower+depth+bow*(1-(2*j/n-1)**2),P=(i,s,top=1)=>at(x0+dl*i,top?y(i):lower,z*s);
 const width=(d===0?1.41:d===1?1.08:1)*t;
 for(let s of sides){
 if(Math.abs(depth)>.05){bar(P(0,s,0),P(n,s,0),width,c)}
 if(!bow)bar(P(0,s),P(n,s),width,c);
 for(let i=0;i<n;i++){
 let a=P(i,s),u=P(i,s,0),b0=P(i+1,s),v0=P(i+1,s,0);
 if(bow)bar(a,b0,width,c)
 if(Math.abs(depth)>.05||i>0&&i<n-1)bar(i%2?u:a,i%2?b0:v0,width*.788,c)
 if(Math.abs(depth)<=.05&&i===0)defer(0,12,()=>bar(b0,v0,width*.69,c))
 if(Math.abs(y(i)-lower)>.014){
 defer(0,12,()=>bar(a,u,width*.65,c))
 if(i===n-1&&Math.abs(depth)>.014)defer(0,12,()=>bar(b0,v0,width*.69,c))
 }
 if(s===1){
 if(!open)defer(1,12,()=>bar(a,P(i,-1),width*.671,c))
 if(!open&&d>1)defer(2,12,()=>bar(a,P(i+1,-1),width*.482,c))
 defer(1,12,()=>bar(u,P(i,-1,0),width*.783,c))
 }
 if(d>1){
 defer(2,12,()=>bar(i%2?a:u,i%2?v0:b0,width*.32,c))
 for(let pt of [a,u]){
 defer(3,12,()=>b(pt[0],pt[1]-t*.74,pt[2],t*1.47,t*1.49,t*1.33,c,'steel'))
 if(d===3)for(let q=0;q<8;q++)defer(5,12,()=>b(pt[0]+t*.58*cos(tau*q/8),pt[1]+t*.57*sin(tau*q/8),pt[2]+s*t*.67,t*.143,t*.149,t*.126,S,'steel'))
 }
 if(d===3)for(let k of sides){
 let shift=v=>[v[0],v[1]+k*.46*t,v[2]];
 defer(4,24,()=>{bar(shift(a),shift(b0),t*1.134,c,'steel',t*.165);bar(shift(u),shift(v0),t*1.15,c,'steel',t*.162)})
 }
 }
 }
 }
 };
for(let x of [-597,176,386])truss(x-102,x+102,-2.2,4.71,29.2,[3,9,17,28],1.32,w*.42,true);
 for(let x of [-697,-496,74,281,488])pier(x,7.91,10.6);
 for(let i=0;i<=18;i++){let x=(i/18-.5)*L;if([-597,176,386].every(q=>Math.abs(x-q)>111))pier(x,5.7)}
 if(d>0)for(let x of [-597,176,386])for(let j=-4;j<5;j++){let u=x+j*18;defer(1,12,()=>bar(at(u,2.51+29.2*(1-(j*18/102)**2),-4.3),at(u,2.51+29.2*(1-(j*18/102)**2),4.3),.39))}
 
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('858c82'),primary=ink,depth0=g;
 const submit=(min,units,put)=>{if(d>=min) defer(Math.max(0,min-1),units*12,put)};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
 edgeStrip(1,w*.481,-depth0-.061,.308,.193,flange)
 const panels=Math.min(196,Math.max(4,Math.ceil(L/Math.max(2.48,depth0*2))))
 for(let i=0;i<panels;i++){
  const A=L*(i/panels-.5),B=L*((i+1)/panels-.5)
  submit(1,2,()=>{for(let s of sides)beamAt([A,-depth0,s*w*.486],[A,-.039,s*w*.486],.183,flange)})
  submit(2,4,()=>{for(let s of sides){
   beamAt([A,-depth0,s*w*.49],[B,-.061,s*w*.49],.126)
   beamAt([B,-depth0,s*w*.49],[A,-.061,s*w*.49],.102)
  }})
  submit(3,1,()=>beamAt([A,-depth0,-v],[A,-depth0,v],.302,flange,.274))
 }

 }
 fittings();fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
