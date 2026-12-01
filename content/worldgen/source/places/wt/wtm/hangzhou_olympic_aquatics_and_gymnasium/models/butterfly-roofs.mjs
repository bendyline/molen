/** Two ribbed metallic roof wings over the common Olympic podium. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'roof', metallic: 0.31, roughness: 0.60 },
  hem: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.61 },
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  soffit: { graph: 'metal_painted', slot: 'wall', metallic: 0.22, roughness: 0.68 },
  glass: { localRef: 'palette:#ffffff', name: 'twin arena curtain wall', slot: 'window', metallic: 0.19, roughness: 0.23 },
};
const tau=2*Math.PI;
const sky=[0.77,0.80,0.79], silver=[0.60,0.65,0.65], shadow=[0.25,0.30,0.31];
const glass=[0.16,0.30,0.35], ground=[0.54,0.55,0.50], dark=[0.31,0.37,0.39];
const tint=(v,f)=>v.map(x=>x*f);
const wings=[
  {x:-66, z:1.6, width:72,depth:78,peak:45,bend:-1.0},
  {x:67.4, z:-4.8,width:61,depth:66,peak:38.3,bend:1.0},
];
function shellPoint(wing,a,r){
  const {x,z,width,depth,peak,bend}=wing;
  const c=Math.cos(a),s=Math.sin(a);
  const curvature=1+0.098*Math.sin(2*a-0.16)*bend+0.067*Math.cos(3*a+bend);
  const front=Math.max(0,s);
  const tail=Math.max(0,bend*c);
  const hm=15+8.8*front+5.8*tail-4.8*Math.cos(2*a);
  const rise=Math.pow(Math.max(0,Math.cos(r*Math.PI/2)),0.65);
  return [x+r*curvature*width*c+(1-r)*5.5*bend,hm+(peak-hm)*rise,
    z+r*curvature*depth*s+(1-r)*-3.3];
}
function panel(out,key,points,dir,color){
  const n=normalFor(...points.slice(0,3));
  const p=n.reduce((sum,x,i)=>sum+x*dir[i],0)>=0?points:[...points].reverse();
  if(p.length===3)out.addTriangle(key,'palette:#ffffff',p,normalFor(...p),[[0,0],[1,0],[1,1]],color);
  else quad(out,key,p,normalFor(...p.slice(0,3)),color);
}
function wingMesh(out,wing,divisions,rows,detail){
  const roofCenter=[wing.x+5.5*wing.bend,wing.peak,wing.z-3.3];
  const p=(a,r)=>shellPoint(wing,a,r);
  const apron=(a,y,scale)=>{ const [x,,z]=p(a,1); return [wing.x+(x-wing.x)*scale,y,wing.z+(z-wing.z)*scale]; };
  const lift=([x,y,z],v)=>[x,y+v,z];
  for(let i=0;i<divisions;i++){
    const a=i*tau/divisions,b=(i+1)*tau/divisions,m=(a+b)/2;
    const edgeA=p(a,1),edgeB=p(b,1);
    const dir=[Math.cos(m),0,Math.sin(m)];
    const hemA=lift(edgeA,-1.68),hemB=lift(edgeB,-1.68);
    const backA=apron(a,edgeA[1]-3.25,0.907),backB=apron(b,edgeB[1]-3.25,0.907);
    const footA=apron(a,4.1,0.89),footB=apron(b,4.1,0.89);
    panel(out,'footing',[apron(a,0,0.96),apron(b,0,0.96),apron(b,4.1,0.96),apron(a,4.1,0.96)],dir,ground);
    panel(out,'footing',[apron(a,4.1,0.96),apron(b,4.1,0.96),footB,footA],[0,1,0],ground);
    panel(out,'glass',[footA,footB,backB,backA],dir,tint(glass,0.84+0.053*(i%6)));
    panel(out,'soffit',[hemA,hemB,backB,backA],[0,-1,0],shadow);
    panel(out,'hem',[edgeA,edgeB,hemB,hemA],dir,tint(silver,0.955+0.02*(i%4)));
    if(detail){
      const q=(p0,p1,t)=>p0.map((v,j)=>v+(p1[j]-v)*t+dir[j]*0.077);
      panel(out,'hem',[q(footA,footB,0.06),q(footA,footB,0.096),q(backA,backB,0.096),q(backA,backB,0.06)],dir,dark);
    }
    panel(out,'metal',[roofCenter,p(a,1/rows),p(b,1/rows)],[0,1,0],sky);
    for(let row=1;row<rows;row++){
      const near=row/rows,far=(row+1)/rows;
      const brightness=0.968+0.005*((i+row*3)%5);
      panel(out,'metal',[p(a,near),p(b,near),p(b,far),p(a,far)],[0,1,0],tint(sky,brightness));
      if(detail&&i%2===0&&row>=2){
        const s=(t,r)=>lift(p(t,r),0.08);
        panel(out,'hem',[s(a,near),s(a+0.0028,near),s(a+0.0028,far),s(a,far)],[0,1,0],silver);
      }
    }
  }
}
function build(out,tier){
  const div=tier===0?12:tier===1?44:82;
  const rows=tier===0?6:tier===1?10:18;
  for(const wing of wings) wingMesh(out,wing,div,rows,tier!==0);
  box(out,'footing',[-108,0,-63],[123,3.3,59.4],ground);
  box(out,'glass',[-29.1,3.3,-53.7],[28.2,10.2,51.3],glass);
  box(out,'metal',[-30.4,10.2,-55],[29.9,11.38,53.7],silver);
  box(out,'footing',[-48,0,48.6],[48,0.45,86.1],tint(ground,0.95));
}
export const buildSkyline=(out)=>build(out,0);
export const buildDistrict=(out)=>build(out,1);
export const buildMaster=(out)=>build(out,2);
