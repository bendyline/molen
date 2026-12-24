import {readFileSync} from 'node:fs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {beam,normalFor} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {rgb} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {box,quad} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces={
  base:{graph:'stone_granite',slot:'foundation',roughness:.92},
  concrete:{graph:'concrete_plain',slot:'wall',roughness:.90},
  roof:{graph:'concrete_panel',slot:'roof',roughness:.91},
  steel:{graph:'metal_painted',slot:'trim',roughness:.64,metallic:.24},
  glass:{localRef:'palette:#ffffff',slot:'window',roughness:.26,metallic:.24},
};
const {outline,entries,rotunda}=JSON.parse(readFileSync(new URL('./site-controls.json',import.meta.url)));
const stone=rgb('a49d92'), warm=rgb('c6c3ba'), shadow=rgb('aaa89f');
const silver=rgb('a7b0ae'), blue=rgb('566c76'), pale=rgb('83a3ac'), steel=rgb('7f8989');
const top=rotunda.roofHeight;
function face(out,k,p,d,tint){
  if(normalFor(...p.slice(0,3)).reduce((v,n,i)=>v+n*d[i],0)<0)p.reverse();
  quad(out,k,p,normalFor(...p.slice(0,3)),tint);
}
function triangle(out,k,p,d,tint){
  if(normalFor(...p).reduce((v,n,i)=>v+n*d[i],0)<0)p.reverse();
  out.addTriangle(k,'palette:#ffffff',p,normalFor(...p),p.map(([x,y,z])=>[x+z,y]),tint);
}
function panel(out,a,b,low,high,k,tint){
 const d=[b[1]-a[1],0,a[0]-b[0]];
 face(out,k,[[a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]]],d,tint);
}
function walls(out,tier){
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    panel(out,a,b,-4.8,-.13,'base',stone);
    if(i===0){
      panel(out,a,[8.1,72.19],-.13,9.47,'concrete',warm);
      panel(out,[-31.5,72.194],b,-.13,9.47,'concrete',warm);
      panel(out,a,b,9.47,top,'concrete',warm);
    }else if(i===2){
      panel(out,a,[-17.65,-71.75],-.13,10.95,'concrete',shadow);
      panel(out,[17.65,-71.78],b,-.13,10.95,'concrete',shadow);
      panel(out,a,b,10.95,top,'concrete',warm);
    }else{
      panel(out,a,b,-.13,top,'concrete',warm);
      if(tier>=1){
        const normal=i===1?-.025:.025;
        const wallX=z=>a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+normal;
        const sign=i===1?-1:1;
        for(let j=0;j<(tier===1?7:16);j++){
          const z=-44+j*(tier===1?12:5.2);
          face(out,'glass',[[wallX(z),5,z],[wallX(z+3.5),5,z+3.5],[wallX(z+3.5),6.01,z+3.5],[wallX(z),6.01,z]], [sign,0,0],blue);
        }
      }
    }
  }
  const cap=earcut(outline.flat());
  for(let i=0;i<cap.length;i+=3){
    const pts=cap.slice(i,i+3).map(j=>[outline[j][0],top,outline[j][1]]);
    triangle(out,'roof',pts,[0,1,0],shadow);
  }
}
function doors(out,tier){
  box(out,'concrete',[-31.5,1.17,65.92],[8.12,9.52,66.20],shadow);
  box(out,'glass',[-30.8,1.23,66.19],[7.36,8.8,66.30],blue);
  box(out,'concrete',[-31.55,1.03,66.18],[8.1,1.23,72.25],warm);
  box(out,'concrete',[-31.55,9.38,66.18],[8.1,9.63,72.25],warm);
  for(let i=0;i<8;i++){
    const x=-31.0+i*5.50;
    box(out,'concrete',[x-.38,1.16,70.3],[x+.38,9.51,71.14],warm);
  }
  box(out,'glass',[-17.65,.25,-70.67],[17.65,10.99,-70.44],pale);
  box(out,'concrete',[-17.68,2.72,-71.82],[17.69,2.92,-70.44],warm);
  box(out,'concrete',[-17.68,10.86,-71.82],[17.69,11.05,-70.44],warm);
  if(tier<1)return;
  for(let i=0;i<13;i++){
    const x=-16.65+i*2.775;
    box(out,'steel',[x-.045,2.92,-70.71],[x+.045,10.86,-70.65],steel);
  }
  for(let i=0;i<17;i++){
    const x=-30.77+i*2.25;
    box(out,'steel',[x-.036,1.23,66.29],[x+.036,8.79,66.37],silver);
  }
  for(const y of [4.78,7.69]){
    box(out,'steel',[-17.65,y,-70.74],[17.65,y+.075,-70.645],steel);
  }
}
function cupola(out,tier){
  const n=[12,22,32,42][tier];
  const [x,z]=rotunda.center;
  const rings=[
    [top-.05,rotunda.drumRadius], [top+.3,rotunda.drumRadius],
    [20.95,rotunda.upperRadius], [22.36,11.35], [23.79,8.15], [24.94,1.34],
  ];
  const makeRing=([y,r])=>Array.from({length:n},(_,j)=>{
    const a=j*2*Math.PI/n;return [x+r*Math.cos(a),y,z+r*Math.sin(a)];
  });
  const points=rings.map(makeRing);
  for(let i=1;i<points.length;i++){
    const current=points[i],prev=points[i-1];
    for(let j=0;j<n;j++){
      const k=(j+1)%n,a=j*2*Math.PI/n;
      const tint=(j+i)%5===0?blue:pale;
      face(out,i===1?'steel':'glass',[prev[j],prev[k],current[k],current[j]],[Math.cos(a),.45,Math.sin(a)],tint);
      if(tier>=2&&i>=2)beam(out,'steel',prev[j],current[j],.054,.057,silver);
    }
  }
  const head=points.at(-1);
  for(let j=0;j<n;j++)triangle(out,'glass',[head[j],head[(j+1)%n],[x,rotunda.crownHeight,z]],[0,1,0],pale);
}
// The 2024 Bavarian orthophoto shows extensive translucent fields in four roof quadrants.
// Keep the outer service strips, diagonal bands and the existing round rotunda clear.
function skylights(out, tier) {
  const fields = [
    [[-23, 51], [32, 51], [32, 70], [-23, 70]],
    [[3.5, 19], [32, 19], [32, 49.5], [3.5, 49.5]],
    [[18.5, 2.5], [32, 2.5], [32, 18.3], [18.5, 18.3]],
    [[-24.5, 45.3], [-1.3, 45.3], [-1.3, 21.3], [-8.4, 18.5]],
    [[-32.3, -47.5], [-3.8, -47.5], [-3.8, -20], [-16.8, -20], [-21.2, -0.9], [-32.3, -0.9]],
    [[-32.3, -70], [22.5, -70], [22.5, -49.2], [-32.3, -49.2]],
    [[-1.7, -45.8], [23.4, -45.8], [9.3, -18.5], [-1.7, -20.5]],
    [[25.7, -49], [32.1, -49], [32.1, -12.8], [25.7, -12.8]],
  ];
  const glazing = rgb('dae3df');
  const division = rgb('bccbc6');
  function sheet(ring, y, tint) {
    const points = earcut(ring.flat());
    for (let index = 0; index < points.length; index += 3) {
      const vertices = points.slice(index, index + 3).map(i => [ring[i][0], y, ring[i][1]]);
      triangle(out, 'roof', vertices, [0, 1, 0], tint);
    }
  }
  for (const [index, field] of fields.entries()) {
    sheet(field, top + .09, glazing);
    if (index === 3 || index === 6 || index === 4) continue;
    const [x0, z0] = field[0];
    const [x1, z1] = field[2];
    const seams = tier === 0 ? 4 : 7;
    for (let j = 1; j < seams; j++) {
      const x = x0 + (x1 - x0) * j / seams;
      sheet([[x - .095, z0], [x + .095, z0], [x + .095, z1], [x - .095, z1]], top + .105, division);
    }
  }
}
function approaches(out){
  for(const {toes,walls,z,sign,door} of entries){
    const count=sign===1?8:5;
    for(let i=1;i<toes.length;i++){
      const [x0,a]=toes[i-1],[x1,b]=toes[i];
      for(let j=0;j<count;j++){
        const d0=j*(walls-z)/count,d1=(j+1)*(walls-z)/count;
        const y0=a+(door-a)*j/count,y1=b+(door-b)*j/count;
        // Keep the mapped stair run, with a short eased nose at each internal riser.
        const lead=j===0?0:Math.sign(d1-d0)*.14;
        const low0=j===0?y0:y0-(door-a)/count+.045;
        const low1=j===0?y1:y1-(door-b)/count+.045;
        const front=z+d0,crest=front+lead;
        const landingEdge=sign>0?72.25:-71.82;
        const back=j===count-1?landingEdge+sign*.14:z+d1;
        face(out,'base',[[x0,y0,crest],[x1,y1,crest],[x1,y1,back],[x0,y0,back]],[0,1,0],stone);
        if(j===count-1)face(out,'base',[[x0,y0,back],[x1,y1,back],[x1,door,landingEdge],[x0,door,landingEdge]],[0,1,0],stone);
        if(lead)face(out,'base',[[x0,low0,front],[x1,low1,front],[x1,y1,crest],[x0,y0,crest]],[0,1,0],stone);
        face(out,'base',[[x0,-2.95,front],[x1,-2.95,front],[x1,low1,front],[x0,low0,front]],[0,0,sign],stone);
      }
    }
  }
}
function build(out,tier){walls(out,tier);doors(out,tier);cupola(out,tier);skylights(out,tier);approaches(out);}
export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildStreet=out=>build(out,2);
export const buildCloseup=out=>build(out,3);
