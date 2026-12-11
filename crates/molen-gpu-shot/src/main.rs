//! Render a recorded scene stream to a PNG, with no window.
//!
//! ```text
//! molen-gpu-shot <stream> <out.png> [--width N] [--height N] [--samples 1|4] [--frames N]
//! ```
//!
//! The picture takes the size the stream's `Viewport` command names unless the flags override it.
//! One line of JSON on standard output says what was drawn. With `--frames`, the scene is drawn
//! that many more times and the line also carries what a frame cost: `renderMicroseconds` is the
//! engine's own work per frame on this thread, and `frameMicroseconds` is the time per frame until
//! the GPU had finished them all.

use std::error::Error;
use std::fs::File;
use std::io::BufWriter;
use std::process::ExitCode;

use molen_gpu::{Engine, TargetConfig};

const FORMAT: wgpu::TextureFormat = wgpu::TextureFormat::Rgba8Unorm;

struct Arguments {
    stream: String,
    out: String,
    width: Option<u32>,
    height: Option<u32>,
    samples: u32,
    frames: u32,
}

fn arguments() -> Result<Arguments, String> {
    let mut positional = Vec::new();
    let (mut width, mut height, mut samples, mut frames) = (None, None, 4, 0);
    let mut args = std::env::args().skip(1);
    while let Some(arg) = args.next() {
        let mut number = |name: &str| -> Result<u32, String> {
            args.next()
                .and_then(|value| value.parse().ok())
                .filter(|value| *value > 0)
                .ok_or_else(|| format!("{name} needs a positive whole number"))
        };
        match arg.as_str() {
            "--width" => width = Some(number("--width")?),
            "--height" => height = Some(number("--height")?),
            "--samples" => samples = number("--samples")?,
            "--frames" => frames = number("--frames")?,
            flag if flag.starts_with("--") => return Err(format!("unknown option {flag}")),
            _ => positional.push(arg),
        }
    }
    if !matches!(samples, 1 | 4) {
        return Err("--samples is 1 or 4".into());
    }
    let [stream, out] = <[String; 2]>::try_from(positional).map_err(
        |_| "usage: molen-gpu-shot <stream> <out.png> [--width N] [--height N] [--samples 1|4] [--frames N]",
    )?;
    Ok(Arguments { stream, out, width, height, samples, frames })
}

fn run(arguments: Arguments) -> Result<(), Box<dyn Error>> {
    let stream = std::fs::read(&arguments.stream)?;
    let instance = wgpu::Instance::new(wgpu::InstanceDescriptor::new_without_display_handle());
    let adapter = pollster::block_on(instance.request_adapter(&wgpu::RequestAdapterOptions::default()))?;
    let (device, queue) = pollster::block_on(adapter.request_device(&wgpu::DeviceDescriptor::default()))?;
    let mut engine = Engine::new(
        device.clone(),
        queue.clone(),
        TargetConfig { format: FORMAT, width: 1, height: 1, sample_count: arguments.samples },
    );
    let applied = engine.apply(&stream)?;
    let (stream_width, stream_height) = engine.viewport().unwrap_or((1280, 720));
    let width = arguments.width.unwrap_or(stream_width);
    let height = arguments.height.unwrap_or(stream_height);
    engine.resize(width, height);

    let extent = wgpu::Extent3d { width, height, depth_or_array_layers: 1 };
    let texture = device.create_texture(&wgpu::TextureDescriptor {
        label: Some("shot"),
        size: extent,
        mip_level_count: 1,
        sample_count: 1,
        dimension: wgpu::TextureDimension::D2,
        format: FORMAT,
        usage: wgpu::TextureUsages::RENDER_ATTACHMENT | wgpu::TextureUsages::COPY_SRC,
        view_formats: &[],
        texture_binding_view_dimension: None,
    });
    let view = texture.create_view(&wgpu::TextureViewDescriptor::default());
    let started = std::time::Instant::now();
    let stats = engine.render(&view);

    // Timing: the first frame above compiled the pipelines, so these are frames as they repeat.
    let mut timing = String::new();
    if arguments.frames > 0 {
        device.poll(wgpu::PollType::Wait { submission_index: None, timeout: None })?;
        let all = std::time::Instant::now();
        let mut rendering = std::time::Duration::ZERO;
        for _ in 0..arguments.frames {
            let frame = std::time::Instant::now();
            engine.render(&view);
            rendering += frame.elapsed();
        }
        device.poll(wgpu::PollType::Wait { submission_index: None, timeout: None })?;
        let frames = arguments.frames as f64;
        timing = format!(
            ",\"frames\":{},\"renderMicroseconds\":{:.1},\"frameMicroseconds\":{:.1}",
            arguments.frames,
            rendering.as_secs_f64() * 1e6 / frames,
            all.elapsed().as_secs_f64() * 1e6 / frames,
        );
    }

    // A row copied out of a texture is padded to 256 bytes.
    let row = (width as u64 * 4).next_multiple_of(wgpu::COPY_BYTES_PER_ROW_ALIGNMENT as u64);
    let buffer = device.create_buffer(&wgpu::BufferDescriptor {
        label: Some("shot pixels"),
        size: row * height as u64,
        usage: wgpu::BufferUsages::COPY_DST | wgpu::BufferUsages::MAP_READ,
        mapped_at_creation: false,
    });
    let mut encoder = device.create_command_encoder(&wgpu::CommandEncoderDescriptor { label: Some("shot") });
    encoder.copy_texture_to_buffer(
        wgpu::TexelCopyTextureInfo {
            texture: &texture,
            mip_level: 0,
            origin: wgpu::Origin3d::ZERO,
            aspect: wgpu::TextureAspect::All,
        },
        wgpu::TexelCopyBufferInfo {
            buffer: &buffer,
            layout: wgpu::TexelCopyBufferLayout { offset: 0, bytes_per_row: Some(row as u32), rows_per_image: None },
        },
        extent,
    );
    queue.submit([encoder.finish()]);
    let (sender, receiver) = std::sync::mpsc::channel();
    buffer.map_async(wgpu::MapMode::Read, .., move |result| {
        let _ = sender.send(result);
    });
    device.poll(wgpu::PollType::Wait { submission_index: None, timeout: None })?;
    receiver.recv()??;
    let milliseconds = started.elapsed().as_secs_f64() * 1000.0;
    let mapped = buffer.get_mapped_range(..)?;
    let mut pixels = Vec::with_capacity((width * height * 4) as usize);
    for line in mapped.chunks_exact(row as usize) {
        pixels.extend_from_slice(&line[..width as usize * 4]);
    }

    let mut encoder = png::Encoder::new(BufWriter::new(File::create(&arguments.out)?), width, height);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    encoder.write_header()?.write_image_data(&pixels)?;

    let info = adapter.get_info();
    println!(
        "{{\"width\":{width},\"height\":{height},\"commands\":{},\"commits\":{},\"draws\":{},\"triangles\":{},\
         \"culled\":{},\"pipelines\":{},\"milliseconds\":{milliseconds:.2},\"backend\":\"{:?}\",\"adapter\":{:?}{timing}}}",
        applied.commands,
        applied.commits,
        stats.draws,
        stats.triangles,
        stats.culled,
        stats.pipelines,
        info.backend,
        info.name,
    );
    Ok(())
}

fn main() -> ExitCode {
    let arguments = match arguments() {
        Ok(arguments) => arguments,
        Err(message) => {
            eprintln!("{message}");
            return ExitCode::from(2);
        }
    };
    match run(arguments) {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("molen-gpu-shot: {error}");
            ExitCode::FAILURE
        }
    }
}
