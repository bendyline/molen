import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "shidao_bay_industrial_landmark",
  "title": "Shidao Bay Nuclear Power Plant",
  "anchor": [
    122.52888889,
    36.97222222
  ],
  "heading": 0,
  "camera": [
    0.6,
    0.43
  ],
  "description": "A generalized coastal industrial silhouette at Shidao Bay. The exterior uses stepped pale volumes, deep blue bands, repeating wall ribs and a shallow barrel roof.",
  "estimates": [
    "Place an illustrative exterior at the public article coordinate with a neutral east-west presentation and base below terrain. This is a visual marker for the story.",
    "The scale, colors, orientation and facade rhythm are artistic estimates. The marker does not depict the site plan, individual facilities, technical equipment or interior."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/shidao-bay-nuclear-power-plant-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "A large coastal industrial landmark in Rongcheng, Shandong.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=48540448",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Shidao Bay Nuclear Power Plant.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.cnnpn.cn/article/26533.html",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Public context for the overall industrial character on the Shandong coast. No photographs, plans or measurements used.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "shell": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "blue": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "glass": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Local vertical cross section swept along plan stations in east/south metres.
// Start at the left edge in plan view looking back down the line, travel
// along the underside and return around the top. End faces close the shell.
function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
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

export function build(out,d){
 const ivory=rgb('dddeda'),gray=rgb('c2bfb4'),white=rgb('deddd5'),blue=rgb('597b94'),teal=rgb('5186a6'),dark=rgb('4f606e'),slate=rgb('797e83');
 const b=(...a)=>block(out,...a);
 b('base',0,-1.4,0,110,3.55,69,slate);
 for(const [x,z,w,l,h,paint] of [[-29,-7,46,47,46,white],[20,-6,52,42,31,ivory],[11,21,82,18,16,gray]]){
  b('shell',x,1.97,z,w,h-2.1,l,paint);
  b('blue',x,h-4.32,z,w+.72,4.61,l+.7,blue);
  b('roof',x,h+.21,z,w+.91,.55,l+.93,gray);
  b('blue',x,2.11,z,w+.32,3.92,l+.33,teal);
  for(const s of [-1,1]){
   b('glass',x,h-9,z+s*l/2,w-.69,2.54,.32,dark);
   if(!d)continue;
   for(let j=0;j<=10;j++){
    const u=x+w*(j/10-.5);
    b('trim',u,5.87,z+s*l/2,.47,h-10.12,.64,paint);
    if(d>1)for(let k=1;k<=2;k++)if(j<10)b('trim',u+k*w/30,h-9,z+s*l/2,.148,2.59,.41,gray);
   }
   const count=[0,5,12,27][d];
   for(let j=0;j<count;j++)b('trim',x+s*w/2,5.94,z+l*((j+.5)/count-.5),.46,h-10.2,.38,paint);
  }
 }
 const profile=Array.from({length:[6,12,22,38][d]},(_,i)=>{
  const t=i/([6,12,22,38][d]-1);return [-21.12+t*42.24,.53+3.31*Math.sin(t*Math.PI)];
 });
 sweep(out,[[-5.82,31.69,-6],[46.11,31.69,-6]],[[21.12,0],[-21.12,0],...profile],'roof',[gray]);
 if(d>1)for(let i=0;i<(d===2?12:27);i++){
  const x=-5.77+51.77*i/(d===2?12:27);
  for(let j=1;j<profile.length;j++){
   const p=k=>[x,31.71+profile[k][1],-6+profile[k][0]];
   beam(out,'roof',p(j-1),p(j),.16,.16,ivory);
  }
 }
 if(d)for(let i=0;i<4;i++)b('blue',-45+i*10.7,12.43,-30.71,6.91,22.47,.43,teal);
  function exteriorDetails(){
    if(d>1)for(let [x,z,w,t,h] of [[-29,-7,46,47,46],[11,21,82,18,16]]){
      for(let k=-4;k<=4;k++)b('roof',x+k*w*.11,h+.711,z,.162,.123,t+.67,ivory)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
