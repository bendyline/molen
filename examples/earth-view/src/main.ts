// The whole Earth view in one call: mountEarthView over host-selected terrain packages and the
// content packs, with worker offload, a photo-pin marker, mode buttons and the required credits.
// `?mode=walk|drive|fly` starts on foot, in a car or in the air; `?lat=&lon=&range=` choose the
// first view; `?ambient=0` turns off ambient life (traffic, people, trains and aircraft);
// `?package=<manifest>|qualla` replaces the regional packages with one terrain package;
// `?companion=1` gives the walker a body (V for third person) and a companion who follows it,
// rides along in the passenger seat and steps out again. The "Replace Needle" button swaps the
// Space Needle for a place of the host's own and back (a map override); `?override=1` mounts
// with it already in place.

import {
  migrateNavigationControlsV1,
  navigationControlCatalog,
} from '@bendyline/molen-client/controllers';
import { composeMarkerImage } from '@bendyline/molen-client/markers';
import { exportVideo } from '@bendyline/molen-client/video';
import {
  createClipVideoSource,
  EARTH_PLAYBACK_CAMERAS,
  type EarthOverride,
  type EarthPlaybackCamera,
  type EarthView,
  type EarthViewMode,
  type EarthViewOptions,
  earthClipStart,
  loadEarthContent,
  mountEarthView,
  openPacksFromIndex,
} from '@bendyline/molen-earth/client';
import type { TerrainPackageDescriptor } from '@bendyline/molen-terrain/kernel';
import dioramaCatalog from '../../../content/dioramas/placements.json';
import { openReplayDialog } from '../../shared/replay-dialog';
import { loadDiorama } from './load-diorama.js';
import { SAMMAMISH_TERRAIN, SEATTLE_TERRAIN } from './terrain-regions.js';

declare global {
  interface Window {
    /** For tests and the console. */
    __earthView?: EarthView;
    /** The replay dialog's view while it is open, for tests and the console. */
    __earthReplay?: EarthView;
  }
}

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('view') as HTMLCanvasElement;
const stage = document.getElementById('stage') as HTMLDivElement;
const message = document.getElementById('message') as HTMLParagraphElement;
const credit = document.getElementById('credit') as HTMLParagraphElement;
const controls = document.getElementById('modes') as HTMLFieldSetElement;
const help = document.getElementById('help') as HTMLParagraphElement;
const retry = document.getElementById('retry') as HTMLButtonElement;
retry.addEventListener('click', () => location.reload());

const SPACE_NEEDLE = { latitude: 47.62051, longitude: -122.3493 };

/**
 * A map override: the rectangle around the Space Needle is cleared (the landmark, the mapped
 * footprints, trees, street furniture and parking) and the host's own place stands there. Its
 * contents are laid out in meters from the rectangle's center, +x east and +z south. Buildings
 * are generated like the rest of the city; the people, the car and the market scene come and go
 * with the override.
 */
const NEEDLE_YARD: EarthOverride = {
  id: 'needle-yard',
  area: { center: [SPACE_NEEDLE.longitude, SPACE_NEEDLE.latitude], size: [150, 110] },
  surface: 'plaza',
  buildings: [
    {
      id: 'warehouse',
      rect: { center: [-40, -20], size: [56, 36] },
      height: 10,
      use: 'warehouse',
      wall: '#b9b4a8',
      name: 'Needle Street Warehouse',
    },
    { id: 'office', rect: { center: [-46, 30], size: [26, 16] }, levels: 2, use: 'office' },
  ],
  props: [
    { id: 'lamp-nw', kind: 'street_lamp', position: [-70, -50] },
    { id: 'lamp-ne', kind: 'street_lamp', position: [70, -50] },
    { id: 'lamp-sw', kind: 'street_lamp', position: [-70, 50] },
    { id: 'lamp-se', kind: 'street_lamp', position: [70, 50] },
    { id: 'bench-a', kind: 'bench', position: [4, -30], heading: Math.PI / 2 },
    { id: 'bench-b', kind: 'bench', position: [4, 30], heading: Math.PI / 2 },
    { id: 'rack', kind: 'bike_rack', position: [-26, 44] },
    { id: 'tree-a', kind: 'tree', position: [-8, 48], height: 9, crownDiameter: 6 },
    { id: 'tree-b', kind: 'tree', position: [20, 48], height: 11, crownDiameter: 7 },
    { id: 'tree-c', kind: 'tree', position: [48, 48], height: 9, crownDiameter: 6 },
  ],
  actors: [
    {
      id: 'foreman',
      figure: { preset: 'human.adult', palette: { top: '#d9822b' } },
      position: [-8, -6],
      heading: Math.PI / 2,
      interactable: true,
    },
    {
      id: 'visitor',
      figure: { preset: 'human.adult', height: 1.64, palette: { top: '#3d5a80' } },
      position: [2, 12],
      behaviour: { kind: 'goTo', to: [2, -36] },
    },
    { id: 'dog', figure: { preset: 'dog' }, position: [-6, -4], heading: Math.PI / 2 },
  ],
  vehicles: [
    {
      id: 'van',
      type: 'molen.entities.vehicle.sedan',
      position: [-22, 44],
      heading: Math.PI / 2,
      color: '#2f5a3b',
    },
  ],
  // A scripted scene on the east half of the yard, loaded while the viewer is near.
  scene: {
    load: (signal) => loadDiorama('market', signal),
    position: [40, 0],
    groundFootprint: [28, 22],
  },
};

let hideTimer = 0;
function show(text: string): void {
  message.textContent = text;
  message.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    message.hidden = true;
  }, 5000);
}

async function main(): Promise<void> {
  // molen.dev names its hosted assets index with this tag (docs-site/scripts/stage-hosted.mjs);
  // elsewhere the packs sit beside the page.
  const packIndex =
    document.querySelector<HTMLMetaElement>('meta[name="molen-packs"]')?.content ||
    'packs/index.json';
  const content = await openPacksFromIndex(new URL(packIndex, location.href)).then((packs) =>
    loadEarthContent(packs),
  );
  // molen.dev keeps one copy of the regions, the World Explorer's, and names it the same way.
  const terrainRoot = new URL(
    document.querySelector<HTMLMetaElement>('meta[name="molen-terrain"]')?.content || 'terrain/',
    location.href,
  );
  const manifests = new Map<string, TerrainPackageDescriptor>();
  // `?package=<manifest>` serves one package everywhere; `?package=qualla` follows qualla.com's
  // current release through the examples dev server's proxy (examples/home/qualla-proxy.mjs).
  const packageParam = params.get('package');
  const fixedManifest =
    packageParam === null
      ? undefined
      : packageParam === 'qualla'
        ? await fetch('/qualla/_data/terrain/current.json')
            .then((response) => response.json() as Promise<{ package: string }>)
            .then(
              (pointer) =>
                new URL(pointer.package, new URL('/qualla/_data/terrain/', location.href)),
            )
        : new URL(packageParam, location.href);

  // What the live view and a replay of it share: where terrain comes from, the content packs,
  // ambient life and the worker factories.
  const terrainSource: EarthViewOptions['terrainSource'] = async ({ longitude }, signal) => {
    const region =
      fixedManifest !== undefined
        ? 'package'
        : longitude < -122.15
          ? SEATTLE_TERRAIN
          : SAMMAMISH_TERRAIN;
    const manifestUrl = fixedManifest ?? new URL(`${region}/terrain-package.json`, terrainRoot);
    let terrain = manifests.get(region);
    if (terrain === undefined) {
      const response = await fetch(manifestUrl, { signal });
      if (!response.ok) throw new Error(`Terrain ${region}: HTTP ${response.status}`);
      terrain = (await response.json()) as TerrainPackageDescriptor;
      manifests.set(region, terrain);
    }
    return { key: region, terrain, baseUrl: manifestUrl };
  };
  const ambient: EarthViewOptions['ambient'] =
    params.get('ambient') === '0' ? false : { density: 0.6 };
  // Vite bundles a worker only from the literal `new Worker(new URL(...))` pattern.
  const workers: EarthViewOptions['workers'] = {
    elevation: () =>
      new Worker(new URL('./elevation.worker.ts', import.meta.url), { type: 'module' }),
    landcover: () =>
      new Worker(new URL('./landcover.worker.ts', import.meta.url), { type: 'module' }),
    surface: () => new Worker(new URL('./surface.worker.ts', import.meta.url), { type: 'module' }),
    worldgen: () =>
      new Worker(new URL('./worldgen.worker.ts', import.meta.url), { type: 'module' }),
    material: () =>
      new Worker(new URL('./material.worker.ts', import.meta.url), { type: 'module' }),
  };

  const view = await mountEarthView({
    canvas,
    // The last 30 seconds, kept for the replay (F9 or the Replay button); `?record=0` turns it off.
    recording: params.get('record') === '0' ? false : { seconds: 30 },
    // The player's keys and controllers, kept in this browser (shared with the World explorer).
    inputSettings: loadControlSettings(),
    onInputSettingsChange: (settings) => {
      try {
        localStorage.setItem(CONTROL_SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        // Storage full or blocked: the change still applies until the page closes.
      }
    },
    // A host's own action, bindable on the controls screen like the engine's: `?` shows the help.
    inputActions: [
      {
        id: 'page',
        label: 'This page',
        modes: 'all',
        actions: [
          {
            id: 'page-help',
            label: 'Show or hide the help',
            kind: 'button',
            action: 'page-help',
            keys: ['Slash'],
          },
          {
            id: 'page-replay',
            label: 'Replay the last seconds',
            kind: 'button',
            action: 'page-replay',
            keys: ['F9'],
          },
        ],
      },
    ],
    terrainSource,
    content,
    dioramas: {
      placements:
        params.get('dioramas') === '0'
          ? []
          : dioramaCatalog.placements.map((place) => ({
              ...place,
              groundFootprint: place.groundFootprint as [number, number],
              load: async (signal) => {
                return loadDiorama(place.scene, signal);
              },
            })),
    },
    ambient,
    // Overrides can be there from the start, or set and removed while the view runs (below).
    ...(params.get('override') === '1' ? { overrides: [NEEDLE_YARD] } : {}),
    camera: {
      latitude: Number(
        params.get('lat') ??
          dioramaCatalog.placements.find((place) => place.scene === params.get('diorama'))
            ?.latitude ??
          47.6163,
      ),
      longitude: Number(
        params.get('lon') ??
          dioramaCatalog.placements.find((place) => place.scene === params.get('diorama'))
            ?.longitude ??
          -122.0356,
      ),
      range: Number(params.get('range') ?? (params.has('diorama') ? 180 : 1_800)),
      heading: 0.9,
      pitch: 0.42,
    },
    workers,
    // On touch devices (or `?console=1`): the vehicle's own controls along the bottom.
    console: { container: stage, ...(params.get('console') === '1' ? { touch: 'always' } : {}) },
    // `?snow=1500` lays snow above that height in meters; `?snow=0` covers the lowlands too.
    ...(Number.isFinite(Number(params.get('snow') ?? 'none'))
      ? { weather: { snowCover: { level: Number(params.get('snow')) } } }
      : {}),
  });
  window.__earthView = view;

  // A photo pin: any image works; this one is drawn so the sample has no image assets.
  const photo = document.createElement('canvas');
  photo.width = photo.height = 96;
  const paint = photo.getContext('2d') as CanvasRenderingContext2D;
  const sky = paint.createLinearGradient(0, 0, 0, 96);
  sky.addColorStop(0, '#9fd0ee');
  sky.addColorStop(1, '#2f6f8f');
  paint.fillStyle = sky;
  paint.fillRect(0, 0, 96, 96);
  paint.fillStyle = '#2d5a36';
  paint.beginPath();
  paint.moveTo(0, 96);
  paint.lineTo(34, 44);
  paint.lineTo(58, 70);
  paint.lineTo(78, 50);
  paint.lineTo(96, 96);
  paint.fill();
  view.setMarkers([
    {
      id: 'lake-sammamish',
      latitude: 47.5935,
      longitude: -122.0971,
      elevation: 2,
      size: 64,
      image: composeMarkerImage(photo, { borderColor: '#c4a265' }),
    },
  ]);
  view.on('markerclick', ({ id }) => show(`Marker ${id}`));

  // Required, always-visible credits follow the active terrain region.
  function showCredits(): void {
    credit.replaceChildren();
    for (const [index, entry] of view.credits.entries()) {
      if (index > 0) credit.append(' · ');
      if (entry.url === undefined) credit.append(entry.label);
      else {
        const link = document.createElement('a');
        link.href = entry.url;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = entry.label;
        credit.append(link);
      }
    }
  }
  showCredits();
  view.on('terrainchange', showCredits);

  // Sound comes from the molen.sounds pack in packs/index.json; the button mutes it (remembered).
  const soundButton = document.getElementById('sound') as HTMLButtonElement;
  const readMuted = (): boolean => {
    try {
      return localStorage.getItem('molen.earth-view.muted') === '1';
    } catch {
      return false;
    }
  };
  const applySound = (muted: boolean): void => {
    view.audio?.setMuted(muted);
    soundButton.setAttribute('aria-pressed', String(!muted));
    try {
      localStorage.setItem('molen.earth-view.muted', muted ? '1' : '0');
    } catch {
      // Storage can be unavailable (private windows); the choice just is not remembered.
    }
  };
  soundButton.addEventListener('click', () =>
    applySound(soundButton.getAttribute('aria-pressed') === 'true'),
  );
  // The audio layer loads after the view mounts; apply the remembered choice once it exists.
  view.on('audioready', () => applySound(readMuted()));
  if (view.audio !== undefined) applySound(readMuted());

  // Ambient life: NPC traffic on the mapped streets, pedestrians, trains and aircraft.
  const ambientButton = document.getElementById('ambient') as HTMLButtonElement;
  ambientButton.setAttribute('aria-pressed', String(view.ambientEnabled));
  ambientButton.addEventListener('click', () => {
    view.setAmbientEnabled(!view.ambientEnabled);
    ambientButton.setAttribute('aria-pressed', String(view.ambientEnabled));
    const counts = view.stats().ambient;
    if (view.ambientEnabled && counts !== undefined)
      show(
        `${counts.cars} cars · ${counts.pedestrians} people · ${counts.trains} rail cars nearby`,
      );
    canvas.focus();
  });

  document.getElementById('seattle')?.addEventListener('click', () => {
    view.flyTo({ ...SPACE_NEEDLE, range: 950, heading: 0.9, pitch: 0.48 });
  });

  // Replace the Space Needle with the host's own place, and put it back. The view goes on
  // showing what stood there until the replacement is ready, then says the change is applied.
  const needleButton = document.getElementById('needle') as HTMLButtonElement;
  const replaced = (): boolean => view.overrides.get(NEEDLE_YARD.id) !== undefined;
  needleButton.setAttribute('aria-pressed', String(replaced()));
  needleButton.addEventListener('click', () => {
    if (replaced()) view.overrides.remove(NEEDLE_YARD.id);
    else view.overrides.set(NEEDLE_YARD);
    view.flyTo({ ...SPACE_NEEDLE, range: 380, heading: 0.9, pitch: 0.55 });
    canvas.focus();
  });
  view.on('overridechange', ({ state }) => {
    needleButton.setAttribute('aria-pressed', String(replaced()));
    if (state === 'applied')
      show(
        replaced()
          ? 'A warehouse yard stands where the Space Needle was'
          : 'The Space Needle is back',
      );
  });

  view.on('message', ({ text }) => show(text));

  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-mode]')];
  const syncButtons = (mode: EarthViewMode): void => {
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    help.textContent = {
      orbit:
        'Drag to orbit · scroll to zoom · WASD or arrows to move · Q/E altitude · Tab to controls',
      walk: 'WASD or arrows to walk · Q/E sidestep · drag to look · Shift to run · Space to jump · R to interact · Esc releases mouse',
      drive:
        'W/S or ↑/↓ accelerate / brake · A/D or ←/→ steer · Q/E lean a cycle · Space brake · R exit · V change view',
      fly: 'W/S pitch · A/D bank · Q/E rudder · Z/C power · I engine · G gear · F flaps · R exit · V view',
      observe: 'The camera follows its feed · drag to look around',
    }[mode];
    if (mode === 'drive' && view.vehicleStatus()?.kind === 'boat')
      help.textContent =
        'W/S thrust / reverse · A/D helm · Space opposing thrust · hold Shift to anchor slowly · R dockside exit · V view';
  };
  view.on('modechange', ({ mode }) => syncButtons(mode));
  // Buttons are host controls: they always switch (`force`), and Drive adds a car on the nearest
  // road when none is parked within reach.
  const ride = document.getElementById('ride') as HTMLSelectElement;
  view.walker.setAvatar({ figure: { preset: 'human.adult', palette: { top: '#2f5a3b' } } });
  const requestedRide = params.get('vehicle');
  if (requestedRide !== null && [...ride.options].some((option) => option.value === requestedRide))
    ride.value = requestedRide;
  const enter = (mode: EarthViewMode): boolean =>
    view.setMode(mode, mode === 'drive' ? { vehicle: ride.value, force: true } : { force: true });
  for (const button of buttons) {
    button.addEventListener('click', () => {
      enter(button.dataset.mode as EarthViewMode);
      canvas.focus();
    });
  }
  const enterBoat = (): void => {
    view.setMode('drive', { vehicle: 'molen.entities.watercraft.speedboat', force: true });
    help.textContent =
      'W/S thrust / reverse · A/D helm · Space reverse thrust · hold Shift to anchor below walking speed · R dockside exit · V view';
    canvas.focus();
  };
  document.getElementById('boat')?.addEventListener('click', enterBoat);
  if (params.has('boat')) enterBoat();
  if (params.get('companion') === '1') followMe(view);
  const startMode = params.get('mode');
  message.hidden = true;
  if (startMode === 'walk' || startMode === 'drive' || startMode === 'fly') enter(startMode);
  controls.disabled = false;
  view.input.map.onPress('page-help', () => {
    help.hidden = !help.hidden;
  });
  // The replay: the last seconds in a second view at Ultra, while this one waits.
  const replayButton = document.createElement('button');
  replayButton.type = 'button';
  replayButton.textContent = 'Replay';
  replayButton.title = 'Replay the last seconds (F9)';
  controls.append(replayButton);
  let replaying = false;
  const openReplay = (): void => {
    if (replaying) return;
    const clip = view.recorder?.snapshot();
    if (clip === undefined) {
      show('Nothing recorded yet: play for a moment first');
      return;
    }
    replaying = true;
    view.setPaused(true);
    openReplayDialog({
      cameras: EARTH_PLAYBACK_CAMERAS.map((id) => ({ id, label: REPLAY_CAMERAS[id] })),
      mount: (replayCanvas) =>
        mountEarthView({
          canvas: replayCanvas,
          terrainSource,
          content,
          ambient,
          workers,
          overrides: [...view.overrides.list()],
          quality: 'ultra',
          audio: false,
          camera: earthClipStart(clip),
          playback: { clip },
        }).then((replay) => {
          window.__earthReplay = replay;
          return replay;
        }),
      exportVideo: async (replay, settings, signal, onProgress) => {
        const source = createClipVideoSource(replay, {
          width: settings.width,
          height: settings.height,
          fps: 30,
          credits: settings.credits,
        });
        try {
          const result = await exportVideo(source, {
            quality: settings.quality,
            signal,
            onProgress,
          });
          if (source.incompleteFrames.length > 0)
            console.warn(
              `${source.incompleteFrames.length} replay frames were drawn before their scene finished loading`,
            );
          return result.blob;
        } finally {
          source.dispose();
        }
      },
      fileName: `earth-replay-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.mp4`,
      onClose: () => {
        window.__earthReplay = undefined;
        replaying = false;
        view.setPaused(false);
        canvas.focus();
      },
    });
  };
  replayButton.addEventListener('click', openReplay);
  view.input.map.onPress('page-replay', openReplay);
  const closeControls = addControlsButton(view, controls, canvas);
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    clearTimeout(hideTimer);
    closeControls();
    view.dispose();
  });
}

const CONTROL_SETTINGS_KEY = 'molen:input-settings:v1';

/** How the replay dialog names its cameras. */
const REPLAY_CAMERAS: Record<EarthPlaybackCamera, string> = {
  recorded: 'As played',
  cockpit: 'Cockpit',
  chase: 'Chase',
  front: 'Front',
  flyby: 'Fly-by',
  orbit: 'Orbit',
  cinematic: 'Cinematic',
};

/** Stored controls, converting the retired controller dialog's save the first time. */
function loadControlSettings(): unknown {
  try {
    const saved = localStorage.getItem(CONTROL_SETTINGS_KEY);
    if (saved !== null) return JSON.parse(saved);
    const old = localStorage.getItem('molen:navigation-controls:v1');
    return old === null
      ? undefined
      : migrateNavigationControlsV1(JSON.parse(old), navigationControlCatalog());
  } catch {
    return undefined;
  }
}

/**
 * A "Controls" button that opens the controls screen in a dialog. React and the screen load the
 * first time it opens. Returns the function that removes them.
 */
function addControlsButton(
  view: Awaited<ReturnType<typeof mountEarthView>>,
  container: HTMLElement,
  canvas: HTMLElement,
): () => void {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Controls';
  container.append(button);
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Controls');
  dialog.style.cssText =
    'box-sizing:border-box;width:min(1080px,calc(100vw - 24px));height:min(860px,calc(100dvh - 24px));padding:14px 16px;border:1px solid #607b8a;border-radius:12px;background:#0f1a22;color:#e8eef2;overflow:auto';
  const host = document.createElement('div');
  dialog.append(host);
  document.body.append(dialog);
  let unmount: (() => void) | undefined;
  button.addEventListener('click', async () => {
    if (dialog.open) return;
    dialog.showModal();
    const { mountControlsPanel } = await import('./controls-panel.js');
    if (!dialog.open || unmount !== undefined) return;
    unmount = mountControlsPanel(host, {
      model: view.controls,
      mode: view.mode === 'fly' ? 'pilot' : view.mode === 'orbit' ? 'camera' : view.mode,
      onDone: () => dialog.close(),
    });
  });
  dialog.addEventListener('close', () => {
    unmount?.();
    unmount = undefined;
    canvas.focus();
  });
  return () => {
    unmount?.();
    dialog.remove();
    button.remove();
  };
}

/**
 * A companion on foot: it appears beside the walker, follows it, climbs into whatever the viewer
 * drives off in (the follower reports `target-mounted`), and steps out and follows again once the
 * viewer is back on foot. The walker gets a body for the third-person view (V).
 */
function followMe(view: EarthView): void {
  view.walker.setAvatar({ figure: { preset: 'human.adult', palette: { top: '#2f5a3b' } } });
  let companion: string | undefined;
  view.on('frame', ({ mode, viewer }) => {
    if (companion !== undefined || mode !== 'walk' || !view.walker.ready) return;
    const [x, z] = view.toWorld(viewer.latitude, viewer.longitude);
    companion = view.actors.add({
      figure: { preset: 'human.adult', height: 1.66, palette: { top: '#b0553a' } },
      ...view.toGeo(x + Math.cos(viewer.heading) * 2, z + Math.sin(viewer.heading) * 2),
      heading: viewer.heading,
      behaviour: { kind: 'follow', target: 'viewer' },
      interactable: true,
    });
    view.actors.lookAt(companion, 'viewer');
  });
  view.on('actorchange', ({ id, change, reason }) => {
    if (id !== companion) return;
    const vehicle = view.interactable().id;
    if (change === 'stuck' && reason === 'target-mounted' && vehicle !== undefined)
      view.actors.setBehaviour(id, { kind: 'board', vehicle, force: true });
    else if (change === 'alighted')
      view.actors.setBehaviour(id, { kind: 'follow', target: 'viewer' });
  });
  view.on('modechange', ({ mode }) => {
    if (mode === 'walk' && companion !== undefined && view.actors.pose(companion)?.mounted)
      view.actors.setBehaviour(companion, { kind: 'alight' });
  });
}

void main().catch((error: unknown) => {
  console.error('Earth view could not load:', error);
  clearTimeout(hideTimer);
  message.textContent = 'Earth view could not load. Check your connection and try again.';
  message.hidden = false;
  retry.hidden = false;
});
