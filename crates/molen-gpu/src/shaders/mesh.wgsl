// Meshes: the unlit and standard material kinds.
//
// The lighting, tone mapping and output steps follow three.js r184's WebGLRenderer so that a scene
// looks the same drawn by either: its GGX terms, its ACES fit, sRGB encoding after tone mapping,
// and fog mixed last, in display space. Lines starting `#ifdef NAME`, `#else` and `#endif` are
// resolved by `shader::preprocess` before the module is compiled.
//
// The BRDF (GGX, Schlick, the DFG approximation and the multiscatter term) and the ACES, Cineon and
// Neutral tone-mapping curves are translated from three.js r184 shader chunks, used under the MIT
// License (repository NOTICE.md, section 7):
//
//   Copyright (c) 2010-2026 three.js authors
//
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software
//   and associated documentation files (the "Software"), to deal in the Software without
//   restriction, including without limitation the rights to use, copy, modify, merge, publish,
//   distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
//   Software is furnished to do so, subject to the following conditions:
//
//   The above copyright notice and this permission notice shall be included in all copies or
//   substantial portions of the Software.
//
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
//   BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
//   NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
//   DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

struct Globals {
  view_proj: mat4x4f,
  view: mat4x4f,
  camera_position: vec4f,
  // Unit, from a surface toward the sun.
  sun_direction: vec4f,
  // Linear rgb times intensity, as are the three below.
  sun_color: vec4f,
  sky_color: vec4f,
  ground_color: vec4f,
  ambient_color: vec4f,
  // Display sRGB.
  fog_color: vec4f,
  // near, far, density, kind
  fog: vec4f,
  // exposure, tone mapping curve, unused, unused
  output: vec4f,
}

struct Material {
  // Linear rgb, opacity.
  color: vec4f,
  emissive: vec4f,
  // roughness, metalness, alpha test, kind
  surface: vec4f,
  // flags, unused, unused, unused
  flags: vec4u,
}

struct Draw {
  model: mat4x4f,
}

@group(0) @binding(0) var<uniform> globals: Globals;
@group(1) @binding(0) var<uniform> material: Material;
@group(1) @binding(1) var base_map: texture_2d<f32>;
@group(1) @binding(2) var base_sampler: sampler;
@group(2) @binding(0) var<uniform> draw: Draw;

const KIND_UNLIT: f32 = 0.0;

const FLAG_DOUBLE_SIDED: u32 = 1u;
const FLAG_BACK_SIDE: u32 = 2u;
const FLAG_TRANSPARENT: u32 = 4u;
const FLAG_VERTEX_COLORS: u32 = 32u;
const FLAG_FOG: u32 = 64u;
const FLAG_FLAT_SHADING: u32 = 128u;
const FLAG_TONE_MAPPED: u32 = 256u;

const FOG_LINEAR: f32 = 1.0;
const FOG_EXP2: f32 = 2.0;

const PI: f32 = 3.141592653589793;
const RECIPROCAL_PI: f32 = 0.3183098861837907;
const EPSILON: f32 = 1e-6;

struct VertexInput {
  @location(0) position: vec3f,
#ifdef HAS_NORMAL
  @location(1) normal: vec3f,
#endif
#ifdef HAS_UV
  @location(2) uv: vec2f,
#endif
#ifdef HAS_COLOR
  // A three-component attribute arrives with alpha 1.
  @location(3) color: vec4f,
#endif
#ifdef INSTANCED
  @location(4) instance_0: vec4f,
  @location(5) instance_1: vec4f,
  @location(6) instance_2: vec4f,
  @location(7) instance_3: vec4f,
#endif
#ifdef INSTANCE_COLOR
  @location(8) instance_color: vec3f,
#endif
}

struct VertexOutput {
  @builtin(position) clip: vec4f,
  @location(0) world_position: vec3f,
  @location(1) world_normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) color: vec4f,
  // Distance in front of the camera, meters.
  @location(4) view_depth: f32,
}

// A normal through the upper 3x3 of `m`, right for any rotation and scale (no shear), as three
// does for instances in place of a normal matrix.
fn transform_normal(m: mat4x4f, normal: vec3f) -> vec3f {
  let c0 = m[0].xyz;
  let c1 = m[1].xyz;
  let c2 = m[2].xyz;
  let scaled = normal / max(vec3f(dot(c0, c0), dot(c1, c1), dot(c2, c2)), vec3f(1e-20));
  return c0 * scaled.x + c1 * scaled.y + c2 * scaled.z;
}

@vertex
fn vertex(in: VertexInput) -> VertexOutput {
  var out: VertexOutput;
  var local = vec4f(in.position, 1.0);
  var normal = vec3f(0.0, 1.0, 0.0);
#ifdef HAS_NORMAL
  normal = in.normal;
#endif
#ifdef INSTANCED
  let instance = mat4x4f(in.instance_0, in.instance_1, in.instance_2, in.instance_3);
  local = instance * local;
  normal = transform_normal(instance, normal);
#endif
  let world = draw.model * local;
  out.world_position = world.xyz;
  out.world_normal = transform_normal(draw.model, normal);
  out.clip = globals.view_proj * world;
  out.view_depth = -(globals.view * world).z;
  out.uv = vec2f(0.0);
#ifdef HAS_UV
  out.uv = in.uv;
#endif
  // What tints the base color: the geometry's colors where the material asks for them, and an
  // instance's color always, as in three.js.
  out.color = vec4f(1.0);
#ifdef HAS_COLOR
  if (material.flags.x & FLAG_VERTEX_COLORS) != 0u {
    out.color = in.color;
  }
#endif
#ifdef INSTANCE_COLOR
  out.color = vec4f(out.color.rgb * in.instance_color, out.color.a);
#endif
  return out;
}

fn pow2(x: f32) -> f32 {
  return x * x;
}

fn f_schlick(f0: vec3f, f90: f32, dot_vh: f32) -> vec3f {
  let fresnel = exp2((-5.55473 * dot_vh - 6.98316) * dot_vh);
  return f0 * (1.0 - fresnel) + vec3f(f90 * fresnel);
}

fn v_ggx_smith_correlated(alpha: f32, dot_nl: f32, dot_nv: f32) -> f32 {
  let a2 = pow2(alpha);
  let gv = dot_nl * sqrt(a2 + (1.0 - a2) * pow2(dot_nv));
  let gl = dot_nv * sqrt(a2 + (1.0 - a2) * pow2(dot_nl));
  return 0.5 / max(gv + gl, EPSILON);
}

fn d_ggx(alpha: f32, dot_nh: f32) -> f32 {
  let a2 = pow2(alpha);
  let denom = pow2(dot_nh) * (a2 - 1.0) + 1.0;
  return RECIPROCAL_PI * a2 / pow2(denom);
}

// The scale and bias of the split-sum specular integral. three r184 reads these from a lookup
// texture; this is the analytic fit it used before, within a few percent of the table.
fn dfg(roughness: f32, dot_nv: f32) -> vec2f {
  let c0 = vec4f(-1.0, -0.0275, -0.572, 0.022);
  let c1 = vec4f(1.0, 0.0425, 1.04, -0.04);
  let r = roughness * c0 + c1;
  let a004 = min(r.x * r.x, exp2(-9.28 * dot_nv)) * r.x + r.y;
  return vec2f(-1.04, 1.04) * a004 + r.zw;
}

// three's BRDF_GGX_Multiscatter: single-scatter GGX plus the energy lost between microfacets.
fn brdf_specular(light: vec3f, view: vec3f, normal: vec3f, f0: vec3f, roughness: f32) -> vec3f {
  let alpha = pow2(roughness);
  let half_dir = normalize(light + view);
  let dot_nl = saturate(dot(normal, light));
  let dot_nv = saturate(dot(normal, view));
  let dot_nh = saturate(dot(normal, half_dir));
  let dot_vh = saturate(dot(view, half_dir));
  let single = f_schlick(f0, 1.0, dot_vh) * (v_ggx_smith_correlated(alpha, dot_nl, dot_nv) * d_ggx(alpha, dot_nh));
  let dfg_v = dfg(roughness, dot_nv);
  let dfg_l = dfg(roughness, dot_nl);
  let fss_ess_v = f0 * dfg_v.x + vec3f(dfg_v.y);
  let fss_ess_l = f0 * dfg_l.x + vec3f(dfg_l.y);
  let ems_v = 1.0 - (dfg_v.x + dfg_v.y);
  let ems_l = 1.0 - (dfg_l.x + dfg_l.y);
  let f_avg = f0 + (vec3f(1.0) - f0) * 0.047619;
  let f_ms = fss_ess_v * fss_ess_l * f_avg / (vec3f(1.0) - ems_v * ems_l * f_avg + vec3f(EPSILON));
  return single + f_ms * (ems_v * ems_l);
}

fn rrt_and_odt_fit(v: vec3f) -> vec3f {
  let a = v * (v + vec3f(0.0245786)) - vec3f(0.000090537);
  let b = v * (0.983729 * v + vec3f(0.4329510)) + vec3f(0.238081);
  return a / b;
}

fn aces_filmic(color_in: vec3f, exposure: f32) -> vec3f {
  let input = mat3x3f(
    vec3f(0.59719, 0.07600, 0.02840),
    vec3f(0.35458, 0.90834, 0.13383),
    vec3f(0.04823, 0.01566, 0.83777),
  );
  let output = mat3x3f(
    vec3f(1.60475, -0.10208, -0.00327),
    vec3f(-0.53108, 1.10813, -0.07276),
    vec3f(-0.07367, -0.00605, 1.07602),
  );
  var color = color_in * (exposure / 0.6);
  color = input * color;
  color = rrt_and_odt_fit(color);
  color = output * color;
  return saturate(color);
}

fn neutral(color_in: vec3f, exposure: f32) -> vec3f {
  let start_compression = 0.8 - 0.04;
  let desaturation = 0.15;
  var color = color_in * exposure;
  let x = min(color.r, min(color.g, color.b));
  var offset = 0.04;
  if x < 0.08 {
    offset = x - 6.25 * x * x;
  }
  color -= vec3f(offset);
  let peak = max(color.r, max(color.g, color.b));
  if peak < start_compression {
    return color;
  }
  let d = 1.0 - start_compression;
  let new_peak = 1.0 - d * d / (peak + d - start_compression);
  color *= new_peak / peak;
  let g = 1.0 - 1.0 / (desaturation * (peak - new_peak) + 1.0);
  return mix(color, vec3f(new_peak), g);
}

// three's tone mapping constants: 1 linear, 2 Reinhard, 3 Cineon, 4 ACES filmic, 7 neutral.
// AgX (6) is not ported yet and takes the ACES curve.
fn tone_map(color: vec3f) -> vec3f {
  let exposure = globals.output.x;
  let curve = globals.output.y;
  if curve == 1.0 {
    return saturate(exposure * color);
  }
  if curve == 2.0 {
    let c = color * exposure;
    return saturate(c / (vec3f(1.0) + c));
  }
  if curve == 3.0 {
    let c = max(vec3f(0.0), color * exposure - vec3f(0.004));
    return pow((c * (6.2 * c + vec3f(0.5))) / (c * (6.2 * c + vec3f(1.7)) + vec3f(0.06)), vec3f(2.2));
  }
  if curve == 4.0 || curve == 6.0 {
    return aces_filmic(color, exposure);
  }
  if curve == 7.0 {
    return neutral(color, exposure);
  }
  return color;
}

fn linear_to_srgb(value: vec3f) -> vec3f {
  let low = value * 12.92;
  let high = pow(max(value, vec3f(0.0)), vec3f(0.41666)) * 1.055 - vec3f(0.055);
  return select(high, low, value <= vec3f(0.0031308));
}

@fragment
fn fragment(in: VertexOutput, @builtin(front_facing) front_facing: bool) -> @location(0) vec4f {
  let flags = material.flags.x;
  var base = material.color;
#ifdef HAS_UV
  base *= textureSample(base_map, base_sampler, in.uv);
#endif
  // Derivatives are taken before any branch that depends on the material.
  let face_x = dpdx(in.world_position);
  let face_y = dpdy(in.world_position);
  let smooth_normal = normalize(in.world_normal);
  let normal_dx = dpdx(smooth_normal);
  let normal_dy = dpdy(smooth_normal);
  base = vec4f(base.rgb * in.color.rgb, base.a);
  if base.a < material.surface.z {
    discard;
  }

  var outgoing = base.rgb;
  if material.surface.w != KIND_UNLIT {
    var normal = smooth_normal;
    var geometry_roughness = 0.0;
#ifdef HAS_NORMAL
    if (flags & FLAG_FLAT_SHADING) != 0u {
      // Screen y runs down here, so the face normal toward the viewer is y cross x.
      normal = normalize(cross(face_y, face_x));
    } else {
      if (flags & FLAG_DOUBLE_SIDED) != 0u && !front_facing {
        normal = -normal;
      }
      let dxy = max(abs(normal_dx), abs(normal_dy));
      geometry_roughness = max(max(dxy.x, dxy.y), dxy.z);
    }
    if (flags & FLAG_BACK_SIDE) != 0u {
      normal = -normal;
    }
#else
    normal = normalize(cross(face_y, face_x));
#endif
    let view = normalize(globals.camera_position.xyz - in.world_position);
    let metalness = material.surface.y;
    let roughness = min(max(material.surface.x, 0.0525) + geometry_roughness, 1.0);
    let diffuse = base.rgb * (1.0 - metalness);
    let f0 = mix(vec3f(0.04), base.rgb, metalness);

    let light = globals.sun_direction.xyz;
    let irradiance = saturate(dot(normal, light)) * globals.sun_color.rgb;
    var lit = irradiance * (RECIPROCAL_PI * diffuse);
    lit += irradiance * brdf_specular(light, view, normal, f0, roughness);

    let hemisphere = mix(globals.ground_color.rgb, globals.sky_color.rgb, 0.5 * normal.y + 0.5);
    lit += (globals.ambient_color.rgb + hemisphere) * (RECIPROCAL_PI * diffuse);
    outgoing = lit + material.emissive.rgb;
  }

  var alpha = 1.0;
  if (flags & FLAG_TRANSPARENT) != 0u {
    alpha = base.a;
  }
  if (flags & FLAG_TONE_MAPPED) != 0u {
    outgoing = tone_map(outgoing);
  }
  outgoing = linear_to_srgb(outgoing);
  if (flags & FLAG_FOG) != 0u && globals.fog.w != 0.0 {
    var amount = smoothstep(globals.fog.x, globals.fog.y, in.view_depth);
    if globals.fog.w == FOG_EXP2 {
      amount = 1.0 - exp(-globals.fog.z * globals.fog.z * in.view_depth * in.view_depth);
    }
    outgoing = mix(outgoing, globals.fog_color.rgb, amount);
  }
  return vec4f(outgoing, alpha);
}
