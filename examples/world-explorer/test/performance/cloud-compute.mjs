/**
 * Browser experiment, never imported by the viewer. Run with run-style-review.mjs --compute.
 * Both workloads call the shipped WGSL march and use its actual textures and uniforms.
 * Isolate resolution, reconstruction and history from Three submission, post and streaming.
 *
 * A pinhole camera below the slab flies through the 'side' view while a screen-space roof
 * slides across it as a known depth discontinuity. The reduced pass marches a quarter of the
 * rays with alternating sub-pixel offsets and blends history reprojected to where the cloud
 * base stood in the previous frame (a plane: no real depth prepass), rejecting history that
 * left the screen or lay under the roof. Two flights: cruise (250 m/s, turning 20°/s) and a
 * pan (60°/s, standing). Errors are measured against a 16-sample full-resolution reference at
 * the final pose, over the whole sky and over cloud edges, where the march's speckle shows.
 */
export async function compareCloudCompute() {
  const { r } = window;
  const { device } = r.three.backend;
  const call = r.scene.getObjectByName('molen:cloud-deck').material.colorNode;
  const shader = call.functionNode.code;
  if (!shader.includes('fn molenVolume(')) throw Error('Recheck cloud material');
  // The march's own includes (its display-space fog blend), in the order three emits them.
  const includes = (call.functionNode.includes ?? []).map((node) => node.code).join('\n');
  const uniforms = r.weather.uniforms;
  const width = 960,
    height = 540;
  const fields = [
    'slab',
    'map',
    'body',
    'column',
    'displace',
    'round',
    'waves',
    'anvil',
    'scatter',
    'lighting',
    'billow',
    'volumeMarch',
    'detail',
    'march',
    'sun',
    'sunColor',
    'ambientTop',
    'ambientBottom',
    'phase',
    'fog',
    'fogColor',
    'haze',
  ];
  // u[22] roof x, history valid, sub-pixel offset; u[23] camera (x, y, z, yaw);
  // u[24] the previous frame's camera; u[25].x history weight.
  const SLOTS = 26;
  const data = new Float32Array(SLOTS * 4);
  fields.forEach((k, i) => {
    uniforms[k].toArray(data, i * 4);
  });
  const params = device.createBuffer({
    size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  // The march blends its haze for a presented frame (mode 0 is radiance): this experiment
  // applies its own simple display transform below, so it asks for radiance.
  const display = shader.includes('display:vec2f') ? ',vec2f(0.0,1.0)' : '';
  const shaderCode = `${shader}
    ${includes}
    struct Config { u:array<vec4f,${SLOTS}> }
    @group(0) @binding(0) var<uniform> params:Config;
    @group(0) @binding(1) var cells:texture_2d<f32>;
    @group(0) @binding(2) var shape:texture_3d<f32>;
    @group(0) @binding(3) var detail:texture_3d<f32>;
    @group(0) @binding(4) var samp:sampler;
    @group(0) @binding(5) var result:texture_storage_2d<rgba8unorm,write>;
    @group(0) @binding(6) var history:texture_2d<f32>;
    @group(0) @binding(7) var current:texture_storage_2d<rgba16float,write>;
    const fullSize = vec2f(960,540);
    // 80 m roof in front of the layer. Its edge moves independently of the sky.
    fn roof(px:vec2f) -> bool {
      let x=abs(px.x-480.0-params.u[22].x);
      return x<185.0 && px.y>210.0+x*0.53;
    }
    fn yawed(v:vec3f, yaw:f32) -> vec3f {
      let c=cos(yaw);
      let s=sin(yaw);
      return vec3f(c*v.x+s*v.z, v.y, -s*v.x+c*v.z);
    }
    fn direction(px:vec2f, yaw:f32) -> vec3f {
      let q=(px-0.5*fullSize)/540.0;
      return yawed(normalize(vec3f(q.x,0.32-q.y,-1.0)), yaw);
    }
    // Where a world direction from a camera lands on its screen (pixels); far off when behind.
    fn pixelOf(d:vec3f, yaw:f32) -> vec2f {
      let l=yawed(d,-yaw);
      if(l.z>-1e-4){return vec2f(-1e5);}
      return vec2f(l.x/(-l.z), 0.32-l.y/(-l.z))*540.0+0.5*fullSize;
    }
    fn ray(px:vec2f) -> vec4f {
      let camera=params.u[23];
      let rd=direction(px,camera.w);
      let ro=camera.xyz;
      if(rd.y<=0.0){return vec4f(0);}
      let proxy=ro+rd*((params.u[0].x-ro.y)/rd.y);
      let v=molenVolume(ro,proxy,px,vec2f(1e9,1),cells,samp,shape,samp,detail,
        ${fields.map((_, i) => `params.u[${i}]${i >= 15 && i <= 17 ? '.xyz' : ''}`).join(',')}${display});
      return vec4f(v.rgb*v.a,v.a);
    }
    // The previous frame's reduced image where this pixel's cloud base stood then. Negative
    // alpha: no usable history (off screen, under the roof, or below the horizon).
    fn reprojected(px:vec2f) -> vec4f {
      let camera=params.u[23];
      let before=params.u[24];
      let rd=direction(px,camera.w);
      if(rd.y<=0.0){return vec4f(-1);}
      let base=camera.xyz+rd*((params.u[0].x-camera.y)/rd.y);
      let uv=pixelOf(normalize(base-before.xyz),before.w)*0.5-0.5;
      let size=fullSize*0.5;
      if(any(uv<vec2f(-0.5)) || any(uv>size-0.5)){return vec4f(-1);}
      var v=vec4f(0);
      var weight=0.0;
      for(var i=0;i<4;i++){
        let corner=vec2f(f32(i%2),f32(i/2));
        let coord=clamp(vec2i(floor(uv)+corner),vec2i(0),vec2i(size)-1);
        let sample=textureLoad(history,coord,0);
        if(sample.a<0.0){return vec4f(-1);}
        let w=1.0-abs(fract(uv)-corner);
        v+=w.x*w.y*sample;
        weight+=w.x*w.y;
      }
      return v/max(weight,1e-6);
    }
    fn display(v:vec4f,px:vec2f)->vec4f {
      if(roof(px)){return vec4f(0.18,0.24,0.28,1);}
      let sky=mix(vec3f(0.13,0.27,0.48),vec3f(0.49,0.65,0.79),px.y/540.0);
      return vec4f(sqrt(clamp(sky*(1.0-v.a)+v.rgb,vec3f(0),vec3f(1))),1.0);
    }
    @compute @workgroup_size(8,8) fn direct(@builtin(global_invocation_id) id:vec3u) {
      if(any(id.xy>=vec2u(fullSize))){return;}
      let px=vec2f(id.xy)+0.5;
      var v=vec4f(0);
      if(!roof(px)){v=ray(px);}
      textureStore(result,id.xy,display(v,px));
    }
    @compute @workgroup_size(8,8) fn reference(@builtin(global_invocation_id) id:vec3u) {
      if(any(id.xy>=vec2u(fullSize))){return;}
      let px=vec2f(id.xy)+0.5;
      var v=vec4f(0);
      if(!roof(px)){
        for(var j=0;j<16;j++){v+=ray(px+(vec2f(f32(j%4),f32(j/4))+0.5)/4.0-0.5);}
        v/=16.0;
      }
      textureStore(result,id.xy,display(v,px));
    }
    @compute @workgroup_size(8,8) fn reduced(@builtin(global_invocation_id) id:vec3u) {
      if(any(id.xy>=vec2u(fullSize*0.5))){return;}
      let px=vec2f(id.xy)*2.0+1.0;
      var v=vec4f(-1);
      if(!roof(px)){
        v=ray(px+params.u[22].zw);
        if(params.u[22].y>0.0){
          let old=reprojected(px);
          if(old.a>=0.0){v=mix(v,old,params.u[25].x);}
        }
      }
      textureStore(current,id.xy,v);
    }
    @compute @workgroup_size(8,8) fn resolveCloud(@builtin(global_invocation_id) id:vec3u) {
      if(any(id.xy>=vec2u(fullSize))){return;}
      let px=vec2f(id.xy)+0.5;
      let uv=px*0.5-0.5;
      var v=vec4f(0);
      var weight=0.0;
      if(!roof(px)){
        for(var i=0;i<4;i++){
          let corner=vec2f(f32(i%2),f32(i/2));
          let coord=clamp(vec2i(floor(uv)+corner),vec2i(0),vec2i(fullSize*0.5)-1);
          let sample=textureLoad(history,coord,0);
          if(sample.a<0.0){continue;}
          let w=1.0-abs(fract(uv)-corner);
          v+=w.x*w.y*sample;
          weight+=w.x*w.y;
        }
        if(weight>0.0){v/=weight;}else{v=ray(px);}
      }
      textureStore(result,id.xy,display(v,px));
    }
  `;
  const module = device.createShaderModule({ code: shaderCode });
  const { messages } = await module.getCompilationInfo();
  for (const m of messages) if (m.type === 'error') throw Error(`${m.message} line ${m.lineNum}`);
  const view = (name) => r.three.backend.get(r.cloudTextures[name]).texture.createView();
  const sampler = device.createSampler({
    addressModeU: 'repeat',
    addressModeV: 'repeat',
    addressModeW: 'repeat',
    minFilter: 'linear',
    magFilter: 'linear',
    mipmapFilter: 'nearest',
  });
  const output = device.createTexture({
    size: [width, height],
    format: 'rgba8unorm',
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC,
  });
  const targets = [0, 1].map(() =>
    device.createTexture({
      size: [width / 2, height / 2],
      format: 'rgba16float',
      usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
    }),
  );
  const bindings = [
    { buffer: params },
    view('cells'),
    view('shape'),
    view('detail'),
    sampler,
    output.createView(),
  ];
  async function kernel(entryPoint, ids, scale) {
    const pipeline = await device.createComputePipelineAsync({
      layout: 'auto',
      compute: { module, entryPoint },
    });
    const groups = [0, 1].map((i) => {
      const all = [...bindings, targets[i].createView(), targets[1 - i].createView()];
      return device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: ids.map((binding) => ({ binding, resource: all[binding] })),
      });
    });
    return (encoder, i) => {
      const pass = encoder.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, groups[i]);
      pass.dispatchWorkgroups(Math.ceil(width / scale / 8), Math.ceil(height / scale / 8));
      pass.end();
    };
  }
  const direct = await kernel('direct', [0, 1, 2, 3, 4, 5], 1);
  const reference = await kernel('reference', [0, 1, 2, 3, 4, 5], 1);
  const small = await kernel('reduced', [0, 1, 2, 3, 4, 6, 7], 2);
  const resolve = await kernel('resolveCloud', [0, 1, 2, 3, 4, 5, 6], 1);

  // A flight at 60 frames a second: forward speed in m/s and turn rate in degrees a second.
  const FRAME = 1 / 60;
  const flights = { cruise: { speed: 250, turn: 20 }, pan: { speed: 0, turn: 60 } };
  const poseAt = (flight, frame) => {
    const yaw = (-flight.turn * Math.PI * frame * FRAME) / 180;
    // Forward is -z turned by the yaw; integrate the arc exactly enough at these rates.
    let x = 0,
      z = 0;
    for (let f = 0; f < frame; f++) {
      const a = (-flight.turn * Math.PI * f * FRAME) / 180;
      x += -Math.sin(a) * flight.speed * FRAME;
      z += -Math.cos(a) * flight.speed * FRAME;
    }
    return [x, 1060, z, yaw];
  };
  const ROOF_STEP = 110 / 24;
  const submit = (kind, i, frame, flight, valid, weight = 0.35) => {
    const offset = i === 0 ? -0.35 : 0.35;
    data.set([frame * ROOF_STEP, +valid, offset, offset], 22 * 4);
    data.set(poseAt(flight, frame), 23 * 4);
    data.set(poseAt(flight, Math.max(0, frame - 1)), 24 * 4);
    data.set([weight, 0, 0, 0], 25 * 4);
    device.queue.writeBuffer(params, 0, data);
    const encoder = device.createCommandEncoder();
    if (kind === 'half') {
      small(encoder, i);
      resolve(encoder, 1 - i);
    } else (kind === 'reference' ? reference : direct)(encoder, i);
    device.queue.submit([encoder.finish()]);
  };
  // Twelve frames of a cruise, timed to queue completion.
  const measure = async (half) => {
    const start = performance.now();
    for (let i = 0; i < 12; i++) submit(half ? 'half' : 'full', i % 2, i, flights.cruise, i > 0);
    await device.queue.onSubmittedWorkDone();
    return (performance.now() - start) / 12;
  };
  await measure(false);
  await measure(true);
  const times = { full: [], half: [] };
  for (let cycle = 0; cycle < 6; cycle++)
    for (const half of cycle % 2 ? [true, false] : [false, true]) {
      times[half ? 'half' : 'full'].push(await measure(half));
    }

  const readOutput = async () => {
    const buffer = device.createBuffer({
      size: width * height * 4,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture: output }, { buffer, bytesPerRow: width * 4 }, [
      width,
      height,
    ]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const pixels = new Uint8ClampedArray(buffer.getMappedRange().slice(0));
    buffer.unmap();
    buffer.destroy();
    return pixels;
  };
  const png = (pixels) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').putImageData(new ImageData(pixels, width, height), 0, 0);
    return canvas.toDataURL().split(',')[1];
  };
  // One flight of `frames` frames ending at the same pose for every method. A new run starts
  // with invalid history (the same reset as a cut, rebase or weather edit).
  const FRAMES = 24;
  const finish = async (kind, flight, history = true, weight = 0.35) => {
    if (kind === 'half')
      for (let f = 0; f <= FRAMES; f++) submit(kind, f % 2, f, flight, history && f > 0, weight);
    else submit(kind, FRAMES % 2, FRAMES, flight, false);
    return readOutput();
  };
  // Errors in 8-bit display levels against the reference, over the sky outside the roof and
  // over cloud edges: pixels of cloud with clear sky within two pixels.
  const sky = (y) => {
    const t = y / 540;
    return [0.13 + (0.49 - 0.13) * t, 0.27 + (0.65 - 0.27) * t, 0.48 + (0.79 - 0.48) * t].map(
      (c) => Math.sqrt(c) * 255,
    );
  };
  const regions = (ref) => {
    const roofX = FRAMES * ROOF_STEP;
    const cloudy = new Uint8Array(width * height);
    const open = new Uint8Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const px = x + 0.5,
          py = y + 0.5;
        const dx = Math.abs(px - 480 - roofX);
        if (dx < 185 && py > 210 + dx * 0.53) continue;
        const i = y * width + x;
        open[i] = 1;
        const s = sky(py);
        const d = Math.abs(ref[i * 4] - s[0]) + Math.abs(ref[i * 4 + 1] - s[1]);
        if (d > 12) cloudy[i] = 1;
      }
    const edge = new Uint8Array(width * height);
    for (let y = 2; y < height - 2; y++)
      for (let x = 2; x < width - 2; x++) {
        const i = y * width + x;
        if (!cloudy[i]) continue;
        let clear = false;
        for (let v = -2; v <= 2 && !clear; v++)
          for (let u = -2; u <= 2; u++) {
            const j = (y + v) * width + x + u;
            if (open[j] && !cloudy[j]) clear = true;
          }
        if (clear) edge[i] = 1;
      }
    return { open, edge };
  };
  const error = (image, ref, mask) => {
    let total = 0,
      count = 0,
      over = 0;
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      const d =
        (Math.abs(image[i * 4] - ref[i * 4]) +
          Math.abs(image[i * 4 + 1] - ref[i * 4 + 1]) +
          Math.abs(image[i * 4 + 2] - ref[i * 4 + 2])) /
        3;
      total += d;
      count++;
      if (d > 8) over++;
    }
    return { mean: total / count, over8: over / count, pixels: count };
  };
  const quality = {};
  const images = {};
  for (const [name, flight] of Object.entries(flights)) {
    const ref = await finish('reference', flight);
    const { open, edge } = regions(ref);
    const methods = {
      full: await finish('full', flight),
      halfFresh: await finish('half', flight, false),
      half: await finish('half', flight, true, 0.35),
      halfSteady: await finish('half', flight, true, 0.7),
    };
    quality[name] = Object.fromEntries(
      Object.entries(methods).map(([method, image]) => [
        method,
        { sky: error(image, ref, open), edges: error(image, ref, edge) },
      ]),
    );
    if (name === 'cruise') {
      images.reference = png(ref);
      images.full = png(methods.full);
      images.half = png(methods.half);
    }
  }
  for (const resource of [params, output, ...targets]) resource.destroy();
  return { times, quality, ...images };
}
