/** Sweeping silver roofs and gardens of the original Hangzhou expo complex. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.36, roughness: 0.55 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.56 },
  deck: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  grove: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.96 },
  glass: { localRef: 'palette:#ffffff', name: 'expo blue-gray low-e glazing', slot: 'window', metallic: 0.18, roughness: 0.28 },
};
const metal=[0.76,0.79,0.79], rim=[0.65,0.67,0.65], wall=[0.60,0.60,0.55];
const conc=[0.54,0.57,0.55], glaze=[0.17,0.30,0.35], olive=[0.31,0.43,0.25];
const tint=(rgb,f)=>rgb.map(c=>c*f);
const lift=([x,y,z],h)=>[x,y+h,z];

function panel(out,key,points,dir,color){
  const normal=normalFor(...points.slice(0,3));
  const oriented=normal.reduce((sum,n,i)=>sum+n*dir[i],0)>=0?points:[...points].reverse();
  if(oriented.length===3) out.addTriangle(key,'palette:#ffffff',oriented,normalFor(...oriented),[[0,0],[1,0],[1,1]],color);
  else quad(out,key,oriented,normalFor(...oriented.slice(0,3)),color);
}

function shell(out,part,along,across){
  const {x,z,halfLength,depth,curl,amp}=part;
  const point=(u,v)=>{
    const center=z+curl*Math.sin(Math.PI*(u+0.08))+7*(u-0.5);
    const half=depth*(0.43+0.57*Math.sin(Math.PI*u));
    const rise=Math.sin(Math.PI*u)*(0.48+0.52*Math.sin(Math.PI*v));
    return [x+halfLength*(2*u-1)+6*Math.sin(Math.PI*v),26+amp*rise,center+half*(2*v-1)];
  };
  for(let i=0;i<along;i++){
    const u=i/along,next=(i+1)/along;
    for(let j=0;j<across;j++){
      const v=j/across,far=(j+1)/across;
      const a=point(u,v),b=point(next,v),c=point(next,far),d=point(u,far);
      panel(out,'roof',[a,b,c,d],[0,1,0],tint(metal,0.955+0.009*(j%4)));
      panel(out,'roof',[lift(a,-1.45),lift(b,-1.45),lift(c,-1.45),lift(d,-1.45)],[0,-1,0],tint(rim,0.86));
      if(j===0) panel(out,'frame',[a,b,lift(b,-1.45),lift(a,-1.45)],[0,0,-1],rim);
      if(j===across-1) panel(out,'frame',[c,d,lift(d,-1.45),lift(c,-1.45)],[0,0,1],rim);
      if(i===0) panel(out,'frame',[d,a,lift(a,-1.45),lift(d,-1.45)],[-1,0,0],rim);
      if(i===along-1) panel(out,'frame',[b,c,lift(c,-1.45),lift(b,-1.45)],[1,0,0],rim);
    }
  }
  const supportXs=[-0.71,-0.35,0,0.35,0.71];
  for(const t of supportXs){
    const [px,py,pz]=point((t+1)/2,0.43);
    box(out,'frame',[px-0.51,23.85,pz-0.51],[px+0.51,py-1.15,pz+0.51],rim);
  }
}

function skylight(out,{x,z,a,b,rise},segments,bands,detail){
  const point=(angle,r)=>{
    const [cx,sz]=[Math.cos(angle),Math.sin(angle)];
    return [x+a*r*cx,24.4+rise*Math.cos(r*Math.PI/2),z+b*r*sz];
  };
  const top=[x,24.4+rise,z];
  for(let i=0;i<segments;i++){
    const t=i*2*Math.PI/segments,next=(i+1)*2*Math.PI/segments;
    const hue=tint(glaze,0.92+0.023*(i%6));
    panel(out,'glass',[top,point(t,1/bands),point(next,1/bands)],[0,1,0],hue);
    for(let k=1;k<bands;k++){
      const r=k/bands,s=(k+1)/bands;
      panel(out,'glass',[point(t,r),point(t,s),point(next,s),point(next,r)],[0,1,0],hue);
      if(detail&&i%2===0){
        panel(out,'frame',[lift(point(t,r),0.06),lift(point(t,s),0.06),lift(point(t+0.01,s),0.06),lift(point(t+0.01,r),0.06)],[0,1,0],rim);
      }
    }
    const pa=point(t,1.025),pb=point(next,1.025);
    panel(out,'frame',[lift(pa,-0.32),lift(pb,-0.32),point(next,0.985),point(t,0.985)],[0,1,0],rim);
  }
}

function galleries(out,bays,segments){
  box(out,'deck',[-181,0,-104],[183,3.2,102],conc);
  box(out,'deck',[-174,3.2,-97],[177,4.1,95],wall);
  box(out,'glass',[-163,4.1,-87],[166,22.4,87],glaze);
  box(out,'deck',[-171,22.4,-95],[172,24,93],wall);
  box(out,'frame',[-174,20.8,-92],[175,21.55,91],rim);
  box(out,'frame',[-171,10.7,-90],[172,11.18,90],rim);
  const left=-162,right=165,depth=89;
  for(let i=0;i<bays;i++){
    const x=left+(right-left)*i/(bays-1);
    const mild=tint(rim,0.88+0.034*(i%4));
    box(out,'frame',[x-0.27,4.2,86.84],[x+0.27,20.8,depth],mild);
    box(out,'frame',[x-0.27,4.2,-depth],[x+0.27,20.8,-86.84],mild);
  }
  for(let i=0;i<segments;i++){
    const z=-83+166*i/(segments-1);
    box(out,'frame',[-165.5,4.2,z-0.29],[-162.9,20.8,z+0.29],rim);
    box(out,'frame',[165.9,4.2,z-0.29],[168.5,20.8,z+0.29],rim);
  }
  box(out,'frame',[-112,15.5,87],[-12,17.05,104],rim);
  box(out,'frame',[20,15.5,87],[108,17.05,105],rim);
  for(const x of [-112,-69,-13,20,64,107]) box(out,'frame',[x-0.63,3.2,98.2],[x+0.63,15.6,99.5],rim);
}

function gardens(out,detail){
  const terraces=[[-161,-12,-101,8],[-87,37,-17,72],[-12,-13,23,23],[28,32,61,77],[87,-9,151,11],[80,64,145,87],[-110,-85,84,-55]];
  for(let i=0;i<terraces.length;i++){
    const [x0,z0,x1,z1]=terraces[i];
    box(out,'deck',[x0,23.92,z0],[x1,24.53,z1],wall);
    box(out,'grove',[x0+1,24.53,z0+1],[x1-1,24.62,z1-1],tint(olive,0.91+0.07*(i%3)));
    if(!detail)continue;
    const n=Math.floor((x1-x0)/13);
    for(let j=0;j<n;j++){
      const x=x0+5+j*13;
      const z=(z0+z1)/2+1.4*(j%3);
      box(out,'grove',[x-2.5,24.62,z-2.7],[x+3.1,25.67+0.34*(j%2),z+2.4],tint(olive,0.78+0.12*(j%3)));
    }
  }
}

function build(out,tier){
  const along=[6,14,28][tier], across=[3,7,13][tier];
  galleries(out,[4,18,42][tier],[3,8,18][tier]);
  gardens(out,tier>0);
  shell(out,{x:-58,z:32,halfLength:116,depth:35,curl:-45,amp:17},along,across);
  shell(out,{x:76,z:-41,halfLength:93,depth:40,curl:38,amp:13},along,across);
  skylight(out,{x:-105,z:-46,a:42,b:19,rise:7.6},[16,28,54][tier],[2,4,7][tier],tier>0);
  skylight(out,{x:61,z:53,a:25,b:14,rise:5.9},[12,24,42][tier],[2,4,6][tier],tier>0);
}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
