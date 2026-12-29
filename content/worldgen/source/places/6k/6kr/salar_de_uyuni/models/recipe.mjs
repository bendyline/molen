import { quad4, tri, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site={id:'salar_de_uyuni',title:'Salar de Uyuni',anchor:[-67.7,-20.33333],heading:0,elevation:3656,
description:'Local crust of the Uyuni salt flat, with irregular polygon rims grading into low blue pools and scattered crystalline efflorescence.',
estimates:['Representative patch at the story coordinate within the salar. The model covers about 55 m across, not the whole basin. Surrounding salt is left to regional terrain.','Low end of verified surface elevation range. Ridge relief exaggerated to 13 cm for legibility. Assume cells around 1.9 m across in near view. Coarser meshes aggregate cells into larger polygons.','A thin partial flood occupies a sinuous strip. Cell boundaries and water distribution are procedural. Gloss suggests a wet surface without a rendered sky reflection.'],
sources:[{"url":"https://qualla.com/salar-de-uyuni/","license":"Factual measurements and subject descriptions only, from the local Qualla story overlay. No images or prose reproduced.","facts":"Extensive flat white salt crust with honeycomb polygons, broad seasonal inundation and high elevation. Story coordinates -20.33333, -67.7. Verification notes give an elevation range of 3,656 to 3,700 m.","date":"2026-12-27"},{"url":"https://en.wikivoyage.org/?curid=154344","license":"Creative Commons Attribution-ShareAlike. Citation from Qualla, facts only.","facts":"Source identified by the Qualla overlay for this landmark. No media used.","date":"2026-12-27"}]};
export const surfaces={
 salt:{slot:'foundation',graph:'stone_limestone_raw',roughness:.9,metallic:0},
 brine:{slot:'wall',graph:'glass_frit_triangular',roughness:.11,metallic:.12},
 ridge:{slot:'trim',graph:'stone_limestone',roughness:.76,metallic:0}
};

export function build(out,d){
 const n=[9,19,25,38][d],side=27/n;
 const tint=['e8e6d9','eeeae0','ede9de','f1eee5'].map(c=>rgb(c));
 const pool=['aacbd7','adcddd','c0d9e1','cde1e8'].map(c=>rgb(c));
 const high=rgb('fffdf3'),shadow=rgb('c7bfb4'),scale=Math.sqrt(3)*side/2;
 const near=(x,z)=>Math.hypot(x,z)<27+1.6*Math.sin(.35*x)+.94*Math.cos(.5*z);
 const offsets=[[1,1],[0,2],[-1,1],[-1,-1],[0,-2],[1,-1]];
 const noise=(x,z)=>Math.sin(13.87*x+11.91*z);
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
  const u=2*i+j,v=3*j,x=u*scale,z=v*side/2;
  if(!near(x,z))continue;
  const wet=Math.abs(z-5*Math.sin(.18*x)-7)<1.1+.8*noise(u,v);
  const f=wet?.068:.059+.017*Math.sin(x+z),k=Math.abs(3*j+i)%4;
  const color=wet?pool[k]:tint[k],slot=wet?'brine':'salt';
  const point=(index,rise,ratio)=>{
   const [a,b]=offsets[index%6],s=u+a,t=v+b;
   return [x+ratio*(a*scale+.148*side*noise(s,t)),rise,z+ratio*(b*.5*side+.148*side*noise(t,s))];
  };
  for(let m=0;m<6;m++){
   const y=.103;
   const Y=d<2?.085:y;
   const A=point(m,Y,1),B=point(m+1,Y,1);
   if(d<2)tri(out,slot,[x,f,z],B,A,color);
   else{
    const P=point(m,f,.91),Q=point(m+1,f,.91);
    tri(out,slot,[x,f,z],Q,P,color);
    if(d<3||wet)quad4(out,'ridge',P,Q,B,A,m<3?high:shadow);
    if(d===3&&!wet){
     const C=point(m,y+.014,.969),D=point(m+1,y+.014,.969);
     quad4(out,'ridge',C,D,B,A,shadow);
     quad4(out,'ridge',P,Q,D,C,high);
    }
   }
   const [a,b]=offsets[m],[c,e]=offsets[(m+1)%6];
   if(!near(x+(a+c)*scale,z+(b+e)*side/2)){
    quad4(out,'salt',A,B,point(m+1,-1,1),point(m,-1,1),shadow);
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
