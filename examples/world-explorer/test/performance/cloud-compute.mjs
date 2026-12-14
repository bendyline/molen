/**
 * Browser experiment, never imported by the viewer. Run with run-style-review.mjs --compute.
 * Both workloads call the shipped WGSL march and use its actual textures and uniforms.
 * Isolate resolution, reconstruction and history from Three submission, post and streaming.
 * This is a stationary pinhole view below the slab. A moving analytic foreground serves as
 * a known depth discontinuity. No claims about a real depth prepass or camera reprojection.
 */
export async function compareCloudCompute() {
  const { r } = window;
  const { device } = r.three.backend;
  const shader = r.scene.getObjectByName('molen:cloud-deck').material.colorNode.functionNode.code;
  if (!shader.includes('fn molenVolume(')) throw Error('Recheck cloud material');
  const uniforms = r.weather.uniforms;
  const width = 960,
    height = 540;
  const data = new Float32Array(23 * 4);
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
  fields.forEach((k, i) => {
    uniforms[k].toArray(data, i * 4);
  });
  const params = device.createBuffer({
    size: data.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const shaderCode =
    shader +
    `
    struct Config { u:array<vec4f,23> }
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
    fn ray(px:vec2f) -> vec4f {
      let q=(px-0.5*fullSize)/540.0;
      let rd=normalize(vec3f(q.x,0.32-q.y,-1.0));
      let ro=vec3f(0.0,1060.0,0.0);
      if(rd.y<=0.0){return vec4f(0);}
      let proxy=ro+rd*((params.u[0].x-ro.y)/rd.y);
      let v=molenVolume(ro,proxy,px,vec2f(1e9,1),cells,samp,shape,samp,detail,
        ${fields.map((_, i) => `params.u[${i}]${i >= 15 && i <= 17 ? '.xyz' : ''}`).join(',')});
      return vec4f(v.rgb*v.a,v.a);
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
    @compute @workgroup_size(8,8) fn reduced(@builtin(global_invocation_id) id:vec3u) {
      if(any(id.xy>=vec2u(fullSize*0.5))){return;}
      let px=vec2f(id.xy)*2.0+1.0;
      var v=vec4f(-1);
      if(!roof(px)){
        v=ray(px+params.u[22].zw);
        let old=textureLoad(history,id.xy,0);
        if(params.u[22].y>0.0 && old.a>=0.0){v=mix(v,old,0.35);}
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
  const small = await kernel('reduced', [0, 1, 2, 3, 4, 6, 7], 2);
  const resolve = await kernel('resolveCloud', [0, 1, 2, 3, 4, 5, 6], 1);
  const submit = (half, i, x, valid) => {
    const offset = i === 0 ? -0.35 : 0.35;
    data.set([x, +valid, offset, offset], 22 * 4);
    device.queue.writeBuffer(params, 0, data);
    const encoder = device.createCommandEncoder();
    if (half) {
      small(encoder, i);
      resolve(encoder, 1 - i);
    } else direct(encoder, i);
    device.queue.submit([encoder.finish()]);
  };
  const measure = async (half) => {
    const start = performance.now();
    for (let i = 0; i < 12; i++) submit(half, i % 2, 0, i > 0);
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
  // A new run starts with invalid history (same reset for a cut, rebase or weather edit).
  const capture = async (half, x) => {
    submit(half, 0, 0, false);
    submit(half, 1, x, true);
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
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas
      .getContext('2d')
      .putImageData(
        new ImageData(new Uint8ClampedArray(buffer.getMappedRange()), width, height),
        0,
        0,
      );
    buffer.unmap();
    buffer.destroy();
    return canvas.toDataURL().split(',')[1];
  };
  const full = await capture(false, 110),
    half = await capture(true, 110);
  for (const resource of [params, output, ...targets]) resource.destroy();
  return { times, full, half };
}
