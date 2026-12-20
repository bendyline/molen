import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: .93 },
  cladding: { graph: 'stone_limestone', slot: 'wall', roughness: .85 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: .6, metallic: .26 },
  roof: { graph: 'membrane', slot: 'roof', roughness: .93 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: .27, metallic: .27 },
};
const cream = rgb('c6baa0'), bright = rgb('d2c8b4'), seal = rgb('98886d');
const glass = rgb('527482'), dark = rgb('4a6473'), blue = rgb('39778f');
const concrete = rgb('999082'), roof = rgb('a7a49b'), steel = rgb('8d999c');
// Owned W194432899 roof envelope in the retained authored frame.
const outline = [
  [-197.60727, -49.07551],
  [-176.3047, -84.77119],
  [95.58206, -86.60401],
  [95.55238333881161, -86.50353513689748],
  [171.78058, -86.92851],
  [221.07205, -31.69401],
  [169.23906, 23.85061],
  [164.14288, 21.55811],
  [133.26814, 56.78831],
  [132.12749, 60.65017],
  [129.32476, 64.80839],
  [126.53834, 67.13445],
  [122.56139, 67.27192],
  [119.03968, 66.75658],
  [116.25838, 64.62297],
  [114.0474, 60.55842],
  [113.88244, 55.78609],
  [117.1404, 50.97506],
  [96.97976, 32.16161],
  [105.93685, 24.04786],
  [91.59138, 12.20046],
  [80.0659, 5.90959],
  [74.51448, 4.2699],
  [69.54457, 3.32682],
  [62.69872, 3.40418],
  [60.94298, -1.31317],
  [54.67865, -0.5392],
  [50.86666, 4.37061],
  [50.75157, 5.64873],
  [49.25446, 10.71742],
  [48.1576, 13.54253],
  [45.49746, 17.21801],
  [43.0237, 19.374],
  [42.48598, 17.64064],
  [38.00999, 19.46767],
  [39.3268, 23.00568],
  [34.1216, 29.07852],
  [31.75781, 34.41607],
  [29.4928, 40.30765],
  [28.27574, 48.87056],
  [32.68747, 65.919],
  [31.96945, 72.79235],
  [26.04015, 78.65131],
  [20.23713, 85.85969],
  [-177.89226, 85.85972],
];

function face(out, surface, points, wanted, tint) {
  const norm = normalFor(...points.slice(0, 3));
  if (norm.reduce((sum,n,i)=>sum+n*wanted[i],0) < 0) points.reverse();
  quad(out,surface,points,normalFor(...points.slice(0,3)),tint);
}

function roofMembrane(out,ring,height) {
  const triangles=earcut(ring.flat());
  for(let i=0;i<triangles.length;i+=3) {
    const points=triangles.slice(i,i+3).map(index=>{
      const p=ring[index];
      return [p[0],height(p),p[1]];
    });
    if(normalFor(...points)[1]<0)points.reverse();
    out.addTriangle('roof','palette:#ffffff',points,normalFor(...points),
      points.map(([x,,z])=>[x,z]),roof);
  }
}

const height=([x,z])=>32.9+Math.max(0,4.8-Math.abs(x-127)*.072-Math.abs(z-43)*.04);

function envelope(out,tier) {
  for(const [i,a] of outline.entries()) {
    const b=outline[(i+1)%outline.length];
    const span=[b[0]-a[0],b[1]-a[1]];
    const len=Math.hypot(...span);
    const n=[span[1]/len,0,-span[0]/len];
    const point=(t,y,push=0)=>[a[0]+t*span[0]+push*n[0],y,a[1]+t*span[1]+push*n[2]];
    const strip=(surface,y0,y1,c,from=0,to=1)=>face(out,surface,
      [point(from,y0),point(to,y0),point(to,y1),point(from,y1)],n,c);
    strip('foundation',-14.25,-.9,concrete);
    const courtyard=i>=8&&i<43;
    if(tier===0) {
      strip('cladding',-.9,13.85,cream);
      strip('window',13.85,25.2,courtyard?blue:glass);
      face(out,'cladding',[point(0,25.2),point(1,25.2),point(1,height(b)),point(0,height(a))],
        n,bright);
      continue;
    }
    const courses=courtyard?[[ -.9,5.8],[6.9,12.7],[14.1,19.6],[21.0,26.5],[28.2,31.9]]:
      [[ -.9,3.54],[6.2,9.2],[13.05,17.3],[22.1,25.2],[29.6,31.75]];
    let start=-.9;
    for(const [j,[low,high]] of courses.entries()){
      if(low>start) strip('cladding',start,low,j%2?bright:cream);
      strip('window',low,high,courtyard?blue:j===0?dark:glass);
      start=high;
      if(tier>=1&&len>1.5){
        const segments=Math.ceil(len/(tier===1?11.5:tier===2?4.8:4.3));
        for(let k=1;k<segments;k++){
          if(tier===1&&j%2===0)continue;
          const t=k/segments;
          beam(out,'metal',point(t,low,.035),point(t,high,.035),.10,.11,steel);
        }
      }
    }
    face(out,'cladding',[point(0,start),point(1,start),point(1,height(b)),point(0,height(a))],
      n,i%4===0?seal:bright);
  }
  roofMembrane(out,outline,height);
}

function roofWings(out,tier) {
  box(out,'roof',[-148,32.6,-62],[-48,34.42,66],roof);
  box(out,'roof',[-30,33,-66],[94,35.22,-24],roof);
  box(out,'roof',[100,33.4,-60],[174,35.6,-28],roof);
  box(out,'cladding',[89,34.0,-46],[142,38.5,-24],bright);
  box(out,'roof',[91,38.5,-44],[140,40,-26],roof);
  if(tier>=1){
    const y=35.26;
    for(let x=-27;x<86;x+=12) {
      box(out,'window',[x,y,-58],[x+8,y+.21,-31],glass);
    }
    for(let x=-140;x<-52;x+=12) {
      box(out,'window',[x,34.45,-45],[x+7,34.69,53],glass);
    }
  }
}

function entranceAprons(out,tier) {
  for(const {edge,depth,stations} of approaches) {
    const a=outline[edge], b=outline[(edge+1)%outline.length];
    const span=b.map((v,i)=>v-a[i]);
    const length=Math.hypot(...span);
    const tang=span.map(v=>v/length);
    const normal=[tang[1],0,-tang[0]];
    const at=(x,y,push)=>[a[0]+tang[0]*x+normal[0]*push,y,a[1]+tang[1]*x+normal[2]*push];
    for(let i=1;i<stations.length;i++){
      const [x0,h0]=stations[i-1], [x1,h1]=stations[i];
      const sill=.145;
      face(out,'cladding',[at(x0,h0+sill,.012),at(x1,h1+sill,.012),at(x1,h1,depth),
        at(x0,h0,depth)],[0,1,0],bright);
      face(out,'foundation',[at(x0,h0-.8,depth),at(x1,h1-.8,depth),
        at(x1,h1,depth),at(x0,h0,depth)],normal,concrete);
      face(out,'window',[at(x0+.07,h0+sill,.07),at(x1-.07,h1+sill,.07),
        at(x1-.07,h1+3.13,.07),at(x0+.07,h0+3.13,.07)],normal,glass);
      if(tier>=1){
        beam(out,'metal',at(x0,h0+sill,.13),at(x0,h0+3.18,.13),.095,.13,bright);
        beam(out,'metal',at(x0,h0+3.18,.13),at(x1,h1+3.18,.13),.095,.13,bright);
      }
    }
    for(const i of [0,stations.length-1]){
      const [x,h]=stations[i];
      const dir=i===0?-1:1;
      face(out,'foundation',[at(x,h-.8,.012),at(x,h-.8,depth),
        at(x,h,depth),at(x,h+.145,.012)],[dir*tang[0],0,dir*tang[1]],concrete);
    }
  }
}

function build(out,tier) {
  envelope(out,tier);
  entranceAprons(out,tier);
  roofWings(out,tier);
}
export const buildSkyline = layered(out => build(out,0));
export const buildDistrict = layered(out => build(out,1));
export const buildStreet = layered(out => build(out,2));
export const buildCloseup = layered(out => build(out,3));

/* surveyed viewer approach controls */
const approaches = [
  {
    "edge": 20,
    "depth": 2.35,
    "stations": [
      [
        3.0531163438760656,
        -3.3066
      ],
      [
        5.203116343876065,
        -3.3066
      ],
      [
        7.353116343876065,
        -3.3066
      ],
      [
        9.503116343876066,
        -3.3066
      ],
      [
        11.653116343876064,
        -3.3066
      ]
    ]
  },
  {
    "edge": 43,
    "depth": 2.5,
    "stations": [
      [
        138.65316080000161,
        -2.0237
      ],
      [
        140.65316080000161,
        -2.0509
      ],
      [
        142.65316080000161,
        -2.0778
      ],
      [
        144.65316080000161,
        -2.0932
      ],
      [
        146.65316080000161,
        -2.0587
      ]
    ]
  }
];
