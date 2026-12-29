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
  "id": "andrews_geyser",
  "title": "Andrews Geyser",
  "description": "Andrews Geyser with gravity-fed central spout, high spray and falling plumes",
  "anchor": [
    -82.24166233,
    35.65105641
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by -78 m east and 439 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/andrews-geyser-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Andrews Geyser article coordinate -82.2408,35.655. Gravity-driven display rises eighty feet. Center is the mapped geyser south of the rounded article pin near the rail line. Basin size and plume envelope illustrative."
    },
    {
      "url": "https://en.wikipedia.org/?curid=22387489",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Andrews Geyser."
    },
    {
      "url": "https://www.openstreetmap.org/node/357805486",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592543849902, Andrews Geyser bounds -78, 439, -78, 439 m in local east and south offsets from story."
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
 f(...a,...b,size,size,i%3?mist:shade(mist,.91),'glass');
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
basin(8.17,.24,[16,38,78,124][d],A);
 jet(0,0,0,0,.34,24.38,.39,[5,12,30,64][d],1.14);
 let spokes=[7,17,24,39][d],steps=[7,15,27,52][d];
 for(let j=0;j<spokes;j++){
 let q=j*tau/spokes,r=1.83+sin(j*22),height=20.01+3.41*cos(j*17);
 const dot=i=>{
 let t=i/steps;
 return [r*cos(q)*t+.48*t*t+.093*sin(i*15+j),.48+height*(1-t*t),r*sin(q)*t+.07*cos(i*11+j)]
 };
 for(let i=0;i<steps;i++){
 let a=dot(i),u=dot(i+1);
 f(...a,...u,.131,.145,j%3?W:mist,'glass');
 defer(2,12,()=>b(a[0]+.23*cos(i*23),a[1]-.071,a[2]+.17*sin(i*j),.084,.162,.072,W,'glass'))
 }
 }
 for(let i=0;i<63;i++)for(let k=0;k<16;k++){
 let a=tau*i/63,r=1.45+.342*k;
 defer(5,12,()=>f(r*cos(a),.389,r*sin(a),r*cos(a+.09),.398,r*sin(a+.09),.121,.039,shadeWater,'glass'))
 }
 
 
  function exteriorDetails(){
    if(d>1)for(let k=0;k<18;k++)if(room(12)){
 let a=k*tau/18;
 f(.28*cos(a),2,.28*sin(a),.66*cos(a),11.7+.49*sin(k*2.9),.66*sin(a),.111,.116,W,'glass');
}
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
