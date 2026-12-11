//! Shader source, and the few lines of preprocessing it needs.

/// The mesh shader: both material kinds, every vertex layout.
pub const MESH: &str = include_str!("shaders/mesh.wgsl");

/// Which optional vertex inputs a pipeline's shader reads. The bits are also the cache key.
pub mod define {
    pub const HAS_NORMAL: u32 = 1 << 0;
    pub const HAS_UV: u32 = 1 << 1;
    pub const HAS_COLOR: u32 = 1 << 2;
    pub const INSTANCED: u32 = 1 << 3;
    pub const INSTANCE_COLOR: u32 = 1 << 4;

    pub(super) const NAMES: [(&str, u32); 5] = [
        ("HAS_NORMAL", HAS_NORMAL),
        ("HAS_UV", HAS_UV),
        ("HAS_COLOR", HAS_COLOR),
        ("INSTANCED", INSTANCED),
        ("INSTANCE_COLOR", INSTANCE_COLOR),
    ];
}

/// Resolve `#ifdef NAME`, `#else` and `#endif` lines against `defines`. Blocks nest. A dropped
/// line becomes an empty one, so a compile error still names the line of the source file.
pub fn preprocess(source: &str, defines: u32) -> String {
    let mut out = String::with_capacity(source.len());
    // One entry per open block: whether its lines are kept.
    let mut kept: Vec<bool> = Vec::new();
    for line in source.lines() {
        let trimmed = line.trim_start();
        let enclosing = |kept: &[bool]| kept.iter().all(|keep| *keep);
        if let Some(name) = trimmed.strip_prefix("#ifdef ") {
            let name = name.trim();
            let bit = define::NAMES
                .iter()
                .find(|(known, _)| *known == name)
                .map(|(_, bit)| *bit)
                .unwrap_or_else(|| panic!("unknown shader define {name}"));
            kept.push(defines & bit != 0);
        } else if trimmed.starts_with("#else") {
            let last = kept.pop().expect("#else without #ifdef");
            kept.push(!last);
        } else if trimmed.starts_with("#endif") {
            kept.pop().expect("#endif without #ifdef");
        } else if enclosing(&kept) {
            out.push_str(line);
        }
        out.push('\n');
    }
    assert!(kept.is_empty(), "#ifdef without #endif");
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_the_branch_its_defines_select_and_every_line_number() {
        let source = "a\n#ifdef HAS_UV\nb\n#else\nc\n#endif\nd";
        assert_eq!(preprocess(source, define::HAS_UV), "a\n\nb\n\n\n\nd\n");
        assert_eq!(preprocess(source, 0), "a\n\n\n\nc\n\nd\n");
    }

    #[test]
    fn an_inner_block_follows_the_outer_one() {
        let source = "#ifdef INSTANCED\n#ifdef HAS_COLOR\nx\n#endif\ny\n#endif";
        assert_eq!(preprocess(source, define::HAS_COLOR), "\n\n\n\n\n\n");
        assert_eq!(preprocess(source, define::INSTANCED), "\n\n\n\ny\n\n");
        assert_eq!(preprocess(source, define::INSTANCED | define::HAS_COLOR), "\n\nx\n\ny\n\n");
    }

    #[test]
    fn every_layout_of_the_mesh_shader_is_valid_wgsl() {
        for defines in 0..32 {
            // Instance colors only exist with instances.
            if defines & define::INSTANCE_COLOR != 0 && defines & define::INSTANCED == 0 {
                continue;
            }
            let source = preprocess(MESH, defines);
            let module = wgpu::naga::front::wgsl::parse_str(&source)
                .unwrap_or_else(|error| panic!("defines {defines:#b}: {}", error.emit_to_string(&source)));
            wgpu::naga::valid::Validator::new(
                wgpu::naga::valid::ValidationFlags::all(),
                wgpu::naga::valid::Capabilities::empty(),
            )
            .validate(&module)
            .unwrap_or_else(|error| panic!("defines {defines:#b}: {error:?}"));
        }
    }
}
