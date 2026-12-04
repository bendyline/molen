import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { centroidLogDepth } from '../src/three/log-depth';

// three's own logarithmic depth chunks, as this version of three ships them, taken before any test
// rewrites the shared ShaderChunk.
const THREE_CHUNKS = {
  logdepthbuf_pars_vertex: THREE.ShaderChunk.logdepthbuf_pars_vertex,
  logdepthbuf_pars_fragment: THREE.ShaderChunk.logdepthbuf_pars_fragment,
  logdepthbuf_vertex: THREE.ShaderChunk.logdepthbuf_vertex,
  logdepthbuf_fragment: THREE.ShaderChunk.logdepthbuf_fragment,
};

function threeChunks(): typeof THREE_CHUNKS {
  return { ...THREE_CHUNKS };
}

describe('logarithmic depth with a centroid fallback', () => {
  it('keeps pixel-center depth unless it is invalid or far from the centroid one', () => {
    const chunks = threeChunks();
    // three still ships these forms; a three upgrade that changes them must not drop the fix
    // without a failing test.
    expect(chunks.logdepthbuf_pars_vertex).toMatch(/^\s*varying float vFragDepth;/m);
    expect(chunks.logdepthbuf_pars_fragment).toMatch(/^\s*varying float vFragDepth;/m);
    expect(chunks.logdepthbuf_vertex).toContain('vFragDepth = 1.0 + gl_Position.w;');
    expect(chunks.logdepthbuf_fragment).toContain('log2( vFragDepth )');
    centroidLogDepth(chunks);
    for (const chunk of [chunks.logdepthbuf_pars_vertex, chunks.logdepthbuf_pars_fragment]) {
      // The depth every ordinary fragment uses stays at the pixel center: livery markings 2 mm
      // off the skin and gear inside a wing speckled through when it was taken at the centroid.
      expect(chunk).toMatch(/^\s*varying float vFragDepth;/m);
      expect(chunk).not.toContain('centroid varying float vFragDepth;');
      expect(chunk.match(/centroid varying float vFragDepthCentroid;/g)).toHaveLength(1);
      expect(chunk).toMatch(/^\s*varying float vIsPerspective;/m);
    }
    expect(chunks.logdepthbuf_vertex).toMatch(
      /vFragDepth = 1\.0 \+ gl_Position\.w;\s*vFragDepthCentroid = vFragDepth;/,
    );
    // Only the fragment stage chooses; the vertex stage just writes both varyings.
    expect(chunks.logdepthbuf_pars_vertex).not.toContain('logDepthOnePlusW');
    const choose = chunks.logdepthbuf_pars_fragment;
    expect(choose).toContain('float logDepthOnePlusW() {');
    // Center depth below one (past a horizon) and center depth more than 5% of w off the
    // centroid's (a plane edge-on near eye height) both drew a line across the horizon.
    expect(choose).toContain(
      'center > 1.0 && ( inside <= 1.0 || abs( center - inside ) <= 0.05 * ( inside - 1.0 ) )',
    );
    expect(choose).toContain('return inside > 1.0 ? inside : 1e30;');
    // The function reads both varyings, so it must follow their declarations.
    expect(choose.indexOf('logDepthOnePlusW')).toBeGreaterThan(
      choose.indexOf('vFragDepthCentroid;'),
    );
    expect(chunks.logdepthbuf_fragment).toContain('log2( logDepthOnePlusW() )');
    expect(chunks.logdepthbuf_fragment).not.toContain('log2( vFragDepth )');
    const once = { ...chunks };
    centroidLogDepth(chunks);
    expect(chunks).toEqual(once);
  });

  it('rewrites the chunks three compiles from', () => {
    centroidLogDepth();
    expect(THREE.ShaderChunk.logdepthbuf_pars_vertex).toContain(
      'centroid varying float vFragDepthCentroid;',
    );
    expect(THREE.ShaderChunk.logdepthbuf_pars_fragment).toContain('float logDepthOnePlusW() {');
    expect(THREE.ShaderChunk.logdepthbuf_vertex).toContain('vFragDepthCentroid = vFragDepth;');
    expect(THREE.ShaderChunk.logdepthbuf_fragment).toContain('log2( logDepthOnePlusW() )');
  });

  it('changes no chunk when one lacks its expected form, so programs still compile and link', () => {
    const variants = [
      { logdepthbuf_pars_fragment: 'varying highp float vFragDepth;' },
      { logdepthbuf_vertex: 'vFragDepth = gl_Position.w;' },
      { logdepthbuf_fragment: 'gl_FragDepth = log( vFragDepth );' },
    ];
    for (const variant of variants) {
      const chunks = { ...threeChunks(), ...variant };
      const before = { ...chunks };
      centroidLogDepth(chunks);
      expect(chunks).toEqual(before);
    }
  });
});
