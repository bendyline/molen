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
  "id": "staats_mill_covered_bridge",
  "title": "Staats Mill Covered Bridge",
  "description": "Staats Mill's painted plank sides with upper ventilation strip, eleven X-braced Long panels and dark gable roof.",
  "anchor": [
    -81.6869983,
    38.7947189
  ],
  "heading": 104.03624,
  "estimates": [
    "Offset from the story by 17.5 m east and -35.5 m south using the mapped reference. Local X heads 104.03624 degrees clockwise from east. Fit to the two terrain samples at the approaches.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/staats-mill-covered-bridge-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Staats Mill Covered Bridge article coordinate -81.6872,38.7944. The relocated covered bridge has eleven timber panels and an approximately 14 ft truss depth. Mapped footprint over the pond supplies the length. The modeled centreline runs between local east and south offsets [[21.5,-51.5],[13.5,-19.5]] m relative to the article."
    },
    {
      "url": "https://en.wikipedia.org/?curid=19596159",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Staats Mill Covered Bridge."
    },
    {
      "url": "https://www.openstreetmap.org/way/435228673",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184807317505, pedestrian bounds 11, -52, 24, -19 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/435228673",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184807317505, Staats Mill Covered Bridge bounds 17, -36, 17, -36 m in local east and south offsets from story."
    }
  ],
  "deck": [
    [
      -16.492,
      0,
      0
    ],
    [
      16.492,
      0,
      0
    ]
  ],
  "width": 4.83,
  "fitEndpoints": true,
  "bridgeFeatureIds": []
};
const form={"h":3.4,"g":0.69,"mode":"wood","paint":"af3837","e":4.27,"rise":1.46,"panels":11,"open":false,"lattice":false};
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

 const {e,rise,panels:m,open,lattice}=form;
 roof(out,0,e,0,L+.26,w+.572,rise,C('bfc4c5'))
 for(let s of sides){
 let z=s*(w*.5-.13),step=L/m;
 b(0,e-.21,z,L,.27,.29,oak);b(0,.06,z,L,.22,.28,oak);
 if(!open)b(0,.048,z,L,lattice?e*.566:e*.76,.15,ink);
 for(let j=0;j<=m;j++){
 let x=(j/m-.5)*(L-.24);
 b(x,0,z,.184,e+.18,.21,T);
 if(j<m&&!open){
 let x1=x+step*(lattice?2:1);
 if(x1>half+.33)continue;
 defer(0,12,()=>f(x,.08,z-s*.13,x1,e-.11,z-s*.13,.128,.21,oak,'wall'))
 defer(0,12,()=>f(x,e-.11,z-s*.04,x1,.08,z-s*.04,.146,.21,T,'wall'))
 }
 if(open){
 for(let k of sides){
 if(k<0&&j===0||k>0&&j===m)continue;
 defer(1,12,()=>f(x,e-.81,z,x+k*.653,e,z,.16,.162,T))
 }
 defer(1,24,()=>{b(x,.91,z,.26,.18,.26,cream);b(x,e-.33,z,.31,.24,.32,oak)})
 }
 if(d){
 defer(1,12,()=>f(x,e+.113,z*1.37,x,e+rise-.074,0,.13,.13,T))
 if(s===1)defer(1,12,()=>b(x,e-.12,0,.13,.21,w+.21,T))
 for(let y of [.25,e*.41,e-.21])for(let u of sides)defer(3,12,()=>b(x+u*.041,y,z+s*.151,.047,.049,.106,K,'steel'))
 }
 }
 let count=Math.ceil(L/.167);
 for(let i=0;i<count;i++){
 let x=L*((i+.5)/count-.5);
 if(!open)defer(2,12,()=>b(x,.24,z+s*.113,L*.932/count,e*(lattice?.57:.77)-.24,.081,shade(ink,.92+.087*sin(i*38)),'wall'));
 else {
 let r=(i%4===0?.043:.032);
 defer(2,12,()=>b(x,.17,z,r*2,.838,.071,oak))
 if(d>1)for(let y of [.41,.75])defer(4,12,()=>b(x,y,z,r*2.67,.095,.095,T))
 }
 if(d>1){
 let n=Math.ceil((w/2+.44)/.36);
 defer(3,12,()=>f(x,e+.172,s*(w*.5+.552),x,e+rise+.042,s*.088,.054,.058,C('a5abad')))
 if(d===3)for(let j=0;j<n;j++){
 let pt=u=>[x,e+.191+(rise-.171)*u,s*((w*.5+.556)*(1-u)+.081*u)];
 defer(6,12,()=>bar(pt(j/n),pt((j+.976)/n),L*.935/count,shade(C('a5abad'),.91+.164*sin(i*59+j*11)),'roof',.072))
 }
 }
 }
 }
 pier(-half+.22,.78);pier(half-.22,.78)

 
 // Photo-referenced detailing relative to the mapped deck alignment.
 {
 const flange=C('bfc4c5'),primary=ink,depth0=g;
 const submit=(min,units,put)=>{if(d>=min) defer(Math.max(0,min-1),units*12,put)};
 const beamAt=(a,c,width,color=primary,height=width,slot='steel')=>bar(at(...a),at(...c),width,color,slot,height);
 const block=(x,y,z,dx,dy,dz,color=primary,slot='steel')=>b(...at(x,y,z),dx,dy,dz,color,slot);
 const edgeStrip=(stage,offset,y,width,height,color,slot='steel')=>{
   submit(stage,Math.ceil((p.length*8-4)*2/12),()=>{for(const s of sides)ribbon(out,p,slot,width,s*offset,y,y+height,color)})
 };
 
   edgeStrip(1,w*.5,3.223,.164,.121,primary,'wall')
   edgeStrip(1,w*.5+.392,e+.094,.323,.14,flange,'roof')
   for(const s of sides){
     const x=s*(half-.087)
     submit(1,3,()=>{
       block(x,e-.116,0,.3,.169,w+.328,primary,'wall')
       for(const t of sides)beamAt([x,e,t*(w*.5+.24)],[x,e+rise,0],.19,primary,.17,'wall')
     })
     for(let j=-12;j<=12;j++)submit(2,1,()=>block(x,e,j*w/25,.14,rise*(1-Math.abs(j)/13),w/25,primary,'wall'))
   }
   
 }
 fittings();fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
