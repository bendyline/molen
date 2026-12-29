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
  "id": "monument_to_the_founders_of_kyiv",
  "title": "Monument to the Founders of Kyiv",
  "description": "Founders of Kyiv on an upswept river boat over granite wave crests",
  "anchor": [
    30.56896002,
    50.42910508
  ],
  "heading": 20,
  "estimates": [
    "Offset from the story by 21 m east and 5 m south using the mapped reference. Local X heads 20 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/monument-to-the-founders-of-kyiv-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Monument to the Founders of Kyiv article coordinate 30.568663888889,50.42915. Three brothers grouped aft and Lybid with arms out at bow over symbolic granite waves. Mapped memorial and statue coincide."
    },
    {
      "url": "https://en.wikipedia.org/?curid=72360626",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Monument to the Founders of Kyiv."
    },
    {
      "url": "https://www.openstreetmap.org/node/343662263",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592529706679, Засновникам Києва bounds 21, 5, 21, 5 m in local east and south offsets from story."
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

 // Local circular profiles between arbitrary points. basis has Y aligned with A to B.
 const tube=(a,b,profile,c,slot='stone',n=[7,12,20,34][d])=>{
 const delta=b.map((v,i)=>v-a[i]),L=Math.hypot(...delta),Y=delta.map(v=>v/L),t=Math.atan2(Y[2],Y[0]);
 const X=[sin(t),0,-cos(t)],Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
 const coords=([x,y,z])=>X.map((v,i)=>v*x+Y[i]*y+Z[i]*z);
 const transform=method=>(s,r,pts,N,...rest)=>method(s,r,pts.map(p=>coords(p).map((v,i)=>v+a[i])),coords(N),...rest);
 const local={addQuad:transform(out.addQuad),addTriangle:transform(out.addTriangle),addConvexPolygon:transform(out.addConvexPolygon)};
 lathe(local,slot,[0,0],profile.map(([v,r,w=r])=>[v*L,r,w]),n,c,{capBottom:true})
 };
 const ball=(x,y,z,w,h,t,color,slot='stone',n=[7,11,18,31][d],m=[4,6,9,16][d])=>{
 l(x,z,Array.from({length:m+1},(_,i)=>{let a=(i/m-.5)*3.092;return [y+h*sin(a),w*cos(a),t*cos(a)]}),color,slot,n)
 };

 const bronze=C('46463b'),green=C('51655d'),dark=C('2f3835'),pale=C('d6cdb7');
 // Local sculptural coordinates expressed as fractions of standing height.
 // Each pose supplies elbow and hand targets. Orientation points local +Z forward.
 const figure=(x,y,z,H,a,c,arms,k='robe',scale=1)=>{
 let n=Math.max(4,Math.round([6,11,21,38][d]*scale)),m=Math.max(2,Math.round(n*.61)),robe=/robe|madonna|christ|empress/.test(k),wide=k==='empress',child=k==='child',lean=/suit|madonna/.test(k)?.032:.011;
 const P=([i,j,h])=>[x+H*(cos(a)*i+sin(a)*h),y+H*j,z+H*(cos(a)*h-sin(a)*i)];
 const limb=(A,B,q,r,c0=c,N=n)=>{if(!d&&scale<.8){f(...P(A),...P(B),q*H*1.62,r*H*1.78,c0,'stone');return}
 tube(P(A),P(B),[[0,H*q],[.45,H*(q+r)*.558],[1,H*r]],c0,'stone',N)};
 const detail=(p,A,B,q,r,c0=c,N=Math.max(4,Math.round(n*.4)))=>defer(p,6*N,()=>limb(A,B,q,r,c0,N));
 const smooth=(pos,w,h,t,c0=c,N=n,M=m)=>ball(...P(pos),H*w,H*h,H*t,c0,'stone',N,M);
 const bead=(p,pos,w,h,t,c0=c,N=Math.max(5,Math.round(n*.48)),M=Math.max(3,Math.round(m*.48)))=>defer(p,2*N*(M+1),()=>smooth(pos,w,h,t,c0,N,M));
 const boots=k==='horse',clad=robe||k==='king'||k==='norse'||k==='lady';
 const body=[[.43,.097,.071],[.52,.104,.078],[.589,.091,.071],[.745,.133,.083],[.797,.126,.068],[.855,.045,.043]];
 if(robe)body.unshift([.012,wide?.247:.167,wide?.182:.105],[.091,wide?.228:.152,wide?.171:.11],[.32,wide?.159:.121,.088]);
 if(!robe&&clad)body.unshift([.32,.146,.098]);
 const profile=d?body:body.filter((_,j)=>!j||j===body.length-1||j===body.length-2||j===body.length-4);
 l(x,z,profile.map(([u,r,v])=>[y+u*H,r*H,v*H]),c,'stone',n,-a);
 if(!robe)for(let s of sides){
 const knee=boots?[s*.137,.343,.146]:[s*.071,.249,s*.033],heel=boots?[s*.195,.176,.022]:[s*.089,.046,s*.068];
 limb([s*.052,.482,0],knee,.064,.043);
 limb(knee,heel,.044,.028);
 detail(0,heel,[heel[0],heel[1]-.022,heel[2]+.081],.035,.026);
 detail(3,[s*.067,.402,s*.019],knee,.018,.014)
 }
 limb([0,.8,0],[0,.929,lean],.045,.042);
 smooth([0,.925,lean],.064,.081,.065);
 bead(0,[0,.883,lean+.018],.05,.041,.046,c);
 bead(0,[0,.919,lean+.066],.012,.022,.018,shade(c,1.096));
 bead(1,[0,.962,lean-.024],.071,.049,.072,shade(c,.862));
 for(let s of sides){
 let [elbow,wrist]=arms[s>0?1:0],start=[s*.108,.772,0];
 limb(start,elbow,.047,robe?.051:.036);
 limb(elbow,wrist,robe?.049:.036,.024);
 bead(0,start,.05,.049,.054);
 bead(0,elbow,.041,.041,.041);
 bead(0,wrist,.026,.031,.024);
 for(let i=0;i<4;i++){
 let x=(i-1.5)*.009,h=k==='fisher'?.035:-.031;
 detail(4,[wrist[0]+x,wrist[1],wrist[2]+.008],[wrist[0]+x,wrist[1]+h,wrist[2]+.026],.005,.004,c,6)
 }
 bead(1,[.063*s,.916,lean],.012,.018,.012);
 bead(1,[.024*s,.929,lean+.058],.016,.006,.009,shade(c,.557));
 detail(1,[s*.005,.935,lean+.066],[s*.041,.942,lean+.051],.006,.006);
 detail(2,[s*.002,.897,lean+.066],[s*.025,.899,lean+.061],.003,.002,shade(c,.51));
 detail(2,[s*.027,.824,.038],[s*.107,.745,.05],.011,.004,shade(c,1.184));
 if(k==='suit')detail(0,[s*.067,.808,.06],[.003,.641,.081],.018,.01,shade(c,1.27));
 for(let i=0;i<9;i++){
 let u=(i-4)*.0086;
 detail(4,[start[0]+u,start[1]+.01,.037],[elbow[0]+u,elbow[1]-.013,.029],.007,.005);
 }
 }
 if(/king|norse|christ/.test(k)){
 bead(0,[0,.864,lean+.041],.048,.065,.039,shade(c,.91));
 for(let i=-5;i<=5;i++)detail(3,[i*.008,.898,lean+.064],[i*.004,.806+.004*Math.abs(i),lean+.059],.007,.004)
 }
 if(/king|norse/.test(k))defer(0,8*n,()=>l(...[P([0,0,lean])[0],P([0,0,lean])[2]],[[.949,.077],[.957,.078],[1.002,.051],[1.031,.012]].map(([v,r])=>[y+H*v,H*r]),c,'stone',n));
 if(clad||k==='suit'){
 let count=d===3?39:21;
 for(let j=0;j<count;j++){
 let q=tau*j/count;
 const points=body.map(([u,r,v])=>[r*cos(q+.12*sin(u*9+q)),u,v*sin(q+.12*sin(u*9+q))]);
 for(let i=1;i<points.length;i++)detail(4,points[i-1],points[i],.0067,.0042,shade(c,.97+.086*sin(j*11)),[4,5,8,16][d]);
 }
 }
 if(/madonna|christ|norse|lady/.test(k)){
 for(let j=-12;j<=12;j++){
 let q=j*.1;
 detail(2,[.064*sin(q),.982,lean-.058*cos(q)],[.087*sin(q),.804,-.084*cos(q)],.013,.009);
 }
 }
 };
 const low=[[[-.154,.597,.047],[-.128,.432,.1]],[[.153,.608,.017],[.15,.439,.048]]];
 const welcome=[[[-.295,.746,.026],[-.461,.725,.06]],[[.295,.748,.026],[.461,.724,.061]]];
 const plinth=(w,h,t,c)=>{
 b(0,-.16,0,w,.18+.16*h,t,c,'stone');b(0,.125*h,0,w*.829,.795*h,t*.829,c,'stone');b(0,.887*h,0,w*.937,.113*h,t*.937,c,'stone');
 };
const n=[7,12,24,49][d];
 const pt=(j,z=0)=>{let u=j/n*2-1;return [4.43*u,1.54+1.38*u**4,z]};
 for(let j=0;j<n;j++){
 f(...pt(j),...pt(j+1),1.84,.741,green,'stone');
 for(let s of sides)defer(0,12,()=>f(...pt(j,.921*s),...pt(j+1,.921*s),.14,.944,bronze,'steel'))
 }
 for(let j=0;j<3;j++)figure(-2.86+1.48*j,j===0?2.04:1.87,0,3.91,Math.PI/2,green,low,'norse',.51);
 figure(3.42,2.36,0,3.91,Math.PI/2,green,welcome,'robe',.71);
 for(let j=0;j<4;j++){
 let x=-2.67+1.63*j;f(x,-.14,0,x+.662,1.604,0,2.11,1.23,A,'stone');
 for(let k=0;k<14;k++)defer(2,12,()=>f(x+.21*sin(k),.028,(k-7)*.161,x+.86,1.53,(k-7)*.161,.175,.63,shade(A,.94+.14*cos(k)),'stone'))
 }
 for(let j of sides)defer(1,12,()=>f(-2.76,2.08,.61*j,-2.58,7.22,.61*j,.076,.085,dark))
 
  function exteriorDetails(){
    if(d){
      let n=d>1?18:8,p=i=>[-3.44+.817*sin(i*Math.PI/n),3.06+3.07*i/n,.681]
      for(let j=0;j<n;j++)f(...p(j),...p(j+1),.092,.093,bronze)
      f(...p(0),...p(n),.029,.03,dark)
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
