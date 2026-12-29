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
  "id": "statue_of_leif_erikson_seattle",
  "title": "Statue of Leif Erikson (Seattle)",
  "description": "Shilshole explorer, maritime cloak and ring of carved stones",
  "anchor": [
    -122.40595278,
    47.67984935
  ],
  "heading": 94,
  "estimates": [
    "Offset from the story by 0 m east and 1 m south using the mapped reference. Local X heads 94 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/statue-of-leif-erikson-seattle-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Statue of Leif Erikson (Seattle) article coordinate -122.40595277777778,47.67985833333333. Approximately sixteen foot bronze explorer within a carved stone circle. Westward marina bearing, surface motifs and pose estimated."
    },
    {
      "url": "https://en.wikipedia.org/?curid=73778901",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Statue of Leif Erikson (Seattle)."
    },
    {
      "url": "https://www.openstreetmap.org/node/356549619",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 17592542594035, Leif Erikson Statue bounds 0, 1, 0, 1 m in local east and south offsets from story."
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

 // Weathered orthostats start as unequal rounded rectangles. Warp successive
 // contour bands independently to form broken edges and weathered upper faces.
 const rock=(x,y,z,w,h,t,a,seed,c,n=[7,13,22,36][d],m=[3,6,12,25][d],amp=1)=>{
 const f=(u,k)=>Math.sign(u)*Math.pow(Math.abs(u),k);
 const loop=(i)=>{
 const u=i/m,crust=1-.28*u**10-.09*(1-u)**7;
 return Array.from({length:n},(_,j)=>{
 let q=(j+.44)*tau/n,split=cos(seed+q*3)+.54*sin(q*6-seed)+.27*cos(11*q+seed),grain=sin(14.7*u+6*q+seed)+.54*cos(29*u-9*q+seed)+.23*sin(69*u+29*q-2*seed);
 let radial=crust*(1+amp*(.073*split+.032*grain)),px=w*(.5*f(cos(q),.63)*radial+amp*.116*u*cos(seed)),pz=t*(.5*f(sin(q),.66)*radial+amp*.086*u*sin(seed));
 return [x+px*cos(a)-pz*sin(a),y+h*u*(1+amp*(.053*sin(q+seed)+.019*cos(3*q+seed))),z+pz*cos(a)+px*sin(a)]
 });
 };
 const low=loop(0);let L=low;
 for(let i=1;i<=m;i++){
 let H=loop(i);
 for(let j=0;j<n;j++){
 let k=(j+1)%n,tint=shade(c,.99+.08*sin(seed+j*2+i*3)+.055*sin(i*.42+j*.7));
 tri(out,'stone',L[j],H[j],H[k],tint);tri(out,'stone',L[j],H[k],L[k],tint)
 }
 L=H;
 }
 const mid=[x+.116*amp*cos(seed)*w*cos(a)-.086*amp*sin(seed)*t*sin(a),y+h*1.035,z+.116*amp*cos(seed)*w*sin(a)+.086*amp*sin(seed)*t*cos(a)];
 for(let j=0;j<n;j++){let k=(j+1)%n;tri(out,'stone',low[j],low[k],[x,y,z],c);tri(out,'stone',L[k],L[j],mid,c)}
 };
 const granite=C('887870'),moss=C('74745e'),slate=C('6c7377');
 const rubble=(x,z,r,N,t=.42,flint=false)=>{
 for(let i=0;i<N;i++){
 let q=tau*i/N,L=r+.10*sin(7*i),Y=t*(.83+.38*cos(i*2));
 defer(2,30,()=>rock(L*cos(q)+x,-.08,L*sin(q)+z,t,Y,t*1.16,q,i,flint?(i%2?ash:Q):(i%3?granite:slate),5,2))
 }
 };
plinth(2.27,.863,1.93,ash);
 figure(0,.844,0,4.73,0,green,[[[-.202,.638,.069],[-.178,.562,.164]],[[.205,.702,.058],[.171,.572,.106]]],'norse');
 f(-.842,1.006,.74,-.836,3.75,.77,.097,.103,green,'steel');
 for(let j=0;j<12;j++){
 let q=tau*j/12,x=4.71*cos(q),z=4.71*sin(q),h=1.47+.411*cos(j*21);
 rock(x,-.1,z,.662,h,.48,q,j+4,ash,[4,7,10,20][d],[2,7,11,21][d]);
 for(let k=0;k<8;k++)defer(5,12,()=>f(x-.277*cos(q),.16+k*.118,z-.277*sin(q),x-.328*cos(q)+.041*sin(q),.25+k*.118,z-.328*sin(q)-.041*cos(q),.019,.028,I,'stone'))
 }
 
  function exteriorDetails(){
    if(d)for(let j=-4;j<=4;j++)if(room(12))f(.073*j,3.48,.31,.151*j,2.55,.41-.011*j*j,.084,.096,green,'steel');
  }
  exteriorDetails();
  fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
