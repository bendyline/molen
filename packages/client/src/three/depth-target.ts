// A frame target with a floating-point depth buffer, for WebGL contexts whose canvas has none.
//
// Reversed depth needs a float depth buffer to keep its precision at range (canvas-depth.ts), and
// a page cannot ask for one on the canvas: Direct3D, OpenGL and Vulkan on desktop GPUs give 24-bit
// fixed point. A framebuffer of the page's own can have one. So the frame is drawn into this
// target, with 32-bit float depth and the same multisampling the canvas would have had, and its
// color is copied to the canvas when the frame ends.
//
// What it replaces there is logarithmic depth, where every fragment writes its own depth. The GPU
// then cannot reject a hidden fragment before shading it: low over downtown Bellevue at High, a
// frame took 9.4 to 10.0 ms of GPU time with it and 6.1 to 7.5 ms drawn into this target
// (2026-11-27, NVIDIA, Direct3D 11, two pairs of runs turn about). It also needed its depth taken
// at a pixel's centroid on some edges (log-depth.ts), and left polygon offset without effect.
//
// The target is three's as far as three knows: a render target whose framebuffer the caller
// supplies (`setRenderTargetFramebuffer`, as WebXR layers do), marked as an output target so that
// materials tone-map and encode color into it exactly as they do into the canvas. Programs built
// for the canvas are the ones drawn with, so warm-ups compiled between frames still count. Three
// resolves nothing itself: several renders (the sky, then the world over it) add up in the
// multisampled buffers, and `present` resolves them once. A render target three manages would
// resolve after every render and discard its samples, losing the sky under the world.
//
// The copy to the canvas goes through three's state cache where three caches (framebuffers,
// program, textures, masks and tests), so three's next draw finds the state it believes in.
//
// What it costs: the frame's buffers a second time (the canvas keeps its own, unused: about
// 45 MB more at 1440 x 900 with four samples), a resolve and a copy each frame, and one thing
// three does differently for any render target: line widths are not scaled by the pixel ratio
// (`getTargetPixelRatio`), so on a platform that draws wide lines at all, a line is one device
// pixel wide here.
//
// Screen effects (frame-effects.ts) and the camera lens (lens.ts) run inside the target between the
// world and `present`, which is why a canvas that has float depth of its own still draws through
// one while either is on. Effects with nothing drawn after them write the canvas themselves.
//
// A lost context takes every object of the target with it, the copy's program and vertex array
// too: a restored context has none of them, and one from before is refused (INVALID_OPERATION).
// So a restore forgets them all and `begin` builds them again. Kept across a restore, the copy
// drew nothing, and its draw ran with whatever program and vertex array three had bound last: the
// canvas stayed empty while the world went on drawing into the target, but for one triangle of
// the last sprite drawn, showing the frame in miniature (an iPad's World, December 2026).
//
// Related: renderer.ts (`createWebGlRenderer` decides, `Renderer.render` begins and presents),
// canvas-depth.ts (which canvases need this), frame-effects.ts, lens.ts, docs-src/guide/terrain.md.

import * as THREE from 'three';
import type { FrameEffectSettings, FrameEffects } from './frame-effects';
import { screenProgram, screenTexture } from './gl-pass';
import type { LensFrame, LensPass, LensSettings } from './lens';

// Texel for texel: the frame is already tone-mapped and encoded. Alpha is written as 1: materials
// that write coverage as alpha (alpha to coverage) would otherwise leave the canvas translucent.
const COPY_FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D frame;
out vec4 color;
void main() {
  color = vec4(texelFetch(frame, ivec2(gl_FragCoord.xy), 0).rgb, 1.0);
}`;

/** The samples asked for when the frame is antialiased, as three asks of its own targets. */
const SAMPLES = 4;

const size = new THREE.Vector2();

/** A render target three treats as the screen; see the file comment. */
type OutputTarget = THREE.WebGLRenderTarget & { isXRRenderTarget?: boolean };

/** Three r184–r186: how WebXR hands three a framebuffer it did not make (untyped upstream). */
type ExternalFramebuffers = THREE.WebGLRenderer & {
  setRenderTargetFramebuffer(target: THREE.WebGLRenderTarget, framebuffer: WebGLFramebuffer): void;
};

export class FloatDepthTarget {
  private sampleCount = 0;
  private readonly target: OutputTarget;
  /** The copy's program and vertex array: null after a restore, until `begin` builds them. */
  private program: WebGLProgram | null;
  private vertexArray: WebGLVertexArrayObject | null;
  /** What the frame is drawn into: multisampled renderbuffers, or the color texture itself. */
  private framebuffer: WebGLFramebuffer | null = null;
  private colorBuffer: WebGLRenderbuffer | null = null;
  private depthBuffer: WebGLRenderbuffer | null = null;
  /** The frame's color at one sample a pixel, which the copy reads. */
  private colorTexture: WebGLTexture | null = null;
  /** Where the samples resolve to; undefined when the frame is drawn into the texture directly. */
  private resolveFramebuffer: WebGLFramebuffer | null = null;
  private width = 0;
  private height = 0;
  private drawing = false;
  private disposed = false;
  private readonly onRestored = (): void => {
    // Every object of the lost context is gone with it: forget them and build again.
    this.program = null;
    this.vertexArray = null;
    this.framebuffer = null;
    this.colorBuffer = null;
    this.depthBuffer = null;
    this.colorTexture = null;
    this.resolveFramebuffer = null;
    this.width = 0;
    this.height = 0;
  };

  /**
   * A target for `renderer`'s frames, or `undefined` where the context cannot build one (the
   * caller then draws with logarithmic depth). `antialias` asks for multisampled buffers.
   */
  static create(renderer: THREE.WebGLRenderer, antialias: boolean): FloatDepthTarget | undefined {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.renderbufferStorageMultisample !== 'function') return undefined;
    try {
      const program = screenProgram(gl, COPY_FRAGMENT);
      const vertexArray = gl.createVertexArray();
      if (program === undefined || vertexArray === null) return undefined;
      const most = Number(gl.getParameter(gl.MAX_SAMPLES)) || 0;
      const target = new FloatDepthTarget(renderer, program, vertexArray);
      renderer.getDrawingBufferSize(size);
      // Multisampled as asked, or failing that without: either has the depth buffer.
      for (const samples of antialias && most > 1 ? [Math.min(SAMPLES, most), 0] : [0]) {
        target.sampleCount = samples;
        if (target.allocate(Math.max(1, size.x), Math.max(1, size.y))) return target;
      }
      target.dispose();
    } catch {
      // A lost context, or a context that is not WebGL 2: no target.
    }
    return undefined;
  }

  private constructor(
    private readonly renderer: THREE.WebGLRenderer,
    program: WebGLProgram,
    vertexArray: WebGLVertexArrayObject,
  ) {
    this.program = program;
    this.vertexArray = vertexArray;
    // Three allocates nothing for it: the framebuffer is supplied in `allocate`.
    this.target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false });
    this.target.texture.name = 'molen:float-depth-frame';
    this.target.isXRRenderTarget = true;
    renderer.domElement.addEventListener?.('webglcontextrestored', this.onRestored);
  }

  /** Samples per pixel of the buffers the frame is drawn into; 0 without antialiasing. */
  get samples(): number {
    return this.sampleCount;
  }

  /**
   * Make the target what three draws into, at the canvas's drawing size. False when it cannot be
   * (a lost context): the frame then goes to the canvas as before, and `present` does nothing.
   */
  begin(): boolean {
    if (this.disposed) return false;
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    this.drawing = false;
    if (gl.isContextLost()) return false;
    if (!this.buildCopy(gl)) return false;
    renderer.getDrawingBufferSize(size);
    const width = Math.max(1, size.x);
    const height = Math.max(1, size.y);
    if (
      (this.framebuffer === null || width !== this.width || height !== this.height) &&
      !this.allocate(width, height)
    )
      return false;
    // Materials encode for the target's color space: the canvas's, as a host may have set it.
    this.target.texture.colorSpace = renderer.outputColorSpace;
    renderer.setRenderTarget(this.target);
    this.drawing = true;
    return true;
  }

  /**
   * Resolve the frame and copy it to the canvas, which is three's render target again after.
   * False when no frame was begun, and nothing was drawn.
   */
  present(): boolean {
    const program = this.program;
    const vertexArray = this.vertexArray;
    if (!this.drawing || program === null || vertexArray === null) return false;
    this.drawing = false;
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const state = renderer.state;
    if (this.colorTexture === null) this.buildResolve(gl);
    const colorTexture = this.colorTexture;
    if (colorTexture === null) return false;
    // A blit is cut by the scissor box like any draw.
    state.setScissorTest(false);
    if (this.resolveFramebuffer !== null) {
      state.bindFramebuffer(gl.READ_FRAMEBUFFER, this.framebuffer);
      state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.resolveFramebuffer);
      gl.blitFramebuffer(
        0,
        0,
        this.width,
        this.height,
        0,
        0,
        this.width,
        this.height,
        gl.COLOR_BUFFER_BIT,
        gl.NEAREST,
      );
      // The samples are spent: a tiling GPU need not write them back to memory.
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      // As three leaves them after a resolve of its own, so its cache and the context agree.
      state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
    }
    // The canvas, with its viewport: through three, which then knows where it is drawing.
    renderer.setRenderTarget(null);
    state.setScissorTest(false);
    state.buffers.depth.setTest(false);
    state.buffers.depth.setMask(false);
    state.buffers.stencil.setTest(false);
    state.buffers.color.setMask(true);
    state.setBlending(THREE.NoBlending);
    state.setCullFace(THREE.CullFaceNone);
    state.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    state.useProgram(program);
    state.bindTexture(gl.TEXTURE_2D, colorTexture, gl.TEXTURE0);
    gl.bindVertexArray(vertexArray);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Three keeps the default vertex array bound between its renders.
    gl.bindVertexArray(null);
    return true;
  }

  /**
   * Run screen effects over the frame drawn so far (frame-effects.ts). With `toCanvas` they write
   * the finished frame to the canvas, and there is nothing left to present; otherwise back into the
   * target, for what is drawn after. False when no frame is being drawn or they cannot run; the
   * frame is then as it was.
   */
  applyEffects(
    effects: FrameEffects,
    settings: FrameEffectSettings,
    camera: THREE.Camera,
    toCanvas: boolean,
  ): boolean {
    if (!this.drawing || this.framebuffer === null) return false;
    const source = { framebuffer: this.framebuffer, width: this.width, height: this.height };
    if (!effects.run(source, settings, camera, toCanvas)) return false;
    if (toCanvas) {
      this.drawing = false;
      this.releaseResolve(this.renderer.getContext() as WebGL2RenderingContext);
    }
    return true;
  }

  /**
   * Run the camera lens over the frame drawn so far (lens.ts), leaving its depth as the world
   * wrote it for whatever is drawn after. False when no frame is being drawn or the pass cannot
   * run; the frame is then as it was.
   */
  applyLens(pass: LensPass, lens: Required<LensSettings>, frame: LensFrame): boolean {
    if (!this.drawing || this.framebuffer === null) return false;
    return pass.run(
      { framebuffer: this.framebuffer, width: this.width, height: this.height },
      lens,
      frame,
    );
  }

  /** Leave a frame that will not be presented: three draws into the canvas again. */
  cancel(): void {
    if (!this.drawing) return;
    this.drawing = false;
    if (this.renderer.getRenderTarget() === this.target) this.renderer.setRenderTarget(null);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.drawing = false;
    const renderer = this.renderer;
    renderer.domElement.removeEventListener?.('webglcontextrestored', this.onRestored);
    if (renderer.getRenderTarget() === this.target) renderer.setRenderTarget(null);
    this.release();
    try {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (this.program !== null) gl.deleteProgram(this.program);
      if (this.vertexArray !== null) gl.deleteVertexArray(this.vertexArray);
    } catch {
      // A lost context: nothing to release.
    }
    this.program = null;
    this.vertexArray = null;
    this.target.dispose();
  }

  /**
   * The copy's program and vertex array, built again after a restore. False, with neither kept,
   * where the context will not build them: the frame then goes to the canvas.
   */
  private buildCopy(gl: WebGL2RenderingContext): boolean {
    if (this.program !== null && this.vertexArray !== null) return true;
    const program = screenProgram(gl, COPY_FRAGMENT);
    const vertexArray = program === undefined ? null : gl.createVertexArray();
    if (program === undefined || vertexArray === null) {
      if (program !== undefined) gl.deleteProgram(program);
      return false;
    }
    this.program = program;
    this.vertexArray = vertexArray;
    return true;
  }

  /** Build the buffers at a size. False, with nothing kept, where the context refuses them. */
  private allocate(width: number, height: number): boolean {
    this.release();
    const renderer = this.renderer;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const state = renderer.state;
    const framebuffer = gl.createFramebuffer();
    const depthBuffer = gl.createRenderbuffer();
    this.framebuffer = framebuffer;
    this.depthBuffer = depthBuffer;
    if (framebuffer === null || depthBuffer === null) {
      this.release();
      return false;
    }
    const samples = this.sampleCount;
    const storage = (buffer: WebGLRenderbuffer, format: number): void => {
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      if (samples > 0)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, width, height);
      else gl.renderbufferStorage(gl.RENDERBUFFER, format, width, height);
    };
    storage(depthBuffer, gl.DEPTH_COMPONENT32F);
    if (samples > 0) {
      const colorBuffer = gl.createRenderbuffer();
      this.colorBuffer = colorBuffer;
      if (colorBuffer === null) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, null);
        this.release();
        return false;
      }
      // The format of what it resolves into: a resolve cannot convert between formats.
      storage(colorBuffer, gl.RGBA8);
      state.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.RENDERBUFFER,
        colorBuffer,
      );
    } else if (!this.buildColor(gl, framebuffer, width, height)) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      this.release();
      return false;
    }
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    // Back to whatever three is drawing into, as three has it.
    const current = renderer.getRenderTarget();
    renderer.setRenderTarget(current === this.target ? null : current);
    if (!complete) {
      this.release();
      return false;
    }
    this.width = width;
    this.height = height;
    this.target.setSize(width, height);
    (renderer as ExternalFramebuffers).setRenderTargetFramebuffer(this.target, framebuffer);
    return true;
  }

  /** A texture of the frame's color, attached to `framebuffer`, which stays bound. */
  private buildColor(
    gl: WebGL2RenderingContext,
    framebuffer: WebGLFramebuffer,
    width: number,
    height: number,
  ): boolean {
    const texture = gl.createTexture();
    if (texture === null) return false;
    this.colorTexture = texture;
    screenTexture(this.renderer, texture, gl.RGBA8, width, height, gl.NEAREST);
    this.renderer.state.unbindTexture();
    this.renderer.state.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return true;
  }

  /**
   * What multisampled frames are resolved into to be copied. Built by the first frame presented
   * from here: effects that write the canvas themselves resolve into a texture of their own.
   */
  private buildResolve(gl: WebGL2RenderingContext): void {
    this.resolveFramebuffer = gl.createFramebuffer();
    if (
      this.resolveFramebuffer === null ||
      !this.buildColor(gl, this.resolveFramebuffer, this.width, this.height) ||
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE
    )
      this.releaseResolve(gl);
  }

  /** Give back what only `present` needs; without samples the frame is drawn into that itself. */
  private releaseResolve(gl: WebGL2RenderingContext): void {
    if (this.sampleCount === 0) return;
    if (this.resolveFramebuffer !== null) gl.deleteFramebuffer(this.resolveFramebuffer);
    if (this.colorTexture !== null) gl.deleteTexture(this.colorTexture);
    this.resolveFramebuffer = null;
    this.colorTexture = null;
  }

  private release(): void {
    try {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (this.framebuffer !== null) gl.deleteFramebuffer(this.framebuffer);
      if (this.resolveFramebuffer !== null) gl.deleteFramebuffer(this.resolveFramebuffer);
      if (this.colorBuffer !== null) gl.deleteRenderbuffer(this.colorBuffer);
      if (this.depthBuffer !== null) gl.deleteRenderbuffer(this.depthBuffer);
      if (this.colorTexture !== null) gl.deleteTexture(this.colorTexture);
    } catch {
      // A lost context: nothing to release.
    }
    this.framebuffer = null;
    this.resolveFramebuffer = null;
    this.colorBuffer = null;
    this.depthBuffer = null;
    this.colorTexture = null;
    this.width = 0;
    this.height = 0;
  }
}
