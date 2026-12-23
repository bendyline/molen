import { FrameAdmissionQueue } from '@bendyline/molen-client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { earthResourceReport } from '../src/client/resource-report';

describe('Earth resource census', () => {
  it('distinguishes shared CPU storage from separate uploads and counts hidden levels once', () => {
    const scene = new THREE.Scene();
    const geometry = new THREE.BufferGeometry();
    const data = new Float32Array(18);
    geometry.setAttribute('position', new THREE.BufferAttribute(data.subarray(0, 9), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(data.subarray(9), 3));
    geometry.setIndex([0, 1, 2]);
    const map = new THREE.DataTexture(new Uint8Array(32), 4, 2);
    const material = new THREE.MeshBasicMaterial({ map });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'worldgen:buildings:1';
    mesh.visible = false;
    scene.add(mesh);
    const second = new THREE.InstancedMesh(geometry, material, 2);
    scene.add(second);
    const admission = new FrameAdmissionQueue();
    const release = admission.reserve(400);
    const sample = (materialLayerBytes?: number) =>
      earthResourceReport({
        renderer: { scene, admission, uploadRelease: { active: true, bytes: 4 } },
        canvas: { width: 16, height: 12 },
        materialLayerBytes,
      });
    expect(sample()).toMatchObject({
      allocations: {
        cpuBuffers: 3,
        uploads: 4,
        textures: 1,
        uploadsUnder16KiB: 4,
        uploadsOver1MiB: 0,
      },
      cpuBufferBytes: 206,
      gpuBufferBytes: 206,
      textureBytes: 32,
      owners: {
        buildings: { cpuBufferBytes: 78, gpuBufferBytes: 78, textureBytes: 32 },
        other: { cpuBufferBytes: 128, gpuBufferBytes: 128, textureBytes: 0 },
      },
      drawingBufferBytes: 1536,
      reservedBytes: 400,
      peakInFlightBytes: 400,
      peakInFlightByLabel: { 'host:reserved': 400 },
      releasedUploadBytes: 4,
    });
    // Texture arrays that shaders bind for themselves: the host says what they take.
    expect(sample(1000)).toMatchObject({
      textureBytes: 1032,
      owners: { buildings: { textureBytes: 1032 } },
    });
    scene.remove(second);
    release();
    expect(sample()).toMatchObject({ cpuBufferBytes: 78, reservedBytes: 0, peakDetailBytes: 400 });
    scene.remove(mesh);
    expect(sample()).toMatchObject({ cpuBufferBytes: 0, gpuBufferBytes: 0, textureBytes: 0 });
    admission.dispose();
    second.dispose();
    geometry.dispose();
    material.dispose();
    map.dispose();
  });
});
