import * as THREE from 'three';
import {
  cameraPosition,
  modelWorldMatrix,
  positionLocal,
  positionWorld,
  texture,
  uniform,
  vec3,
  vec4,
  wgslFn,
} from 'three/tsl';
import { MeshBasicNodeMaterial, type Node } from 'three/webgpu';
import { HALO_RADIUS, HALO_WIDTH, type SheetMaterialFactory } from '../weather/cloud-sheets';
import { displayFogInclude, displayFogInput } from './webgpu-display-fog';

// The same shared four-channel pattern and wind axes as weather/cloud-sheets.ts.
// Explicit gradients allow a uniform quality change without recompiling or
// forcing the extra two high-quality pattern samples on every device.
const sheet = wgslFn<Record<string, Node>>(
  /* wgsl */ `
fn molenSheet(p:vec3f, camera:vec3f, pattern:texture_2d<f32>, s:sampler, tile:vec4f,
  axis:vec4f, weights:vec4f, form:vec4f, sun:vec4f, sunColor:vec3f, lit:vec3f,
  shade:vec3f, extra:vec4f, strength:f32, closed:f32, fog:vec4f, fogColor:vec4f,
  display:vec2f) -> vec4f {
  let distance = max(length(p-camera),0.001);
  let rd = (p-camera)/distance;
  let uv = vec2f(dot(p.xz,axis.xy),dot(p.xz,axis.zw))*tile.x + tile.yz;
  let dx = dpdx(uv);
  let dy = dpdy(uv);
  let field = sheetField(textureSampleGrad(pattern,s,uv,dx,dy),weights,form.w);
  let edge = form.x + form.y;
  var cover = smoothstep(form.x-form.y,edge,field);
  var relief = 0.0;
  if (extra.y>0.5) {
    let fine = textureSampleGrad(pattern,s,uv*3.7+vec2f(0.31,0.57),dx*3.7,dy*3.7);
    cover *= mix(0.7,1.2,sheetField(fine,weights,form.w));
    let toward = textureSampleGrad(pattern,s,uv+sun.xz*tile.w,dx,dy);
    relief = clamp((field-sheetField(toward,weights,form.w))*4.0,-1.0,1.0);
  }
  let alpha = clamp(cover,0.0,1.0)*form.z*(1.0-smoothstep(0.55,1.0,distance/extra.w));
  if(alpha<0.003){return vec4f(0);}
  let c = clamp(dot(rd,sun.xyz),-1.0,1.0);
  let g2 = sun.w*sun.w;
  let forward = (1.0-g2)/pow(max(1.0+g2-2.0*sun.w*c,1e-4),1.5);
  var color = mix(lit,shade,extra.z*cover);
  color *= (1.0-0.5*smoothstep(edge,edge+0.3,field)*strength)*(1.0+relief*0.25*strength);
  color += sunColor*forward*(1.0-extra.z)*(1.0-extra.z)*0.25;
  if(extra.x>0.0){
    let k = (acos(c)-${HALO_RADIUS})/${HALO_WIDTH};
    color += sunColor*exp(-k*k)*extra.x*0.8;
  }
  let peak = max(color.r,max(color.g,color.b));
  let excess = max(0.0,peak-0.68);
  color *= 1.0-excess*excess/((0.32+excess)*max(peak,0.001));
  let depth = distance*mix(1.0,0.35,smoothstep(0.05,0.5,abs(rd.y)));
  var fogged = 0.0;
  if(fog.w>1.5){fogged=1.0-exp(-fog.z*fog.z*depth*depth);}
  else if(fog.w>0.5){fogged=smoothstep(fog.x,fog.y,depth);}
  // Blended as WebGL blends it, after tone mapping (webgpu-display-fog.ts).
  let hazed = molenDisplayFog(color,fogColor.xyz,fogged,vec3f(1.0),display);
  return vec4f(hazed,alpha*(1.0-fogged*fogColor.w*(1.0-closed)));
}
fn sheetField(w:vec4f,weights:vec4f,rolls:f32) -> f32 {
  return dot(w,weights)*mix(1.0,0.4+0.9*w.b,rolls);
}
`,
  [displayFogInclude],
);

export const createWebGpuSheetMaterial: SheetMaterialFactory = (name, u) => {
  const material = new MeshBasicNodeMaterial({
    name,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const pattern = texture(u.sheetPattern.value as THREE.Texture);
  // Plane centred on the camera, with unit Y scale. Lower its vertices by
  // the curvature of the Earth before computing world varyings and depth.
  const away = modelWorldMatrix.mul(vec4(positionLocal, 1)).xz.sub(cameraPosition.xz);
  material.positionNode = positionLocal.sub(vec3(0, away.dot(away).mul(u.sheetCurve.value), 0));
  material.colorNode = sheet({
    p: positionWorld,
    camera: cameraPosition,
    pattern,
    s: pattern,
    tile: uniform(u.sheetUv.value),
    axis: uniform(u.sheetAxis.value),
    weights: uniform(u.sheetWeights.value),
    form: uniform(u.sheetForm.value),
    sun: uniform(u.sheetSun.value),
    sunColor: uniform(u.sheetSunColor.value),
    lit: uniform(u.sheetLit.value),
    shade: uniform(u.sheetShade.value),
    extra: uniform(u.sheetExtra.value),
    strength: uniform(0).onRenderUpdate(() => u.sheetRelief.value),
    closed: uniform(0).onRenderUpdate(() => u.sheetClosed.value),
    fog: uniform(u.cloudFog.value),
    fogColor: uniform(u.cloudFogColor.value),
    display: displayFogInput,
  }) as Node<'vec4'>;
  return material;
};
