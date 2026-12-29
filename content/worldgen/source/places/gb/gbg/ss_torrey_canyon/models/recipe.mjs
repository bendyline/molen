// SS Torrey Canyon. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "ss_torrey_canyon",
  "title": "SS Torrey Canyon",
  "anchor": [
    -6.128833,
    50.041667
  ],
  "heading": 0,
  "description": "The Seven Stones image shows open dark water, not a hull. A pre-loss tanker study uses published overall dimensions and an estimated deck arrangement.",
  "estimates": [
    "Historical silhouette, not a survey of the wreck. Fittings, hull lines, rigging, paint and orientation are approximated. No verified freely usable photograph of the intact vessel was located. Details interpreted from tanker type."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/ss-torrey-canyon/",
      "license": "CC BY-SA 4.0",
      "facts": "SS Torrey Canyon story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetMap&version=1.1.1&layers=s2cloudless&styles=&format=image/jpeg&srs=EPSG:4326&width=320&height=320&bbox=-6.1638014,50.0192092,-6.0938646,50.0641248",
      "creator": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "license": "CC BY 4.0",
      "facts": "The Seven Stones image shows open dark water, not a hull. A pre-loss tanker study uses published overall dimensions and an estimated deck arrangement."
    },
    {
      "date": "2026-12-28",
      "creator": "Wikipedia contributors",
      "url": "https://en.wikipedia.org/wiki/SS_Torrey_Canyon",
      "license": "CC BY-SA 4.0",
      "facts": "Approximate overall length 297 m, beam 38.2 m, draft 20.9 m."
    }
  ],
  "symbolic": true,
  "reason": "Submerged wreck. No surviving above-water structure. Offline historical study only.",
  "camera": [
    0.88,
    0.33
  ]
};
export const surfaces = {
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.88,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.84,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.72,
    "metallic": 0.15
  }
};

export function build(out,d){
const col=s=>Array.isArray(s)?s:rgb(s);
const box=(x,z,y,w,t,h,c,slot='stone')=>abox(out,slot,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],col(c));
const along=(x,z,a)=>facade([x,z],[Math.cos(a),Math.sin(a)]);
const f=(F,u,y,D,w,h,t,c,slot='trim')=>fbox(out,slot,F,u-w/2,u+w/2,y,y+h,D,D+t,col(c),{bottom:true});
const panel=(F,u,y,D,w,h,c,slot='trim')=>quad4(out,slot,F.P(u-w/2,y,D),F.P(u+w/2,y,D),F.P(u+w/2,y+h,D),F.P(u-w/2,y+h,D),col(c));
const turn=(x,z,layers,n,c,slot='roof')=>lathe(out,slot,[x,z],layers.map(([y,r,b=r])=>[y,r,b]),n,col(c),{capBottom:true});
const gable=(x,z,y,w,t,h,c,edge='c8bca8')=>gableRoof(out,'roof',[x-w/2,z],[x+w/2,z],t,y,y+h,col(c),{overhang:.016,endSlot:'stone',endColor:col(edge)});

const unit=(x,z,y,w,t,h,c,roof='736d62',corn='bcaf95')=>{
 box(x,z,y,w,t,h,c);
 box(x,z,y+h,w+.34,t+.34,.17,roof,'roof');
 if(d){
 box(x,z,y+.05,w+.14,t+.14,.22,corn);
 box(x,z,y+h-.19,w+.22,t+.22,.15,corn);
 }
};
const pane=(F,u,y,w,h,c='c6bba3',m=2,n=2,g='293c43',p=.018,arch=0)=>{
 panel(F,u,y,p,w,h,g);
 if(!d)return;
 const t=Math.min(.079,w*.089,h*.078);
 const trim=(x,Y,a,b,C,dep=.034)=>d===1?panel(F,x,Y,p+dep,a,b,C):f(F,x,Y,p+dep,a,b,.046,C);
 trim(u,y-.11,w+.22,.12,c,.087);
 trim(u,y+h-t,w+.07,t*1.7,c);
 for(let sign of [-1,1])trim(u+sign*w*.5,y,t*1.66,h,c);
 if(arch){
 const N=[4,6,12,20][d];
 for(let i=0;i<N;i++){
 const a=(i+.5)*Math.PI/N;
 trim(u+Math.cos(a)*(w*.5-.025),y+h-.1+Math.sin(a)*arch,w*1.7/N,.17,c);
 const b=Math.max(.001,Math.sin(a)*arch);
 panel(F,u+Math.cos(a)*w*.45,y+h,p,w*1.5/N,b,g)
 }
 }
 if(d>1){
 for(let i=1;i<m;i++)trim(u+(i/m-.5)*w,y,t*.84,h,c);
 for(let j=1;j<n;j++)trim(u,y+j*h/n,w,t*.77,c,.043);
 if(d>2)for(let i=0;i<m;i++)for(let j=0;j<n;j++){
 let a=u+((i+.5)/m-.5)*w,b=y+j*h/n;
 panel(F,a,b+.04,p+.004,w/m-.054,h/n-.06,(i+j)%3===0?'3c5259':'32434a');
 panel(F,a,b+h/n-.075,p+.005,w/m-.06,.032,'678087')
 }
 }
};
const bays=(F,count,span,y,h,w,trim,m=2,n=2,g='2c4148',p=.016,arch=0)=>{
 for(let i=0;i<count;i++)pane(F,((i+.5)/count-.5)*span,y,w,h,trim,m,n,g,p,arch)
};
const blocks=(F,w,h,y,colors,scale=1,dep=.001)=>{
 if(d<2)return;
 const m=Math.ceil(h/(d===2?.58:.28)/scale),n=Math.ceil(w/(d===2?1.1:.58)/scale);
 for(let j=0;j<m;j++){
 let a=-w/2,b;
 for(let i=0;i<=n;i++){
 b=Math.min(w/2,a+w/n*(i===0&&j%2?.47:1+.146*Math.cos(i*4+j*3)));
 if(b-a>.076)panel(F,(a+b)*.5,y+j*h/m,dep,b-a-.019,h/m-.022,colors[Math.floor(Math.abs(Math.sin(i*3+j*4))*81)%colors.length]);
 a=b
 }
 }
};
const railing=(F,w,y,tint='594a3a',z=.06)=>{
 f(F,0,y+.96,z,w,.08,.085,tint);
 if(d){
 const n=Math.max(2,Math.floor(w/(d===1?2:d===2?.8:.19)));
 for(let i=0;i<=n;i++)f(F,(i/n-.5)*w,y,z,.043,.99,.046,tint);
 if(d>1)for(let i=0;i<3;i++)f(F,0,y+.16+i*.25,z,w,.035,.04,tint)
 }
};
const seamRoof=(x,z,y,w,t,h,c,b='bba384',ac='6b6e68')=>{
 gable(x,z,y,w,t,h,c,b);
 if(d<2)return;
 const n=Math.ceil(w/(d===3?.52:1.12));
 for(let i=0;i<n;i++)gable(x+(i+.5)*w/n-w*.5,z,y+.029,.054,t+.08,h,ac,b);
 box(x,z,y+h-.018,w+.15,.165,.14,ac,'roof');
 for(let s of [-1,1])box(x,z+s*t*.5,y-.124,w+.044,.125,.19,ac,'roof')
};
const hip=(x,z,y,w,t,h,c)=>{
 const A=[x-w*.5,y,z+t*.5],B=[x+w*.5,y,z+t*.5],C=[x+w*.5,y,z-t*.5],D=[x-w*.5,y,z-t*.5],p=[x-w*.22,y+h,z],q=[x+w*.22,y+h,z];
 quad4(out,'roof',A,B,q,p,rgb(c));tri(out,'roof',B,C,q,rgb(c));quad4(out,'roof',C,D,p,q,rgb(c));tri(out,'roof',D,A,p,rgb(c));
 box(x,z,y+h-.047,w*.44,.14,.14,c,'roof')
};

const [id,L,B,D]=[2728,297,38.2,20.9];
const tank=id===2728,repair=id===5541,steel=tank?'303535':repair?'838786':'999c99',deck=tank?'715444':'6b706e',h=tank?6:5;
const n=[19,38,79,143][d],m=[6,12,24,46][d];
const face=(a,b,c,c0)=>tri(out,'stone',a,b,c,col(c0));
const vAt=(u,v)=>{
 const y=h-(h+D)*Math.pow(Math.abs(Math.sin(v*Math.PI/2)),2.7);
 const rise=Math.max(0,(u-.67)/.33)**2;
 const x=L*.5*(u-(u>0?.038:-.057)*v*v);
 const radius=B*.5*Math.sqrt(Math.max(.00025,1-Math.abs(u)**(tank?6:4)))*(1-.26*Math.max(0,u)**6);
 return [x,y+Math.abs(u)**6*(u>0?2.59:1.14),radius*Math.sign(v)*Math.cos(v*Math.PI*.5)*Math.min(1,Math.abs(v)*7)]
};
const P=(i,j)=>{
 const u=i/n*2-1,s=j/m*2-1,r=Math.abs(s);
 const v=Math.sign(s)*(1-r);
 const a=vAt(u,v);
 a[2]=B*.5*Math.sqrt(Math.max(.00016,1-Math.abs(u)**(tank?6:4)))*(1-.44*Math.max(0,u)**5)*Math.sign(s)*(1-(1-r)**4)**.76;
 return a
};
for(let i=0;i<n;i++){
 for(let j=0;j<m;j++){
 const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),e=P(i,j+1),clr=a[1]<0?'813d30':steel;
 face(a,b,c,clr);face(c,e,a,clr)
 }
 const a=P(i,m),b=P(i+1,m),c=P(i+1,0),e=P(i,0);
 face(a,b,c,deck);face(c,e,a,deck)
}
const deckhouse=(x,y,w,z,H,c)=>{
 unit(x,0,y,w,z,H,c,'747970',steel);
 for(let s of [-1,1]){
 const F=along(x,s*z*.5,s>0?0:Math.PI);
 if(d)bays(F,Math.floor(w*.42),w*.89,y+H*.46,H*.32,.88,steel,1,1,'293537')
 }
};
const X=(tank?-.32:-.09)*L;
deckhouse(X,h-.12,B*1.34,B*.89,4.29,tank?'e5dfcb':'a6a7a0');
deckhouse(X-.03*L,h+4.2,B*1.09,B*.75,3.32,tank?'efe7dd':'999d96');
deckhouse(X+.02*L,h+7.64,B*.74,B*.58,3.13,tank?'e6dfce':'a6aaa9');
if(d)bays(along(X+.02*L+B*.37,0,-Math.PI/2),6,B*.56,h+9.09,1.14,B*.065,'aeaba4');
const stackX=X-.042*L;
turn(stackX,0,[[h+7.44,B*.095],[h+14.9,B*.091]],d>1?23:7,tank?'b06834':'868883');
turn(stackX,0,[[h+14.77,B*.096],[h+16.09,B*.096]],d>1?23:7,'383636');
const mast=(x,H)=>{
 turn(x,0,[[h-.04,.31],[h+H,.16]],d?12:5,steel);
 box(x,0,h+H-3.51,.22,7,.23,steel);
 if(d){
 box(x,0,h+H-4.15,1.3,3.34,.21,'62675f');
 for(let s of [-1,1]){
 turn(x,B*.28*s,[[h,.28],[h+H*.6,.21]],9,steel);
 for(let j=0;j<(d>1?34:9);j++){
 let u=j/(d>1?34:9);
 box(x+u*H*.42,B*.28*s,h+H*(.1+u*.24),H*.46/(d>1?34:9),.124,.24,steel)
 }
 }
 }
};
if(tank){
 mast(.35*L,13);
 deckhouse(.14*L,h+.02,18,B*.69,5.34,'d2c7b2');
 for(let i=0;i<(d>1?14:7);i++){
 let x=-.19*L+i*L*(d>1?.038:.076);
 box(x,0,h+.15,.88,B*(i>11?.57:.71),.61,'675344','roof');
 for(let s of [-1,1])turn(x,s*B*.22,[[h,.86],[h+.92,1.04]],d>1?10:5,steel)
 }
 if(d)for(let i=-3;i<=3;i++)box(L*.06,i*1.7,h+.75,L*.55,.44,.56,'a5947a')
}else{
 mast(.142*L,22.62);
 mast(-.328*L,19);
 if(d)for(let x of [-.264,.06,.222,.334])for(let s of [-1,1]){
 box(L*x,s*B*.18,h+.03,8.13,B*.31,.97,'777871','roof');
 if(d>1)for(let j=0;j<8;j++)box(L*x-3.61+j,s*B*.18,h+1,.04,B*.31,.09,'a2a49b')
 }
}
if(repair){
 for(let x of [-.446,-.377,-.305])for(let s of [-1,1])box(x*L,s*B*.35,h,.43,.42,4.58,'c0bfb7');
 box(-.375*L,0,h+4.44,23,B*.94,.47,'d3d1c7');
}
if(d){
 const count=d===1?10:32;
 for(let i=0;i<count;i++)for(let side of [-1,1]){
 const a=P(Math.round(i*n/count),side<0?0:m),b=P(Math.round((i+1)*n/count),side<0?0:m);
 const w=Math.hypot(a[0]-b[0],a[2]-b[2]);
 const F=along((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(b[2]-a[2],b[0]-a[0]));
 const y=(a[1]+b[1])*.5;
 if(d>1){f(F,0,y+.89,0,w,.094,.095,'979b95');if(d===3)for(let j=0;j<7;j++)f(F,(j/7-.5)*w,y,0,.065,.92,.06,'979b95');}
 else f(F,0,y+.23,0,w,.24,.13,'a9a8a1');
 if(d>1)for(let j=0;j<2;j++)panel(F,0,y-1.46-j*1.51,.03,.48,.5,'333c42');
 }
}
const beam=(a,b,width,c,slot='trim')=>{
 let [u,v,w]=b.map((k,i)=>k-a[i]);
 const L=Math.hypot(u,v,w),Q=Math.hypot(u,w);
 if(Q<.0001){box(a[0],a[2],Math.min(a[1],b[1]),width,width,Math.abs(v),c,slot);return}
 const x=[w/Q,0,-u/Q],y=[-u*v/Q/L,Q/L,-w*v/Q/L];
 const rect=P=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>P.map((k,i)=>k+.5*width*(x[i]*s+y[i]*t)));
 const A=rect(a),B=rect(b);
 for(let i=0;i<4;i++){let j=(i+1)%4;quad4(out,slot,A[i],A[j],B[j],B[i],col(c))}
 quad4(out,slot,...B,col(c));quad4(out,slot,...A.reverse(),col(c));
};
if(d>1&&!tank){
 for(let X of [.142,-.328])for(let side of [-1,1])for(let q of [-1,1]){
 const x=X*L,H=X>0?22.62:19,Z=B*.31*side;
 beam([x,h+1,Z],[x+q*13.6,h+9.6,Z*.79],.22,'929280');
 beam([x,h+H-2,0],[x+q*13.6,h+9.6,Z*.79],.041,'393a38');
 beam([x,h+H-2,0],[x+q*8,h,Z],.041,'393a38');
 beam([x+q*13.6,h+9.6,Z*.79],[x+q*13.6,h+1.5,Z*.79],.043,'292c2b');
 }
}
if(d>1&&tank){
 for(let i=-1;i<=1;i++)beam([-.25*L,h+11,i*8],[.32*L,h+9,i*6],.047,'716b5f');
 for(let x of [-.21,.17,.295])for(let s of [-1,1]){
 let X=x*L;
 beam([X,h,s*9],[X,h+9.4,s*9],.46,'958d7d');
 beam([X,h+9.4,s*9],[X+19,h+7.5,s*10],.22,'9c9486')
 }
}
if(d===3){
 for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 const z=B*s*.423,x=X-6+i*3.2;
 box(x,z,h+5,.21,.27,2.41,'585853');
 turn(x+.76,z,[[h+5,.49,1.01],[h+5.6,.9,1.24],[h+6,.8,1.16]],14,'beb9aa')
 }
 }
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
