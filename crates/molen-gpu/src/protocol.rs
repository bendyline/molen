//! The scene stream: everything a host tells the engine, as bytes.
//!
//! A stream is a run of commands. Each is an 8-byte header (`u16` opcode, `u16` reserved, `u32`
//! payload length) followed by the payload, padded with zeros to a multiple of 8 bytes. All
//! numbers are little-endian. Inside a payload, fields sit at their natural alignment and byte
//! blobs are padded to 4 bytes.
//!
//! The host owns every id. Ids are `u32`, unique per kind (geometry, texture, material, mesh),
//! and 0 means "none". A command that names an id the engine holds replaces that resource, so
//! the same command creates and updates.
//!
//! The same bytes serve every host, whether they arrive as a message from a web view, a call
//! from an embedded JavaScript engine, or a file. A recorded stream is therefore also a test
//! fixture.
//!
//! The TypeScript writer is `packages/gpu/src/protocol.ts`. The two are kept in step by hand:
//! change one, change the other, and bump [`VERSION`].

use std::fmt;

/// `MGPU`, little-endian, opening every stream.
pub const MAGIC: u32 = 0x5550_474d;
/// Bumped on any change a reader of the previous version would misread.
pub const VERSION: u32 = 1;

/// Command opcodes. Payload layouts are documented on [`Command`].
pub mod op {
    pub const HELLO: u16 = 0x0001;
    pub const COMMIT: u16 = 0x0002;
    pub const VIEWPORT: u16 = 0x0003;
    pub const GEOMETRY: u16 = 0x0010;
    pub const GEOMETRY_UPDATE: u16 = 0x0011;
    pub const GEOMETRY_DISPOSE: u16 = 0x0012;
    pub const TEXTURE: u16 = 0x0020;
    pub const TEXTURE_DISPOSE: u16 = 0x0021;
    pub const MATERIAL: u16 = 0x0030;
    pub const MATERIAL_DISPOSE: u16 = 0x0031;
    pub const MESH: u16 = 0x0040;
    pub const MESH_TRANSFORMS: u16 = 0x0041;
    pub const MESH_FLAGS: u16 = 0x0042;
    pub const MESH_DISPOSE: u16 = 0x0043;
    pub const INSTANCES: u16 = 0x0044;
    pub const CAMERA: u16 = 0x0050;
    pub const ENVIRONMENT: u16 = 0x0051;
}

/// What a vertex attribute is for. The number is also its shader location.
pub mod semantic {
    pub const POSITION: u8 = 0;
    pub const NORMAL: u8 = 1;
    pub const UV: u8 = 2;
    pub const COLOR: u8 = 3;
    /// How many semantics the engine draws with.
    pub const COUNT: usize = 4;
    /// In [`super::Command::GeometryUpdate`]: the index buffer, not an attribute.
    pub const INDEX: u8 = 0xff;
}

/// The stored type of one attribute component.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum ComponentType {
    F32,
    U8,
    I8,
    U16,
    I16,
}

impl ComponentType {
    fn from_code(code: u8) -> Result<Self, ProtocolError> {
        Ok(match code {
            0 => Self::F32,
            1 => Self::U8,
            2 => Self::I8,
            3 => Self::U16,
            4 => Self::I16,
            _ => return Err(ProtocolError::new(format!("unknown component type {code}"))),
        })
    }

    /// Bytes one component takes.
    pub fn bytes(self) -> usize {
        match self {
            Self::F32 => 4,
            Self::U8 | Self::I8 => 1,
            Self::U16 | Self::I16 => 2,
        }
    }
}

/// Mesh flag bits.
pub mod mesh_flag {
    pub const VISIBLE: u32 = 1 << 0;
    pub const CAST_SHADOW: u32 = 1 << 1;
    pub const RECEIVE_SHADOW: u32 = 1 << 2;
    pub const FRUSTUM_CULLED: u32 = 1 << 3;
}

/// Material flag bits.
pub mod material_flag {
    /// Draw both faces, lighting the back with a flipped normal.
    pub const DOUBLE_SIDED: u32 = 1 << 0;
    /// Draw back faces only, with a flipped normal.
    pub const BACK_SIDE: u32 = 1 << 1;
    pub const TRANSPARENT: u32 = 1 << 2;
    pub const DEPTH_WRITE: u32 = 1 << 3;
    pub const DEPTH_TEST: u32 = 1 << 4;
    /// Multiply the base color by the geometry's color attribute.
    pub const VERTEX_COLORS: u32 = 1 << 5;
    pub const FOG: u32 = 1 << 6;
    /// Light each triangle by its face normal.
    pub const FLAT_SHADING: u32 = 1 << 7;
    pub const TONE_MAPPED: u32 = 1 << 8;
    /// Add to what is behind instead of blending over it.
    pub const ADDITIVE: u32 = 1 << 9;
}

/// Material kinds.
pub mod material_kind {
    /// Its color, unlit.
    pub const UNLIT: u32 = 0;
    /// Metallic-roughness surface lit by the sun and the sky.
    pub const STANDARD: u32 = 1;
}

/// Fog kinds.
pub mod fog_kind {
    pub const NONE: u32 = 0;
    /// Clear at `near`, complete at `far` (view depth, meters).
    pub const LINEAR: u32 = 1;
    /// `1 - exp(-(density * depth)^2)`.
    pub const EXP2: u32 = 2;
}

/// Tone mapping curves; the numbers are three.js's own constants.
pub mod tone_mapping {
    pub const NONE: u32 = 0;
    pub const LINEAR: u32 = 1;
    pub const REINHARD: u32 = 2;
    pub const CINEON: u32 = 3;
    pub const ACES_FILMIC: u32 = 4;
    pub const AGX: u32 = 6;
    pub const NEUTRAL: u32 = 7;
}

/// Camera flag bits.
pub mod camera_flag {
    /// The projection maps depth to 0..1 (WebGPU) instead of -1..1 (WebGL).
    pub const DEPTH_ZERO_TO_ONE: u32 = 1 << 0;
    /// The projection already puts the near plane at 1.
    pub const REVERSED_DEPTH: u32 = 1 << 1;
}

/// A malformed stream.
#[derive(Debug, Clone)]
pub struct ProtocolError {
    message: String,
}

impl ProtocolError {
    pub(crate) fn new(message: impl Into<String>) -> Self {
        Self { message: message.into() }
    }
}

impl fmt::Display for ProtocolError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "scene stream: {}", self.message)
    }
}

impl std::error::Error for ProtocolError {}

/// One vertex attribute of a [`Command::Geometry`], as sent.
#[derive(Debug, Clone, Copy)]
pub struct Attribute<'a> {
    pub semantic: u8,
    pub component: ComponentType,
    /// Components per vertex, 1 to 4.
    pub components: u8,
    /// Integer components read as 0..1 (unsigned) or -1..1 (signed), not as their values.
    pub normalized: bool,
    pub bytes: &'a [u8],
}

/// One draw of a mesh: a run of indices (or of vertices, without an index) and its material.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Draw {
    pub start: u32,
    pub count: u32,
    pub material: u32,
}

/// A decoded command. Byte slices borrow from the stream.
#[derive(Debug)]
pub enum Command<'a> {
    /// `u32 magic, u32 version`. Opens a stream.
    Hello { version: u32 },
    /// `f64 time`. Everything before it is one consistent state: draw from here.
    Commit { time: f64 },
    /// `u32 width, u32 height, f32 pixel_ratio, u32 pad`. The target's size in pixels.
    Viewport { width: u32, height: u32, pixel_ratio: f32 },
    /// `u32 id, u32 vertex_count, u32 index_count, u8 index_bytes (0, 2 or 4), u8 attribute_count,
    /// u16 pad, f32 sphere[4]` (center and radius; a negative radius means unknown), then per
    /// attribute `u8 semantic, u8 type, u8 components, u8 normalized, u32 byte_length`, then each
    /// attribute's bytes and the index bytes, each padded to 4.
    Geometry {
        id: u32,
        vertex_count: u32,
        index_count: u32,
        index_bytes: u8,
        sphere: Option<[f32; 4]>,
        attributes: Vec<Attribute<'a>>,
        indices: &'a [u8],
    },
    /// `u32 id, u8 semantic (0xff: the index), u8 pad[3], u32 byte_offset, u32 byte_length`, bytes.
    /// Overwrites part of an attribute as it was sent.
    GeometryUpdate { id: u32, semantic: u8, byte_offset: u32, bytes: &'a [u8] },
    /// `u32 id`.
    GeometryDispose { id: u32 },
    /// `u32 id, u32 width, u32 height, u8 format (0: rgba8), u8 srgb, u8 wrap_s, u8 wrap_t,
    /// u8 mag_linear, u8 min_linear, u8 mipmaps, u8 pad, u32 byte_length`, bytes. Wrap: 0 clamp,
    /// 1 repeat, 2 mirror.
    Texture {
        id: u32,
        width: u32,
        height: u32,
        srgb: bool,
        wrap: [u8; 2],
        mag_linear: bool,
        min_linear: bool,
        mipmaps: bool,
        bytes: &'a [u8],
    },
    /// `u32 id`.
    TextureDispose { id: u32 },
    /// `u32 id, u32 kind, u32 flags, u32 map, f32 color[4]` (linear rgb, opacity),
    /// `f32 emissive[4]` (linear rgb times intensity, pad), `f32 roughness, f32 metalness,
    /// f32 alpha_test, f32 pad`.
    Material(MaterialParams),
    /// `u32 id`.
    MaterialDispose { id: u32 },
    /// `u32 id, u32 geometry, u32 flags, i32 render_order, u32 draw_count, u32 pad, f32 matrix[16]`
    /// (column-major, to world), then per draw `u32 start, u32 count, u32 material`.
    Mesh { id: u32, geometry: u32, flags: u32, render_order: i32, matrix: [f32; 16], draws: Vec<Draw> },
    /// `u32 count`, then per mesh `u32 id, f32 matrix[16]`.
    MeshTransforms(Vec<(u32, [f32; 16])>),
    /// `u32 count`, then per mesh `u32 id, u32 flags`.
    MeshFlags(Vec<(u32, u32)>),
    /// `u32 id`.
    MeshDispose { id: u32 },
    /// `u32 mesh, u32 count, u32 flags (bit 0: colors follow), u32 pad, f32 matrices[16 * count]`,
    /// then `f32 colors[3 * count]`. Draws the mesh once per matrix, each within the mesh's own.
    /// A count of 0 makes the mesh a single draw again.
    Instances { mesh: u32, count: u32, matrices: &'a [u8], colors: Option<&'a [u8]> },
    /// `f64 view[16], f64 projection[16], u32 flags, u32 pad`. `view` takes world to camera;
    /// `projection` is three.js's, in the convention the flags name.
    Camera { view: [f64; 16], projection: [f64; 16], flags: u32 },
    /// See [`Environment`].
    Environment(Environment),
}

/// A material as sent.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct MaterialParams {
    pub id: u32,
    pub kind: u32,
    pub flags: u32,
    /// Base color texture, or 0.
    pub map: u32,
    /// Linear rgb and opacity.
    pub color: [f32; 4],
    /// Linear rgb, already times its intensity.
    pub emissive: [f32; 3],
    pub roughness: f32,
    pub metalness: f32,
    pub alpha_test: f32,
}

/// Light, fog and the output transform. Payload, all `f32` unless noted, each triple padded to
/// four: `sun_direction` (unit, from the surface toward the sun), `sun_color`, `sky_color`,
/// `ground_color`, `ambient_color` (linear rgb times intensity), `fog_color` (display sRGB),
/// then `u32 fog_kind, f32 fog_near, f32 fog_far, f32 fog_density`, `clear[4]` (display sRGB and
/// alpha), `u32 tone_mapping, f32 exposure, u32 pad[2]`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Environment {
    pub sun_direction: [f32; 3],
    pub sun_color: [f32; 3],
    pub sky_color: [f32; 3],
    pub ground_color: [f32; 3],
    pub ambient_color: [f32; 3],
    pub fog_color: [f32; 3],
    pub fog_kind: u32,
    pub fog_near: f32,
    pub fog_far: f32,
    pub fog_density: f32,
    pub clear: [f32; 4],
    pub tone_mapping: u32,
    pub exposure: f32,
}

impl Default for Environment {
    fn default() -> Self {
        Self {
            sun_direction: [0.0, 1.0, 0.0],
            sun_color: [0.0; 3],
            sky_color: [0.0; 3],
            ground_color: [0.0; 3],
            ambient_color: [0.0; 3],
            fog_color: [0.0; 3],
            fog_kind: fog_kind::NONE,
            fog_near: 0.0,
            fog_far: 0.0,
            fog_density: 0.0,
            clear: [0.0, 0.0, 0.0, 1.0],
            tone_mapping: tone_mapping::NONE,
            exposure: 1.0,
        }
    }
}

/// Reads fields off a payload in order.
struct Reader<'a> {
    bytes: &'a [u8],
    at: usize,
}

impl<'a> Reader<'a> {
    fn new(bytes: &'a [u8]) -> Self {
        Self { bytes, at: 0 }
    }

    fn take(&mut self, length: usize) -> Result<&'a [u8], ProtocolError> {
        let end = self
            .at
            .checked_add(length)
            .filter(|end| *end <= self.bytes.len())
            .ok_or_else(|| ProtocolError::new("a command is shorter than its fields"))?;
        let slice = &self.bytes[self.at..end];
        self.at = end;
        Ok(slice)
    }

    /// A blob of `length` bytes, then its padding to 4.
    fn blob(&mut self, length: usize) -> Result<&'a [u8], ProtocolError> {
        let slice = self.take(length)?;
        self.at = (self.at + 3) & !3;
        Ok(slice)
    }

    fn u8(&mut self) -> Result<u8, ProtocolError> {
        Ok(self.take(1)?[0])
    }

    fn u32(&mut self) -> Result<u32, ProtocolError> {
        Ok(u32::from_le_bytes(self.take(4)?.try_into().unwrap()))
    }

    fn i32(&mut self) -> Result<i32, ProtocolError> {
        Ok(i32::from_le_bytes(self.take(4)?.try_into().unwrap()))
    }

    fn f32(&mut self) -> Result<f32, ProtocolError> {
        Ok(f32::from_le_bytes(self.take(4)?.try_into().unwrap()))
    }

    fn f64(&mut self) -> Result<f64, ProtocolError> {
        Ok(f64::from_le_bytes(self.take(8)?.try_into().unwrap()))
    }

    fn f32s<const N: usize>(&mut self) -> Result<[f32; N], ProtocolError> {
        let mut out = [0.0; N];
        for value in &mut out {
            *value = self.f32()?;
        }
        Ok(out)
    }

    fn f64s<const N: usize>(&mut self) -> Result<[f64; N], ProtocolError> {
        let mut out = [0.0; N];
        for value in &mut out {
            *value = self.f64()?;
        }
        Ok(out)
    }

    /// Three floats and the pad that follows them.
    fn triple(&mut self) -> Result<[f32; 3], ProtocolError> {
        let [x, y, z, _] = self.f32s::<4>()?;
        Ok([x, y, z])
    }
}

/// The commands of a stream, in order. Stops at the first malformed one.
pub fn commands(stream: &[u8]) -> Commands<'_> {
    Commands { stream, at: 0, failed: false }
}

/// Iterator returned by [`commands`].
pub struct Commands<'a> {
    stream: &'a [u8],
    at: usize,
    failed: bool,
}

impl<'a> Iterator for Commands<'a> {
    type Item = Result<Command<'a>, ProtocolError>;

    fn next(&mut self) -> Option<Self::Item> {
        if self.failed || self.at >= self.stream.len() {
            return None;
        }
        let result = self.read();
        self.failed = result.is_err();
        Some(result)
    }
}

impl<'a> Commands<'a> {
    fn read(&mut self) -> Result<Command<'a>, ProtocolError> {
        let header = self
            .stream
            .get(self.at..self.at + 8)
            .ok_or_else(|| ProtocolError::new("the stream ends inside a command header"))?;
        let opcode = u16::from_le_bytes([header[0], header[1]]);
        let length = u32::from_le_bytes(header[4..8].try_into().unwrap()) as usize;
        let start = self.at + 8;
        let payload = self
            .stream
            .get(start..start + length)
            .ok_or_else(|| ProtocolError::new(format!("command {opcode:#06x} runs past the stream")))?;
        self.at = (start + length + 7) & !7;
        decode(opcode, payload)
    }
}

fn decode(opcode: u16, payload: &[u8]) -> Result<Command<'_>, ProtocolError> {
    let mut r = Reader::new(payload);
    Ok(match opcode {
        op::HELLO => {
            let magic = r.u32()?;
            if magic != MAGIC {
                return Err(ProtocolError::new("not a molen scene stream"));
            }
            Command::Hello { version: r.u32()? }
        }
        op::COMMIT => Command::Commit { time: r.f64()? },
        op::VIEWPORT => Command::Viewport { width: r.u32()?, height: r.u32()?, pixel_ratio: r.f32()? },
        op::GEOMETRY => {
            let id = r.u32()?;
            let vertex_count = r.u32()?;
            let index_count = r.u32()?;
            let index_bytes = r.u8()?;
            let attribute_count = r.u8()? as usize;
            r.take(2)?;
            let sphere = r.f32s::<4>()?;
            let mut table = Vec::with_capacity(attribute_count);
            for _ in 0..attribute_count {
                let semantic = r.u8()?;
                let component = ComponentType::from_code(r.u8()?)?;
                let components = r.u8()?;
                let normalized = r.u8()? != 0;
                let length = r.u32()? as usize;
                if !(1..=4).contains(&components) {
                    return Err(ProtocolError::new("an attribute needs 1 to 4 components"));
                }
                if length != vertex_count as usize * components as usize * component.bytes() {
                    return Err(ProtocolError::new("an attribute's bytes do not match its vertex count"));
                }
                table.push((semantic, component, components, normalized, length));
            }
            let mut attributes = Vec::with_capacity(attribute_count);
            for (semantic, component, components, normalized, length) in table {
                attributes.push(Attribute { semantic, component, components, normalized, bytes: r.blob(length)? });
            }
            if !matches!(index_bytes, 0 | 2 | 4) {
                return Err(ProtocolError::new("indices are 2 or 4 bytes"));
            }
            let indices = r.blob(index_count as usize * index_bytes as usize)?;
            Command::Geometry {
                id,
                vertex_count,
                index_count,
                index_bytes,
                sphere: (sphere[3] >= 0.0).then_some(sphere),
                attributes,
                indices,
            }
        }
        op::GEOMETRY_UPDATE => {
            let id = r.u32()?;
            let semantic = r.u8()?;
            r.take(3)?;
            let byte_offset = r.u32()?;
            let length = r.u32()? as usize;
            Command::GeometryUpdate { id, semantic, byte_offset, bytes: r.blob(length)? }
        }
        op::GEOMETRY_DISPOSE => Command::GeometryDispose { id: r.u32()? },
        op::TEXTURE => {
            let id = r.u32()?;
            let width = r.u32()?;
            let height = r.u32()?;
            let format = r.u8()?;
            if format != 0 {
                return Err(ProtocolError::new(format!("unknown texture format {format}")));
            }
            let srgb = r.u8()? != 0;
            let wrap = [r.u8()?, r.u8()?];
            let mag_linear = r.u8()? != 0;
            let min_linear = r.u8()? != 0;
            let mipmaps = r.u8()? != 0;
            r.take(1)?;
            let length = r.u32()? as usize;
            if length != width as usize * height as usize * 4 {
                return Err(ProtocolError::new("a texture's bytes do not match its size"));
            }
            Command::Texture { id, width, height, srgb, wrap, mag_linear, min_linear, mipmaps, bytes: r.blob(length)? }
        }
        op::TEXTURE_DISPOSE => Command::TextureDispose { id: r.u32()? },
        op::MATERIAL => {
            let id = r.u32()?;
            let kind = r.u32()?;
            let flags = r.u32()?;
            let map = r.u32()?;
            let color = r.f32s::<4>()?;
            let emissive = r.triple()?;
            let roughness = r.f32()?;
            let metalness = r.f32()?;
            let alpha_test = r.f32()?;
            Command::Material(MaterialParams {
                id,
                kind,
                flags,
                map,
                color,
                emissive,
                roughness,
                metalness,
                alpha_test,
            })
        }
        op::MATERIAL_DISPOSE => Command::MaterialDispose { id: r.u32()? },
        op::MESH => {
            let id = r.u32()?;
            let geometry = r.u32()?;
            let flags = r.u32()?;
            let render_order = r.i32()?;
            let draw_count = r.u32()? as usize;
            r.take(4)?;
            let matrix = r.f32s::<16>()?;
            let mut draws = Vec::with_capacity(draw_count.min(1024));
            for _ in 0..draw_count {
                draws.push(Draw { start: r.u32()?, count: r.u32()?, material: r.u32()? });
            }
            Command::Mesh { id, geometry, flags, render_order, matrix, draws }
        }
        op::MESH_TRANSFORMS => {
            let count = r.u32()? as usize;
            let mut out = Vec::with_capacity(count.min(1 << 16));
            for _ in 0..count {
                out.push((r.u32()?, r.f32s::<16>()?));
            }
            Command::MeshTransforms(out)
        }
        op::MESH_FLAGS => {
            let count = r.u32()? as usize;
            let mut out = Vec::with_capacity(count.min(1 << 16));
            for _ in 0..count {
                out.push((r.u32()?, r.u32()?));
            }
            Command::MeshFlags(out)
        }
        op::MESH_DISPOSE => Command::MeshDispose { id: r.u32()? },
        op::INSTANCES => {
            let mesh = r.u32()?;
            let count = r.u32()?;
            let flags = r.u32()?;
            r.take(4)?;
            let matrices = r.blob(count as usize * 64)?;
            let colors = if flags & 1 != 0 { Some(r.blob(count as usize * 12)?) } else { None };
            Command::Instances { mesh, count, matrices, colors }
        }
        op::CAMERA => Command::Camera { view: r.f64s::<16>()?, projection: r.f64s::<16>()?, flags: r.u32()? },
        op::ENVIRONMENT => {
            let sun_direction = r.triple()?;
            let sun_color = r.triple()?;
            let sky_color = r.triple()?;
            let ground_color = r.triple()?;
            let ambient_color = r.triple()?;
            let fog_color = r.triple()?;
            let fog_kind = r.u32()?;
            let fog_near = r.f32()?;
            let fog_far = r.f32()?;
            let fog_density = r.f32()?;
            let clear = r.f32s::<4>()?;
            let tone_mapping = r.u32()?;
            let exposure = r.f32()?;
            Command::Environment(Environment {
                sun_direction,
                sun_color,
                sky_color,
                ground_color,
                ambient_color,
                fog_color,
                fog_kind,
                fog_near,
                fog_far,
                fog_density,
                clear,
                tone_mapping,
                exposure,
            })
        }
        other => return Err(ProtocolError::new(format!("unknown command {other:#06x}"))),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A command as the TypeScript writer frames it.
    fn frame(opcode: u16, payload: &[u8]) -> Vec<u8> {
        let mut out = Vec::new();
        out.extend_from_slice(&opcode.to_le_bytes());
        out.extend_from_slice(&0u16.to_le_bytes());
        out.extend_from_slice(&(payload.len() as u32).to_le_bytes());
        out.extend_from_slice(payload);
        out.resize((out.len() + 7) & !7, 0);
        out
    }

    #[test]
    fn reads_commands_in_order_across_padding() {
        let mut stream = frame(op::HELLO, &[MAGIC.to_le_bytes(), VERSION.to_le_bytes()].concat());
        stream.extend(frame(op::GEOMETRY_DISPOSE, &7u32.to_le_bytes()));
        stream.extend(frame(op::COMMIT, &1.5f64.to_le_bytes()));
        let read: Vec<_> = commands(&stream).collect::<Result<_, _>>().unwrap();
        assert!(matches!(read[0], Command::Hello { version: VERSION }));
        assert!(matches!(read[1], Command::GeometryDispose { id: 7 }));
        assert!(matches!(read[2], Command::Commit { time } if time == 1.5));
    }

    #[test]
    fn refuses_a_stream_that_is_not_one() {
        let stream = frame(op::HELLO, &[0u32.to_le_bytes(), VERSION.to_le_bytes()].concat());
        assert!(commands(&stream).next().unwrap().is_err());
    }

    #[test]
    fn refuses_an_attribute_whose_bytes_do_not_match_its_vertices() {
        let mut payload = Vec::new();
        for value in [1u32, 3, 0] {
            payload.extend_from_slice(&value.to_le_bytes());
        }
        payload.extend_from_slice(&[0, 1, 0, 0]);
        for value in [0.0f32, 0.0, 0.0, -1.0] {
            payload.extend_from_slice(&value.to_le_bytes());
        }
        payload.extend_from_slice(&[semantic::POSITION, 0, 3, 0]);
        payload.extend_from_slice(&12u32.to_le_bytes());
        payload.extend_from_slice(&[0; 12]);
        let stream = frame(op::GEOMETRY, &payload);
        assert!(commands(&stream).next().unwrap().is_err());
    }

    #[test]
    fn stops_at_a_command_that_runs_past_the_stream() {
        let mut stream = frame(op::COMMIT, &0f64.to_le_bytes());
        stream.extend_from_slice(&op::MESH_DISPOSE.to_le_bytes());
        stream.extend_from_slice(&[0, 0, 64, 0, 0, 0]);
        let read: Vec<_> = commands(&stream).collect();
        assert_eq!(read.len(), 2);
        assert!(read[0].is_ok() && read[1].is_err());
    }
}
