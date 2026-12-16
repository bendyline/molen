import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/camera-track.ts',
    'src/hud.ts',
    'src/vite.ts',
    'src/vehicles.ts',
    'src/glass.ts',
    'src/instancing.ts',
    'src/aircraft.ts',
    'src/navigation.ts',
    'src/markers.ts',
    'src/audio.ts',
    'src/video.ts',
    'src/instruments.ts',
    'src/text.ts',
    'src/snow.ts',
    'src/console.ts',
    'src/controllers.ts',
    'src/controllers-database.ts',
  ],
  format: 'esm',
  dts: true,
  clean: true,
  // three + its addons subpaths (GLTFLoader etc.) stay external — one pinned install.
  deps: { neverBundle: [/^three(\/.*)?$/] },
});
