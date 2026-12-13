// A set piece played between moments of play: the crew chief at a small airfield office welcomes
// you to the company, shows you the car and the aircraft, and introduces a visitor who walks in.
// The page writes the piece as data (molen/set-piece@1), compiles it, lets the director cut it,
// and plays it with @bendyline/molen-stage/client; the speech bubble over the speaker is the
// page's own HTML, placed each frame from the player's `anchor`.

import { loadEarthContent, openPacksFromIndex } from '@bendyline/molen-earth/client';
import { compileSetPiece, type SetPieceDoc } from '@bendyline/molen-stage';
import { mountSetPiece, type SetPiecePlayback } from '@bendyline/molen-stage/client';

/** A sign's artwork as a livery graphic: a dark plate with a gold band. */
const SIGN = {
  aspect: 3.2,
  shapes: [
    {
      color: '#22313a',
      points: [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    },
    {
      color: '#d9a531',
      points: [
        [0.06, 0.38],
        [0.94, 0.38],
        [0.94, 0.62],
        [0.06, 0.62],
      ],
    },
    {
      color: '#f5efe2',
      points: [
        [0.08, 0.72],
        [0.3, 0.72],
        [0.3, 0.86],
        [0.08, 0.86],
      ],
    },
  ],
};

const piece: SetPieceDoc = {
  format: 'molen/set-piece@1',
  name: 'Welcome to Sound Tours',
  look: 'morning',
  view: -25,
  set: {
    ground: 'tarmac',
    props: [
      {
        id: 'office',
        building: {
          size: [14, 6.5, 11],
          wall: '#e2ddd2',
          boards: [{ graphic: SIGN, width: 6.4, background: '#22313a' }],
        },
        at: [-2, -14],
        facing: 0,
      },
      {
        id: 'sedan',
        model: 'molen.entities.vehicle.sedan',
        at: [-8, -2.5],
        facing: 75,
        size: [1.9, 1.5, 4.8],
        paint: '#b8362d',
      },
      {
        id: 'plane',
        model: 'molen.entities.aircraft.cessna_172s',
        at: [9.5, -4],
        facing: 215,
        size: [11, 2.7, 8.3],
      },
      { id: 'cone', shape: 'cylinder', at: [4.5, 1.5], size: [0.35, 0.7, 0.35], color: '#e3602b' },
    ],
  },
  marks: { gate: [-10, 6] },
  cast: [
    {
      id: 'chief',
      name: 'Crew chief',
      figure: {
        preset: 'human.adult',
        height: 1.8,
        palette: { top: '#f2d43b', bottom: '#2d4a7a' },
      },
      at: [1.2, 0],
      facing: 'you',
    },
    {
      id: 'you',
      figure: { preset: 'human.adult', palette: { top: '#1f2f4f', bottom: '#1f2f4f' } },
      at: [-1.2, 1.3],
      facing: 'chief',
      silent: true,
    },
    {
      id: 'visitor',
      name: 'Ana P.',
      figure: { preset: 'human.elder', palette: { top: '#7d4fa1', bottom: '#cdbb9d' } },
      at: 'gate',
      offstage: true,
    },
  ],
  script: [
    { pause: 1.6 },
    {
      say: "You must be the new boss. I'm the crew chief. Welcome to Sound Tours.",
      who: 'chief',
      to: 'you',
      gesture: 'wave',
      mood: 'happy',
    },
    {
      say: "It's a small outfit: one car, one plane, and me.",
      who: 'chief',
      to: 'you',
      focus: 'sedan',
      gesture: 'point',
    },
    {
      say: 'The Skyhawk is fuelled and ready when you are.',
      who: 'chief',
      to: 'you',
      focus: 'plane',
      gesture: 'present',
    },
    { do: 'enter', who: 'visitor', target: 'chief' },
    {
      say: "Here's our first customer now. Boss, this is Ana.",
      who: 'chief',
      to: 'you',
      gesture: 'present',
      focus: 'visitor',
    },
    {
      say: "I've waited forty years to see the falls. Will you take me?",
      who: 'visitor',
      to: 'you',
      mood: 'delighted',
      gesture: 'talk',
    },
    {
      say: "Take the car. I'll have the plane ready for the next one.",
      who: 'chief',
      to: 'you',
      gesture: 'nod',
      shot: { kind: 'behind', on: 'you' },
    },
  ],
};

const canvas = document.getElementById('view') as HTMLCanvasElement;
const bubble = document.getElementById('bubble') as HTMLElement;
const who = document.getElementById('who') as HTMLElement;
const line = document.getElementById('line') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;
const next = document.getElementById('next') as HTMLButtonElement;
const skip = document.getElementById('skip') as HTMLButtonElement;

const compiled = compileSetPiece(piece);
if (!compiled.ok) throw new Error(compiled.formatted);
const plan = compiled.plan;

// The car and the aircraft come from the entities pack (pnpm dev:prepare builds it). molen.dev
// names its hosted assets index with this tag (docs-site/scripts/stage-hosted.mjs); elsewhere the
// packs sit beside the page.
const packIndex =
  document.querySelector<HTMLMetaElement>('meta[name="molen-packs"]')?.content ||
  'packs/index.json';
const content = await openPacksFromIndex(new URL(packIndex, location.href), ['molen.entities'])
  .then((packs) => loadEarthContent(packs, { stylePack: false, typeChecks: 'structure' }))
  .catch((error: unknown) => {
    console.warn('No content packs: the car and the aircraft stand as boxes.', error);
    return undefined;
  });

const player = await mountSetPiece({ canvas, plan, ...(content !== undefined ? { content } : {}) });
new ResizeObserver(() => player.resize(canvas.clientWidth, canvas.clientHeight)).observe(canvas);
await player.prepare();
status.textContent = 'Press Next, Space or click to move on.';

let speaker: string | undefined;
player.on('beat', ({ beat }) => {
  if (beat.kind !== 'line' || beat.text === undefined) {
    speaker = undefined;
    bubble.hidden = true;
    return;
  }
  speaker = beat.who;
  who.textContent = plan.cast.find((c) => c.id === beat.who)?.name ?? '';
  line.textContent = beat.text;
  bubble.hidden = false;
});
player.on('frame', () => {
  if (speaker === undefined) return;
  const at = player.anchor(speaker, 'head');
  const rect = canvas.getBoundingClientRect();
  const onScreen = at?.visible === true && at.y > 120;
  bubble.classList.toggle('is-caption', !onScreen);
  // A caption sits where the stylesheet puts it, not where the last head was.
  if (!onScreen) {
    bubble.style.removeProperty('left');
    bubble.style.removeProperty('top');
  }
  if (onScreen && at !== undefined) {
    const x = Math.max(rect.width * 0.12, Math.min(rect.width * 0.88, at.x));
    bubble.style.left = `${x}px`;
    bubble.style.top = `${at.y}px`;
    bubble.style.setProperty(
      '--tail',
      `${50 + ((at.x - x) / Math.max(1, bubble.offsetWidth)) * 100}%`,
    );
  }
});

const playback: SetPiecePlayback = player.play({ pace: 'tap' });
next.onclick = () => playback.advance();
skip.onclick = () => playback.skip();
canvas.onclick = () => playback.advance();
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key === 'Enter') playback.advance();
  if (event.key === 'Escape') playback.skip();
});
void playback.finished.then((outcome) => {
  bubble.hidden = true;
  status.textContent = outcome === 'completed' ? 'The end. Reload to play it again.' : 'Skipped.';
});

Object.assign(window, { __setPiece: { player, playback, plan } });
