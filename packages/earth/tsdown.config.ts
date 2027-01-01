import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/client.ts',
    'src/sites.ts',
    'src/routes.ts',
    'src/type-catalog.ts',
    'src/workers/elevation.ts',
    'src/workers/landcover.ts',
    'src/workers/surface.ts',
    'src/workers/worldgen.ts',
    'src/workers/material.ts',
    'src/workers/semantic.ts',
    'src/workers/shared.ts',
  ],
  format: 'esm',
  dts: true,
  clean: true,
  // One three.js and one client in the host's bundle; every molen package stays a real import.
  deps: { neverBundle: [/^three(\/.*)?$/, /^@bendyline\/molen-/] },
  // Keep the vehicle runtimes (road vehicles, aircraft, trains) in their own chunk as the client
  // grows, so the entry stays under the package-content gate's per-chunk limit. This is code;
  // fleets, liveries and models remain in the content packs.
  outputOptions: {
    codeSplitting: {
      groups: [
        // Type catalogs: the pure `/type-catalog` code pack builds import in Node (no three.js).
        { name: 'types', test: /[/\\]client[/\\]type-catalog\.ts$/ },
        { name: 'vehicles', test: /[/\\]client[/\\](vehicles|aircraft|trains)\.ts$/ },
        { name: 'harbors', test: /[/\\]client[/\\]harbor[a-z-]*\.ts$/ },
        // Staging (sequences, their player, cast and cameras) and the building queries.
        {
          name: 'stage',
          test: /[/\\]client[/\\](stage[a-z-]*|buildings|building-search|frame-waiters)\.ts$/,
        },
        // People on foot: actors, the player's avatar and the parachute.
        { name: 'figures', test: /[/\\]client[/\\](actors|avatar|parachute)\.ts$/ },
        // Getting about inside landmarks: their doors and lifts, and monorail guideways.
        { name: 'transit', test: /[/\\]client[/\\](portals|guideway)\.ts$/ },
        // Site fitting: the pure `/sites` code both entries share, which imports no three.js.
        { name: 'sites', test: /[/\\]sites[/\\][a-z-]+\.ts$/ },
        // Driving a given line: the pure `/routes` code, which imports no three.js either.
        { name: 'routes', test: /[/\\]client[/\\]route-driver\.ts$/ },
        // What a view adds for it: the survey's tile observer and override ghosts.
        { name: 'site-tools', test: /[/\\]client[/\\](site-survey|override-preview)\.ts$/ },
        // Replays: the recorder and its clips, their playback, the replay cameras, director and
        // controller, a filmed take's shot list, and the frames a video is made of.
        { name: 'clips', test: /[/\\]client[/\\](clip[a-z-]*|replay[a-z-]*|film-replay)\.ts$/ },
        // Lights in the dark: street lamps, car beams and aircraft lights through the lamp field.
        { name: 'lighting', test: /[/\\]client[/\\]night-lighting\.ts$/ },
        // Ambient life: traffic and walkers on the streamed map, and who sits in the cars.
        { name: 'ambient', test: /[/\\]client[/\\](ambient|occupant-seats)\.ts$/ },
        // Sound: the view's audio, its soundscapes and birdsong, terrain and vehicle sound.
        {
          name: 'audio',
          test: /[/\\]client[/\\](audio[a-z-]*|vehicle-audio|soundscape-catalog|birdsong)\.ts$/,
        },
        // The sky over a view: its clock, climate, atmosphere, light and lightning.
        {
          name: 'sky',
          test: /[/\\]client[/\\](sky-climate|sky-clock|atmosphere|look|strikes)\.ts$/,
        },
        // Airports: their catalog, graded ground, lights, and the aircraft on their stands.
        { name: 'airports', test: /[/\\]client[/\\]airport[a-z-]*\.ts$/ },
        // The ground a pack corrects or paints: roads and their signs, sites, water, land cover.
        {
          name: 'ground',
          test: /[/\\]client[/\\](road-alignments|road-signs|site-grades|site-grade-regions|water-features|landcover-patches|ground-surface|regional-ground|regional-water)\.ts$/,
        },
        // What a view costs: quality levels, budgets and the resource report.
        {
          name: 'performance',
          test: /[/\\]client[/\\](performance|detail-levels|resource-report)\.ts$/,
        },
      ],
    },
  },
});
