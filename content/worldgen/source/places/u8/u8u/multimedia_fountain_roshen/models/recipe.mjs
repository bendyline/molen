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


export const site={
  "id": "multimedia_fountain_roshen",
  "title": "Multimedia Fountain Roshen",
  "description": "Summer display on the Southern Buh, with central plume and spread of arcing jets",
  "anchor": [
    28.48565376,
    49.23279402
  ],
  "heading": 67,
  "estimates": [
    "Offset from the story by 1 m east and 1 m south using the mapped reference. Local X heads 67 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/multimedia-fountain-roshen-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Multimedia Fountain Roshen article coordinate 28.48564,49.232803. Floating platform near 100 m long, 60+ metre center plume, about 140 m total spray span and a 16 by 45 m projection curtain. Summer show only. Mapped river and fountain indicate position and axis."
    },
    {
      "url": "https://www.openstreetmap.org/way/129087304",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184501176136, Фонтан \"Рошен\" bounds 1, 1, 1, 1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/45511138",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184417599970, Південний Буг bounds -672, -588, 4, 108 m in local east and south offsets from story."
    }
  ]
};
const form={};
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

 const water=C('79acc5'),mist=C('c6dfe1'),shadeWater=C('639bb5');
 const jet=(x,z,X,Z,y,h,size,m,spray=0)=>{
 let dot=(i,q=0)=>{
 let a=i/m,t=Math.max(0,a-.71)*spray,v=X===x&&Z===z?a:4*a*(1-a);
 return [x+a*(X-x)+t*sin(i*17+x+q),y+h*v,z+a*(Z-z)+t*cos(i*23+z+q)]
 };
 for(let i=0;i<m;i++){
 let a=dot(i),b=dot(i+1);
 f(...a,...b,size,size,Math.abs(x)<17?C('eac88d'):Math.abs(x)<33?C('d08da7'):C('a19ad1'),'glass');
 for(let k=0;k<5;k++){
 let angle=k*tau/5,r=size*(.61+.17*sin(i+k+x)),dx=cos(angle)*r,dz=sin(angle)*r;
 defer(4,12,()=>f(a[0]+dx,a[1],a[2]+dz,b[0]+dx*.99,b[1],b[2]+dz,size*.43,size*.535,k%2?mist:W,'glass'))
 }
 }
 defer(2,36,()=>l(x,z,[[y-.28,size*2],[y+.09,size*1.56],[y+.24,size*.92]],I,'steel',6));
 for(let j=0;j<19;j++){
 let a=j*2.37,r=size*(1.4+.61*cos(j)),X=x+r*cos(a),Z=z+r*sin(a);
 defer(6,12,()=>f(X,y,Z,X+cos(a)*size*.63,y+size*(1.75+.78*sin(16*j)),Z+sin(a)*size*.63,size*.14,size*.13,mist,'glass'))
 }
 };
 const basin=(r,y,n,c)=>{
 l(0,0,[[-.33,r+.72],[y+.084,r+.72]],c,'stone',n);
 l(0,0,[[y-.02,r],[y+.15,r]],water,'glass',n);
 for(let k=0;k<n;k++){
 let a=tau*k/n,q=tau*(k+1)/n;
 defer(0,12,()=>f((r+.37)*cos(a),y+.178,(r+.37)*sin(a),(r+.37)*cos(q),y+.178,(r+.37)*sin(q),.71,.33,P,'stone'))
 }
 };
b(0,-.43,0,98,.87,8.35,I,'steel');
 for(let j of sides)b(0,.32,4.03*j,98,.41,.218,S,'steel');
 jet(0,0,0,0,.4,61.3,1.32,[4,9,18,41][d],1.97);
 for(let s of sides)for(let i=0;i<14;i++){
 if(!d&&i%2&&i<13)continue;
 let x=s*(i+1)*3.281;
 jet(x,1.8,x+s*(15+i*.69),1.7,.55,18.5-6.4*cos(i*.46),.28,[3,5,11,25][d]);
 if(d||i%4===0)jet(x,-1.38,x,-1.38,.58,12.6+6.5*sin(i*.46),.176,[1,2,6,15][d],.61);
 }
 for(let j=-24;j<=24;j++){
 if(!d&&j%3)continue;
 let x=.922*j;
 jet(x,.1,x,.1,.61,16.4+2.95*cos(j*.34),.38,[1,1,5,15][d],.84);
 }
 fill()
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
