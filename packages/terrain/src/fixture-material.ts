import * as THREE from 'three';

/** Painted or galvanized metal; wood and concrete, which hold no shine at all. */
const METAL_ROUGHNESS = 0.5;
const MATT_ROUGHNESS = 0.92;
/** A little: weathered zinc mirrors the sky only dimly. */
const METALNESS = 0.25;

/**
 * The one material of the street's colored boxes: lamp posts, signal arms, hydrants, benches,
 * utility poles, wires. A tile draws all of them at once, so what a box is made of is read from
 * its color: cool greys are galvanized steel, strong colors are paint, and the browns and warm
 * greys between are wood and concrete. WebGPU, which takes no shader text, keeps one finish.
 */
export function createFixtureMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.78 });
  material.name = 'terrain-fixtures';
  material.onBeforeCompile = (shader): void => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float fixtureMost = max(max(diffuseColor.r, diffuseColor.g), max(diffuseColor.b, 0.001));
         float fixtureWarm = (diffuseColor.r - diffuseColor.b) / fixtureMost;
         float fixtureMatt = smoothstep(0.02, 0.08, fixtureWarm) *
           (1.0 - smoothstep(0.68, 0.8, fixtureWarm));
         roughnessFactor = mix(${METAL_ROUGHNESS.toFixed(2)}, ${MATT_ROUGHNESS.toFixed(2)}, fixtureMatt);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
         metalnessFactor = ${METALNESS.toFixed(2)} * (1.0 - smoothstep(0.1, 0.4, abs(fixtureWarm))) *
           (1.0 - fixtureMatt);`,
      );
  };
  material.customProgramCacheKey = (): string => 'terrain-fixtures@1';
  return material;
}
