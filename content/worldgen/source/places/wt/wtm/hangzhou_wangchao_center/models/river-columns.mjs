/** SOM's rounded rectangular tower and eight curved perimeter columns. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  columns: { graph: 'metal_painted', slot: 'wall', metallic: 0.23, roughness: 0.63 },
  divisions: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.59 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.84 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: { localRef: 'palette:#ffffff', name: 'Wangchao planar glazing', slot: 'window', metallic: 0.19, roughness: 0.25 },
};
const tau=2*Math.PI;
const silver=[0.63,0.69,0.68], pale=[0.75,0.77,0.72], concrete=[0.52,0.54,0.50];
const facade=[0.19,0.33,0.37], lowerGlass=[0.13,0.25,0.28], dark=[0.25,0.30,0.30];
const tint=(c,t)=>c.map(v=>v*t);
const silhouette=[
  [0,20.4,15.7],[14,20.4,15.8],[47,26.7,20.8],[92,27.9,21.7],
  [132,26.2,20.7],[186,23.4,18.9],[231,21.5,17.6],[261,19.1,16.4],[280,17.8,15.8],
];
function dimensions(y){
  const a=silhouette;
  for(let i=1;i<a.length;i++){
    if(y>a[i][0])continue;
    const t=(y-a[i-1][0])/(a[i][0]-a[i-1][0]);
    return [a[i-1][1]+(a[i][1]-a[i-1][1])*t,a[i-1][2]+(a[i][2]-a[i-1][2])*t];
  }
  return a.at(-1).slice(1);
}
function pt(a,h,inset=0){
  const [x,z]=dimensions(h);
  const c=Math.cos(a),s=Math.sin(a);
  return [Math.sign(c)*Math.pow(Math.abs(c),0.54)*(x+inset),h,Math.sign(s)*Math.pow(Math.abs(s),0.54)*(z+inset)];
}
function face(out,key,points,dir,color){
  const n=normalFor(...points.slice(0,3));
  const p=n.reduce((sum,x,i)=>sum+x*dir[i],0)>=0?points:[...points].reverse();
  if(p.length===3)out.addTriangle(key,'palette:#ffffff',p,normalFor(...p),[[0,0],[1,0],[1,1]],color);
  else quad(out,key,p,normalFor(...p.slice(0,3)),color);
}
function shell(out,sides,levels,detail){
  for(let i=0;i<sides;i++){
    const a=i*tau/sides,b=(i+1)*tau/sides,m=(a+b)/2;
    const dir=[Math.cos(m),0,Math.sin(m)];
    face(out,'glass',[pt(a,0.46),pt(b,0.46),pt(b,14),pt(a,14)],dir,tint(lowerGlass,0.94+0.042*(i%4)));
    for(let j=0;j<levels;j++){
      const h=14+266*j/levels,k=14+266*(j+1)/levels;
      const upper=detail?h+0.63:h+(k-h)*0.09;
      const reflect=tint(facade,0.86+0.056*((i*7+j*3)%6));
      face(out,'glass',[pt(a,upper),pt(b,upper),pt(b,k),pt(a,k)],dir,reflect);
      face(out,'divisions',[pt(a,h),pt(b,h),pt(b,upper),pt(a,upper)],dir,tint(dark,(j%7===0?1.13:0.89)));
      if(detail&&i%2===0){
        const thickness=0.0036;
        face(out,'divisions',[pt(a,h,0.21),pt(a+thickness,h,0.21),pt(a+thickness,k,0.21),pt(a,k,0.21)],dir,silver);
      }
    }
    face(out,'roof',[[0,280,0],pt(a,280),pt(b,280)],[0,1,0],dark);
  }
}
function megaColumns(out,detail){
  const n=detail?24:14;
  for(let i=0;i<8;i++){
    const center=Math.PI/4+(Math.PI/2)*Math.floor(i/2);
    const side=i%2?1:-1;
    for(let j=0;j<n;j++){
      const lo=0.45+279.55*j/n,hi=0.45+279.55*(j+1)/n;
      const width=y=>y<40?0.033:0.024;
      const path=y=>center+side*(0.104+0.080*Math.sin(Math.PI*y/280));
      const a=path(lo),b=path(hi),m=(a+b)/2;
      const outwards=[Math.cos(m),0,Math.sin(m)];
      const crest=[pt(a-width(lo),lo,0.85),pt(a+width(lo),lo,0.85),pt(b+width(hi),hi,0.85),pt(b-width(hi),hi,0.85)];
      face(out,'columns',crest,outwards,pale);
      if(detail){
        face(out,'columns',[crest[0],crest[3],pt(b-width(hi),hi,-0.10),pt(a-width(lo),lo,-0.10)],[-Math.sin(m),0,Math.cos(m)],silver);
      }
    }
  }
}
function build(out,mode){
  shell(out,mode===0?14:mode===1?20:48,mode===0?10:mode===1?24:57,mode!==0);
  megaColumns(out,mode!==0);
  box(out,'plinth',[-28.0,0,-24.7],[28.5,0.46,26.9],concrete);
  box(out,'glass',[-18.8,0.46,13.5],[18.8,9.35,19.45],lowerGlass);
  box(out,'columns',[-20.7,9.35,13.1],[20.6,10.21,20.01],pale);
}
export const buildSkyline=(out)=>build(out,0);
export const buildDistrict=(out)=>build(out,1);
export const buildMaster=(out)=>build(out,2);
