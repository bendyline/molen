# The Earth view in WebKit: iPhones, Safari and web views

The Earth view runs in WebKit, as a page in Safari and inside an app's web view (`WKWebView`, which
is what a Capacitor app is), but an iPhone gives that page a hard memory limit it cannot read, and
WebKit spends memory differently from Chromium. This guide records what was measured, what the
engine now does about it, what a host has to do, what did not work, and what is still open.

**State on 5 December 2026.** On an iPhone 14 Pro Max (6 GB, iOS 27.2) the view loads, and with
everything below it flew and walked around the Seattle area for ten minutes at a time: 20 to 40
frames a second on foot, with stories opened along the way. Before the last round (the quality
cap, paced admission, the smaller worker caches) flying into the city ended the page in every
attempt. Two things
remain: one page was still ended when a story with pictures played over a flight that was loading
ground (the host now holds the view for that; see "What a host must do"), and ground sharpens
slowly in flight (see "Limits and open work").

Everything here that trades something for memory is confined to the **low-memory profile**
(`EarthViewOptions.lowMemory`). Desktops and phones that report 8 GiB or more keep every copy and
cache. That is deliberate: each trade costs something elsewhere, and only a device with a hard
limit should pay it.

## The constraint

- **The limit.** iOS ends a web view's page process (`com.apple.WebKit.WebContent`) when its
  footprint passes a fixed limit: about 1,536 MB on an iPhone 14 Pro Max. The kill is a jetsam
  `highwater` event. The page gets no error and cannot read the limit or its own usage
  (`performance.memory` is Chromium's; Safari and web views report no `deviceMemory` either).
- **What a host sees.** A Capacitor app reloads the dead page at the same URL. If that URL opens the
  Earth view, the app loops. A host needs a guard of its own (see "What a host must do").
- **The limit counts the page process.** WebGL runs in WebKit's GPU process, so buffers and
  textures on the GPU are not in the page's footprint; the page's own copies of them are. A kill
  report from the phone showed the page at 1,539 MB and the GPU process at 159 MB (218 at most).
- **Before the limit, a warning.** Well short of the limit iOS warns the process, and WebKit
  answers with a full collection and sweep on the page's thread and discards compiled code. On the
  phone, frame gaps of 0.4 to 1.2 s came in the half minute before a kill, and one lock-up left no
  kill report at all. The warning is the likely cause of both; that was inferred from timing, not
  confirmed.

## How WebKit differs from Chromium here

Chromium's live heap for the same flight is about 500 MiB and the browser never ends the page, so
none of this shows on a desktop or on Android. Judge by WebKit's footprint, never Chromium's heap.

| Behavior | Measured | Consequence |
| --- | --- | --- |
| Each heap is sized from its live data. Below a quarter of the limit (384 MiB on this phone) JavaScriptCore lets a heap double before a full collection; above it, grow by half | Page capacity 880 MiB over 262 MiB live (open ocean); 1.0 to 1.25 GB over 600 (Seattle) | A megabyte of live data costs one and a half to two of footprint, on every thread |
| The heap does not shrink back. Blocks hold live and dead cells together and are never compacted | 12 s into a Seattle arrival the JavaScript heaps held 1.57 GiB of blocks (50,266) | Garbage made while the heap grows sets the footprint for the session: "a load that peaks high stays high" |
| Every worker is its own heap, with its own compiled code, its own copy of what it is sent, and its own garbage | A worker per role: 2.4 GB loading, 1.5 GB settled. One shared worker: 1.5 and 1.0 | One worker for every role |
| Parsed JSON is large: objects carry no compressed pointers | A 16 MB types document: +145 MiB, against 26 MiB in Chromium | Parse less, and not in every worker |
| A typed array made by length (`new Float32Array(n)`, over about 1 KB) keeps its storage until the collector sweeps the block its header is in | 300 MiB of dropped arrays still held 12 to 16 s and several collections later. Made over an explicit `ArrayBuffer`: freed within 2 s. Detached (`buffer.transfer(0)`): freed at once | Reuse working arrays, and detach the ones dropped |
| Typed-array storage counts toward the heap size the collector paces itself by | — | Live vertex data also raises how much garbage the heap tolerates |

## A model of the peak

The load's peak footprint is about

**1.5 × the page's live data + 2 × the worker's live data + 250 MB**

(2 × for the page too while it is under 384 MiB). The 250 MB is compiled code (50 to 70 MB),
graphics, audio and WebKit's own allocations. It fits every place measured, in a warm profile with
the low-memory profile on:

| Place (flight) | Page live | Worker live | Model | Measured peak |
| --- | --- | --- | --- | --- |
| Open ocean | 262 MiB | 68 MiB | 0.91 GB | 0.9 to 1.0 GB |
| Sedona | 440 | 133 | 1.18 GB | 1.15 to 1.24 GB |
| Seattle, before the last round | 600 | 150 | 1.45 GB | 1.28 to 1.52 GB |
| Seattle, after it | 445 to 525 | 95 to 125 | 1.1 to 1.3 GB | 1.13 to 1.30 GB |

So there are three levers, in this order: live data on the page, live data in the worker, and how
fast the page makes garbage while its heap is still growing. Switching every optional feature off
at once lowered live data by 160 MiB and did not move the peak of the first seconds, which is the
startup transient the third lever addresses.

Even with nothing to draw the view costs about 0.9 GB in WebKit (the same host's 2D map: 0.1 GB).
That base is the engine's code, its content documents and the heap's growth while they load.

## What the engine does

### The low-memory profile

`lowMemory` is on by itself for a touch-first device that does not report 8 GiB or more
(`earthLowMemoryDevice()`), which is every iPhone and iPad, since they report nothing. Explicit
options win over its defaults.

| Setting | Otherwise | Profile | Cost |
| --- | --- | --- | --- |
| Workers | One per role (six roles) | Every role in one worker, when the host offers `workers.shared` | Generation runs on one thread |
| `memoryBudget` | 192 to 2,048 MiB by device | 128 MiB | Less ground kept out of sight |
| `maxQualityLevel` | 3 (Balanced) | 2 (Medium) | — |
| Tile and layer loads in flight | 12 and 24 | 4 and 6 | Slower arrival |
| Ground past the view | 20°, at 0.4 of the view's detail, plus a 12 km surround | 10° at 0.25, no surround | A fast turn shows coarser ground first |
| Warm cache's share of the budget | 0.5 | 0.25 | A return rebuilds sooner |
| Generated buildings kept for returning tiles | At least a quarter of the budget | At most an eighth | The same |
| `prefetch` | On | Off | No reading ahead of the camera |
| Decoded map-tile caches (`decodedTileCache`) | 16 to 48 tiles each | A quarter | A tile is decoded again on return |
| Road grading's kept tiles (`cacheScale`) | Roads for 160 tiles, 48 height fields | A quarter | Roads graded again on return |
| Decoded height tiles (`maxDecodedArchiveTiles`) | 64 | 12 | They gathered over a flight, megabytes each |
| Worker scratch pool (`setScratchPoolBytes`) | 32 MiB | 8 MiB in the shared worker | More allocation of large working arrays |
| Sun shadow map reserved at mount (WebGL) | 4,096² (128 MiB on the GPU) | 1,024² (8 MiB) | Resized if the level turns shadows on |
| `releaseUploadedGeometry` | Off | On (WebGL) | A lost graphics context is rebuilt, not restored |
| Page work per frame (`earthLowMemoryAdmission`) | 2 to 4 ms, and 8 ms with 16 MiB while a view arrives | 12% of the frame: 2 ms at 60 frames a second, to 6 ms at 20 | Slower arrival |

### One shared worker

A host passes a module worker that imports `@bendyline/molen-earth/workers/shared` as
`workers.shared`. Each role is served over its own message port (`sharedEarthWorkers` in
`packages/earth/src/client/shared-workers.ts`), so nothing else in the client changes.

Do not go further and run generation on the page's thread. With no workers the same flight peaked at
1.2 GB and settled at 0.7 GB, and it was unusable: with the thread slowed four times, generation on
the page stalled it 22 times in 70 s, the worst for 1.7 s, against twice for 0.3 s in a worker.
On the phone the view locked up for seconds at a time.

### Working arrays are pooled and detached

Mesh builders, the vertex weld, building shells and street fitting take their working arrays from
a pool (`packages/terrain/src/scratch.ts`) and give them back. Before it, one worker allocated
1.7 GB of typed arrays in a flight's first 14 s; the pool cut that by two thirds. An array the pool
does not keep is detached, which frees it at once in WebKit. A page's pool holds 4 MiB on every
device (a page builds little), a worker's 32 MiB.

The semantic overzoom (`semantic-overzoom.ts`) was rewritten to allocate only the geometry a tile
keeps; it had been 0.5 GB of the page's loading burst.

### Vertex data released after upload

three.js keeps every attribute's array after uploading it. Over Seattle in flight the page held
127 MiB of them:

| Attribute | MiB |
| --- | --- |
| Positions | 33.8 |
| Normals | 18.8 |
| Colors | 17.5 |
| Indices | 15.4 |
| Surface detail | 12.0 |
| Texture coordinates | 9.0 |
| Interleaved (loaded models) | about 12 |
| Other shading attributes | about 8 |

A mesh's builder marks the attributes nothing reads again once they are on the GPU
(`markUploadOnly` from `@bendyline/molen-client/instancing`), and a renderer created with
`releaseUploadedGeometry` detaches those arrays after its own upload of them
(`packages/client/src/three/upload-release.ts`). A budget that counts geometry bytes reads a
released buffer at its uploaded size (`geometryBufferBytes`), so tile selection does not change.

What is marked today: parked cars, far building shells, signs, street names, rails and bridge
parts. That frees only 10 to 15 MiB, because most of the rest is read again:

- **Positions and indices** (49 MiB): walk and vehicle collision read them for every mesh near the
  subject.
- **Ground, roads, kerbs and land cover** (about 22 MiB of shading data): the ground cutter reads
  every attribute whenever an opening changes, and border normals are refreshed as neighbors load.
- **Generated buildings** (about 8 MiB): their cell cache shares its arrays with the geometry.

After a restored graphics context the view builds its terrain layers again, since nothing is left
to upload.

### Paced admission

Work the page admits each frame (assembly, uploads, layer builds) is where it makes garbage.
Elsewhere an arriving view gets a larger budget to fill the screen sooner. In the profile it gets
a steady share of the frame instead. Over Seattle, 8 ms a frame peaked 130 to 150 MB higher than
2 ms; the byte limit made no difference (2 MiB and 16 MiB measured alike at either time limit), and
neither did the number of loads in flight. The share scales with frame time so that a phone drawing
20 frames a second is not held to a fifteenth of the work.

### Changes that help every device

These have no cost and are not gated:

- **Tunnel cuttings prepared once a tile.** Cutting depths were worked out for every road against
  every tunnel portal: about 90 million calls in a 25 s Seattle arrival, on the page's thread.
  `terrainTunnelCuttingDepthsFor` prepares each portal once for a tile's roads.
- **Surface height lookups remember their tile.** `sampleSurfaceHeight` built a tile address and a
  key string per level per call, and a flight asks for dozens of points a frame.
- **Style pack sidecars are not read at load**
  (`resolveStylePackDocuments(…, { assets: 'listed' })`); see "The first load" below.
- **Vehicle types are read as needed** (`withTypeCatalog()`): a flight reads its own aircraft's
  definition and an ambient one, not all 54. That was the 16 MB document above.

A Galaxy S26 measured about 60 frames a second over Seattle before the first two, and 93 and 83
after (single runs of two later builds, on a cool phone; the same phone read 39 when hot after two
hours of use, so measure it cool).

## The first load

Separate from memory: on the phone the view once sat on its loading screen for more than five
minutes. Before it could mount, the client read every document of the style pack, which had grown
past the 4 MiB limit under which a pack ships as one zip, and so was published as about 6,600
files, one request each, cross-origin from the app.

| Cold load, 100 ms a request | Requests before mount | Mounted |
| --- | --- | --- |
| As it was | more than 5,500 | not within 150 s |
| Sidecars skipped at load | 1,082 | 21 s |
| And the pack zipped, read by range | 80 | 4.5 s |

A host that zips such a pack must allow `If-Range` in its CORS policy: `molen-pack` sends it on
every range read after a zip's first.

## What a host must do

The measurements came from one host, Qualla (a website and a Capacitor app for iOS and Android).
What it had to do applies to any host:

- **Offer the shared worker**, and do not pass a `memoryBudget` larger than the profile's without
  measuring. Qualla passes 64 MiB on touch-first devices: over Seattle in orbit that held 490 MiB
  live against 650 at 128, with the same tiles drawn.
- **Cap automatic quality where memory is short.** Economy (`maxQualityLevel: 0`) held 150 MiB
  less live data over Seattle than Low. The view is plainer: soft ground, plain building shells.
- **Keep nothing else large alive beside the view.** A 2D map left mounted under it held two
  layers of tile canvases, 180 MB at a phone's 3× pixel ratio, made in the first half second of
  the load. On such a device do not draw it at all while the Earth view is wanted.
- **Dispose the view when the reader leaves it**, rather than pausing it: paused, it still holds
  most of a gigabyte. Mount again from a saved place.
- **Hold the view under every panel of the page's own.** A story player with pictures and
  narration, opened over a flight that was still loading ground, took the phone from 49 frames a
  second to 7-14 and the page was ended within a minute; an overhead map in a panel had done the
  same earlier. `view.setPaused(true)` while a dialog, a map, a player or a settings panel is up
  stops drawing and streaming (about 6,400 draw calls a second fell to none), and in the
  low-memory profile the view gives back at once what it can rebuild (ground out of sight,
  generated buildings kept for a return), where it otherwise waits 15 s. A phone has no room to
  show the scene behind a panel anyway. Audio alone needs no hold.
- **Consider a fresh view for a far jump.** The phone flew round one city for minutes and was
  ended within 20 s of a jump to another continent, twice, though it survived arriving in the same
  place from a cold start. Qualla now disposes the view and mounts a new one (after 2 s, for the
  collector) when a jump goes more than 100 km. In desktop WebKit that did not lower the jump's
  peak (in place 1.02 to 1.31 GB, fresh 1.02 to 1.50), though the page settled about 100 MB lower
  afterwards, so this rests on the phone's behavior and is not yet confirmed there.
- **Guard against the reload loop.** Mark storage while the view is on screen; a page that starts
  with the mark set was killed, and should open something else.
- **Keep baked materials** (`materialStore`) and a byte cache (`byteCache`) in IndexedDB. A first
  visit bakes about a dozen materials in the worker, 0.7 to 1.9 s each (see "Limits").
- **Bundle the core packs in an app.** A Capacitor app has no fallback for a file it lacks: a
  missing bundled file is a network error, not a 404.
- **Check the OS floor.** The client composes abort signals with `AbortSignal.any` (Safari and iOS
  17.4). On an older system every archive read throws; do not offer the view there.
- **Record what happened.** The page cannot report its own death. A rolling log in `localStorage`
  (frames drawn, longest gap, `view.stats()`, a lost context) survives it and can be read off the
  device.

A secure context is not required: the view loads from a plain-http address, which is how a build
served from a development machine can be opened in an iPhone's Safari.

## Measuring

Playwright's WebKit on a Mac is the measuring tool. It is not a phone, and two things make it
behave like one:

- **Pace the collector for the phone's limit.** Launch with `JSC_forceRAMSize=1610612736` and
  `JSC_logGC=1`, each also as `__XPC_JSC_…` so the page process gets it. The log (one line a
  collection: heap before, live after, pause) arrives with `DEBUG=pw:browser*`.
- **Use a persistent profile** (`launchPersistentContext`). A fresh profile bakes every material
  and reads every pack from the network, and peaks at 1.7 to 3.7 GB over Seattle where a warm one
  peaks at 1.3 to 1.5. A phone is warm after its first visit.

What to read:

- **`footprint -p <pid>`** is what iOS counts. It wanders by ±80 MiB between identical runs and
  load peaks by far more, so compare several runs, or compare live sizes from the collector's log.
- **Web Inspector's protocol**, through Playwright's own session
  (`webkit._connection.toImpl(page)._delegate._session`): `Heap.snapshot` for live data by class,
  `Heap.gc`, `Memory.startTracking` for WebKit's categories.
- **Native allocations by stack**: launch with `Malloc=1` and `MallocStackLogging=lite` (and their
  `__XPC_` copies), then `heap <pid> -s`. That is where the 1.57 GiB of heap blocks came from; it
  also showed 20 MB of WebAudio FFT frames (7,680 of them, probably the HRTF panner's kernels)
  and 18 MB in zlib (360 allocations of about 49 KB, which is inflate state).
- **On a phone**: kill reports are in the device's crash logs. A `JetsamEvent` naming
  `com.apple.WebKit.WebContent` with `highwater` is the limit; a `cpu_resource` report gives the
  page's footprint and its maximum (one read 1,518 MB shortly before a kill).

Pitfalls met:

- **Chromium's sampling heap profiler counts boxed numbers** that WebKit never allocates. A
  function that only returns doubles topped its list at 1.4 GB. Read that profile as time spent,
  not bytes.
- **The collector log's "before" figure is heap capacity**, not live data.
- **iOS Simulator's Safari enforces no page limit** (a page stood at 2.2 GB and lived). It shows
  behavior, not where a phone gives up.
- **Xcode's `xctrace` could not attach** to the page process on the device.

## What did not work

| Tried | Result |
| --- | --- |
| Generation on the page's thread | Lowest memory, and the view froze for seconds (above) |
| Freeing a tile's arrays when it is evicted | No gain, and tiles stopped loading: the stream's byte accounting subtracted a detached buffer's length, zero, so its budget filled and never emptied. Fixed by `geometryBufferBytes`; ground meshes are read again in any case |
| Typed arrays made over an explicit `ArrayBuffer` everywhere (a constructor shim) | Cut the worker's heap by 30% in a cold load; slightly worse in a warm one |
| Fewer loads in flight (2 and 3, 1 and 2) | No lower peak |
| Forcing a collection by allocating | It collects; the footprint does not fall |
| Stopping frames | Nothing is released |
| The low-memory profile on a phone with memory to spare (Galaxy S26) | The same memory (2.2 to 3.1 GB), and worse hitches (0.7 s against 0.27 s) |

## Limits and open work

- **Ground sharpens slowly on the phone.** With the paced admission and the Economy cap the
  phone flew and walked for ten minutes at a time, but ground in flight stays at its coarsest
  level for a noticeable while. The pace is one constant (12% of the frame, 2 to 6 ms) and has
  not been tuned against the phone's real margin.

- **A first visit is far more expensive than a return.** The material baker interprets its graph
  for every pixel and allocates as it goes: twelve bakes in the first 35 s, hundreds of megabytes
  of garbage each, in the one worker every role shares. Baking at build time, or a baker that
  does not allocate per pixel, would remove it.
- **About 80 MiB of vertex data cannot be released yet**: positions and indices outside the
  collision radius, the ground cutter's surfaces, and the building cell cache.
- **A decoded tile's structure is parsed more than once**: on the page, and again by each role in
  the worker that receives its packet.
- **Content documents are parsed on the page and again in the worker**: fonts, route shields,
  building styles. The worker also builds 12 MiB of schemas it barely uses.
- **The aircraft's ground contacts allocate every step** (33 points a wheel, in fresh arrays).
- **The page cannot ask for a collection or read its limit.** Nothing in a web view exposes
  either. Whether the `com.apple.developer.kernel.increased-memory-limit` entitlement reaches the
  page process is untested.
- **A newer or larger iPhone may have more room.** The profile cannot tell: no iPhone reports its
  memory to a page.
- **Not measured**: Safari on a real iPhone (as opposed to a web view), and the depth path on
  iOS (a canvas whose depth buffer is not floating point makes the renderer hold its frame
  buffers twice).

## Android and Chromium

The same build in an Android web view (Chrome 157, a 12 GB phone) is never ended, but not because
it uses less: its renderer held 2.0 to 2.3 GB over Sedona and up to 3.5 GB over Seattle, with about
1 GB more in the app's own process. Android has no fixed limit for a page. A browser reports at
most 8 GiB, so such a phone gets the full profile, which is the right choice for it (see the last
row of "What did not work").

## Related

- [The Earth view](earth-view.md): the options named here.
- [Adaptive rendering performance](adaptive-performance.md): quality levels and memory pressure.
- [Graphics performance](graphics-performance.md): admission, uploads and worker preparation.
- `packages/earth/src/client/performance.ts`: the profile's constants and why each has its value.
- `packages/client/src/three/upload-release.ts`, `packages/terrain/src/scratch.ts`: the two
  mechanisms that free memory WebKit would otherwise hold.
