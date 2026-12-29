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
  "id": "rundetaarn",
  "title": "Rundetaarn",
  "description": "Copenhagen's warm brick drum, tall arched openings and iron parapet around a smaller observatory dome.",
  "anchor": [
    12.57579797,
    55.68136102
  ],
  "heading": -22,
  "estimates": [
    "Offset from the story by 0.5 m east and 1 m south using the mapped reference. Local X heads -22 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/rundetaarn-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Rundetaarn article coordinate 12.57579,55.68137. The article gives a platform level of 34.8 m. The mapped round footprint and upper dome levels establish the scale."
    },
    {
      "url": "https://en.wikipedia.org/?curid=1811578",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Rundetaarn."
    },
    {
      "url": "https://www.openstreetmap.org/way/45902030",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184417990862, building_part bounds -7, -7, 8, 9 m in local east and south offsets from story. Height 34.8 m."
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
 const hall=(x,z,w,t,e,levels=2,c=B,top=I,rise=Math.min(2.9,.25*Math.min(w,t)),opt='')=>{
 const metal=opt.includes('metal'),hip=opt.includes('hip'),plain=opt.includes('plain'),gable=!hip&&rise>0;
 const off=rise?.28:.12,axis=w>=t,W0=axis?w:t,T0=axis?t:w;
 const slot=opt.includes('stone')?'stone':metal?'steel':'wall',edge=c===W?A:c===B?P:c===K?S:W;
 b(x,-.28,z,w,e+.28,t,c,slot)
 if(!rise)b(x,e-.029,z,w+.3,.32,t+.3,top,'roof')
 else roof(out,x,e-.068,z,w,t,rise,top,hip?Math.min(W0*.41,T0*.42):0,axis)
 const wide=axis?x:z;
 const slope=(u,y,v,u1,y1,v1,a,h,c,slot='roof')=>axis?f(x+u,y,z+v,x+u1,y1,z+v1,a,h,c,slot):f(x+v,y,z+u,x+v1,y1,z+u1,a,h,c,slot)
 defer(0,24,()=>{b(x,-.26,z,w+.264,.73,t+.264,S,'base');b(x,e-.24,z,w+.21,.21,t+.21,edge,'steel')})
 const cw=levels>0?Math.min(4.2,e/levels):2.9;
 for(let side=0;side<2;side++){
 let dir=side===0,width=dir?w:t,dep=dir?t:w;
 let bays=plain?0:Math.max(1,Math.min(32,Math.round(width/(metal?6.78:3.34)))), story=e/Math.max(1,levels);
 const dx=width/bays;
 for(let sign of sides){
 const face=(u,y,q,a,h,v,c,slot='steel')=>dir?b(x+u,y,z+sign*(dep/2+q),a,h,v,c,slot):b(x+sign*(dep/2+q),y,z+u,v,h,a,c,slot)
 const brace=(u,y,v,u1,y1,v1,a,h,c,m='steel')=>dir?f(x+u,y,z+sign*(dep/2+v),x+u1,y1,z+sign*(dep/2+v1),a,h,c,m):f(x+sign*(dep/2+v),y,z+u,x+sign*(dep/2+v1),y1,z+u1,a,h,c,m)
 if(!plain)for(let i=0;i<bays;i++){
 let u=-width/2+(i+.5)*dx,win=dx*(metal?.736:opt.includes('glass')?.899:.526),h=Math.min(story*.64,metal?4.7:2.81),door=dir&&i===Math.floor(bays/2)&&sign===1;
 for(let j=0;j<levels;j++){
 let y=j*story+Math.min(2,(story-h)*.51),entrance=door&&j===0;
 if(entrance){
 let D=Math.min(story*.84,5.1),dw=dx*(metal?.86:.67);
 defer(0,24,()=>{face(u,.033,.053,dw,D,.26,metal?S:oak);face(u,D,.141,dw+.41,.22,.61,edge)})
 defer(1,48,()=>{for(let s of sides)face(u+s*(dw*.5+.113),.12,.037,.19,D,.37,edge);face(u,.027,.45,dw+.79,.21,1.13,A);face(u,.076,.19,.087,D-.12,.094,K)})
 if(d>1)defer(5,144,()=>{for(let k=0;k<10;k++)face(u+(k-4.5)*dw*.094,.249,.195,dw*.083,D-.36,.048,metal?S:T);
 for(let s of sides)face(u+.24*s,1.04,.249,.067,.37,.089,Y)})
 continue;
 }
 if(!d){
  if(i===0)defer(1,12,()=>face(0,y,.021,width*.928,h,.157,G,'glass'))
  continue;
 }
 defer(1,12,()=>face(u,y,.039,win,h,.194,G,'glass'))
 if(d>1){
 defer(2,24,()=>{face(u,y-.145,.06,win+.31,.145,.352,edge);face(u,y+h,.053,win+.25,.171,.347,edge)})
 defer(3,48,()=>{for(let k of sides)face(u+(win*.5+.068)*k,y,.048,.129,h,.304,edge);face(u,y,.147,.064,h,.068,edge);face(u,y+h*.54,.146,win,.064,.068,edge)})
 }
 if(d===3){
  defer(5,60,()=>{for(let k of sides){face(u+k*win*.24,y,.147,.032,h,.052,edge);face(u,y+h*(.506+k*.245),.145,win,.031,.053,edge)}face(u,y-.21,.039,win+.14,.081,.29,edge)})
  if(opt.includes('arch'))defer(5,96,()=>{for(let k=0;k<8;k++){
   let theta=tau*k/16,g=tau*(k+1)/16;
   brace(u+win*.53*cos(theta),y+h+.38*sin(theta),.165,u+win*.53*cos(g),y+h+.38*sin(g),.165,.138,.18,edge)
  }})
 }
 }
 if(d&&i>0)defer(3,12,()=>face(u-dx*.5,.25,.042,metal?.24:.196,e-.41,.27,shade(c,.828)))
 }
 if(d)for(let s of sides)defer(2,24,()=>{face(s*(width/2-.23),.27,.078,.38,e-.37,.213,edge);face(s*(width/2-.57),.19,.179,.113,e-.34,.125,I)})
 if(d>=2)for(let i=1;i<levels;i++)defer(3,12,()=>face(0,i*story,.026,width-.18,.141,.23,shade(edge,.92)))
 if(d===3){
 let nx=Math.ceil(width/(metal?.62:1.12)),ny=Math.ceil(e/(metal?1.02:.46));
 for(let j=0;j<ny;j++)defer(7,12*nx,()=>{for(let k=0;k<nx;k++)face((k+.5)*width/nx-width/2,j*e/ny+.02,.02,width/nx-.024,e/ny-.037,.062,shade(c,.92+.071*sin(k*30+j*13)),slot)})
 }
 }
 }
 if(d>=1){
 for(let s of sides){
 defer(2,12,()=>slope(-W0*.5-off,e+.018,s*(T0*.5+off),W0*.5+off,e+.018,s*(T0*.5+off),.12,.13,S,'steel'))
 if(rise){
 let cols=Math.ceil(W0/(d===1?1.64:d===2?.88:.43));
 for(let i=0;i<cols;i++){
 let u=(i+.5)*W0/cols-W0/2,end=hip?Math.min(1,(W0*.5+.24-Math.abs(u))/Math.min(W0*.41,T0*.42)):1;
 defer(4,12,()=>slope(u,e+.115,s*(T0*.5+.275),u,e+.113+(rise-.17)*end,s*((T0*.5+.275)*(1-end)+.074*end),.063,.081,shade(top,.82)))
 }
 if(d===3&&rise>.26){
 let rows=Math.ceil(T0/(metal?1.91:.75));
 for(let i=1;i<rows;i++){let u=i/rows,v=(T0*.5+.29)*(1-u)+.078*u,y=e+.119+(rise-.17)*u,r=W0*.5+.27-(hip?Math.min(W0*.41,T0*.42)*u:0);
 defer(4,12,()=>slope(-r,y,v*s,r,y,v*s,.054,.061,shade(top,1.12)))}
 }
 }else{
 defer(2,12,()=>slope(-W0*.5,e+.31,T0*.49*s,W0*.5,e+.31,T0*.49*s,.28,.266,edge))
 if(d>1)for(let k=0;k<Math.min(W0/2,44);k++)defer(4,12,()=>slope(k*2-W0*.5,e+.306,0,k*2-W0*.5,e+.306,s*T0*.48,.041,.049,shade(top,.86)))
 }
 }
 }
 };
 const stack=(x,z,h,r,c=B,a=.65)=>{
 let n=[8,14,24,40][d]
 l(x,z,[[-.49,r],[h-.4,r*a],[h,r*a*1.08]],c,'wall',n)
 defer(0,4*n,()=>l(x,z,[[h-.155,r*a*1.036],[h+.019,r*a*.97]],K,'steel',n))
 if(d){
 for(let i=0;i<5;i++){let t=(i+1)/5.25,r0=r*(1+(a-1)*t)+.065;defer(2,4*n,()=>l(x,z,[[h*t,r0],[h*t+.11,r0]],I,'steel',n))}
 defer(1,12,()=>b(x,-.36,z,r*2.28,h*.13,r*2.28,S,'base'))
 if(d===3)for(let j=1;j<h/.48;j++){let y=j*.48,r0=r*(1+(a-1)*y/h)+.026;defer(6,68,()=>l(x,z,[[y,r0],[y+.033,r0]],shade(c,.78),'wall',17))}
 }
 };
 const kiln=(x,z,h,w,c=I)=>{
 const r=w*.694;
 l(x,z,[[h-.34,r],[h+w*.35,r*.24],[h+w*.45,r*.25]],c,'roof',4,Math.PI/4);
 l(x,z,[[h+w*.43,r*.33],[h+w*.49,r*.33],[h+w*.62,.063]],c,'roof',4,Math.PI/4);
 if(d)for(let s of sides){defer(1,24,()=>{b(x+.13*w*s,h+w*.32,z,.16,w*.154,w*.31,W);b(x,h+w*.32,z+.13*w*s,w*.31,w*.154,.16,W)})
 if(d>1)for(let i=1;i<=6;i++){let u=i/7,y=h+w*.35*u-.34+.34*u,q=w*(.49-.37*u);defer(4,24,()=>{b(x+q*s,y,z,.17,.12,q*2,A);b(x,y,z+q*s,q*2,.12,.17,A)})}
 }
 };

 const ring=(y,r,w,c=A,slot='steel',n=[8,16,28,52][d])=>l(0,0,[[y,r],[y+w,r]],c,slot,n);
 const belt=(y,r,h,c,A,m=[12,24,44,84][d])=>{
 ring(y,r,h,c,'glass',[9,18,32,64][d]);
 for(let k of sides)defer(0,4*Math.min(m,64),()=>ring(y+(k>0?h-.17:0),r+.163,.22,A,'steel',Math.min(m,64)))
 for(let i=0;i<m;i++){
 let u=tau*i/m;
 defer(1,12,()=>b(r*cos(u),y,r*sin(u),.137,h,.144,A,'steel'))
 if(d>=2)for(let j of sides)defer(3,12,()=>b(r*cos(u+j*.19/m),y,r*sin(u+j*.19/m),.066,h,.069,S,'steel'))
 }
 };
 const girder=(low,high,r0,r1,m,sections,thickness,twist,c)=>{
 const point=(i,j,t=0)=>{let p=j/sections,a=i*tau/m+p*twist,r=(r0+(r1-r0)*p)*(1-.211*sin(p*Math.PI))+t;return [r*cos(a),low+(high-low)*p,r*sin(a)]};
 let strips=d?sections:Math.min(3,sections),stride=sections/strips;
 for(let i=0;i<m;i++)for(let j=0;j<strips;j++){
 let a=j*stride,v=(j+1)*stride;
 beam(out,'steel',point(i,a),point(i,v),thickness,thickness,c);
 defer(0,12,()=>beam(out,'steel',point(i,a),point(i+1,a),thickness*.77,thickness*.82,c))
 for(let s of sides)defer(1,12,()=>beam(out,'steel',point(i,a),point(i+s,v),thickness*.51,thickness*.54,c))
 if(d>1){
 defer(3,24,()=>{beam(out,'steel',point(i,a,thickness*.42),point(i,v,thickness*.42),thickness*.57,thickness*.31,S);beam(out,'steel',point(i,a,thickness*.52),point(i,v,thickness*.52),thickness*.16,thickness*.21,c)})
 for(let j=1;j<=6;j++)defer(4,12,()=>beam(out,'steel',point(i,a+(v-a)*(j-.091)/7,thickness*.52),point(i,a+(v-a)*(j+.091)/7,thickness*.52),thickness*1.16,thickness*.29,A))
 if(d===3)for(let k=0;k<11;k++)defer(5,24,()=>{beam(out,'steel',point(i,a+(v-a)*k/11,-.64*thickness),point(i,a+(v-a)*(k+1)/11,.58*thickness),.17*thickness,.19*thickness,S);beam(out,'steel',point(i,a+(v-a)*k/11,-.64*thickness),point(i,a+(v-a)*(k+1)/11,-.64*thickness),.34*thickness,.28*thickness,c)})
 }
 }
 };
 const rail=(r,y,h=1.15,n=Math.ceil(r*5))=>{
 for(let i=0;i<n;i++){
 let u=tau*i/n,v=tau*(i+1)/n;
 defer(1,24,()=>{b(r*cos(u),y,r*sin(u),.083,h,.082,K,'steel');f(r*cos(u),y+h,r*sin(u),r*cos(v),y+h,r*sin(v),.091,.09,K)})
 for(let j=1;j<=3;j++)defer(3,12,()=>f(r*cos(u),y+h*j*.23,r*sin(u),r*cos(v),y+h*j*.23,r*sin(v),.056,.059,S))
 if(d===3)for(let j=1;j<=6;j++)defer(5,12,()=>b(r*cos(u+(v-u)*j/7),y,r*sin(u+(v-u)*j/7),.039,h,.043,K,'steel'))
 }
 };

 const scope=(x,z,h,r,wall,top,oct=false,slit=true,base=0)=>{
 const n=oct?8:[10,16,24,44][d],s=[10,18,28,56][d],k=[4,7,10,20][d],orient=oct?Math.PI/8:0;
 l(x,z,[[base-.21,r*.98],[h,r*.98]],wall,'stone',n,orient);
 l(x,z,[[h-.22,r*1.062],[h+.18,r*1.062]],S,'steel',n,orient)
 const crown=u=>[h+r*sin(u)+.14,r*cos(u)];
 l(x,z,Array.from({length:k+1},(_,i)=>crown(i*1.556/k)),top,'roof',s)
 let q=[6,12,24,48][d];
 if(slit)for(let i=0;i<q;i++){
 const arc=(u,j=0,v=0)=>[x+j*r,h+.155+(r+v)*sin(Math.PI*u/q),z+(r+v)*cos(Math.PI*u/q)];
 beam(out,'steel',arc(i,0,.058),arc(i+1,0,.058),r*.31,.135,I)
 for(let j of sides)defer(1,12,()=>beam(out,'steel',arc(i,j*.16,.104),arc(i+1,j*.16,.104),.098,.205,top))
 }
 for(let i=0;i<s;i++){
 const a=tau*i/s;
 for(let j=0;j<k;j++){
 let v=j*1.531/k,w=(j+1)*1.531/k;
 let rib=(u)=>[x+(r+.024)*cos(u)*cos(a),h+.14+(r+.024)*sin(u),z+(r+.024)*cos(u)*sin(a)];
 defer(4,12,()=>beam(out,'steel',rib(v),rib(w),.057,.079,shade(top,.784)))
 }
 }
 let count=oct?8:12,levels=Math.max(1,Math.floor((h-base)/3.7)),pitch=(h-base)/levels;
 for(let i=0;i<count;i++){
 let a=tau*i/count,cl=cos(a),sn=sin(a);
 const face=(dist,u,y,v,w,h,color,m='steel')=>f(x+cl*dist-sn*(u-v/2),y,z+sn*dist+cl*(u-v/2),x+cl*dist-sn*(u+v/2),y,z+sn*dist+cl*(u+v/2),w,h,color,m)
 for(let j=0;j<levels;j++){
 let y=base+(j+.5)*pitch,dist=r*(oct?.913:.979),win=Math.min(1.21,r*.28);
 let H=Math.min(pitch*.56,1.94);
 defer(1,12,()=>face(dist,0,y,win,.21,H,G,'glass'))
 defer(2,48,()=>{for(let s of sides){face(dist+.1,s*(win+.076)/2,y,.127,.205,H+.14,W);face(dist+.091,0,y+s*H*.5,win+.235,.301,.17,W)}})
 defer(3,48,()=>{face(dist+.12,0,y,.09,.084,H,W);for(let j=-1;j<=1;j++)face(dist+.131,0,y+j*H*.25,win,.09,.049,W)})
 }
 }
 for(let i=0;i<4;i++)defer(2,n*4,()=>l(x,z,[[h-.57-i*.264,r*1.014],[h-.465-i*.264,r*1.012]],shade(wall,.845),'stone',n,orient))
 if(!oct&&d>1){
 let R=r*1.14;
 defer(2,s*4,()=>l(x,z,[[h-1.91,R],[h-1.769,R]],I,'steel',s))
 for(let i=0;i<s;i++){
 let a=tau*i/s,p=tau*(i+1)/s;
 defer(3,36,()=>{b(x+R*cos(a),h-1.83,z+R*sin(a),.078,1.06,.078,S,'steel');for(let y of [h-1.29,h-.82])f(x+R*cos(a),y,z+R*sin(a),x+R*cos(p),y,z+R*sin(p),.068,.067,S)})
 }
 }
 if(d>=2&&h-base>.55){
 let nx=oct?8:Math.max(16,Math.round(tau*r/.85)),ny=Math.ceil((h-base)/.49);
 for(let j=0;j<ny;j++)defer(6,12*nx,()=>{for(let i=0;i<nx;i++){
 let a=tau*(i+(oct?-.5:(j%2)*.5)+.014)/nx,v=a+tau*.972/nx,y=base+(j+.5)*(h-base)/ny,R=r*(oct?1:.985);
 f(x+R*cos(a),y,z+R*sin(a),x+R*cos(v),y,z+R*sin(v),.124,(h-base)/ny-.026,shade(wall,.95+.051*sin(34*i+45*j)),'stone')
 }})
 }
 };

 // Tapered cladding blocks. Separate faces leave recessed mortar joints between adjacent courses.
 const clad=(y0,y1,R,F,material,palette,maxRows=99,maxCols=72,cap=limit)=>{
 const target=Math.min(cap,limit)-used;if(target<12*12)return;
 const height=y1-y0,rf=F||12,run=tau*R((y0+y1)*.5)
 const rows=Math.min(maxRows,Math.floor(Math.sqrt(target*height/(6*run))));
 if(rows<2)return;
 let cols=Math.min(Math.floor(target/12/rows),maxCols);
 if(F)cols=F*Math.floor(cols/F)
 if(cols<rf)return;
 const point=(i,y,dep)=>{let a=tau*i/cols+(F?Math.PI/F:0),w=F?tau/F:1;
 const j=(i*F/cols)%1;
 const r=(F?R(y)*cos(w/2)/cos((j-.5)*w):R(y))+dep;
 return [r*cos(a),y,r*sin(a)]};
 const emit=(a,b,c,d,C)=>quad4(out,material,a,b,c,d,C);
 const rise=height/rows,thick=Math.min(.057,.12*rise),gap=Math.min(.018,.027*rise);
 for(let k=0;k<rows;k++){
 let low=y0+k*rise+gap,high=low+rise-gap*2;
 let tone=palette((low+high)/2);
 for(let j=0;j<cols;j++){
 let u=j+(F?0:k%2*.5)+.012,v=u+.976;
 let outY=thick*(.95+.12*cos(j*1.83+k*17)),inner=-thick-.042;
 let A=point(u,low,outY),B=point(v,low,outY),C=point(v,high,outY),D=point(u,high,outY);
 let E=point(u,low,inner),F0=point(v,low,inner),G=point(v,high,inner),I=point(u,high,inner);
 const c=tone.map(t=>t*(.956+.038*sin(k*68+j*5.85)));
 emit(A,D,C,B,c);emit(E,F0,G,I,c);emit(E,A,B,F0,c);emit(I,G,C,D,c);emit(E,I,D,A,c);emit(B,C,G,F0,c)
 }
 }
 }
ring(-.21,7.52,35.01,cream,'stone',[13,24,39,68][d]);ring(33.54,7.83,1.31,Q,'stone');rail(7.53,34.81,1.36,53);
 scope(.28,-.01,38.63,3.18,W,mint,false,true,34.7);
 for(let i=0;i<8;i++){
 let a=tau*i/8,p=(u,y,off=.037)=>[(7.49+off)*cos(a)-u*sin(a),y,(7.49+off)*sin(a)+u*cos(a)]
 for(let j=0;j<7;j++){
 let y=2.77+j*4.43;
 defer(0,12,()=>beam(out,'glass',p(-.64,y),p(.64,y),.28,2.28,G))
 defer(1,24,()=>{beam(out,'stone',p(-.85,y-1.21,.16),p(.85,y-1.21,.16),.34,.16,Q);beam(out,'steel',p(0,y-1.09,.18),p(0,y+1.13,.18),.074,.071,W)})
 for(let k=0;k<10;k++)defer(2,12,()=>beam(out,'stone',p(.72*cos(k*tau/20),y+1.15+.69*sin(k*tau/20),.098),p(.72*cos((k+1)*tau/20),y+1.15+.69*sin((k+1)*tau/20),.098),.37,.21,P))
 }
 }
 
for(let i=0;i<12;i++){let a=tau*i/12;
 for(let s of sides)defer(1,12,()=>{let u=a+s*.124;
 f(7.52*cos(u),.89,7.52*sin(u),7.52*cos(u),33.47,7.52*sin(u),.24,.25,Q,'stone')})
}
fill();clad(.06,33.39,y=>7.52,0,'stone',()=>cream,122,159)
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
