//! The engine: what the scene stream built, held on the GPU, and the frame drawn from it.

use std::borrow::Cow;
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};
use std::num::NonZeroU64;

use bytemuck::{Pod, Zeroable};
use glam::{DMat4, Mat4, Vec3, Vec4};
use wgpu::util::DeviceExt;

use crate::protocol::{
    self, Attribute, Command, ComponentType, Draw, Environment, MaterialParams, ProtocolError, camera_flag,
    material_flag, mesh_flag, semantic,
};
use crate::shader::{self, define};

/// Depth runs from 1 at the near plane to 0 far away, in a float buffer: even precision over the
/// tens of kilometers an Earth view spans.
const DEPTH_FORMAT: wgpu::TextureFormat = wgpu::TextureFormat::Depth32Float;
/// The shader location of the first instance matrix column.
const INSTANCE_LOCATION: u32 = 4;
/// The vertex buffer slot of the per-instance data, after the four attribute slots.
const INSTANCE_SLOT: u32 = semantic::COUNT as u32;

/// Hashes a resource id. Ids are small integers a host hands out in order, so one multiplication
/// spreads them as well as a general hash would, at a fraction of the cost per draw.
#[derive(Default, Clone, Copy)]
struct IdHasher(u64);

impl Hasher for IdHasher {
    fn finish(&self) -> u64 {
        self.0
    }

    fn write(&mut self, bytes: &[u8]) {
        for byte in bytes {
            self.0 = self.0.rotate_left(8) ^ *byte as u64;
        }
    }

    fn write_u32(&mut self, value: u32) {
        self.0 = (value as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    }
}

type IdMap<T> = HashMap<u32, T, BuildHasherDefault<IdHasher>>;

/// A draw with no pipeline: its material or geometry is missing.
const NO_PIPELINE: u32 = u32::MAX;

/// The picture the engine draws into.
#[derive(Debug, Clone, Copy)]
pub struct TargetConfig {
    /// A format without sRGB encoding: the shader encodes, so that fog mixes in display space as
    /// three.js mixes it.
    pub format: wgpu::TextureFormat,
    pub width: u32,
    pub height: u32,
    /// 1, or 4 for multisampling.
    pub sample_count: u32,
}

/// What [`Engine::apply`] found in a stream.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Applied {
    pub commands: u32,
    /// `Commit` commands: states the host declared complete.
    pub commits: u32,
}

/// What one frame drew.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct FrameStats {
    pub draws: u32,
    pub triangles: u64,
    /// Meshes the camera cannot see, left out.
    pub culled: u32,
    /// Pipelines compiled so far, over the engine's life.
    pub pipelines: u32,
}

#[repr(C)]
#[derive(Clone, Copy, Pod, Zeroable)]
struct Globals {
    view_proj: [f32; 16],
    view: [f32; 16],
    camera_position: [f32; 4],
    sun_direction: [f32; 4],
    sun_color: [f32; 4],
    sky_color: [f32; 4],
    ground_color: [f32; 4],
    ambient_color: [f32; 4],
    fog_color: [f32; 4],
    fog: [f32; 4],
    output: [f32; 4],
}

#[repr(C)]
#[derive(Clone, Copy, Pod, Zeroable)]
struct MaterialUniform {
    color: [f32; 4],
    emissive: [f32; 4],
    surface: [f32; 4],
    flags: [u32; 4],
}

/// How an attribute's bytes reach the GPU: as sent, widened to four components, or as floats.
#[derive(Clone, Copy)]
struct AttributeLayout {
    component: ComponentType,
    components: u8,
    normalized: bool,
    format: wgpu::VertexFormat,
    /// Bytes per vertex on the GPU.
    stride: u64,
}

impl AttributeLayout {
    fn new(component: ComponentType, components: u8, normalized: bool) -> Self {
        use ComponentType::*;
        use wgpu::VertexFormat as F;
        let (format, stride) = match (component, normalized, components) {
            (F32, _, 1) => (F::Float32, 4),
            (F32, _, 2) => (F::Float32x2, 8),
            (F32, _, 3) => (F::Float32x3, 12),
            (F32, _, _) => (F::Float32x4, 16),
            // Normalized integers stay packed. WebGPU has no three-component packed formats, and
            // a stride must be a multiple of 4, so 8-bit data always takes four components.
            (U8, true, _) => (F::Unorm8x4, 4),
            (I8, true, _) => (F::Snorm8x4, 4),
            (U16, true, 1 | 2) => (F::Unorm16x2, 4),
            (U16, true, _) => (F::Unorm16x4, 8),
            (I16, true, 1 | 2) => (F::Snorm16x2, 4),
            (I16, true, _) => (F::Snorm16x4, 8),
            // Integers read as their own values become floats, as three.js hands them to a shader.
            (_, false, 1) => (F::Float32, 4),
            (_, false, 2) => (F::Float32x2, 8),
            (_, false, 3) => (F::Float32x3, 12),
            (_, false, _) => (F::Float32x4, 16),
        };
        Self { component, components, normalized, format, stride }
    }

    /// Bytes per vertex as sent.
    fn source_stride(&self) -> usize {
        self.components as usize * self.component.bytes()
    }

    /// Whole vertices of source bytes, as the GPU stores them.
    fn convert<'a>(&self, source: &'a [u8]) -> Cow<'a, [u8]> {
        let from = self.source_stride();
        if from as u64 == self.stride && (self.component == ComponentType::F32 || self.normalized) {
            return Cow::Borrowed(source);
        }
        let vertices = source.len() / from;
        let mut out = vec![0u8; vertices * self.stride as usize];
        let width = self.component.bytes();
        if self.component != ComponentType::F32 && !self.normalized {
            for (vertex, target) in source.chunks_exact(from).zip(out.chunks_exact_mut(self.stride as usize)) {
                for (component, slot) in vertex.chunks_exact(width).zip(target.as_chunks_mut::<4>().0) {
                    let value = match self.component {
                        ComponentType::U8 => component[0] as f32,
                        ComponentType::I8 => component[0] as i8 as f32,
                        ComponentType::U16 => u16::from_le_bytes([component[0], component[1]]) as f32,
                        ComponentType::I16 => i16::from_le_bytes([component[0], component[1]]) as f32,
                        ComponentType::F32 => unreachable!(),
                    };
                    *slot = value.to_le_bytes();
                }
            }
            return Cow::Owned(out);
        }
        // Widened: the added components are zero, but a fourth is one, so a three-component color
        // is opaque. A shader that reads fewer components than the format has ignores the rest.
        let to = self.stride as usize / width;
        for (vertex, target) in source.chunks_exact(from).zip(out.chunks_exact_mut(self.stride as usize)) {
            target[..from].copy_from_slice(vertex);
            if self.components < 4 && to == 4 && self.component != ComponentType::F32 {
                let one: &[u8] = match self.component {
                    ComponentType::U8 => &[0xff],
                    ComponentType::I8 => &[0x7f],
                    ComponentType::U16 => &[0xff, 0xff],
                    _ => &[0xff, 0x7f],
                };
                target[3 * width..].copy_from_slice(one);
            }
        }
        Cow::Owned(out)
    }
}

struct AttributeBuffer {
    layout: AttributeLayout,
    buffer: wgpu::Buffer,
}

struct Geometry {
    vertex_count: u32,
    index_count: u32,
    index: Option<(wgpu::Buffer, wgpu::IndexFormat)>,
    attributes: [Option<AttributeBuffer>; semantic::COUNT],
    /// Center and radius, in the geometry's own space.
    sphere: Option<[f32; 4]>,
    /// Changes whenever this id's vertex layout may have: a pipeline is chosen per layout.
    generation: u32,
}

struct Texture {
    view: wgpu::TextureView,
    sampler: wgpu::Sampler,
}

struct Material {
    params: MaterialParams,
    buffer: wgpu::Buffer,
    bind_group: wgpu::BindGroup,
    /// Changes whenever this id's flags do: culling, blending and depth are pipeline state.
    generation: u32,
}

struct Instances {
    buffer: wgpu::Buffer,
    count: u32,
    has_color: bool,
}

struct Mesh {
    geometry: u32,
    flags: u32,
    render_order: i32,
    matrix: Mat4,
    draws: Vec<Draw>,
    /// This mesh's place in the draw uniform buffer.
    slot: u32,
    instances: Option<Instances>,
    /// The pipeline of each draw, as last resolved.
    pipelines: Vec<DrawPipeline>,
}

/// The pipeline one draw of a mesh uses, and what it was chosen for.
#[derive(Clone, Copy)]
struct DrawPipeline {
    geometry: u32,
    material: u32,
    instancing: u8,
    pipeline: u32,
}

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum Blend {
    Opaque,
    Alpha,
    Additive,
}

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum Cull {
    None,
    Back,
    Front,
}

#[derive(Clone, PartialEq, Eq, Hash)]
struct PipelineKey {
    defines: u32,
    formats: [Option<wgpu::VertexFormat>; semantic::COUNT],
    cull: Cull,
    blend: Blend,
    depth_write: bool,
    depth_test: bool,
}

/// One model matrix per mesh, in a uniform buffer bound with a dynamic offset.
struct DrawSlots {
    buffer: wgpu::Buffer,
    bind_group: wgpu::BindGroup,
    /// Bytes from one slot to the next: the device's uniform offset alignment.
    stride: u64,
    capacity: u32,
    next: u32,
    free: Vec<u32>,
}

impl DrawSlots {
    fn new(device: &wgpu::Device, layout: &wgpu::BindGroupLayout, capacity: u32) -> Self {
        let stride = (device.limits().min_uniform_buffer_offset_alignment as u64).max(64);
        let (buffer, bind_group) = Self::allocate(device, layout, stride, capacity);
        Self { buffer, bind_group, stride, capacity, next: 0, free: Vec::new() }
    }

    fn allocate(
        device: &wgpu::Device,
        layout: &wgpu::BindGroupLayout,
        stride: u64,
        capacity: u32,
    ) -> (wgpu::Buffer, wgpu::BindGroup) {
        let buffer = device.create_buffer(&wgpu::BufferDescriptor {
            label: Some("molen draw uniforms"),
            size: stride * capacity as u64,
            usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        let bind_group = device.create_bind_group(&wgpu::BindGroupDescriptor {
            label: Some("molen draw"),
            layout,
            entries: &[wgpu::BindGroupEntry {
                binding: 0,
                resource: wgpu::BindingResource::Buffer(wgpu::BufferBinding {
                    buffer: &buffer,
                    offset: 0,
                    size: NonZeroU64::new(64),
                }),
            }],
        });
        (buffer, bind_group)
    }

    /// A slot for a new mesh. `true` when the buffer grew, and every matrix must be written again.
    fn take(&mut self, device: &wgpu::Device, layout: &wgpu::BindGroupLayout) -> (u32, bool) {
        if let Some(slot) = self.free.pop() {
            return (slot, false);
        }
        let slot = self.next;
        self.next += 1;
        if slot < self.capacity {
            return (slot, false);
        }
        self.capacity *= 2;
        (self.buffer, self.bind_group) = Self::allocate(device, layout, self.stride, self.capacity);
        (slot, true)
    }

    fn write(&self, queue: &wgpu::Queue, slot: u32, matrix: &Mat4) {
        queue.write_buffer(&self.buffer, slot as u64 * self.stride, bytemuck::cast_slice(&matrix.to_cols_array()));
    }
}

/// The camera as the stream last gave it.
#[derive(Clone, Copy)]
struct Camera {
    view: DMat4,
    projection: DMat4,
    flags: u32,
}

/// A retained scene and the wgpu resources that draw it.
pub struct Engine {
    device: wgpu::Device,
    queue: wgpu::Queue,
    target: TargetConfig,
    viewport: Option<(u32, u32)>,
    color: Option<wgpu::TextureView>,
    depth: wgpu::TextureView,

    globals_buffer: wgpu::Buffer,
    globals_bind_group: wgpu::BindGroup,
    material_layout: wgpu::BindGroupLayout,
    draw_layout: wgpu::BindGroupLayout,
    pipeline_layout: wgpu::PipelineLayout,
    modules: HashMap<u32, wgpu::ShaderModule>,
    pipelines: Vec<wgpu::RenderPipeline>,
    pipeline_index: HashMap<PipelineKey, u32>,
    /// Handed to each geometry and material as it changes; 0 means "missing".
    next_generation: u32,
    /// Whether some mesh may need its pipelines chosen again.
    stale: bool,
    white: Texture,
    /// One identity matrix, the instance data of a mesh drawn once.
    slots: DrawSlots,

    geometries: IdMap<Geometry>,
    textures: IdMap<Texture>,
    materials: IdMap<Material>,
    meshes: IdMap<Mesh>,
    camera: Camera,
    environment: Environment,
}

impl Engine {
    pub fn new(device: wgpu::Device, queue: wgpu::Queue, target: TargetConfig) -> Self {
        let uniform = |dynamic: bool, size: u64| wgpu::BindingType::Buffer {
            ty: wgpu::BufferBindingType::Uniform,
            has_dynamic_offset: dynamic,
            min_binding_size: NonZeroU64::new(size),
        };
        let stages = wgpu::ShaderStages::VERTEX_FRAGMENT;
        let globals_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: Some("molen globals"),
            entries: &[wgpu::BindGroupLayoutEntry {
                binding: 0,
                visibility: stages,
                ty: uniform(false, size_of::<Globals>() as u64),
                count: None,
            }],
        });
        let material_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: Some("molen material"),
            entries: &[
                wgpu::BindGroupLayoutEntry {
                    binding: 0,
                    visibility: stages,
                    ty: uniform(false, size_of::<MaterialUniform>() as u64),
                    count: None,
                },
                wgpu::BindGroupLayoutEntry {
                    binding: 1,
                    visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Texture {
                        sample_type: wgpu::TextureSampleType::Float { filterable: true },
                        view_dimension: wgpu::TextureViewDimension::D2,
                        multisampled: false,
                    },
                    count: None,
                },
                wgpu::BindGroupLayoutEntry {
                    binding: 2,
                    visibility: wgpu::ShaderStages::FRAGMENT,
                    ty: wgpu::BindingType::Sampler(wgpu::SamplerBindingType::Filtering),
                    count: None,
                },
            ],
        });
        let draw_layout = device.create_bind_group_layout(&wgpu::BindGroupLayoutDescriptor {
            label: Some("molen draw"),
            entries: &[wgpu::BindGroupLayoutEntry {
                binding: 0,
                visibility: wgpu::ShaderStages::VERTEX,
                ty: uniform(true, 64),
                count: None,
            }],
        });
        let pipeline_layout = device.create_pipeline_layout(&wgpu::PipelineLayoutDescriptor {
            label: Some("molen mesh"),
            bind_group_layouts: &[Some(&globals_layout), Some(&material_layout), Some(&draw_layout)],
            immediate_size: 0,
        });
        let globals_buffer = device.create_buffer(&wgpu::BufferDescriptor {
            label: Some("molen globals"),
            size: size_of::<Globals>() as u64,
            usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST,
            mapped_at_creation: false,
        });
        let globals_bind_group = device.create_bind_group(&wgpu::BindGroupDescriptor {
            label: Some("molen globals"),
            layout: &globals_layout,
            entries: &[wgpu::BindGroupEntry { binding: 0, resource: globals_buffer.as_entire_binding() }],
        });
        let white = create_texture(&device, &queue, 1, 1, false, [0, 0], false, false, false, &[0xff; 4]);
        let slots = DrawSlots::new(&device, &draw_layout, 256);
        let (color, depth) = create_targets(&device, &target);
        Self {
            device,
            queue,
            target,
            viewport: None,
            color,
            depth,
            globals_buffer,
            globals_bind_group,
            material_layout,
            draw_layout,
            pipeline_layout,
            modules: HashMap::new(),
            pipelines: Vec::new(),
            pipeline_index: HashMap::new(),
            next_generation: 1,
            stale: false,
            white,
            slots,
            geometries: IdMap::default(),
            textures: IdMap::default(),
            materials: IdMap::default(),
            meshes: IdMap::default(),
            camera: Camera { view: DMat4::IDENTITY, projection: DMat4::IDENTITY, flags: 0 },
            environment: Environment::default(),
        }
    }

    pub fn device(&self) -> &wgpu::Device {
        &self.device
    }

    pub fn queue(&self) -> &wgpu::Queue {
        &self.queue
    }

    /// The size the stream last asked for, if it has.
    pub fn viewport(&self) -> Option<(u32, u32)> {
        self.viewport
    }

    /// The size of the picture drawn into.
    pub fn size(&self) -> (u32, u32) {
        (self.target.width, self.target.height)
    }

    /// Draw into a picture of another size from now on.
    pub fn resize(&mut self, width: u32, height: u32) {
        let (width, height) = (width.max(1), height.max(1));
        if (width, height) == (self.target.width, self.target.height) {
            return;
        }
        self.target.width = width;
        self.target.height = height;
        (self.color, self.depth) = create_targets(&self.device, &self.target);
    }

    /// Take in a run of whole commands. A malformed command stops the run there: what came before
    /// it stays applied.
    pub fn apply(&mut self, stream: &[u8]) -> Result<Applied, ProtocolError> {
        let mut applied = Applied::default();
        for command in protocol::commands(stream) {
            applied.commands += 1;
            match command? {
                Command::Hello { version } => {
                    if version != protocol::VERSION {
                        return Err(ProtocolError::new(format!(
                            "stream version {version}, engine version {}",
                            protocol::VERSION
                        )));
                    }
                }
                Command::Commit { .. } => applied.commits += 1,
                Command::Viewport { width, height, .. } => self.viewport = Some((width.max(1), height.max(1))),
                Command::Geometry { id, vertex_count, index_count, index_bytes, sphere, attributes, indices } => {
                    let geometry =
                        self.create_geometry(vertex_count, index_count, index_bytes, sphere, &attributes, indices);
                    self.geometries.insert(id, geometry);
                    self.stale = true;
                }
                Command::GeometryUpdate { id, semantic, byte_offset, bytes } => {
                    self.update_geometry(id, semantic, byte_offset, bytes)?;
                }
                Command::GeometryDispose { id } => {
                    self.geometries.remove(&id);
                    self.stale = true;
                }
                Command::Texture { id, width, height, srgb, wrap, mag_linear, min_linear, mipmaps, bytes } => {
                    let texture = create_texture(
                        &self.device,
                        &self.queue,
                        width,
                        height,
                        srgb,
                        wrap,
                        mag_linear,
                        min_linear,
                        mipmaps,
                        bytes,
                    );
                    self.textures.insert(id, texture);
                    self.rebind_materials(id);
                }
                Command::TextureDispose { id } => {
                    self.textures.remove(&id);
                    self.rebind_materials(id);
                }
                Command::Material(params) => self.set_material(params),
                Command::MaterialDispose { id } => {
                    self.materials.remove(&id);
                    self.stale = true;
                }
                Command::Mesh { id, geometry, flags, render_order, matrix, draws } => {
                    self.set_mesh(id, geometry, flags, render_order, Mat4::from_cols_array(&matrix), draws);
                }
                Command::MeshTransforms(transforms) => {
                    for (id, matrix) in transforms {
                        if let Some(mesh) = self.meshes.get_mut(&id) {
                            mesh.matrix = Mat4::from_cols_array(&matrix);
                            self.slots.write(&self.queue, mesh.slot, &mesh.matrix);
                        }
                    }
                }
                Command::MeshFlags(flags) => {
                    for (id, value) in flags {
                        if let Some(mesh) = self.meshes.get_mut(&id) {
                            mesh.flags = value;
                        }
                    }
                }
                Command::MeshDispose { id } => {
                    if let Some(mesh) = self.meshes.remove(&id) {
                        self.slots.free.push(mesh.slot);
                    }
                }
                Command::Instances { mesh, count, matrices, colors } => {
                    self.set_instances(mesh, count, matrices, colors)
                }
                Command::Camera { view, projection, flags } => {
                    self.camera = Camera {
                        view: DMat4::from_cols_array(&view),
                        projection: DMat4::from_cols_array(&projection),
                        flags,
                    };
                }
                Command::Environment(environment) => self.environment = environment,
            }
        }
        Ok(applied)
    }

    /// A number no geometry or material has carried before.
    fn generation(&mut self) -> u32 {
        self.stale = true;
        self.next_generation = self.next_generation.wrapping_add(1).max(1);
        self.next_generation
    }

    fn create_geometry(
        &mut self,
        vertex_count: u32,
        index_count: u32,
        index_bytes: u8,
        sphere: Option<[f32; 4]>,
        attributes: &[Attribute<'_>],
        indices: &[u8],
    ) -> Geometry {
        let mut slots: [Option<AttributeBuffer>; semantic::COUNT] = [None, None, None, None];
        for attribute in attributes {
            // An attribute this engine has no use for yet is not an error: a newer host may send more.
            let Some(slot) = slots.get_mut(attribute.semantic as usize) else { continue };
            let layout = AttributeLayout::new(attribute.component, attribute.components, attribute.normalized);
            let buffer = self.device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
                label: Some("molen vertices"),
                contents: &layout.convert(attribute.bytes),
                usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST,
            });
            *slot = Some(AttributeBuffer { layout, buffer });
        }
        let index = (index_bytes != 0 && index_count > 0).then(|| {
            // A buffer's size is a multiple of 4; an odd count of 16-bit indices is padded.
            let mut contents = Cow::Borrowed(indices);
            if contents.len() % 4 != 0 {
                contents.to_mut().resize((indices.len() + 3) & !3, 0);
            }
            let buffer = self.device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
                label: Some("molen indices"),
                contents: &contents,
                usage: wgpu::BufferUsages::INDEX | wgpu::BufferUsages::COPY_DST,
            });
            (buffer, if index_bytes == 2 { wgpu::IndexFormat::Uint16 } else { wgpu::IndexFormat::Uint32 })
        });
        Geometry { vertex_count, index_count, index, attributes: slots, sphere, generation: self.generation() }
    }

    fn update_geometry(&mut self, id: u32, target: u8, byte_offset: u32, bytes: &[u8]) -> Result<(), ProtocolError> {
        let Some(geometry) = self.geometries.get(&id) else { return Ok(()) };
        if target == semantic::INDEX {
            let Some((buffer, _)) = &geometry.index else { return Ok(()) };
            if byte_offset as u64 + bytes.len() as u64 > buffer.size() || !byte_offset.is_multiple_of(4) {
                return Err(ProtocolError::new("an index update falls outside the index it updates"));
            }
            let mut contents = Cow::Borrowed(bytes);
            if contents.len() % 4 != 0 {
                contents.to_mut().resize((bytes.len() + 3) & !3, 0);
            }
            self.queue.write_buffer(buffer, byte_offset as u64, &contents);
            return Ok(());
        }
        let Some(Some(attribute)) = geometry.attributes.get(target as usize) else { return Ok(()) };
        let from = attribute.layout.source_stride();
        if !(byte_offset as usize).is_multiple_of(from) || !bytes.len().is_multiple_of(from) {
            return Err(ProtocolError::new("an attribute update must cover whole vertices"));
        }
        let offset = (byte_offset as usize / from) as u64 * attribute.layout.stride;
        let contents = attribute.layout.convert(bytes);
        if offset + contents.len() as u64 > attribute.buffer.size() {
            return Err(ProtocolError::new("an attribute update falls outside the attribute it updates"));
        }
        self.queue.write_buffer(&attribute.buffer, offset, &contents);
        Ok(())
    }

    fn material_bind_group(&self, buffer: &wgpu::Buffer, map: u32) -> wgpu::BindGroup {
        let texture = self.textures.get(&map).unwrap_or(&self.white);
        self.device.create_bind_group(&wgpu::BindGroupDescriptor {
            label: Some("molen material"),
            layout: &self.material_layout,
            entries: &[
                wgpu::BindGroupEntry { binding: 0, resource: buffer.as_entire_binding() },
                wgpu::BindGroupEntry { binding: 1, resource: wgpu::BindingResource::TextureView(&texture.view) },
                wgpu::BindGroupEntry { binding: 2, resource: wgpu::BindingResource::Sampler(&texture.sampler) },
            ],
        })
    }

    fn set_material(&mut self, params: MaterialParams) {
        let uniform = MaterialUniform {
            color: params.color,
            emissive: [params.emissive[0], params.emissive[1], params.emissive[2], 0.0],
            surface: [params.roughness, params.metalness, params.alpha_test, params.kind as f32],
            flags: [params.flags, 0, 0, 0],
        };
        if let Some(material) = self.materials.get(&params.id) {
            self.queue.write_buffer(&material.buffer, 0, bytemuck::bytes_of(&uniform));
            let rebind = material.params.map != params.map;
            let generation =
                if material.params.flags != params.flags { self.generation() } else { material.generation };
            let material = self.materials.get_mut(&params.id).unwrap();
            material.params = params;
            material.generation = generation;
            if rebind {
                let bind_group = self.material_bind_group(&self.materials[&params.id].buffer, params.map);
                self.materials.get_mut(&params.id).unwrap().bind_group = bind_group;
            }
            return;
        }
        let buffer = self.device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("molen material"),
            contents: bytemuck::bytes_of(&uniform),
            usage: wgpu::BufferUsages::UNIFORM | wgpu::BufferUsages::COPY_DST,
        });
        let bind_group = self.material_bind_group(&buffer, params.map);
        let generation = self.generation();
        self.materials.insert(params.id, Material { params, buffer, bind_group, generation });
    }

    /// Point every material that samples `texture` at what that id holds now.
    fn rebind_materials(&mut self, texture: u32) {
        let ids: Vec<u32> =
            self.materials.iter().filter(|(_, material)| material.params.map == texture).map(|(id, _)| *id).collect();
        for id in ids {
            let bind_group = self.material_bind_group(&self.materials[&id].buffer, texture);
            self.materials.get_mut(&id).unwrap().bind_group = bind_group;
        }
    }

    fn set_mesh(&mut self, id: u32, geometry: u32, flags: u32, render_order: i32, matrix: Mat4, draws: Vec<Draw>) {
        if let Some(mesh) = self.meshes.get_mut(&id) {
            mesh.geometry = geometry;
            mesh.flags = flags;
            mesh.render_order = render_order;
            mesh.matrix = matrix;
            mesh.draws = draws;
            mesh.pipelines.clear();
            self.stale = true;
            self.slots.write(&self.queue, mesh.slot, &matrix);
            return;
        }
        let (slot, grew) = self.slots.take(&self.device, &self.draw_layout);
        self.stale = true;
        self.meshes.insert(
            id,
            Mesh { geometry, flags, render_order, matrix, draws, slot, instances: None, pipelines: Vec::new() },
        );
        if grew {
            for mesh in self.meshes.values() {
                self.slots.write(&self.queue, mesh.slot, &mesh.matrix);
            }
        } else {
            self.slots.write(&self.queue, slot, &matrix);
        }
    }

    fn set_instances(&mut self, id: u32, count: u32, matrices: &[u8], colors: Option<&[u8]>) {
        let Some(mesh) = self.meshes.get_mut(&id) else { return };
        // Instancing, and instance colors, are part of a draw's pipeline.
        self.stale = true;
        if count == 0 {
            mesh.instances = None;
            return;
        }
        // Matrix and color of one instance sit together: one buffer, one slot.
        let contents: Cow<'_, [u8]> = match colors {
            None => Cow::Borrowed(matrices),
            Some(colors) => {
                let mut out = Vec::with_capacity(count as usize * 76);
                for (matrix, color) in matrices.as_chunks::<64>().0.iter().zip(colors.as_chunks::<12>().0) {
                    out.extend_from_slice(matrix);
                    out.extend_from_slice(color);
                }
                Cow::Owned(out)
            }
        };
        let has_color = colors.is_some();
        match &mesh.instances {
            // Moving instances are rewritten in place.
            Some(existing) if existing.has_color == has_color && existing.buffer.size() == contents.len() as u64 => {
                self.queue.write_buffer(&existing.buffer, 0, &contents);
            }
            _ => {
                let buffer = self.device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
                    label: Some("molen instances"),
                    contents: &contents,
                    usage: wgpu::BufferUsages::VERTEX | wgpu::BufferUsages::COPY_DST,
                });
                mesh.instances = Some(Instances { buffer, count, has_color });
            }
        }
    }

    /// The projection with depth 1 at the near plane and 0 far away, whatever convention it came in.
    fn reversed_projection(&self) -> DMat4 {
        let mut rows = self.camera.projection.transpose().to_cols_array_2d();
        let w = rows[3];
        if self.camera.flags & camera_flag::DEPTH_ZERO_TO_ONE == 0 {
            // -1..1 to 0..1: z' = (z + w) / 2.
            for (z, w) in rows[2].iter_mut().zip(w) {
                *z = (*z + w) * 0.5;
            }
        }
        if self.camera.flags & camera_flag::REVERSED_DEPTH == 0 {
            // z' = w - z.
            for (z, w) in rows[2].iter_mut().zip(w) {
                *z = w - *z;
            }
        }
        DMat4::from_cols_array_2d(&rows).transpose()
    }

    fn pipeline_key(geometry: &Geometry, material: &MaterialParams, instances: Option<&Instances>) -> PipelineKey {
        let mut defines = 0;
        let mut formats = [None; semantic::COUNT];
        for (index, attribute) in geometry.attributes.iter().enumerate() {
            if let Some(attribute) = attribute {
                formats[index] = Some(attribute.layout.format);
                defines |= match index as u8 {
                    semantic::NORMAL => define::HAS_NORMAL,
                    semantic::UV => define::HAS_UV,
                    semantic::COLOR => define::HAS_COLOR,
                    _ => 0,
                };
            }
        }
        if let Some(instances) = instances {
            defines |= define::INSTANCED;
            if instances.has_color {
                defines |= define::INSTANCE_COLOR;
            }
        }
        let flags = material.flags;
        PipelineKey {
            defines,
            formats,
            cull: if flags & material_flag::DOUBLE_SIDED != 0 {
                Cull::None
            } else if flags & material_flag::BACK_SIDE != 0 {
                Cull::Front
            } else {
                Cull::Back
            },
            blend: if flags & material_flag::TRANSPARENT == 0 {
                Blend::Opaque
            } else if flags & material_flag::ADDITIVE != 0 {
                Blend::Additive
            } else {
                Blend::Alpha
            },
            depth_write: flags & material_flag::DEPTH_WRITE != 0,
            depth_test: flags & material_flag::DEPTH_TEST != 0,
        }
    }

    /// The pipeline for a key, compiled on first use.
    fn pipeline_for(&mut self, key: &PipelineKey) -> u32 {
        if let Some(index) = self.pipeline_index.get(key) {
            return *index;
        }
        let module = self.modules.entry(key.defines).or_insert_with(|| {
            self.device.create_shader_module(wgpu::ShaderModuleDescriptor {
                label: Some("molen mesh"),
                source: wgpu::ShaderSource::Wgsl(Cow::Owned(shader::preprocess(shader::MESH, key.defines))),
            })
        });
        let attributes: Vec<[wgpu::VertexAttribute; 1]> = key
            .formats
            .iter()
            .enumerate()
            .map(|(location, format)| {
                [wgpu::VertexAttribute {
                    format: format.unwrap_or(wgpu::VertexFormat::Float32),
                    offset: 0,
                    shader_location: location as u32,
                }]
            })
            .collect();
        let instance_attributes: Vec<wgpu::VertexAttribute> = (0..5)
            .map(|column| wgpu::VertexAttribute {
                format: if column < 4 { wgpu::VertexFormat::Float32x4 } else { wgpu::VertexFormat::Float32x3 },
                offset: column * 16,
                shader_location: INSTANCE_LOCATION + column as u32,
            })
            .collect();
        let instanced = key.defines & define::INSTANCED != 0;
        let instance_color = key.defines & define::INSTANCE_COLOR != 0;
        let mut buffers: Vec<Option<wgpu::VertexBufferLayout<'_>>> = key
            .formats
            .iter()
            .zip(&attributes)
            .map(|(format, attributes)| {
                format.map(|format| wgpu::VertexBufferLayout {
                    array_stride: format.size(),
                    step_mode: wgpu::VertexStepMode::Vertex,
                    attributes,
                })
            })
            .collect();
        if instanced {
            buffers.push(Some(wgpu::VertexBufferLayout {
                array_stride: if instance_color { 76 } else { 64 },
                step_mode: wgpu::VertexStepMode::Instance,
                attributes: &instance_attributes[..if instance_color { 5 } else { 4 }],
            }));
        }
        let blend = match key.blend {
            Blend::Opaque => None,
            Blend::Alpha => Some(wgpu::BlendState {
                color: wgpu::BlendComponent {
                    src_factor: wgpu::BlendFactor::SrcAlpha,
                    dst_factor: wgpu::BlendFactor::OneMinusSrcAlpha,
                    operation: wgpu::BlendOperation::Add,
                },
                alpha: wgpu::BlendComponent {
                    src_factor: wgpu::BlendFactor::One,
                    dst_factor: wgpu::BlendFactor::OneMinusSrcAlpha,
                    operation: wgpu::BlendOperation::Add,
                },
            }),
            Blend::Additive => Some(wgpu::BlendState {
                color: wgpu::BlendComponent {
                    src_factor: wgpu::BlendFactor::SrcAlpha,
                    dst_factor: wgpu::BlendFactor::One,
                    operation: wgpu::BlendOperation::Add,
                },
                alpha: wgpu::BlendComponent {
                    src_factor: wgpu::BlendFactor::One,
                    dst_factor: wgpu::BlendFactor::One,
                    operation: wgpu::BlendOperation::Add,
                },
            }),
        };
        let pipeline = self.device.create_render_pipeline(&wgpu::RenderPipelineDescriptor {
            label: Some("molen mesh"),
            layout: Some(&self.pipeline_layout),
            vertex: wgpu::VertexState {
                module,
                entry_point: Some("vertex"),
                compilation_options: Default::default(),
                buffers: &buffers,
            },
            primitive: wgpu::PrimitiveState {
                topology: wgpu::PrimitiveTopology::TriangleList,
                front_face: wgpu::FrontFace::Ccw,
                cull_mode: match key.cull {
                    Cull::None => None,
                    Cull::Back => Some(wgpu::Face::Back),
                    Cull::Front => Some(wgpu::Face::Front),
                },
                ..Default::default()
            },
            depth_stencil: Some(wgpu::DepthStencilState {
                format: DEPTH_FORMAT,
                depth_write_enabled: Some(key.depth_write),
                depth_compare: Some(if key.depth_test {
                    wgpu::CompareFunction::GreaterEqual
                } else {
                    wgpu::CompareFunction::Always
                }),
                stencil: Default::default(),
                bias: Default::default(),
            }),
            multisample: wgpu::MultisampleState {
                count: self.target.sample_count,
                mask: !0,
                alpha_to_coverage_enabled: false,
            },
            fragment: Some(wgpu::FragmentState {
                module,
                entry_point: Some("fragment"),
                compilation_options: Default::default(),
                targets: &[Some(wgpu::ColorTargetState {
                    format: self.target.format,
                    blend,
                    write_mask: wgpu::ColorWrites::ALL,
                })],
            }),
            multiview_mask: None,
            cache: None,
        });
        let index = self.pipelines.len() as u32;
        self.pipelines.push(pipeline);
        self.pipeline_index.insert(key.clone(), index);
        index
    }

    /// Choose a pipeline for every draw whose geometry, material or instancing changed since it
    /// last had one. Runs only after a command that could have changed any of them.
    fn resolve_pipelines(&mut self) {
        if !self.stale {
            return;
        }
        self.stale = false;
        let mut changed: Vec<(u32, usize, DrawPipeline, Option<PipelineKey>)> = Vec::new();
        for (id, mesh) in &self.meshes {
            let Some(geometry) = self.geometries.get(&mesh.geometry) else { continue };
            let instancing = match &mesh.instances {
                None => 0,
                Some(instances) if instances.has_color => 2,
                Some(_) => 1,
            };
            for (index, draw) in mesh.draws.iter().enumerate() {
                let material = self.materials.get(&draw.material);
                let wanted = DrawPipeline {
                    geometry: geometry.generation,
                    material: material.map_or(0, |material| material.generation),
                    instancing,
                    pipeline: NO_PIPELINE,
                };
                let current = mesh.pipelines.get(index).is_some_and(|held| {
                    (held.geometry, held.material, held.instancing)
                        == (wanted.geometry, wanted.material, wanted.instancing)
                });
                if !current {
                    let key = material
                        .map(|material| Self::pipeline_key(geometry, &material.params, mesh.instances.as_ref()));
                    changed.push((*id, index, wanted, key));
                }
            }
        }
        for (id, index, mut resolved, key) in changed {
            if let Some(key) = key {
                resolved.pipeline = self.pipeline_for(&key);
            }
            let mesh = self.meshes.get_mut(&id).unwrap();
            let empty = DrawPipeline { geometry: 0, material: 0, instancing: 0, pipeline: NO_PIPELINE };
            mesh.pipelines.resize(mesh.draws.len(), empty);
            mesh.pipelines[index] = resolved;
        }
    }

    /// Draw the scene as it stands into `target`, a view of the configured format and size.
    pub fn render(&mut self, target: &wgpu::TextureView) -> FrameStats {
        let projection = self.reversed_projection();
        let view_proj = (projection * self.camera.view).as_mat4();
        let view = self.camera.view.as_mat4();
        let camera_position = self.camera.view.inverse().w_axis.truncate().as_vec3();
        let environment = self.environment;
        let wide = |value: [f32; 3]| [value[0], value[1], value[2], 0.0];
        let globals = Globals {
            view_proj: view_proj.to_cols_array(),
            view: view.to_cols_array(),
            camera_position: [camera_position.x, camera_position.y, camera_position.z, 1.0],
            sun_direction: wide(environment.sun_direction),
            sun_color: wide(environment.sun_color),
            sky_color: wide(environment.sky_color),
            ground_color: wide(environment.ground_color),
            ambient_color: wide(environment.ambient_color),
            fog_color: wide(environment.fog_color),
            fog: [environment.fog_near, environment.fog_far, environment.fog_density, environment.fog_kind as f32],
            output: [environment.exposure, environment.tone_mapping as f32, 0.0, 0.0],
        };
        self.queue.write_buffer(&self.globals_buffer, 0, bytemuck::bytes_of(&globals));

        self.resolve_pipelines();
        struct Item<'a> {
            id: u32,
            mesh: &'a Mesh,
            geometry: &'a Geometry,
            material: &'a Material,
            draw: Draw,
            pipeline: u32,
            transparent: bool,
            depth: f32,
        }
        let frustum = Frustum::new(&view_proj);
        let mut stats = FrameStats::default();
        let mut items: Vec<Item<'_>> = Vec::with_capacity(self.meshes.len());
        for (id, mesh) in &self.meshes {
            if mesh.flags & mesh_flag::VISIBLE == 0 {
                continue;
            }
            let Some(geometry) = self.geometries.get(&mesh.geometry) else { continue };
            if geometry.attributes[semantic::POSITION as usize].is_none() {
                continue;
            }
            let mut depth = (view * mesh.matrix.w_axis).z;
            // Instances stand anywhere within their mesh, so only a single mesh is tested.
            if let (Some(sphere), None) = (geometry.sphere, &mesh.instances) {
                let center = mesh.matrix.transform_point3(Vec3::new(sphere[0], sphere[1], sphere[2]));
                let scale = mesh
                    .matrix
                    .x_axis
                    .truncate()
                    .length()
                    .max(mesh.matrix.y_axis.truncate().length().max(mesh.matrix.z_axis.truncate().length()));
                if mesh.flags & mesh_flag::FRUSTUM_CULLED != 0 && !frustum.touches(center, sphere[3] * scale) {
                    stats.culled += 1;
                    continue;
                }
                depth = (view * center.extend(1.0)).z;
            }
            for (draw, resolved) in mesh.draws.iter().zip(&mesh.pipelines) {
                if resolved.pipeline == NO_PIPELINE {
                    continue;
                }
                let Some(material) = self.materials.get(&draw.material) else { continue };
                items.push(Item {
                    id: *id,
                    mesh,
                    geometry,
                    material,
                    draw: *draw,
                    pipeline: resolved.pipeline,
                    transparent: material.params.flags & material_flag::TRANSPARENT != 0,
                    depth,
                });
            }
        }
        // Opaque first, grouped by pipeline, material and geometry so state changes are few; then
        // see-through, far to near. View depth is negative in front of the camera, so ascending is
        // far to near.
        items.sort_unstable_by(|a, b| {
            (a.transparent, a.mesh.render_order).cmp(&(b.transparent, b.mesh.render_order)).then_with(|| {
                if a.transparent {
                    a.depth.total_cmp(&b.depth).then(a.id.cmp(&b.id))
                } else {
                    (a.pipeline, a.draw.material, a.mesh.geometry, a.id).cmp(&(
                        b.pipeline,
                        b.draw.material,
                        b.mesh.geometry,
                        b.id,
                    ))
                }
            })
        });

        let mut encoder =
            self.device.create_command_encoder(&wgpu::CommandEncoderDescriptor { label: Some("molen frame") });
        {
            let clear = environment.clear;
            let (attachment, resolve) = match &self.color {
                Some(multisampled) => (multisampled, Some(target)),
                None => (target, None),
            };
            let mut pass = encoder.begin_render_pass(&wgpu::RenderPassDescriptor {
                label: Some("molen scene"),
                color_attachments: &[Some(wgpu::RenderPassColorAttachment {
                    view: attachment,
                    depth_slice: None,
                    resolve_target: resolve,
                    ops: wgpu::Operations {
                        load: wgpu::LoadOp::Clear(wgpu::Color {
                            r: clear[0] as f64,
                            g: clear[1] as f64,
                            b: clear[2] as f64,
                            a: clear[3] as f64,
                        }),
                        store: wgpu::StoreOp::Store,
                    },
                })],
                depth_stencil_attachment: Some(wgpu::RenderPassDepthStencilAttachment {
                    view: &self.depth,
                    depth_ops: Some(wgpu::Operations { load: wgpu::LoadOp::Clear(0.0), store: wgpu::StoreOp::Discard }),
                    stencil_ops: None,
                }),
                timestamp_writes: None,
                occlusion_query_set: None,
                multiview_mask: None,
            });
            pass.set_bind_group(0, &self.globals_bind_group, &[]);
            // What is bound is tracked here, so a run of draws that share a pipeline, a material
            // or a geometry sets each once.
            let mut bound_pipeline = NO_PIPELINE;
            let mut bound_material = 0;
            let mut bound_geometry = 0;
            let mut bound_mesh = 0;
            for item in &items {
                let (mesh, geometry) = (item.mesh, item.geometry);
                if bound_pipeline != item.pipeline {
                    pass.set_pipeline(&self.pipelines[item.pipeline as usize]);
                    bound_pipeline = item.pipeline;
                }
                if bound_material != item.draw.material {
                    pass.set_bind_group(1, &item.material.bind_group, &[]);
                    bound_material = item.draw.material;
                }
                if bound_mesh != item.id {
                    pass.set_bind_group(2, &self.slots.bind_group, &[(mesh.slot as u64 * self.slots.stride) as u32]);
                    if bound_geometry != mesh.geometry {
                        for (slot, attribute) in geometry.attributes.iter().enumerate() {
                            if let Some(attribute) = attribute {
                                pass.set_vertex_buffer(slot as u32, attribute.buffer.slice(..));
                            }
                        }
                        if let Some((buffer, format)) = &geometry.index {
                            pass.set_index_buffer(buffer.slice(..), *format);
                        }
                        bound_geometry = mesh.geometry;
                    }
                    if let Some(instances) = &mesh.instances {
                        pass.set_vertex_buffer(INSTANCE_SLOT, instances.buffer.slice(..));
                    }
                    bound_mesh = item.id;
                }
                let instances = mesh.instances.as_ref().map_or(1, |instances| instances.count);
                let limit = if geometry.index.is_some() { geometry.index_count } else { geometry.vertex_count };
                let start = item.draw.start.min(limit);
                let end = item.draw.start.saturating_add(item.draw.count).min(limit);
                if geometry.index.is_some() {
                    pass.draw_indexed(start..end, 0, 0..instances);
                } else {
                    pass.draw(start..end, 0..instances);
                }
                stats.draws += 1;
                stats.triangles += (end - start) as u64 / 3 * instances as u64;
            }
        }
        self.queue.submit([encoder.finish()]);
        stats.pipelines = self.pipelines.len() as u32;
        stats
    }
}

/// The multisampled color target (when multisampling) and the depth buffer.
fn create_targets(device: &wgpu::Device, target: &TargetConfig) -> (Option<wgpu::TextureView>, wgpu::TextureView) {
    let texture = |label, format| {
        device
            .create_texture(&wgpu::TextureDescriptor {
                label: Some(label),
                size: wgpu::Extent3d { width: target.width, height: target.height, depth_or_array_layers: 1 },
                mip_level_count: 1,
                sample_count: target.sample_count,
                dimension: wgpu::TextureDimension::D2,
                format,
                usage: wgpu::TextureUsages::RENDER_ATTACHMENT,
                view_formats: &[],
                texture_binding_view_dimension: None,
            })
            .create_view(&wgpu::TextureViewDescriptor::default())
    };
    let color = (target.sample_count > 1).then(|| texture("molen color", target.format));
    (color, texture("molen depth", DEPTH_FORMAT))
}

#[allow(clippy::too_many_arguments)]
fn create_texture(
    device: &wgpu::Device,
    queue: &wgpu::Queue,
    width: u32,
    height: u32,
    srgb: bool,
    wrap: [u8; 2],
    mag_linear: bool,
    min_linear: bool,
    mipmaps: bool,
    bytes: &[u8],
) -> Texture {
    let levels = if mipmaps { mip_chain(width, height, srgb, bytes) } else { vec![(width, height, bytes.to_vec())] };
    let texture = device.create_texture(&wgpu::TextureDescriptor {
        label: Some("molen texture"),
        size: wgpu::Extent3d { width, height, depth_or_array_layers: 1 },
        mip_level_count: levels.len() as u32,
        sample_count: 1,
        dimension: wgpu::TextureDimension::D2,
        format: if srgb { wgpu::TextureFormat::Rgba8UnormSrgb } else { wgpu::TextureFormat::Rgba8Unorm },
        usage: wgpu::TextureUsages::TEXTURE_BINDING | wgpu::TextureUsages::COPY_DST,
        view_formats: &[],
        texture_binding_view_dimension: None,
    });
    for (level, (level_width, level_height, pixels)) in levels.iter().enumerate() {
        queue.write_texture(
            wgpu::TexelCopyTextureInfo {
                texture: &texture,
                mip_level: level as u32,
                origin: wgpu::Origin3d::ZERO,
                aspect: wgpu::TextureAspect::All,
            },
            pixels,
            wgpu::TexelCopyBufferLayout { offset: 0, bytes_per_row: Some(4 * level_width), rows_per_image: None },
            wgpu::Extent3d { width: *level_width, height: *level_height, depth_or_array_layers: 1 },
        );
    }
    let address = |mode: u8| match mode {
        1 => wgpu::AddressMode::Repeat,
        2 => wgpu::AddressMode::MirrorRepeat,
        _ => wgpu::AddressMode::ClampToEdge,
    };
    let filter = |linear: bool| if linear { wgpu::FilterMode::Linear } else { wgpu::FilterMode::Nearest };
    let sampler = device.create_sampler(&wgpu::SamplerDescriptor {
        label: Some("molen sampler"),
        address_mode_u: address(wrap[0]),
        address_mode_v: address(wrap[1]),
        mag_filter: filter(mag_linear),
        min_filter: filter(min_linear),
        mipmap_filter: if mipmaps { wgpu::MipmapFilterMode::Linear } else { wgpu::MipmapFilterMode::Nearest },
        ..Default::default()
    });
    Texture { view: texture.create_view(&wgpu::TextureViewDescriptor::default()), sampler }
}

/// Every level of an RGBA8 image down to 1x1, each the average of the four texels above it. An
/// sRGB image is averaged as light, not as its encoded values.
fn mip_chain(width: u32, height: u32, srgb: bool, bytes: &[u8]) -> Vec<(u32, u32, Vec<u8>)> {
    let decode = |value: u8| {
        let c = value as f32 / 255.0;
        if !srgb {
            c
        } else if c <= 0.04045 {
            c / 12.92
        } else {
            ((c + 0.055) / 1.055).powf(2.4)
        }
    };
    let encode = |c: f32| {
        let c = if !srgb {
            c
        } else if c <= 0.0031308 {
            c * 12.92
        } else {
            1.055 * c.powf(1.0 / 2.4) - 0.055
        };
        (c * 255.0 + 0.5).clamp(0.0, 255.0) as u8
    };
    let mut levels = vec![(width, height, bytes.to_vec())];
    while levels.last().is_some_and(|(w, h, _)| *w > 1 || *h > 1) {
        let (w, h, above) = levels.last().unwrap();
        let (next_w, next_h) = ((w / 2).max(1), (h / 2).max(1));
        let mut next = vec![0u8; (next_w * next_h * 4) as usize];
        for y in 0..next_h {
            for x in 0..next_w {
                for channel in 0..4 {
                    let mut sum = 0.0;
                    for (dx, dy) in [(0, 0), (1, 0), (0, 1), (1, 1)] {
                        let sx = (x * 2 + dx).min(w - 1);
                        let sy = (y * 2 + dy).min(h - 1);
                        let value = above[((sy * w + sx) * 4 + channel) as usize];
                        sum += if channel == 3 { value as f32 / 255.0 } else { decode(value) };
                    }
                    let average = sum / 4.0;
                    next[((y * next_w + x) * 4 + channel) as usize] =
                        if channel == 3 { (average * 255.0 + 0.5) as u8 } else { encode(average) };
                }
            }
        }
        levels.push((next_w, next_h, next));
    }
    levels
}

/// The sides and near plane of what a camera sees, as inward-facing planes in world space.
struct Frustum {
    planes: [Vec4; 5],
}

impl Frustum {
    fn new(view_proj: &Mat4) -> Self {
        let row = |index: usize| view_proj.row(index);
        let (x, y, z, w) = (row(0), row(1), row(2), row(3));
        // Depth is reversed: the near plane is where z reaches w.
        let planes = [w + x, w - x, w + y, w - y, w - z].map(|plane| plane / plane.truncate().length().max(1e-30));
        Self { planes }
    }

    fn touches(&self, center: Vec3, radius: f32) -> bool {
        self.planes.iter().all(|plane| plane.dot(center.extend(1.0)) >= -radius)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn three_component_bytes_become_four_with_an_opaque_fourth() {
        let layout = AttributeLayout::new(ComponentType::U8, 3, true);
        assert_eq!(layout.format, wgpu::VertexFormat::Unorm8x4);
        assert_eq!(&*layout.convert(&[1, 2, 3, 4, 5, 6]), &[1, 2, 3, 255, 4, 5, 6, 255]);
    }

    #[test]
    fn quantized_positions_stay_packed() {
        let layout = AttributeLayout::new(ComponentType::I16, 3, true);
        assert_eq!((layout.format, layout.stride), (wgpu::VertexFormat::Snorm16x4, 8));
        let source: Vec<u8> = [100i16, -200, 300].iter().flat_map(|value| value.to_le_bytes()).collect();
        let converted = layout.convert(&source);
        assert_eq!(&converted[..6], &source[..]);
        assert_eq!(&converted[6..], &i16::MAX.to_le_bytes());
    }

    #[test]
    fn plain_integers_are_sent_as_their_values() {
        let layout = AttributeLayout::new(ComponentType::I16, 2, false);
        assert_eq!(layout.format, wgpu::VertexFormat::Float32x2);
        let source: Vec<u8> = [-3i16, 1200].iter().flat_map(|value| value.to_le_bytes()).collect();
        let floats: Vec<f32> =
            layout.convert(&source).as_chunks::<4>().0.iter().map(|bytes| f32::from_le_bytes(*bytes)).collect();
        assert_eq!(floats, [-3.0, 1200.0]);
    }

    #[test]
    fn floats_pass_through_untouched() {
        let layout = AttributeLayout::new(ComponentType::F32, 3, false);
        let source = [0u8; 24];
        assert!(matches!(layout.convert(&source), Cow::Borrowed(_)));
    }

    #[test]
    fn a_mip_chain_ends_at_one_texel_and_averages_light() {
        // Two black and two white texels: half the light is sRGB 188, not 128.
        let image = [0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0, 255, 255, 255, 255, 255];
        let levels = mip_chain(2, 2, true, &image);
        assert_eq!(levels.len(), 2);
        assert_eq!(levels[1].2, [188, 188, 188, 255]);
        assert_eq!(mip_chain(2, 2, false, &image)[1].2, [128, 128, 128, 255]);
    }

    #[test]
    fn the_frustum_keeps_what_is_ahead_and_drops_what_is_behind() {
        // Looking down -z from the origin, a square view one radian tall, near plane at 0.1 and
        // no far plane: depth is 0.1 over the distance.
        let f = 1.0 / 0.5f32.tan();
        let projection = Mat4::from_cols(
            Vec4::new(f, 0.0, 0.0, 0.0),
            Vec4::new(0.0, f, 0.0, 0.0),
            Vec4::new(0.0, 0.0, 0.0, -1.0),
            Vec4::new(0.0, 0.0, 0.1, 0.0),
        );
        let frustum = Frustum::new(&projection);
        assert!(frustum.touches(Vec3::new(0.0, 0.0, -10.0), 1.0));
        assert!(!frustum.touches(Vec3::new(0.0, 0.0, 10.0), 1.0));
        assert!(!frustum.touches(Vec3::new(100.0, 0.0, -10.0), 1.0));
        // Ten meters ahead the view is 5.46 m to each side: a sphere centered a meter past the
        // edge still reaches in, one centered well past it does not.
        assert!(frustum.touches(Vec3::new(6.5, 0.0, -10.0), 2.0));
        assert!(!frustum.touches(Vec3::new(11.0, 0.0, -10.0), 2.0));
    }
}
