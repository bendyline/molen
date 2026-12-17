// The replay dialog both Earth samples open (the World Explorer and the Earth view): the last
// seconds of play in a second view at the highest quality, with play and pause, a scrubber, a
// choice of camera, and export to an MP4 file. The host mounts that view (with its own terrain,
// content and workers, and the clip from its recorder) and encodes the video; the dialog owns the
// canvas, the controls, the progress of an export and closing it.
//
// Package-free like the other examples/shared helpers: it takes the view by its shape, so it
// resolves from either sample.

/** What the dialog drives: `EarthView.playback` from `@bendyline/molen-earth/client`. */
export interface ReplayPlayback {
  readonly duration: number;
  readonly time: number;
  readonly playing: boolean;
  readonly camera: string;
  play(): void;
  pause(): void;
  seek(time: number): void;
  /** A camera id (`EARTH_PLAYBACK_CAMERAS`), or molen's fuller camera spec. */
  setCamera(camera: string | object): void;
}

/** The playback view the host mounts: an `EarthView` mounted with `playback`. */
export interface ReplayView {
  readonly playback: ReplayPlayback | undefined;
  whenIdle(): Promise<void>;
  dispose(): void;
}

/** An export's size and quality, as the dialog's controls choose them. */
export interface ReplayExportSettings {
  width: number;
  height: number;
  quality: 'normal' | 'high';
  /**
   * Burn the map data credits into the video's frames (on by default): the OpenStreetMap and
   * terrain licences ask for their credit to travel with a picture that is shared.
   */
  credits: boolean;
}

/** An export's progress (`VideoExportProgress` from `@bendyline/molen-client/video`). */
export interface ReplayExportProgress {
  phase: string;
  fraction: number;
  frame: number;
  frames: number;
  secondsLeft?: number;
}

export interface ReplayDialogOptions<View extends ReplayView> {
  /** The cameras to offer, in order; the first is selected. */
  cameras: readonly { id: string; label: string }[];
  /** Mount the playback view on `canvas` (sized by the dialog). Aborted when the dialog closes. */
  mount(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<View>;
  /**
   * Encode the replay as an MP4 from `view` (offered when given). The dialog shows its progress,
   * cancels it by aborting `signal`, and offers the file to save.
   */
  exportVideo?(
    view: View,
    settings: ReplayExportSettings,
    signal: AbortSignal,
    onProgress: (progress: ReplayExportProgress) => void,
  ): Promise<Blob>;
  /** The name a saved video gets (default `replay.mp4`). */
  fileName?: string;
  /** Called once the dialog has closed and its view is disposed. */
  onClose?(): void;
}

export interface ReplayDialog {
  close(): void;
  /** Resolves once the dialog has closed. */
  readonly closed: Promise<void>;
}

const SIZES: readonly { label: string; width: number; height: number }[] = [
  { label: '720p', width: 1280, height: 720 },
  { label: '1080p', width: 1920, height: 1080 },
  { label: '1440p', width: 2560, height: 1440 },
];

const STYLE_ID = 'molen-replay-dialog-style';
const STYLE = `
.replay-dialog{box-sizing:border-box;width:min(1100px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:14px 16px;border:1px solid #607b8a;border-radius:12px;background:#0f1a22;color:#e8eef2;font:14px/1.4 system-ui,sans-serif}
.replay-dialog::backdrop{background:rgb(4 10 14 / 70%)}
.replay-dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
.replay-dialog h2{margin:0;font-size:16px;font-weight:600}
.replay-stage{position:relative;width:100%;aspect-ratio:16/9;background:#05090c;border-radius:8px;overflow:hidden}
.replay-stage canvas{display:block;width:100%;height:100%}
.replay-status{position:absolute;left:10px;bottom:8px;margin:0;padding:3px 8px;border-radius:6px;background:rgb(4 10 14 / 70%);font-size:12px}
.replay-transport,.replay-export{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.replay-transport input[type=range]{flex:1 1 240px;min-width:160px}
.replay-transport output{font-variant-numeric:tabular-nums;min-width:96px;text-align:right}
.replay-export progress{flex:1 1 160px;min-width:120px}
.replay-export [data-export-status]{font-variant-numeric:tabular-nums}
.replay-export a{color:#9fd0ee}
.replay-dialog button,.replay-dialog select{font:inherit;color:inherit;background:#1d2d38;border:1px solid #607b8a;border-radius:6px;padding:4px 10px}
.replay-dialog button:disabled,.replay-dialog select:disabled,.replay-dialog input:disabled{opacity:.5}
.replay-dialog button:focus-visible,.replay-dialog select:focus-visible,.replay-dialog input:focus-visible,.replay-dialog a:focus-visible{outline:2px solid #9fd0ee;outline-offset:2px}
`;

function clock(seconds: number): string {
  const whole = Math.max(0, seconds);
  const minutes = Math.floor(whole / 60);
  const rest = whole - minutes * 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, '0')}`;
}

function megabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Open the replay dialog. The host pauses its own view first and resumes it in `onClose`. */
export function openReplayDialog<View extends ReplayView>(
  options: ReplayDialogOptions<View>,
): ReplayDialog {
  if (document.getElementById(STYLE_ID) === null) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = STYLE;
    document.head.append(style);
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'replay-dialog';
  dialog.setAttribute('aria-labelledby', 'replay-title');
  dialog.innerHTML = `
    <header>
      <h2 id="replay-title">Replay</h2>
      <button type="button" data-close>Close</button>
    </header>
    <div class="replay-stage">
      <canvas aria-label="The replay"></canvas>
      <p class="replay-status" role="status">Loading the scene…</p>
    </div>
    <div class="replay-transport">
      <button type="button" data-play>Pause</button>
      <input type="range" min="0" max="1" step="0.001" value="0" aria-label="Position in the replay" />
      <output aria-live="off">0:00.0 / 0:00.0</output>
      <label>Camera <select data-camera></select></label>
    </div>
    <div class="replay-export" hidden>
      <label>Size <select data-size></select></label>
      <label>Quality <select data-quality>
        <option value="normal">Normal</option>
        <option value="high" selected>High</option>
      </select></label>
      <label title="OpenStreetMap and the terrain sources ask to be credited in a video you share"><input type="checkbox" data-credits checked /> Data credits</label>
      <button type="button" data-export>Export MP4</button>
      <progress max="1" value="0" hidden aria-label="Export progress"></progress>
      <span data-export-status role="status"></span>
      <a data-save hidden>Save MP4</a>
    </div>`;
  const canvas = dialog.querySelector('canvas') as HTMLCanvasElement;
  const status = dialog.querySelector('.replay-status') as HTMLParagraphElement;
  const playButton = dialog.querySelector('[data-play]') as HTMLButtonElement;
  const scrubber = dialog.querySelector('input[type=range]') as HTMLInputElement;
  const readout = dialog.querySelector('output') as HTMLOutputElement;
  const cameraSelect = dialog.querySelector('[data-camera]') as HTMLSelectElement;
  const exportRow = dialog.querySelector('.replay-export') as HTMLDivElement;
  const sizeSelect = dialog.querySelector('[data-size]') as HTMLSelectElement;
  const qualitySelect = dialog.querySelector('[data-quality]') as HTMLSelectElement;
  const creditsBox = dialog.querySelector('[data-credits]') as HTMLInputElement;
  const exportButton = dialog.querySelector('[data-export]') as HTMLButtonElement;
  const exportBar = dialog.querySelector('progress') as HTMLProgressElement;
  const exportStatus = dialog.querySelector('[data-export-status]') as HTMLSpanElement;
  const saveLink = dialog.querySelector('[data-save]') as HTMLAnchorElement;
  for (const camera of options.cameras) cameraSelect.add(new Option(camera.label, camera.id));
  for (const [index, size] of SIZES.entries())
    sizeSelect.add(new Option(size.label, String(index), false, size.label === '1080p'));
  saveLink.download = options.fileName ?? 'replay.mp4';
  exportRow.hidden = options.exportVideo === undefined;
  document.body.append(dialog);

  const abort = new AbortController();
  let view: View | undefined;
  let frame = 0;
  let scrubbing = false;
  let exporting: AbortController | undefined;
  let savedUrl: string | undefined;
  let resolveClosed: () => void = () => {};
  const closed = new Promise<void>((resolve) => {
    resolveClosed = resolve;
  });

  const sync = (): void => {
    frame = requestAnimationFrame(sync);
    const playback = view?.playback;
    if (playback === undefined) return;
    if (!scrubbing)
      scrubber.value = String(playback.duration > 0 ? playback.time / playback.duration : 0);
    readout.value = `${clock(playback.time)} / ${clock(playback.duration)}`;
    playButton.textContent = playback.playing ? 'Pause' : 'Play';
  };

  const setExporting = (running: boolean): void => {
    for (const control of [
      playButton,
      scrubber,
      cameraSelect,
      sizeSelect,
      qualitySelect,
      creditsBox,
    ])
      control.disabled = running;
    exportButton.textContent = running ? 'Cancel' : 'Export MP4';
    exportBar.hidden = !running;
  };

  const forgetSaved = (): void => {
    if (savedUrl !== undefined) URL.revokeObjectURL(savedUrl);
    savedUrl = undefined;
    saveLink.hidden = true;
    saveLink.removeAttribute('href');
  };

  const startExport = (): void => {
    const encode = options.exportVideo;
    if (encode === undefined || view === undefined || exporting !== undefined) return;
    const size = SIZES[Number(sizeSelect.value)] ?? SIZES[1];
    if (size === undefined) return;
    const settings: ReplayExportSettings = {
      width: size.width,
      height: size.height,
      quality: qualitySelect.value === 'normal' ? 'normal' : 'high',
      credits: creditsBox.checked,
    };
    forgetSaved();
    const run = new AbortController();
    exporting = run;
    setExporting(true);
    exportBar.value = 0;
    exportStatus.textContent = 'Preparing…';
    encode(view, settings, run.signal, (progress) => {
      exportBar.value = progress.fraction;
      exportStatus.textContent =
        progress.phase === 'rendering'
          ? `Frame ${progress.frame} of ${progress.frames}${progress.secondsLeft !== undefined ? ` · about ${Math.ceil(progress.secondsLeft)} s left` : ''}`
          : progress.phase === 'preparing'
            ? 'Loading the scene…'
            : progress.phase === 'finishing'
              ? 'Finishing…'
              : 'Checking the encoder…';
    })
      .then(
        (blob) => {
          if (abort.signal.aborted) return;
          savedUrl = URL.createObjectURL(blob);
          saveLink.href = savedUrl;
          saveLink.hidden = false;
          exportStatus.textContent = `Ready · ${megabytes(blob.size)}`;
          saveLink.focus();
        },
        (error: unknown) => {
          if (abort.signal.aborted) return;
          if (run.signal.aborted) exportStatus.textContent = 'Export cancelled.';
          else {
            console.error('The replay could not be exported:', error);
            exportStatus.textContent = `Export failed: ${error instanceof Error ? error.message : String(error)}`;
          }
        },
      )
      .finally(() => {
        if (exporting === run) exporting = undefined;
        if (!abort.signal.aborted) setExporting(false);
      });
  };

  // Closing by the button, by Escape (the dialog's own close event) or by the host: once.
  const close = (): void => {
    if (abort.signal.aborted) return;
    abort.abort();
    exporting?.abort();
    cancelAnimationFrame(frame);
    if (dialog.open) dialog.close();
    view?.dispose();
    view = undefined;
    forgetSaved();
    dialog.remove();
    options.onClose?.();
    resolveClosed();
  };

  dialog.addEventListener('close', close);
  (dialog.querySelector('[data-close]') as HTMLButtonElement).addEventListener('click', close);
  playButton.addEventListener('click', () => {
    const playback = view?.playback;
    if (playback === undefined) return;
    if (playback.playing) playback.pause();
    else playback.play();
  });
  scrubber.addEventListener('pointerdown', () => {
    scrubbing = true;
  });
  scrubber.addEventListener('pointerup', () => {
    scrubbing = false;
  });
  scrubber.addEventListener('input', () => {
    const playback = view?.playback;
    if (playback !== undefined) playback.seek(Number(scrubber.value) * playback.duration);
  });
  cameraSelect.addEventListener('change', () => view?.playback?.setCamera(cameraSelect.value));
  exportButton.addEventListener('click', () => {
    if (exporting !== undefined) exporting.abort(new Error('Export cancelled'));
    else startExport();
  });
  // Space plays and pauses wherever focus is in the dialog, except on its own controls.
  dialog.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' || exporting !== undefined) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, select, input, a') !== null) return;
    event.preventDefault();
    playButton.click();
  });

  dialog.showModal();
  playButton.focus();
  frame = requestAnimationFrame(sync);
  options
    .mount(canvas, abort.signal)
    .then(
      (mounted) => {
        if (abort.signal.aborted) {
          mounted.dispose();
          return;
        }
        view = mounted;
        const first = options.cameras[0];
        if (first !== undefined) mounted.playback?.setCamera(first.id);
        status.textContent = 'Loading the scene…';
        return mounted.whenIdle().then(() => {
          if (!abort.signal.aborted) status.hidden = true;
        });
      },
      (error: unknown) => {
        if (abort.signal.aborted) return;
        console.error('The replay could not load:', error);
        status.textContent = 'The replay could not load.';
      },
    )
    .catch(() => {
      // whenIdle rejects when the view is disposed while loading: the dialog has closed.
    });

  return { close, closed };
}
