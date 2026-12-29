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
  "id": "three_dikgosi_monument",
  "title": "Three Dikgosi Monument",
  "description": "Three standing bronze chiefs in long coats on a stone dais with six surrounding inscription blocks.",
  "anchor": [
    25.90737287,
    -24.64488972
  ],
  "heading": 0,
  "estimates": [
    "Offset from the story by 4 m east and -3 m south using the mapped reference. Local X heads 0 degrees clockwise from east. Fit local zero to terrain at the anchor.",
    "The form is an exterior interpretation. Dimensions beyond the documented controls, paint, orientation and smaller details are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/three-dikgosi-monument-wp",
      "license": "Qualla local story overlay. Factual references only.",
      "facts": "Three Dikgosi Monument article coordinate 25.907333333333334,-24.644916666666667. monument in Gaborone, Botswana"
    },
    {
      "url": "https://en.wikipedia.org/?curid=36222759",
      "license": "Wikimedia contributors, CC BY-SA. No media or prose reused.",
      "facts": "Reference article identified in the Qualla story for Three Dikgosi Monument."
    },
    {
      "url": "https://www.openstreetmap.org/node/3746400791",
      "license": "OpenStreetMap contributors, Open Database License. https://www.openstreetmap.org/copyright",
      "facts": "Qualla Protomaps Basemap z15, element revision unavailable. Packed id 17595932445207, Three Dikgosi Monument bounds 4, -3, 4, -3 m in local east and south offsets from story."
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

 const human=(x,y,z,H,c,pose)=>{
 const D=[5,8,13,19][d],turn=(a,t,rows,col=c,N=D)=>l(x+H*a,z+H*t,rows.map(([j,r,s=r])=>[y+H*j,H*r,H*s]),col,'stone',N);
 const sphere=(a,b,t,w,h,v,col=c)=>turn(a,t,[[b-h,w*.29,v*.29],[b-h*.68,w*.78,v*.78],[b,w,v],[b+h*.71,w*.79,v*.79],[b+h,w*.24,v*.24]],col);
 const rod=(a,e,w,t=w,col=c)=>beam(out,'steel',a.map((p,i)=>[x,y,z][i]+p*H),e.map((p,i)=>[x,y,z][i]+p*H),w*H,t*H,col);
 const mystic=pose==='robe'||pose==='cross'||pose==='rust',coat=pose==='coat',cape=pose==='cross';
 if(!mystic)for(let s of sides){
 turn(s*.058,0,[[0,.052,.056],[.19,.047,.045],[.48,.062,.071],[.54,.054,.05]]);
 if(d)sphere(s*.06,.038,.028,.053,.042,.092);
 }
 turn(0,0,mystic?[[0,.17,.13],[.19,.146,.109],[.51,.11,.083],[.76,.133,.087],[.825,.12,.064],[.87,.055,.052]]:[[coat?.28:.43,coat?.137:.098,.079],[.54,.112,.077],[.63,.098,.068],[.775,.144,.086],[.818,.135,.069],[.863,.044,.04]]);
 turn(0,.013,[[.826,.049],[.886,.048],[.909,.054]]);
 sphere(0,.922,.023,.065,.078,.075);
 if(d){
 sphere(0,.93,.095,.009,.017,.011);
 for(let s of sides){sphere(.063*s,.921,.019,.012,.018,.009);rod([s*.013,.942,.093],[s*.043,.938,.079],.007)}
 if(!mystic)for(let s of sides)rod([s*.056,.853,.038],[.002,.723,.089],.013)
 }
 for(let s of sides){
 let shoulder=[s*.106,.793,0],elbow=[s*.164,.626,.019],hand=[s*.129,.489,.069];
 if(cape){elbow=[s*.303,.789,.021];hand=[s*.475,.798,.027]}
 if(pose==='rust'){elbow=[s*.273,.847,.01];hand=[s*.372,1,.026]}
 if(pose==='helmet'){elbow=s===1?[.227,.631,.018]:[-.242,.706,.004];hand=s===1?[.118,.55,.056]:[-.382,.717,.049]}
 if(pose==='robe'){elbow=[s*.13,.565,.053];hand=s===1?[.059,.514,.133]:[-.09,.723,.154]}
 if(coat&&s===1)hand=[.02,.56,.128];
 rod(shoulder,elbow,.084,mystic?.127:.079);
 rod(elbow,hand,.066,cape?.093:.065);
 if(d||!coat){sphere(...elbow,.047,.049,.049);sphere(...hand,cape?.041:.033,.038,.034)}
 if(cape)rod([s*.315,.74,.012],[s*.083,.53,.016],.061,.116)
 if(mystic&&d)for(let i=1;i<=3;i++)rod([i*.038*s,.021,.119-i*.008],[i*.027*s,.719,.09-i*.009],.019);
 if(d>1&&mystic)for(let i=1;i<=3;i++)rod([i*.032*s,.025,-.113+i*.008],[i*.024*s,.726,-.09+i*.009],.015)
 }
 if(pose==='helmet'){
 turn(0,.02,[[.953,.082],[.977,.079],[1.014,.034]]);turn(0,.033,[[.945,.098],[.959,.099]]);turn(0,0,[[.504,.122,.084],[.544,.121,.084]],T)
 }
 if(pose==='robe'){turn(0,.004,[[.961,.073],[1.022,.062],[1.07,.029]]);sphere(-.105,.765,.162,.044,.044,.044);turn(.064,.147,[[.387,.031],[.45,.046],[.523,.021]])}
 if(pose==='rust')for(let i=0;i<9;i++)rod([0,.91,.002],[0,.984-.021*i,-.142-.017*i],.024,.045);
 if(coat&&d>1)for(let i=0;i<5;i++)sphere(0,.484+.045*i,.077,.008,.008,.009)
 };
b(0,-.45,0,9.7,1.52,3.42,P);for(let i=-1;i<=1;i++)human(i*2.44,1.04,.27*cos(i*3),5.4,C('4f3e31'),'coat');for(let j=0;j<6;j++){let a=j*tau/6;b(6*cos(a),-.1,4.77*sin(a),1,.97,1,A);if(d)b(6*cos(a),.83,4.77*sin(a),.87,.11,.81,I)}
  function exteriorDetails(){
    if(d){
      b(0,.006,0,10.03,.238,3.782,Q,'stone')
      b(0,.898,0,9.91,.162,3.617,W,'stone')
      for(let j=-1;j<=1;j++){
        let x=j*2.44,z=.27*cos(j*3)
        if(j>=0)f(x+.801,3.59,z+.477,x+1.04,1.049,z+.732,.074,.081,C('473328'))
        for(let s of sides){
          f(x+s*.424,5.165,z+.339,x+s*.047,4.4,z+.462,.134,.086,C('6b5140'))
          b(x+1.19*s,.25,1.719,.026,.637,.061,A,'stone')
        }
      }
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
