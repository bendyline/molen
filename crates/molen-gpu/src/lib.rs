//! The molen GPU engine core.
//!
//! A host describes its scene as a binary stream ([`protocol`]) and the engine keeps what the
//! stream built on the GPU, drawing it whenever asked. The host is usually molen's TypeScript,
//! which mirrors its three.js scene graph into the stream; the engine knows nothing of three.js
//! or of JavaScript.
//!
//! The engine never opens a window. A host hands it a device and a view to draw into: a surface
//! on iOS, Android or the desktop, an off-screen texture in tests.

mod engine;
pub mod protocol;
pub mod shader;

pub use engine::{Applied, Engine, FrameStats, TargetConfig};
