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
  "id": "united_states_lightship_columbia",
  "title": "United States lightship Columbia",
  "description": "Columbia at its museum berth. Red steel hull with cream pilothouse, two light masts, rescue boats, mooring rails and raised bow.",
  "anchor": [
    -123.82376642,
    46.19039102
  ],
  "heading": -8,
  "estimates": [
    "Offset from the story by 18 m east and 1 m south using the mapped reference. Local X heads -8 degrees clockwise from east. Origin height 0 m above sea datum.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/united-states-lightship-columbia-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "United States lightship Columbia article coordinate -123.824,46.1904. The story identifies the preserved 1951 lightship at Astoria. The mapped hull is approximately 39 m long. Its pointed western bow suggests the bearing."
    },
    {
      "url": "https://en.wikipedia.org/?curid=3030605",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for United States lightship Columbia."
    },
    {
      "url": "https://www.openstreetmap.org/way/665531953",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185037620785, Lightship WAL-604 \"Columbia\" bounds 18, 1, 18, 1 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/665531953",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185037620785, building bounds -2, -5, 37, 6 m in local east and south offsets from story."
    },
    {
      "url": "https://www.openstreetmap.org/way/876656103",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35185248744935, pier bounds -109, -17, 44, 38 m in local east and south offsets from story."
    },
    {
      "url": "https://npgallery.nps.gov/NRHP/GetAsset/NHLS/89002463_text#page=2",
      "license": "National Park Service historic designation. Factual measurements only.",
      "facts": "128 ft long, 30 ft beam, 11 ft draft. Foremast rises 66.1 ft from keel, paired masts rise above a steel deckhouse."
    }
  ],
  "elevation": 0
};
const form={};
export function build(out,d){
 const b=(x,y,z,w,h,t,c,s='wall')=>abox(out,s,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],c);
 const f=(x,y,z,u,v,w,a,h,c,s='steel')=>beam(out,s,[x,y,z],[u,v,w],a,h,c);
 const l=(x,z,rows,c,s='stone',n=[8,12,20,32][d],rot=0)=>lathe(out,s,[x,z],rows.map(([y,r,q=r])=>[y,r,q]),n,c,{capBottom:true,rotation:rot});
 const C=rgb,W=C('e8e5d9'),K=C('272d32'),G=C('405c68'),A=C('a7a295'),S=C('797e7e'),I=C('575851'),R=C('aa2d28'),Y=C('c69851'),T=C('956646'),B=C('875243'),U=C('697656'),P=C('c5b399'),Q=C('ccbaa1');
 const sides=[-1,1],tau=Math.PI*2,cos=Math.cos,sin=Math.sin;

 // Measure generated triangles while choosing the number of real fittings at each distance.
 let used=0;const writer=out;
 const count=name=>(slot,ref,pts,...args)=>{used+=pts.length-2;writer[name](slot,ref,pts,...args)};
 out={addQuad:count('addQuad'),addTriangle:count('addTriangle'),addConvexPolygon:count('addConvexPolygon')};
 const limit=[990,3970,15950,63800][d],room=n=>limit-used>=n;
 
 const n=[14,28,58,108][d],v=a=>Math.sign(a)*Math.abs(a)**.69;
 const hp=(a,r=1)=>[19.49*v(cos(a))*r,4.56*v(sin(a))*r*(1+.15*cos(a)-.14*cos(a)**4)]
 const at=(a,k)=>{let rows=[[-2.2,.68],[-.24,.924],[.18,.96],[2.72,1],[2.91,.96]], [y,r]=rows[k], [x,z]=hp(a,r);return [x,y+Math.max(0,-x/19.49)**5*.86,z]}
 for(let i=0;i<n;i++){
 let a=i*tau/n,e=(i+1)*tau/n;
 for(let j=0;j<4;j++){
 let A0=at(a,j),B0=at(e,j),D=at(a,j+1),E=at(e,j+1);
 tri(out,'steel',A0,D,E,j===0||j===3?K:R);tri(out,'steel',A0,E,B0,j===0||j===3?K:R)
 }
 tri(out,'base',[0,-2.1,0],at(a,0),at(e,0),K);
 tri(out,'steel',[0,2.91,0],at(e,4),at(a,4),A);
 if(d){
 let [x,y,z]=at(a,4),[X,V,Z]=at(e,4);
 b(x,y-.03,z,.083,.946,.083,W,'steel')
 for(let k of (d===1?[.88]:[.36,.63,.88]))f(x,y+k,z,X,V+k,Z,.046,.047,W);
 if(d>1)for(let j of [0,1,2]){
 let [x0,y0,z0]=at(a,j+1), [x1,y1,z1]=at(e,j+1);
 f(x0,y0,z0,x1,y1,z1,.076,.074,j===2?K:R)
 }
 }
 }
 b(0,2.83,0,16.26,2.24,5.91,W)
 b(0,5,0,16.83,.27,6.42,A)
 b(-4.21,5.22,0,5.76,2.52,5.19,W)
 b(-4.21,7.73,0,6.26,.23,5.89,K)
 l(3,0,[[5.13,.85],[8.21,.77]],P,'steel',d?16:7);l(3,0,[[8.15,.79],[8.94,.766]],K,'steel',d?16:7)
 for(let s of sides){
 const x=10.54*s;
 l(x,0,[[2.56,.59],[14.11,.24]],Y,'steel',[6,10,18,25][d])
 l(x,0,[[13.62,1.34],[14,1.29]],K,'steel',d?14:6)
 l(x,0,[[13.94,.63],[15.96,.57]],G,'glass',d?14:6)
 l(x,0,[[15.96,.68],[16.83,.091]],K,'roof',d?14:6)
 f(x,12.14,-3.68,x,12.14,3.68,.15,.14,Y);
 for(let j of sides)f(x,13.7,0,x+s*6.76,3.32,j*1.52,.063,.063,K)
 if(!d){b(-4.21,6.12,s*2.58,5.12,1.16,.2,G,'glass');b(0,3.63,s*2.96,13.63,.87,.14,G,'glass');for(let i=0;i<7;i++)b(2*i-6,3.6,s*2.985,.18,1.1,.24,W);continue;}
 for(let j=0;j<7;j++)b(-6.55+j*.77,6.12,s*2.62,.59,1.16,.115,G,'glass')
 for(let j=0;j<12;j++)b(-7.1+j*1.27,3.69,s*2.982,.62,.76,.086,G,'glass')
 for(let j=0;j<6;j++)b(-7.09,6.08,(j-2.5)*.81,.121,1.15,.66,G,'glass')
 f(x,12.5,0,x-s*5.91,5.17,s*2.74,.07,.07,K)
 if(d>1){
 l(4.2,s*2.31,[[5.18,1.88,.32],[5.97,2.55,.82],[6.22,2.53,.81]],C('d47430'),'steel',18);
 for(let j=0;j<18;j++){let t=tau*j/18,e=t+tau/18;
 b(x+1.26*cos(t),13.96,1.26*sin(t),.053,.76,.053,W)
 f(x+1.26*cos(t),14.71,1.26*sin(t),x+1.26*cos(e),14.71,1.26*sin(e),.054,.054,W)
 f(x+.59*cos(t),14,.59*sin(t),x+.59*cos(t),15.93,.59*sin(t),.059,.059,Y)
 }
 for(let j=0;j<20;j++)b(x+.43,5+j*.41,0,.107,.066,.74,A)
 for(let j of sides){f(x,12.14,3.58*j,x,13.67,0,.058,.047,I);f(x+.43,5,j*.34,x+.43,12.92,j*.34,.066,.071,A)}
 }
 if(d===3){
 for(let i=0;i<16;i++)for(let j of sides){let z=3.11*j,c=-7.83+i*1.018;b(c,5.18,z,.047,1.05,.049,W);for(let k of [5.62,6.19])b(c+.51,k,z,1.046,.048,.052,W)}
 for(let j=0;j<25;j++){let u=j*.443+3.06;l(x,0,[[u,.644-j*.014],[u+.054,.644-j*.014]],Y,'steel',17)}
 for(let i=0;i<14;i++)for(let z of sides)f(-6.74+.37*i,6,2.67*z,-6.74+.37*i,7.34,2.67*z,.043,.044,W)
 for(let i=0;i<110;i++)b(i*.219-12.13,2.915,s*3.59,.204,.036,.98,T,'wall')
 }
 }
 if(d>1){
 f(-10.55,13.22,0,10.55,13.22,0,.046,.048,K)
 for(let s of sides)for(let i=0;i<11;i++){let a=tau*(i/35+.088),[x,z]=hp(a);b(x,2.32,s*z,.27,.22,.159,K)}
 }

 if(d){

 const segments=[
 [[2,0,0,0],[0,0,0,3],[0,3,2,3]],[[0,0,2,0],[2,0,2,3],[2,3,0,3],[0,3,0,0]],
 [[0,3,0,0],[0,0,2,0]],[[0,3,0,0],[0,0,2,0],[2,0,2,3]],
 [[0,0,0,3],[0,3,1,1.1],[1,1.1,2,3],[2,3,2,0]],[[0,0,0,3],[0,0,2,0],[0,1.5,2,1.5],[0,3,2,3],[2,0,2,3]],
 [[1,0,1,3],[.3,0,1.7,0],[.3,3,1.7,3]],[[0,0,1,3],[1,3,2,0],[.33,1,1.67,1]]]
 for(let s of sides)for(let j=0;j<segments.length;j++)for(let [u,v,U,V] of segments[j]){
 const pt=(a,b)=>{let x=s*((j-3.5)*1.55+(a-1)*.49),y=.68+b*.441;return [x,y,s*hp(Math.acos(Math.sign(x)*(Math.abs(x)/19.15)**(1/.69)),.985)[1]]}
 f(...pt(u,v),...pt(U,V),.253,.128,W)
 }
 }

 if(d>1){
 for(let s of sides)for(let i=0;i<12;i++){
 let x=-7.1+i*1.27,z=s*3.06,m=d===2?6:18;
 for(let j=0;j<m;j++){let t=tau*j/m,r=t+tau/m;f(x+.296*cos(t),4.07+.31*sin(t),z,x+.296*cos(r),4.07+.31*sin(r),z,.067,.058,Y)}
 }
 }
 if(d===3)for(let s of sides){
 for(let i=0;i<14;i++){
 let a=tau*(i+1)/32,[x,z]=hp(a,.865)
 l(x,z*s,[[2.89,.17],[3.014,.17],[3.064,.086],[3.28,.082],[3.32,.15],[3.384,.15]],K,'steel',12)
 }
 for(let j of sides){
 let x=j*13.35,z=1.32*s;
 l(x,z,[[2.87,.47],[3.14,.45],[3.21,.26],[3.48,.31],[3.53,.53],[3.68,.54]],K,'steel',22)
 }
 for(let i=2;i<26;i++){
 let a=2*i*tau/n,[x,y,z]=at(a,4);
 l(x,s*z,[[y-.042,.119],[y+.073,.119],[y+.126,.061],[y+.184,.058]],W,'steel',10)
 }
 for(let i=0;i<54;i++){
 let [x,y,z]=at(i*tau/108,2);f(x,2.54,z*s,x*1.008,2.54,z*s*1.028,.053,.053,R)
 }
 for(let j of sides)for(let i=0;i<23;i++){
 let x=10.54*s,z=.34*j,y=4.95+i*.35;
 l(x+.43,z,[[y-.064,.082],[y+.064,.082]],A,'steel',8)
 }
 }



// White painted name follows the convex hull and its slight flare.
 if(d>1){
  const letters={C:'34443',O:'25552',L:'44447',U:'55557',M:'57755',B:'65656',I:'72227',A:'25755'}
  const name='COLUMBIA'
  const surface=(u,y,s)=>{
   const r=.96+.04*(y-.18)/2.54
   const v=u/(19.49*r),a=Math.acos(Math.sign(v)*Math.abs(v)**(1/.69))
   return [u,y,s*(hp(a,r)[1]+.051)]
  }
  for(let s of sides)for(let j=0;j<8;j++)for(let p=0;p<5;p++){
   let c=name[j],bits=Number(letters[c][p])
   for(let k=0;k<3;k++)if(bits&(4>>k)){
    const x=(j*4+k-15)*.418*s,y=2.244-.361*p
    f(...surface(x-.204*s,y,s),...surface(x+.204*s,y,s),.049,.352,W,'steel')
   }
  }
  if(d===3)for(let s of sides){
   for(let j=0;j<11;j++)b(-4.17+(j-5)*.49,5.77,s*2.66,.052,1.64,.089,W,'steel')
   for(let j=0;j<28;j++){
    const a=tau*j/28,e=tau*(j+1)/28
    if(s>0)f(3+.81*cos(a),8.29,.81*sin(a),3+.81*cos(e),8.29,.81*sin(e),.059,.052,I,'steel')
    f(10.54*s+.28*cos(a),13.15,.28*sin(a),10.54*s+.28*cos(e),13.15,.28*sin(e),.04,.05,P,'steel')
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
