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
  "id": "centro_financiero_confinanzas",
  "title": "Centro Financiero Confinanzas",
  "description": "Caracas' open concrete frame, remnants of blue glazing, brick infill and sloping upper storeys.",
  "anchor": [
    -66.8988158,
    10.50531371
  ],
  "heading": 1,
  "estimates": [
    "Offset from the story by 8 m east and -4 m south using the mapped reference. Local X heads 1 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/centro-financiero-confinanzas-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Centro Financiero Confinanzas article coordinate -66.89888889,10.50527778. The story reports 45 stories, 171 m and earthquake damage to the last five levels. This exterior interpretation compresses the irregular infill."
    },
    {
      "url": "https://en.wikipedia.org/?curid=21279057",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Centro Financiero Confinanzas."
    },
    {
      "url": "https://www.openstreetmap.org/way/294458832",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, archive sequence 123645 dated 2026-10-21, element revision unavailable. Packed id 35184666547664, building bounds -50, -109, 29, 16 m in local east and south offsets from story. Height 86 m."
    }
  ]
};
const form={"style":"ruin","H":171,"w":37,"t":39,"N":45};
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

 const {style,H,w,t,N}=form,pearl=style==='pearl',pixel=style==='pixel',shell=style==='ruin';
 const slab=H/N,n=[pixel?11:13,37,N,N][d],tower=C('6e726e');
 const unit=(x,y,z,dx,dy,dz,col,mat='steel')=>{
 if(shell&&y>=slab*40){
 const tilt=.438,a=cos(tilt),v=sin(tilt),Y=slab*40;
 const Pt=q=>[x*a-(q-Y)*v,Y+x*v+(q-Y)*a,z];
 beam(out,mat,Pt(y),Pt(y+dy),dz,dx,col)
 }else b(x,y,z,dx,dy,dz,col,mat)
 }
 for(let j=0;j<n;j++){
 let y=j*H/n,h=H/n,Y=(j+.5)/n;
 if(shell){
 let thick=d===0?h*.3:.41;
 unit(0,y,0,w,thick,t,A,'base')
 if(d&&y<H*.61)for(let s of sides)defer(1,24,()=>{
 unit(-w*.34,y,t*.5*s,9.13,h*.87,.354,C('ad8664'),'base')
 unit(-w*.34,y+h*.87,t*.5*s,9.34,.19,.421,A)
 })
 if(y<H*.79)unit(-w*.24,y,-t*.29,w*.38,h+.02,t*.34,tower,'glass')
 let bCount=d?8:2;
 for(let k=0;k<=bCount;k++){
 let u=(k/bCount-.5)*(w-1.29);
 for(let s of sides){
 let x=u,z=s*(t*.5-.67);
 if(!d&&k===1)continue;
 if(!d||k===0||k===bCount)unit(x,y+.17,z,.97,h,.96,P,'base')
 else defer(0,12,()=>unit(x,y+.17,z,.83,h,.87,A,'base'))
 }
 }
 for(let s of sides)for(let j=1;j<6;j++)defer(1,12,()=>unit(s*(w*.5-.68),y+.12,t*(j/6-.5),.93,h,.85,A,'base'))
 if(d)for(let s of sides){
 defer(1,12,()=>unit(0,y+.04,s*t*.5,w,.39,.19,S))
 for(let i=0;i<14;i++){
 let x=w*(i/14-.46);
 defer(2,12,()=>unit(x,y+thick,.49*t*s,.21,h-thick,.18,I))
 if(Y<.57&&sin(i*11+j*3+s)>.15)defer(1,12,()=>unit(x+.42,y+thick,s*t*.456,w/14-.12,h*.758,.14,B,'wall'))
 if(d===3)for(let k=0;k<3;k++)defer(5,12,()=>unit(x,y+thick+.25*k,s*t*.493,w/14-.11,.084,.115,S))
 }
 }
 continue;
 }
 if(pixel){
 const phase=(Y*1.45+.21)*tau,side=Math.floor(((phase/tau)%1)*4),inset=w*.191;
 const dx=w*.5-inset,dz=t*.5-inset;
 b(0,y-.024,0,dx*2+.035,h+.03,dz*2+.036,tower,'glass');
 for(let k=0;k<4;k++){
 let u=(k>=2?-1:1),flip=k%2>0,p=(k===0||k===3)?-1:1;
 let pos=(v,depth,offset=0)=>flip?[p*(dx+depth),v]:[v,u*(dz+depth)];
 let signed=flip?u:p;
 let one=(v,y0,length,depth,col,mat,lift=0,ht=h)=>{
 let [x,z]=pos(v,depth*.5+lift);
 b(x,y0,z,flip?depth:length,ht,flip?length:depth,col,mat)
 };
 let a=flip?t:w,T=flip?t*.5-dz:w*.5-dx;
 let zone=((phase/tau*4-k+.5+16)%4)-.5,focus=a*(zone-.5),active=zone>-.3&&zone<1.3;
 let q=active?(d===0?2:d===1?3:8):1;
 for(let i=0;i<q;i++){
 let width=(a-T)/q,v=signed*(width*(i+.5)-a*.5),distance=Math.abs(v-signed*focus);
 let stepped=active&&distance<.195*a,depth=stepped?T*(d===0?.46:.22+.637*((i+j)%4)/3):T;
 one(v,y,width+.03,depth,stepped?I:tower,'glass')
 defer(1,12,()=>one(v,y+.036,width,.172,stepped?P:S,'steel',depth,.164))
 if(d>1){
 let length=width/(q===1?14:2);
 for(let x=0;x<width-.146;x+=length)defer(2,12,()=>one(v-width*.5+x,y,.126,.148,stepped?S:blue,'steel',depth+.03,h))
 
 if(stepped)defer(1,24,()=>{one(v,y+.221,width,.215,P,'steel',depth+.281,.23);one(v,y+1.341,width,.084,A,'steel',depth+.335,.083)})
 if(stepped)for(let i=0;i<3;i++)defer(3,12,()=>one(v,y+.56+.41*i,width,.086,W,'steel',depth+.32,.084))
 }
 }
 }
 continue;
 }
 let depth=t*(.91-.15*sin(Y*tau*1.37-.57)+.069*cos(Y*tau*.667)),vent=Math.abs(Y-.35)<.032||Math.abs(Y-.68)<.032;
 let U=w*.37;
 b(0,y-.02,0,w,h+.021,depth*.718,tower,'glass')
 for(let s of sides){
 let z=depth*.418*s;
 if(vent){
 if(d)for(let i=0;i<5;i++)defer(1,12,()=>b(0,y+h*i/5,s*depth*.49,w*.503,.192,.337,I,'steel'))
 b(0,y,z,w-.19,h,.127*depth,K,'steel');
 for(let k of sides)b(k*(w*.379),y,z,w*.242,h,depth*.168,tower,'glass')
 }else b(0,y,z,w-.035,h,depth*.17,G,'glass')
 for(let k of sides)defer(0,12,()=>b(k*(w*.5-.38),y,s*depth*.433,.86,h,.17*depth,W,'steel'))
 defer(1,12,()=>b(0,y+.13,s*depth*.507,w,.229,.417,S,'steel'))
 if(d>0){
 let M=d===3?38:18;
 for(let i=0;i<M;i++){
 let x=(i/(M-1)-.5)*(w-1.5);
 if(vent&&Math.abs(x)<U*.666)continue;
 defer(2,12,()=>b(x,y,s*depth*.506,.175,h,.322,A,'steel'))
 }
 for(let i=0;i<18;i++)defer(3,12,()=>b(s*w*.5,y,(i-8.5)*depth*.051,.34,h,.223,S,'steel'))
 }
 }
 }
 if(pixel){b(-4,H-2,-4,27,2.68,26,S,'steel');b(-4,H-.12,-5,21,.44,21,I,'roof')}

 fill()
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
