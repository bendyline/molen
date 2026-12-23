// What the renderer's own full-screen passes share: a program that draws one triangle over the
// whole viewport, and textures to draw into. They run in raw WebGL 2 beside three, inside a frame
// three is drawing, so everything three caches is set through its state (`renderer.state`).
//
// Related: depth-target.ts (the copy to the canvas), lens.ts, frame-effects.ts.

import type * as THREE from 'three';

const VERTEX = `#version 300 es
void main() {
  // One triangle over the whole viewport, from the vertex index alone. Depth 0.5 is inside the
  // clip volume whichever depth range clip control has set.
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.5, 1.0);
}`;

/** A program that runs `fragment` over the viewport, or `undefined` where it does not build. */
export function screenProgram(
  gl: WebGL2RenderingContext,
  fragment: string,
): WebGLProgram | undefined {
  const program = gl.createProgram();
  if (program === null) return undefined;
  const shaders: WebGLShader[] = [];
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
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
    return program;
  } catch {
    gl.deleteProgram(program);
    return undefined;
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

/** Give `texture` storage of `levels` levels (one), clamped at its edges. Leaves it bound to the active unit. */
export function screenTexture(
  renderer: THREE.WebGLRenderer,
  texture: WebGLTexture,
  format: number,
  width: number,
  height: number,
  filter: number,
  levels = 1,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  renderer.state.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : filter,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}
