// @bendyline/molen-client/video — MP4 video from frames drawn on request: a WebCodecs H.264
// encoder and MP4 muxer (adapted from @bendyline/squisq-video-react; see NOTICE.md) and
// `exportVideo`, which draws each frame from a source and encodes it, with progress, cancellation
// and recovery. Three-free; a host-side aid with no kernel twin, like /audio.

export { type AudioChunkSink, encodeAacTrack, supportsWebCodecsAac } from './video/aac';
export {
  createEncoder,
  type EncoderConfig,
  type EncoderFrameSource,
  H264_PROBE_FLUSH_TIMEOUT_MS,
  h264Codec,
  type MainThreadEncoder,
  probeWebCodecsH264,
  supportsWebCodecs,
  supportsWebCodecsH264,
  type WebCodecsH264Profile,
  type WebCodecsH264Support,
} from './video/encoder';
export { VideoEncodingInterruptedError } from './video/encoding-interruption';
export {
  estimateVideoBytes,
  exportVideo,
  VIDEO_EXPORT_FEATURES,
  type VideoAudioSource,
  type VideoExportFeatures,
  type VideoExportOptions,
  type VideoExportPhase,
  type VideoExportProgress,
  type VideoExportResult,
  type VideoFrameSource,
  type VideoOutputSink,
  type VideoSinkExportResult,
} from './video/export';
export {
  createMp4Muxer,
  DEFAULT_MP4_SPILL_THRESHOLD_BYTES,
  type Mp4MuxerHandle,
  type Mp4MuxerOptions,
} from './video/mp4-mux';
export {
  bitrateForQuality,
  VIDEO_AUDIO_BITRATE,
  VIDEO_BITS_PER_PIXEL,
  type VideoQuality,
  type VideoSize,
  validateVideoSize,
} from './video/options';
