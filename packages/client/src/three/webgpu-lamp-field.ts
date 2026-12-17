import * as THREE from 'three';
import {
  BRDF_Lambert,
  Break,
  cameraPosition,
  clamp,
  clearcoat,
  clearcoatRoughness,
  diffuseColor,
  dot,
  Fn,
  float,
  floor,
  If,
  int,
  inverseSqrt,
  ivec2,
  Loop,
  max,
  min,
  mix,
  normalize,
  normalWorld,
  positionWorld,
  renderGroup,
  roughness,
  select,
  smoothstep,
  specularColor,
  sqrt,
  textureLoad,
  uniform,
  uniformArray,
  vec3,
} from 'three/tsl';
import { LightingNode, type Node, type NodeBuilder, type WebGPURenderer } from 'three/webgpu';
import {
  LAMP_FIELD_ACCENT_NEAR,
  LAMP_FIELD_BEAM_VECTORS,
  LAMP_FIELD_CELL_TEXELS,
  LAMP_FIELD_CELLS,
  LAMP_FIELD_FIRST_ACCENT,
  LAMP_FIELD_KIND_STEP,
  LAMP_FIELD_MAX_BEAMS,
  LAMP_FIELD_WIDTH,
  type LampField,
} from './lamp-field';

// The lamp field (three/lamp-field.ts) as a TSL lighting node: the same model as its GLSL, line
// for line, reading the same uniform objects and texture. A light object in the scene stands for
// the field, so every lit node material's lights include it; it carries no color of its own.
// Kept behind the WebGPU driver import boundary; WebGL never loads the node runtime.

type F = Node<'float'>;
type V2 = Node<'vec2'>;
type V3 = Node<'vec3'>;
type V4 = Node<'vec4'>;

/** The scene's stand-in for the lamp field: found by type, not drawn, never shadowed. */
class LampFieldLight extends THREE.Light {
  readonly isLampFieldLight = true;
  constructor() {
    super(0xffffff, 1);
    this.name = 'molen:lamp-field';
    this.castShadow = false;
  }
}

const installed = new WeakMap<object, LampFieldLight>();

/**
 * Light every lit node material `renderer` builds from now on with `field`'s lamps and beams, as
 * the WebGL hook in three/lamp-field.ts does. Call before the renderer builds its first lit
 * material; `scene` is the one it draws.
 */
export function installWebGpuLampField(
  renderer: WebGPURenderer,
  field: LampField,
  scene: THREE.Scene,
): void {
  if (installed.has(renderer)) return;
  const u = field.uniforms;
  // In the render group, as cloud shadows are: r184 copies an object-group uniform into a plain
  // material's buffer only when its object changes.
  const anchor = uniform(u.molenLampAnchor.value).setGroup(renderGroup) as unknown as V4;
  const grid = uniform(u.molenLampGrid.value).setGroup(renderGroup) as unknown as V4;
  const view = uniform(u.molenLampView.value).setGroup(renderGroup) as unknown as V4;
  const fade = uniform(u.molenLampFade.value).setGroup(renderGroup) as unknown as V4;
  const color = uniform(u.molenLampColor.value).setGroup(renderGroup) as unknown as V3;
  const beams = uniformArray(u.molenLampBeams.value, 'vec4').setGroup(renderGroup) as unknown as {
    element(index: unknown): V4;
  };
  const palette = uniformArray(u.molenLampPalette.value, 'vec4').setGroup(
    renderGroup,
  ) as unknown as { element(index: unknown): V4 };
  const data = u.molenLampData.value;
  const falloff = (distanceSquared: F, reach: F, nearSquared: F | number): F => {
    const ratio = distanceSquared.div(reach.mul(reach));
    const window = ratio.mul(ratio).oneMinus().clamp(0, 1);
    return window.mul(window).div(max(distanceSquared, nearSquared)) as F;
  };
  const light = (specular: V3 | undefined, coated: boolean) =>
    Fn(() => {
      const total = vec3(0).toVar();
      // Keep the accumulator outside both loops. Referencing directSpecular
      // first inside an If emits its initialization inside the loop in r184.
      const highlights = vec3(0).toVar();
      const local = positionWorld.sub(anchor.xyz).toVar();
      // Material normals are shared by the sun, sky reflections and lamps. Force the first
      // evaluation outside the conditional loops: r184 otherwise initializes normalView
      // only for fragments hit by a lamp, leaving a zero normal across daylight surfaces.
      const normal = normalWorld.toVar();
      const eye = normalize(cameraPosition.sub(positionWorld)).toVar();
      const rough = coated
        ? mix(roughness, min(roughness, clearcoatRoughness), clearcoat.mul(0.6))
        : roughness;
      const highlight = (
        index: F,
        incident: V3,
        toLamp: V3,
        facing: F,
        inverse: F,
        // A beam's reach: negative marks one without highlights (a flight deck's flood).
        reach?: F,
      ) => {
        if (!specular) return;
        const shown = index.lessThan(fade.w).and(rough.lessThan(0.72)).and(facing.greaterThan(0));
        If(reach === undefined ? shown : shown.and(reach.greaterThan(0)), () => {
          const h = eye.add(toLamp.mul(inverse)).toVar();
          const nh = max(0, dot(normal, h)).mul(inverseSqrt(max(dot(h, h), 0.0001)));
          const a = max(rough.mul(rough), 0.055);
          const d = max(0, nh.mul(nh).oneMinus()).add(a.mul(a));
          const fresnel = clamp(dot(eye, normal), 0, 1).oneMinus().pow(4).mul(0.56);
          const lobe = min(6, a.mul(a).mul(0.1).div(d.mul(d))).mul(
            smoothstep(0.38, 0.72, rough).oneMinus(),
          );
          const response = mix(specularColor, vec3(1), fresnel).mul(lobe);
          highlights.addAssign(incident.mul(response));
        });
      };
      If(anchor.w.greaterThan(0), () => {
        const cellAt = floor(local.xz.sub(grid.xy).div(grid.z)).toVar();
        If(
          cellAt.x
            .greaterThanEqual(0)
            .and(cellAt.y.greaterThanEqual(0))
            .and(cellAt.x.lessThan(LAMP_FIELD_CELLS))
            .and(cellAt.y.lessThan(LAMP_FIELD_CELLS)),
          () => {
            const cell = ivec2(cellAt).toVar();
            const lamps = vec3(0).toVar();
            Loop(LAMP_FIELD_CELL_TEXELS, ({ i: t }: { i: Node<'int'> }) => {
              const slots = textureLoad(
                data,
                ivec2(cell.x.mul(LAMP_FIELD_CELL_TEXELS).add(t), cell.y),
              ).toVar() as unknown as V4 & { element(index: unknown): F & Node<'float'> };
              If(slots.x.lessThan(0), () => {
                Break();
              });
              // Nested TSL loops both emit a local i. Materialize the outer
              // index here so the second slot is 1, not 4*i+i = 5.
              const firstSlot = t.mul(4).toVar();
              Loop(4, ({ i: s }: { i: Node<'int'> }) => {
                const index = slots.element(s) as F;
                If(index.lessThan(0), () => {
                  Break();
                });
                const i = (int as (value: unknown) => Node<'int'>)(index).toVar();
                const lamp = textureLoad(
                  data,
                  ivec2(i.mod(LAMP_FIELD_WIDTH), i.div(LAMP_FIELD_WIDTH).add(LAMP_FIELD_CELLS)),
                ).toVar() as unknown as V4;
                // Its kind's colour and reach (kind 0, or a kind left unnamed: the field's own).
                const kind = floor(lamp.w.div(LAMP_FIELD_KIND_STEP)).toVar() as unknown as F;
                const tone = palette
                  .element((int as (value: unknown) => Node<'int'>)(kind))
                  .toVar() as V4;
                const named = tone.w.greaterThan(0);
                const hue = select(named, tone.xyz, color) as V3;
                const reach = select(named, tone.w, grid.w) as F;
                const strength = lamp.w.sub(kind.mul(LAMP_FIELD_KIND_STEP)) as F;
                const toLamp = lamp.xyz.sub(local).toVar();
                const distanceSquared = dot(toLamp, toLamp).toVar();
                const fromEye = lamp.xz.sub(view.xy) as V2;
                const fromFocus = lamp.xz.sub(view.zw).mul(fade.z) as V2;
                const away = sqrt(min(dot(fromEye, fromEye), dot(fromFocus, fromFocus)));
                const facing = max(dot(normal, toLamp), 0).mul(
                  inverseSqrt(max(distanceSquared, 0.0001)),
                );
                const incident = hue
                  .mul(
                    strength
                      .mul(facing)
                      .mul(
                        falloff(
                          distanceSquared as unknown as F,
                          reach,
                          select(
                            kind.greaterThanEqual(LAMP_FIELD_FIRST_ACCENT),
                            float(LAMP_FIELD_ACCENT_NEAR * LAMP_FIELD_ACCENT_NEAR),
                            float(0.01),
                          ) as unknown as F,
                        ),
                      )
                      .mul(smoothstep(fade.x, fade.y, away).oneMinus()),
                  )
                  .toVar() as unknown as V3;
                lamps.addAssign(incident);
                highlight(
                  float(firstSlot.add(s)) as F,
                  incident.mul(anchor.w) as V3,
                  toLamp as V3,
                  facing as F,
                  inverseSqrt(max(distanceSquared, 0.0001)) as F,
                );
              });
            });
            total.addAssign(lamps.mul(anchor.w));
          },
        );
      });
      Loop(LAMP_FIELD_MAX_BEAMS, ({ i: b }: { i: Node<'int'> }) => {
        const first = b.mul(LAMP_FIELD_BEAM_VECTORS);
        const beam = beams.element(first).toVar() as V4;
        If(beam.w.lessThanEqual(0), () => {
          Break();
        });
        const toLamp = beam.xyz.sub(local).toVar();
        const distanceSquared = dot(toLamp, toLamp).toVar();
        const tint = beams.element(first.add(2)).toVar() as V4;
        If(distanceSquared.lessThan(tint.w.mul(tint.w)), () => {
          const axis = beams.element(first.add(1)).toVar() as V4;
          const inverse = inverseSqrt(max(distanceSquared, 0.0001)).toVar();
          // three's spot cone with a full penumbra: smoothstep( cos( angle ), 1, cos( off axis ) );
          // a lamp without a cone lights all round.
          const cone = select(
            axis.w.lessThanEqual(-1),
            float(1),
            smoothstep(axis.w, 1, dot(toLamp, axis.xyz).negate().mul(inverse)),
          );
          const facing = max(dot(normal, toLamp), 0).mul(inverse);
          const incident = tint.xyz
            .mul(
              cone
                .mul(facing)
                .mul(falloff(distanceSquared as unknown as F, tint.w, beam.w.mul(beam.w) as F)),
            )
            .toVar() as unknown as V3;
          total.addAssign(incident);
          highlight(float(b) as F, incident, toLamp as V3, facing as F, inverse as F, tint.w as F);
        });
      });
      if (specular) (specular as V3 & { addAssign(node: unknown): void }).addAssign(highlights);
      return total;
    })();
  class LampFieldNode extends LightingNode {
    constructor(readonly light: THREE.Light | null = null) {
      super();
    }
    override getHash(): string {
      return 'molen-lamp-field';
    }
    override setup(builder: NodeBuilder): undefined {
      const reflected = (
        builder as unknown as {
          context: { reflectedLight?: { directDiffuse: V3; directSpecular?: V3 } };
        }
      ).context.reflectedLight;
      if (reflected === undefined) return undefined;
      const lambert = (BRDF_Lambert as unknown as (inputs: { diffuseColor: unknown }) => V3)({
        diffuseColor: (diffuseColor as unknown as V4).rgb,
      });
      const m = builder.material as unknown as {
        isMeshStandardMaterial?: boolean;
        isMeshStandardNodeMaterial?: boolean;
        clearcoat?: number;
      };
      const glossy = m?.isMeshStandardMaterial || m?.isMeshStandardNodeMaterial;
      (reflected.directDiffuse as V3 & { addAssign(value: unknown): unknown }).addAssign(
        (
          light(
            glossy ? reflected.directSpecular : undefined,
            (m?.clearcoat ?? 0) > 0,
          ) as unknown as V3
        ).mul(lambert),
      );
      return undefined;
    }
  }
  // A renderer without three's node library (a stand-in driver) simply has no lamp field.
  const lightNodes = (renderer as unknown as { library?: { lightNodes?: Map<unknown, unknown> } })
    .library?.lightNodes;
  if (lightNodes === undefined) return;
  lightNodes.set(LampFieldLight, LampFieldNode);
  const stand = new LampFieldLight();
  installed.set(renderer, stand);
  scene.add(stand);
}
