// The camera lens: a finishing pass over a finished WebGL frame. A shallow depth of field around
// a focus distance, a vignette, and a gentle colour grade (saturation, vibrance, contrast, and a
// split tone that warms the light and cools the shade). Together they read as a photograph of a
// model: the medium-fi guide's "The signature" (docs-src/guide/medium-fi.md).
//
// The pass runs inside the frame's float depth target (depth-target.ts) after the world is drawn:
// the target's color and depth are copied (resolved, when multisampled) into this pass's own
// textures, and the pass draws the finished picture back into the target's framebuffer with depth
// test and depth writes off. The target's depth buffer is left as the world wrote it, so whatever
// the host draws after the lens (story pins, `Renderer.drawAfterLens`) is still hidden behind
// hills and buildings, sharp over the soft world. `present` then copies the target to the canvas
// as it always does.
//
// Depth of field gathers 24 taps on a golden-angle spiral out to the largest blur, and keeps a
// tap only where its own blur reaches this pixel. A tap behind this pixel may spread no further
// than twice this pixel's blur, so a sharp subject keeps the soft background off it, and a soft
// foreground still spreads over a sharp subject behind it (scatter-as-gather). Blur follows a thin
// lens: `blur × min(1, falloff × |1 − focus / distance|)`, so the far horizon is at most `blur`,
// as is anything nearer than half the focus. Colors are blended as squares (about linear light)
// of the tone-mapped, encoded frame: the frame is already in display space by this point.
//
// Gotchas: the pass reads reversed depth with clip control (depth 0 is infinitely far, NDC z is
// the depth itself), which is what every frame drawn into a float depth target has; a renderer
// that fell back to logarithmic depth has no lens. The grade and the vignette work in display
// space, after tone mapping, and dither by half a step against banding in the sky.
//
// Related: depth-target.ts (`applyLens`), renderer.ts (`setLens`, `setLensFocus`,
// `drawAfterLens`), packages/earth/src/client/earth-view.ts (`cameraLens`: focus on the orbit
// target, at rest in Orbit), docs-src/guide/rendering.md.

import * as THREE from 'three';

/** A lens's character. Every field is optional; `resolveLens({})` is the defaults. */
export interface LensSettings {
  /** Largest blur radius, as a fraction of the frame's height (0 turns depth of field off). */
  blur?: number;
  /** How quickly blur grows away from the focus distance (1 is a thin lens; larger is shallower). */
  falloff?: number;
  /** How much the corners darken, 0–1. */
  vignette?: number;
  /** Saturation, 1 for none: 1.1 is ten percent more colourful. */
  saturation?: number;
  /** Extra saturation for muted colours, which leaves vivid ones alone (0 for none). */
  vibrance?: number;
  /** An S-curve over the frame, 1 for none. */
  contrast?: number;
  /** Warm light and cool shade, 0–1. */
  splitTone?: number;
}

/** The lens a host gets with `{}`: gentle, so the world still reads as the world. */
export const LENS_DEFAULTS: Readonly<Required<LensSettings>> = Object.freeze({
  blur: 0.004,
  falloff: 1.2,
  vignette: 0.22,
  saturation: 1.06,
  vibrance: 0.22,
  contrast: 1.08,
  splitTone: 0.5,
});

const RANGES: { [K in keyof LensSettings]-?: readonly [number, number] } = {
  blur: [0, 0.03],
  falloff: [0, 20],
  vignette: [0, 1],
  saturation: [0, 3],
  vibrance: [0, 2],
  contrast: [0.5, 2],
  splitTone: [0, 1],
};

/** Settings with defaults filled in, or `undefined` for no lens. Throws RangeError on nonsense. */
export function resolveLens(
  settings: LensSettings | undefined,
): Required<LensSettings> | undefined {
  if (settings === undefined) return undefined;
  const resolved = { ...LENS_DEFAULTS };
  for (const key of Object.keys(RANGES) as (keyof LensSettings)[]) {
    const value = settings[key];
    if (value === undefined) continue;
    const [low, high] = RANGES[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high)
      throw new RangeError(`Lens ${key} must be a number from ${low} to ${high}`);
    resolved[key] = value;
  }
  return resolved;
}

/** Whether a lens changes nothing at a given strength: no blur, no vignette, a neutral grade. */
export function lensIsNeutral(lens: Required<LensSettings>, amount: number): boolean {
  return (
    (amount <= 0 || (lens.blur === 0 && lens.vignette === 0)) &&
    lens.saturation === 1 &&
    lens.vibrance === 0 &&
    lens.contrast === 1 &&
    lens.splitTone === 0
  );
}

/** What one frame's pass needs beyond the settings. */
export interface LensFrame {
  /** The camera the world was drawn with: its inverse projection turns depth into distance. */
  camera: THREE.Camera;
  /** Distance in meters the lens is focused at. */
  focus: number;
  /** 0–1: how far depth of field and the vignette have come in (the grade is always whole). */
  amount: number;
}

const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.5, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D frame;
uniform highp sampler2D depthMap;
uniform mat4 inverseProjection;
// Focus distance (m), largest blur radius (px, already times the amount), falloff, vignette.
uniform vec4 focus;
// Saturation, vibrance, contrast, split tone.
uniform vec4 grade;
out vec4 color;

const int TAPS = 24;
const float GOLDEN_ANGLE = 2.39996323;

float blurAt(ivec2 p, vec2 size) {
  float d = texelFetch(depthMap, p, 0).r;
  // Reversed depth: zero is the cleared sky, infinitely far.
  if (d <= 1e-7) return focus.y;
  vec2 ndc = (vec2(p) + 0.5) / size * 2.0 - 1.0;
  vec4 view = inverseProjection * vec4(ndc, d, 1.0);
  float distance = length(view.xyz / view.w);
  return focus.y * min(1.0, focus.z * abs(1.0 - focus.x / max(distance, 1e-3)));
}

vec3 sampleSquared(vec2 uv) {
  vec3 c = texture(frame, uv).rgb;
  return c * c;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 size = vec2(textureSize(frame, 0));
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / size;
  vec3 c = sampleSquared(uv);
  if (focus.y >= 0.5) {
    float own = blurAt(p, size);
    vec3 sum = c;
    float count = 1.0;
    float ownDepth = texelFetch(depthMap, p, 0).r;
    for (int i = 0; i < TAPS; i++) {
      float radius = sqrt((float(i) + 0.5) / float(TAPS)) * focus.y;
      float angle = float(i) * GOLDEN_ANGLE;
      vec2 offset = vec2(cos(angle), sin(angle)) * radius;
      ivec2 q = clamp(p + ivec2(round(offset)), ivec2(0), ivec2(size) - 1);
      float spread = blurAt(q, size);
      // Reversed depth: a smaller depth is farther away.
      if (texelFetch(depthMap, q, 0).r < ownDepth) spread = min(spread, own * 2.0);
      float reach = smoothstep(radius - 0.5, radius + 0.5, spread);
      sum += mix(sum / count, sampleSquared((gl_FragCoord.xy + offset) / size), reach);
      count += 1.0;
    }
    c = sum / count;
  }
  c = sqrt(max(c, 0.0));
  if (focus.w > 0.0) {
    float aspect = size.x / size.y;
    float r = length((uv - 0.5) * vec2(aspect, 1.0)) / length(vec2(aspect, 1.0) * 0.5);
    c *= 1.0 - focus.w * smoothstep(0.4, 1.15, r);
  }
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float chroma = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(vec3(luma), c, grade.x * (1.0 + grade.y * (1.0 - chroma)));
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), grade.z - 1.0);
  luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c += grade.w * (vec3(0.045, 0.012, -0.04) * smoothstep(0.5, 1.0, luma) +
    vec3(-0.02, 0.0, 0.035) * (1.0 - smoothstep(0.0, 0.5, luma)));
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

/** Where the pass reads and writes, in GL terms: the target's own framebuffer and its size. */
export interface LensSource {
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

/**
 * The pass's GL objects: a program, and textures for the frame's color and depth at one sample a
 * pixel. Built on first use; `dispose` gives them back. One per renderer.
 */
export class LensPass {
  private program: WebGLProgram | null = null;
  private vertexArray: WebGLVertexArrayObject | null = null;
  private locations:
    | {
        inverseProjection: WebGLUniformLocation | null;
        focus: WebGLUniformLocation | null;
        grade: WebGLUniformLocation | null;
      }
    | undefined;
  private framebuffer: WebGLFramebuffer | null = null;
  private colorTexture: WebGLTexture | null = null;
  private depthTexture: WebGLTexture | null = null;
  private width = 0;
  private height = 0;
  private broken = false;

  private readonly onRestored = (): void => this.forget();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    // Every object of a lost context is gone with it: build again on the next frame.
    renderer.domElement.addEventListener?.('webglcontextrestored', this.onRestored);
  }

  /**
   * Run the lens over the frame in `source`, drawing the result back into it. False, with the
   * frame untouched, where the pass cannot be built (it then stays off for this renderer).
   */
  run(source: LensSource, lens: Required<LensSettings>, frame: LensFrame): boolean {
    if (this.broken) return false;
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl.isContextLost()) return false;
    if (this.program === null && !this.build(gl)) {
      this.broken = true;
      return false;
    }
    if (
      (this.framebuffer === null || this.width !== source.width || this.height !== source.height) &&
      !this.allocate(gl, source.width, source.height)
    ) {
      this.broken = true;
      return false;
    }
    const state = renderer.state;
    state.setScissorTest(false);
    // Color and depth at one sample a pixel; a multisampled source resolves on the way.
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, source.framebuffer);
    state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.framebuffer);
    gl.blitFramebuffer(
      0,
      0,
      source.width,
      source.height,
      0,
      0,
      source.width,
      source.height,
      gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
      gl.NEAREST,
    );
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    // Back into the target, as three has it bound: the next draws (after-lens objects) go there.
    // The viewport is three's for the target, which is this size: a blit does not change it.
    state.bindFramebuffer(gl.FRAMEBUFFER, source.framebuffer);
    state.buffers.depth.setTest(false);
    state.buffers.depth.setMask(false);
    state.buffers.stencil.setTest(false);
    state.buffers.color.setMask(true);
    state.setBlending(THREE.NoBlending);
    state.setCullFace(THREE.CullFaceNone);
    state.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    state.useProgram(this.program as WebGLProgram);
    const locations = this.locations;
    const amount = Math.min(1, Math.max(0, frame.amount));
    const camera = frame.camera as THREE.Camera & { projectionMatrixInverse: THREE.Matrix4 };
    gl.uniformMatrix4fv(
      locations?.inverseProjection ?? null,
      false,
      camera.projectionMatrixInverse.elements,
    );
    gl.uniform4f(
      locations?.focus ?? null,
      Math.max(1e-3, frame.focus),
      lens.blur * source.height * amount,
      lens.falloff,
      lens.vignette * amount,
    );
    gl.uniform4f(
      locations?.grade ?? null,
      lens.saturation,
      lens.vibrance,
      lens.contrast,
      lens.splitTone,
    );
    state.bindTexture(gl.TEXTURE_2D, this.colorTexture as WebGLTexture, gl.TEXTURE0);
    state.bindTexture(gl.TEXTURE_2D, this.depthTexture as WebGLTexture, gl.TEXTURE1);
    gl.bindVertexArray(this.vertexArray);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    // Three tracks the active unit: leave unit 0 active, as three expects after binding.
    state.activeTexture(gl.TEXTURE0);
    return true;
  }

  dispose(): void {
    this.renderer.domElement.removeEventListener?.('webglcontextrestored', this.onRestored);
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.release(gl);
    try {
      if (this.program !== null) gl.deleteProgram(this.program);
      if (this.vertexArray !== null) gl.deleteVertexArray(this.vertexArray);
    } catch {
      // A lost context: nothing to release.
    }
    this.program = null;
    this.vertexArray = null;
    this.locations = undefined;
  }

  /** Forget every GL object without deleting it: the context they belonged to was lost. */
  private forget(): void {
    this.program = null;
    this.vertexArray = null;
    this.locations = undefined;
    this.framebuffer = null;
    this.colorTexture = null;
    this.depthTexture = null;
    this.width = 0;
    this.height = 0;
    this.broken = false;
  }

  private build(gl: WebGL2RenderingContext): boolean {
    const program = gl.createProgram();
    const vertexArray = gl.createVertexArray();
    if (program === null || vertexArray === null) return false;
    const shaders: WebGLShader[] = [];
    try {
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, FRAGMENT],
      ] as const) {
        const shader = gl.createShader(type);
        if (shader === null) throw new Error('no shader');
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('no program');
      // Samplers: the frame on unit 0, depth on unit 1.
      this.renderer.state.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program, 'frame'), 0);
      gl.uniform1i(gl.getUniformLocation(program, 'depthMap'), 1);
      this.locations = {
        inverseProjection: gl.getUniformLocation(program, 'inverseProjection'),
        focus: gl.getUniformLocation(program, 'focus'),
        grade: gl.getUniformLocation(program, 'grade'),
      };
      this.program = program;
      this.vertexArray = vertexArray;
      return true;
    } catch {
      gl.deleteProgram(program);
      gl.deleteVertexArray(vertexArray);
      return false;
    } finally {
      for (const shader of shaders) gl.deleteShader(shader);
    }
  }

  private allocate(gl: WebGL2RenderingContext, width: number, height: number): boolean {
    this.release(gl);
    const state = this.renderer.state;
    const framebuffer = gl.createFramebuffer();
    const colorTexture = gl.createTexture();
    const depthTexture = gl.createTexture();
    this.framebuffer = framebuffer;
    this.colorTexture = colorTexture;
    this.depthTexture = depthTexture;
    if (framebuffer === null || colorTexture === null || depthTexture === null) {
      this.release(gl);
      return false;
    }
    const texture = (target: WebGLTexture, format: number, filter: number): void => {
      state.bindTexture(gl.TEXTURE_2D, target);
      gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    // The target's own formats: a blit copies depth only between identical formats.
    texture(colorTexture, gl.RGBA8, gl.LINEAR);
    texture(depthTexture, gl.DEPTH_COMPONENT32F, gl.NEAREST);
    state.unbindTexture();
    const current = this.renderer.getRenderTarget();
    state.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTexture, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTexture, 0);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    // Back to whatever three is drawing into, as three has it.
    this.renderer.setRenderTarget(current);
    if (!complete) {
      this.release(gl);
      return false;
    }
    this.width = width;
    this.height = height;
    return true;
  }

  private release(gl: WebGL2RenderingContext): void {
    try {
      if (this.framebuffer !== null) gl.deleteFramebuffer(this.framebuffer);
      if (this.colorTexture !== null) gl.deleteTexture(this.colorTexture);
      if (this.depthTexture !== null) gl.deleteTexture(this.depthTexture);
    } catch {
      // A lost context: nothing to release.
    }
    this.framebuffer = null;
    this.colorTexture = null;
    this.depthTexture = null;
    this.width = 0;
    this.height = 0;
  }
}
