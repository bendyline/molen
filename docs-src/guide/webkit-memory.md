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

**6 December 2026.** A sixteen-minute session on foot and by car in the middle of Seattle still
ended. What came out of it: what the page gives WebGL and draws on canvases counts against its
limit on an iPhone, which this guide had wrong (see "The constraint"); and a view at its lowest
level has no answer to ground over its budget. An answer was tried the same day and taken out
again (see "What did not work"): that gap is still open.

The same day the phone flew a fixed route over Seattle by itself (the host's self-driving
mode; see "Measuring"), at the lowest level with the worker in its own process. The page
reached 1,150 MB within 40 seconds of arriving and then held between 1.0 and 1.3 GB for nine
minutes, at 24 to 52 frames a second, and was not ended; iOS replaced the GPU process once,
and the view lost and restored its graphics context without stopping. With the host's relief
every minute it held 1.1 to 1.2 GB just the same. With the app in the background, which is a
real release, the page stood at 891 MB: that is what it holds on the phone at an ordinary
place, against 430 to 550 MB for the same route in the iOS Simulator, which leaves graphics
memory out. In a `WKWebView` on a Mac the page held 1.45 to 1.5 GB of "WebKit Malloc" after
arriving and 460 MB after a memory-pressure response. So the page floats up to where
JavaScriptCore starts collecting hard (80% of the limit, about 1.2 GB) and is held there; what
ends it is what it holds, graphics included, nearing that line in a dense place, and then one
burst.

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
- **The limit counts the page process, and that includes its graphics memory.** WebGL runs in
  WebKit's GPU process, but Apple's WebKit charges what that process allocates for a page to the
  page: vertex buffers, textures, and the pixels of 2D canvases. In a `WKWebView` (macOS 27.2,
  the same WebKit generation as the phone's) a page that gave WebGL 512 MB of buffers grew from
  24 to 536 MB while its GPU process stayed at 27 MB, and the same for 512 MB of textures;
  `footprint` lists it on the page as "owned physical footprint (unmapped) (graphics)". 228 2D
  canvases of 768 by 768 that had been drawn on and read (512 MB of pixels) cost the page
  1,229 MB. So a vertex the page also keeps a copy of is paid for twice, and a map drawn on
  canvases at a phone's pixel ratio is paid for at more than twice its pixels. This agrees with
  the phone, whose GPU process stood at 100 to 160 MB (218 at most) while the page held over a
  gigabyte, but it has not been read on a phone directly. Until 6 December 2026 this guide said
  the opposite, from Playwright's WebKit and the iOS Simulator, neither of which charges the
  page (see "Measuring").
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
| A `Worker`'s heap is in the page's process. A `SharedWorker`'s need not be | On the phone a dedicated worker that allocated 1,792 MB got the page's process ended; a `SharedWorker` took 1,184 MB beside a page holding 1,088 MB, and the page lived | The one worker as a `SharedWorker` where the page has a limit |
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
| `maxQualityLevel` | 4 (High) on a desktop, 3 (Balanced) on touch | 2 (Medium) | — |
| Tile and layer loads in flight | 12 and 24 | 4 and 6 | Slower arrival |
| Queued and reserved bytes | No additional throttle | Layer starts taper to one per lane at the smaller of 4 MiB and one sixteenth of the budget | Running jobs can exceed this threshold |
| Future terrain | Route and track predictions have separate limits | 4 to 16 tiles shared, route first. Hidden forecasts yield the last quarter of the resident byte limit to view changes | A turn can require fresh work |
| LOD fades | 48 layers over 340 ms | Up to 18 layers sharing seven tiles over 180 ms | Families that cannot fit still switch immediately |
| Building interiors | 65 m in, 90 m out, up to 12 | 25 m in, 40 m out, up to four | Rooms farther away wait |
| Tunnel decoration | Arrives with the lining | Nearest cells first, one per update, with extra lead at speed | Track and lamps can appear later |
| Ground past the view | 20°, at 0.4 of the view's detail, plus a 12 km surround | 10° at 0.25, no surround | A fast turn shows coarser ground first |
| Warm cache's share of the budget | 0.5 | 0.25, capped during loads at half the space left after displayed buffers, queued work and host reservations | A return rebuilds sooner |
| Generated window lights | Built alongside the cell, let go only under memory pressure | Built when needed at night, one cell a frame, nearest the camera first | Some windows come on after their building arrives |
| Generated buildings kept for returning tiles | At least a quarter of the budget | At most an eighth | The same |
| `prefetch` | On | Off | No reading ahead of the camera |
| Decoded map-tile caches (`decodedTileCache`) | 16 to 48 tiles each | A quarter | A tile is decoded again on return |
| Road grading's kept tiles (`cacheScale`) | Roads for 160 tiles, 48 height fields | A quarter | Roads graded again on return |
| Decoded height tiles (`maxDecodedArchiveTiles`) | 64 | 12 | They gathered over a flight, megabytes each |
| Worker scratch pool (`setScratchPoolBytes`) | 32 MiB | 8 MiB in the shared worker | More allocation of large working arrays |
| Sun shadow map reserved at mount (WebGL) | 4,096² (64 MiB on the GPU, depth alone) | 1,024² (4 MiB) | Resized if the level turns shadows on: at Medium 2,048² (16 MiB), and 1,536² (9 MiB) more for the near map while the camera is close to the ground |
| Sun shadow map reserved at mount (WebGPU) | 4,096², at Balanced and above | 2,048² (32 MiB), Medium's | Kept for good: no finer shadows than it, whatever quality is set later |
| `releaseUploadedGeometry` | On (WebGL): shading data at once, the rest of a tile while the camera is away from it | On (WebGL): shading data only | A lost graphics context is rebuilt, not restored |
| Page work per frame (`earthLowMemoryAdmission`) | 2 to 4 ms, and 8 ms with 16 MiB while a view arrives | 12% of the frame: 2 ms at 60 frames a second, to 6 ms at 20 | Slower arrival |

### A view at rest sharpens into what is left

The lowest level bounds its ground by a count, 16 tiles, and walking and driving need it that low:
their own street refines to the finest level, and 16 tiles of a city fill a phone's budget. An
orbiting view from a kilometer or two up spends the same 16 on ground a level or two coarser, so
Seattle was a blur of streets in 21 MiB of the 64 that Qualla gives a phone.

`createEarthRestDetail` (`packages/earth/src/client/rest-detail.ts`) lets such a view have more: 20
tiles and then 24, refined to 7 pixels of error rather than 10. In the low-memory profile only, at
the lowest level of `'auto'`, it takes a step when

- the view orbits, is on show (not covered by its host, not playing a staged sequence) and has no
  mode to enter;
- the camera has been still, with nothing loading, for 0.7 s;
- what is on show is under 55% of `memoryBudget`.

So the first picture comes as soon as it did, and the ground nearest the camera sharpens after it.
A step is given up as soon as what is on show passes the budget, moving or not, and is not tried
again until the camera is three orbit ranges away. Leaving orbit gives up both. A fixed quality
never moves.

In desktop WebKit with a phone's screen and the low-memory profile, on a 64 MiB budget:

| Orbiting, at rest | Curtain up | Ground on show (MiB) | WebGL (MiB) |
| --- | --- | --- | --- |
| Seattle | 8.7 s, with or without | 21 to 24, then 33, then 44 about 20 s in | 43, then 72 |
| Lisbon | 8.7 s | 33, then 36 | 56 |
| Rome | 8.7 s | 28, then 48 | 85 |
| Prague | — | 35, then 43 | 73 |
| Sydney, Tokyo, Boston | 11.6 s (Tokyo) | 35 to 41, no step | 60 to 76 |
| London, Paris, Manhattan | — | 46 to 57, no step | 80 to 90 |
| Hong Kong | — | 76 to 97, no step | 103 to 137 |

One step added up to 80%. With the limit at 60% Sydney took a step at 37 MiB, passed the budget and
gave it back, so the city sharpened and then blurred again.

The page itself measured 850 to 1,000 MB over Seattle either way, and three camera tours with the
rule (medians 928 to 1,442 MB) and three without (878 to 1,467) cannot be told apart: one run
differs from the next by more than the rule adds. A tour hardly rests, and had the same ground on show.
From a sharpened Seattle, flying went back to 17 to 34 MiB of ground and walking to its usual 75.
None of this has been measured on a phone yet.

Both limits have to move: 24 tiles at 10 pixels, or 16 at 5, select the same ground as before,
because a tenth of the count (three at least) is held back from new refinements. A fixed 24 tiles at
7 pixels for every view was tried and dropped: it took a flight over Seattle from 39 to 96 MiB of
ground and an orbit over Tokyo from 41 to 88, and kept the curtain down for 3 to 11 seconds longer.

### Recovering detail without reloading a tile

Earth View and World Explorer call `earthRenderProfile` before allocating the first view.
Both pace admission on constrained devices, including WebGPU. Explorer keeps independent workers.
Its fixed-grid diagnostic mode keeps upload arrays and builds tunnel decoration eagerly.

In `view.stats({resources:true}).resources`, `peakInFlightByLabel` breaks down the queue and
reservations at the instant their sum was highest. `peakDetailBytes` samples that sum plus
displayed geometry at detail updates and reports. These counters can overlap attached allocations.
The owner table describes the current scene. Measure process peaks separately.

At 90% of the displayed budget
for 250 ms, counting the queue's declared bytes and host reservations, the detail policy
starts handing off distant
facades earlier. It preserves the usual choices within 60 m of the cell. Distant cells can
drop their window-light overlays while retaining the underlying glass and building. Below
70% for two seconds the usual thresholds return, and the dropped overlays are built again, a
cell a frame, nearest the camera first. On a constrained device (`BuildingDetailBudget`'s
`lights: 'night'`, the default) overlays are built only after dark and daylight releases them
too; elsewhere (`lights: 'always'`) they are built with the cell and only pressure releases them.
The existing terrain guard still acts on sustained excess displayed geometry.

Look at `view.stats({ resources: true }).resources?.buildings`. Compare `pressured`,
`windowCells`, `litCells`, `built` and `released`. The last counts removals by the policy,
excluding ordinary tile disposal. Each rebuild uses the original window ranges and
cell-local vertex data already retained by the middle detail level. Each removal unlinks
all three light meshes and disposes their shared geometry once. The stream counts the light
meshes' buffers in and out as they come and go (`stream.trackObjects`), without walking their
tile or recounting every tile on screen, which at dusk would have been every frame. The cost of
a single dense cell can still exceed the time available in a frame.

For walking and driving, a generated cell always supplies level zero's positions and indices
to the neighborhood collision tree, even when the camera sees a coarse level or both sides
of a fade. A custom `THREE.LOD` can opt in with `userData.walkCollisionLevel`. Keep this
level's CPU positions and indices alive. Hiding the whole cell or evicting its parent still
removes it from collision. Picking and ground cutting keep their own geometry requirements.

### One shared worker

A host passes a module worker that imports `@bendyline/molen-earth/workers/shared` as
`workers.shared`. Each role is served over its own message port (`sharedEarthWorkers` in
`packages/earth/src/client/shared-workers.ts`), so nothing else in the client changes.

Land cover, surface and world generation share a short-lived reader per page. It matches
the source JSON and every coordinate before reusing decoded features. Workers must treat
the nested features as immutable. Each request still applies its own overzoom, sidecars,
edits and built-up evidence. Object-form packets use the independent decoder. The reader
keeps at most 12 sources and charges an estimated 8 MiB across them, with a two-second idle
expiry. This is a cache budget. Actual object sizes depend on the JavaScript engine.
With a `SharedWorker`, `view.stats({ resources: true }).resources?.semanticCache` shows
hits, misses, entries, estimated bytes and peak bytes at the last heartbeat. A missing
sample means the counter is unavailable. This optimization still sends ordinary packets
over each role's port.

Do not go further and run generation on the page's thread. With no workers the same flight peaked at
1.2 GB and settled at 0.7 GB, and it was unusable: with the thread slowed four times, generation on
the page stalled it 22 times in 70 s, the worst for 1.7 s, against twice for 0.3 s in a worker.
On the phone the view locked up for seconds at a time.

### The worker in a process of its own

iOS counts each process against its own limit, and a `Worker` lives in the page's process. So
the worker's term of the model, twice its live data and far more while a place loads, is spent
out of the page's 1.5 GB.

A `SharedWorker` is the one kind of worker WebKit will run somewhere else. `workers.shared` may
return one, made from the same file:

```ts
workers: {
  shared: (name) =>
    new SharedWorker(new URL('./shared.worker.ts', import.meta.url), { type: 'module', name }),
}
```

The view asks for its roles over the worker's port, asks it to close when the view is disposed (a
page cannot terminate a `SharedWorker`), and names each one it starts, so that a view mounted
after another never joins the worker the old one is closing. Pass the `name` on.

An iOS web view runs such a worker in a process of its own, and that process is counted by
itself. On the iPhone 14 Pro Max (iOS 27.2, a test app with a web view on `capacitor://localhost`,
2026-12-05), each case allocating until something gave:

| Who allocated | What happened |
| --- | --- |
| The page | Its process was ended at 1,600 MB |
| A `Worker` | The page's process was ended, at 1,792 MB in the worker |
| A `SharedWorker`, the page holding nothing | The worker stopped answering at 1,184 MB. The page lived |
| A `SharedWorker`, the page holding 1,088 MB | The worker stopped answering at 1,184 MB again. The page lived and still held its 1,088 MB: 2,272 MB between the two |
| A second web view, the first holding 1,088 MB | The second's process was ended at 1,504 MB. The first still held its 1,088 MB |

So the worker's process has a ceiling of its own, lower than a page's (about 1.2 GB against 1.5
to 1.6), and reaching it costs the page nothing but the worker.

Where the worker runs depends on the page's origin:

| Where | The `SharedWorker` runs | What it can reach |
| --- | --- | --- |
| An iOS web view on a custom-scheme origin, as a Capacitor app is (`capacitor://localhost`; the phone above, and the iOS 26.5 simulator) | In a content process of its own | Only its ports. `fetch`, `importScripts`, static and dynamic `import` and `indexedDB.open` all fail (simulator), and none of them reaches the app's scheme handler |
| Desktop WebKit on an `http` origin (Playwright's build) | In the page's process | Everything a `Worker` can |

So in a Capacitor app the worker is sealed: one file, and every byte through the page. The
shared worker already works that way. With `fetch`, `importScripts`, `XMLHttpRequest` and
IndexedDB taken away from it in desktop WebKit, the view arrived over Seattle from a cold profile
(material bakes included) and toured the city, and the worker had asked for none of them. A
bundler must emit the entry as one file with nothing left to import; Vite's production build does
(2.7 MB before minifying), its development server does not, and there the worker fails to start.

What crosses between the two processes is copied, a transfer included: 32 MiB out and back took
22 ms in the simulator, and a 4 MiB array crossed one role's port and came back whole.

Three things a `Worker` never needed:

- **The worker can be lost without a word.** The system can end its process, and a page hears
  nothing. The view asks it every 2 s whether it is there; after 15 checks in a row with no
  answer (only counted while the page itself runs) every role's work in flight fails, and the
  host is told through `onError` with the context `shared worker`. So is a worker whose script
  fails to start, and one that raises an error nothing in it caught (a page hears a `Worker`'s as
  an `error` event; a `SharedWorker`'s is posted back by the entry). Mount a new view then, with
  a `Worker` this time: a worker that could not start in its own process will not start there
  for the next view either.
- **An answer is not proof that it works.** On an iPhone 14 Pro Max and an iPad Pro (December
  2026) the worker went on answering every check while it built nothing: loads waited for
  minutes, the ground already drawn was evicted tile by tile, and nothing failed. WebKit can
  start a `SharedWorker` again after its process ends and connect the page's port to the new
  one, which has none of the roles' ports. So each answer names the start of the worker that
  gave it (`instance`, made at random when the script starts) and counts the role requests it
  has had on that port (`roles`); the view counts the worker lost, as above, when the instance
  changes or the count is below the roles asked for before that check (messages on one port
  arrive in order). An older entry sends neither, and is only checked for answering. A host
  that wants more can watch the stream itself: loads waiting and no new resident tile for long
  stretches of time the view was free to load.
- **Its unhandled rejections are written to the page's console**, since no inspector shows a
  worker's own on a phone.
- **Offer it where the limit is, and where it was measured.** Elsewhere it costs the copies and
  buys nothing: Android's web view has no `SharedWorker` and no fixed limit, a desktop has no
  limit, and desktop WebKit keeps the worker in the page's process on an `http` origin. Safari on
  a phone was not measured.

Not measured yet: the Earth view itself on a phone with its worker outside. That means the
page's footprint over a city, what the copies cost a load, whether an arrival can take the
worker's own process to its 1.2 GB (its heap has been seen at 0.5 to 1.2 GB while a place loads,
before the last round of work), and what becomes of that process while the app is in the
background. By the model the page should peak at about 1.5 × its live data + 250 MB, which is
190 to 250 MB less over Seattle once settled and more during an arrival. Nor has the view been
run in an iOS web view on a custom-scheme origin with the worker sealed for real, only with the
seal imitated in desktop WebKit; a host should treat a view that shows no ground as a worker
that failed.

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

Marked for good (`markUploadOnly`, `markOverlayUploadOnly`) is what only a shader reads: the shading
of parked cars, far building shells, signs, street names, rails and bridge parts, generated
buildings' normals and the indices nothing collides with, and window lights entirely.

The rest is read again now and then, so it is marked `markRecoverable` instead: whoever reads it
calls `recoverGeometry` first, which reads back from the GPU what was given up.

- **Positions and indices**: walk and vehicle collision read them for every mesh near the subject.
- **Ground, roads, kerbs and land cover**: the ground cutter reads every attribute when an opening
  changes.
- **Generated buildings' colors and texture coordinates**: window lights let go under memory
  pressure are built from them again.

Outside the low-memory profile the terrain stream gives that up too (its `pageCopies` option):
a tile more than 400 m from the camera, or hidden, keeps no copy in the page, and one within 250 m
has its copy read back, a few buffers a frame. The profile leaves it in place, because reading
buffers back has not been proven on phones. A tile that is evicted frees its arrays at once, rather
than at a later collection. Generated buildings are not cached on the page while this is on: a tile
draws from the very arrays the cache would keep.

A ground cut (ground with an opening for water or a tunnel) shares its arrays with the grid it was
cut from, and the two are given up together. The stream uploads a cut that no frame has drawn yet,
because until then it holds the only copy.

Array buffers a Chrome page held after a collection at the end of the same flight, on a Mac, with
and without all this (`release=0` in World Explorer):

| Flight | Kept | Given up |
| --- | --- | --- |
| Osaka, Balanced | 1,590 MiB | 956 MiB |
| Seattle, High | 1,946 MiB | 994 MiB |

After a restored graphics context the view builds its terrain layers again, since nothing is left
to upload. Tiles that gave up their positions draw nothing until then: over Seattle most of the city
was back after about six seconds.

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
- **Ground is cut for a city's openings without garbage, and patches stay off tiles too coarse
  to show them.** Arriving in Rome made 25 GB of garbage on the page's thread in a minute and
  ended a phone's page in 51 seconds; see "Arriving in a dense city" below.
- **A vehicle's markings are painted without garbage** (`livery.ts` in the client package).
  Boarding an aircraft used to cost a phone's page 400 to 640 MB for a second or two; see "A
  vehicle built on the page's thread" below.

- **What a view remembers of each tile is packed.** Layers that keep a tile to build again, and the
  traffic, sound and locator layers, keep its points in one typed array and its records as bytes
  (`keepTerrainSemanticTile`, `keepTerrainFeatures`), not a hundred thousand small arrays. A
  world's components are no longer stored as hash tables. After a collection at the end of the
  same flight over Osaka at Balanced, in Chrome on a Mac, the page's JavaScript heap went from
  568 to 362 MiB with no more in array buffers.
- **A region's parked cars go to each surface worker once**, not with every tile.

A Galaxy S26 measured about 60 frames a second over Seattle before the first two, and 93 and 83
after (single runs of two later builds, on a cool phone; the same phone read 39 when hot after two
hours of use, so measure it cool).

### A disposed view is freed

Until 6 December 2026 it was not. After `dispose()` the page kept the view and its three.js
renderer: its WebGL context, its canvas, and with the canvas whatever of the host's removed page
tree has handlers that reach the view (WebKit keeps a removed tree alive as a whole). Views piled
up: a page that had opened and closed three held all three. Two things held the renderer, on every
device and in every browser:

- **Three.js leaves a disposed renderer's `dispose` listeners in place.** A renderer listens for
  the disposal of every material, geometry and texture it draws, and its own `dispose()` does not
  take those listeners off. Each is a function inside the renderer, so an object that outlives
  the renderer keeps all of it. The engine shares about 35 materials, geometries and textures
  between views at module level (tunnel fittings, the instanced box, the default tree and
  building materials). Each renderer the engine makes now keeps a ledger of the `dispose`
  listeners added while it is at work and takes those still in place off when it is disposed
  (`three/renderer-listeners.ts` in the client package). The ledger holds its objects weakly.
- **The cloud-shadow hook kept the first renderer.** The hook on
  `Material.prototype.onBeforeCompile` was made inside the first call that installed it, and a
  function keeps the whole scope it is made in, so it kept that call's renderer for the life of
  the page. It is now declared at module level.

What it gave back, in Qualla, with the World closed and its 2D map on show:

| Where | Before | After |
| --- | --- | --- |
| WebKit on a Mac (production build), one to three Worlds opened | 344 to 377 MB | 155 MB |
| iOS Simulator app | 372 to 406 MB | 189 MB |
| iPhone 14 Pro Max, after a flight over Seattle | 913 MB | 536 MB |

On the phone the page also falls to 255 MB between one World and the next, where it fell to 409 MB
after the first World and 466 MB after the second: each view left about 165 MB behind it for good,
on top of what it held until the next one was built.

#### A handle the host still holds

That was a view whose host had let go of it. A host often has not. Until 7 December 2026 a view
replaced while its host's component stayed mounted (Qualla after a far jump, or a change of
quality that remounts) was never freed while that component lived, and the next view loaded on
top of it. Hook-based components do this by construction: an effect or callback keeps the scope
of the render it was made in, a render's scope has the current view in it, and any callback
whose dependencies have not changed since is still the one made then. Qualla's heap showed
seven references to the disposed handle at once, most of them effect callbacks.

One reference to the handle is enough to keep everything. A view is one function's scope, every
method of its handle is a function made in that scope, and a function keeps the whole scope it
was made in. So `dispose()` now empties the handle in place (`disposed-shell.ts` in the earth
package): every method is replaced by a module-level function, every property by plain data,
and each of the view's own objects (its walker, its vehicles) by an inert stand-in with the
same member names, so that a host's late cleanup does nothing and does not throw. The handle
goes on answering `stats()`, `readiness()`, `getCamera()` and `whenIdle()` as a disposed view
did before, and a method that returns a list goes on returning an empty one; the
[Earth view guide](earth-view.md) has the list. The stand-ins were not in the first version:
a host's code called `view.vehicles.list().flatMap(…)` on a view that had gone, which used to
give an empty list and then threw.

| The view just disposed, during a far jump's pause | Before | After |
| --- | --- | --- |
| Page's JavaScript heap (WebKit on a Mac, Qualla's production build) | 264 MiB | 109 MiB |
| Marker canvases alive | 145 | 3 |
| Decoded sounds alive | 7, 40 MiB | 1 |
| Array buffers alive | 2,227, 75 MiB | 204, 14 MiB |

On an iPhone 14 Pro Max, the sequence that ended a page twice (on foot in Seattle, a jump to
Noida on foot, then an aircraft boarded there):

| | Before | After |
| --- | --- | --- |
| Lowest during the jump | 1,004 MB | 391, 789 and 896 MB (three runs) |
| On foot in Noida after the jump | 1,285 to 1,345 MB | 790 to 1,190 MB |
| Highest in the flight that followed | 1,527 MB, page ended after 50 s | 1,175, 1,237 and 1,270 MB |

What it does not cover: an object or a function the view gave out before it was disposed (an
unsubscribe function, `view.viewer`, a recorder) was made in the same scope, and a host that
keeps one keeps the view. The emptied handle is checked the same way as above, in a minified
host build: the shell's functions are module-level declarations for the reason given next.

Two things to know when changing this:

- **A function that lives as long as the page must be declared at module level and passed by
  name.** A helper function of its own is not enough: a minifier folds a function that is called
  once into its caller, which puts the closures it makes back inside that call's scope. Terser
  did exactly that to the first version of the cloud-shadow fix in a host's production build,
  where unit tests on the unminified source passed. Check a change like this in a minified host
  build: keep a `WeakRef` to the view, close it, collect (`Heap.gc` through the inspector), and
  read the reference.
- **It covers the renderers the engine makes**: the view's, the vehicle console strip's and the
  aircraft instruments'. A three.js renderer a host makes for itself, and the figure designer's
  preview (whose materials and geometry are its own, disposed with it), are not covered: a host
  that draws the engine's shared materials with a renderer of its own keeps that renderer for as
  long as those materials live.

### A vehicle built on the page's thread

A vehicle's model is dressed on the page's thread when it is boarded: its paint, and an atlas
of its markings that is painted, bled at the edges and projected onto the skin. Until
7 December 2026 that cost a phone's page 400 to 640 MB for a second or two when an aircraft was
boarded (690, then 1,245, then 918 MB in one trace on an iPhone 14 Pro Max). It took a page on
foot in a dense city from 1,325 to 1,450 MB eight seconds before that page was ended.

The cause was one loop. The bleed that spreads the artwork's edge colors into the transparent
texels around it (so that mipmaps do not fringe a marking with black) ran three passes over the
whole atlas, about 2.4 million texels for a P-51. Each pass took a copy of the atlas, and for
every transparent texel it built a list of four neighbor offsets and walked it with an iterator:
five small arrays and an iterator, several million times. Nothing kept them, and collections ran
during the call (they show in the trace), but the heap grew all the same: in the two seconds
after boarding the page's thread touched 283 MB of new pages, 155 MB of them for those lists
and 30 MB for the atlas copies. The thread was busy for 1.7 of those 2.3 seconds, most of it
allocating.

The bleed now keeps one byte a texel (which pass filled it) and makes no object per texel. Its
output is the same, byte for byte. Two smaller things went with it: the rasterizer made a
function for every texel it covered, and taking a slot's surface copied the whole mesh un-indexed
and then collected its vertices in growing lists, once for every marking.

| Boarding an aircraft over Seattle, looked down on | Before | After |
| --- | --- | --- |
| iPhone 14 Pro Max, page before, at its highest, settled | 690, 1,245, 918 MB | 611, 802, 790 MB |
| JavaScript allocated in the 5 s after (Chromium's sampling profile) | 322 MB | 129 MB |
| Of that, the livery | 228 MB | 37 MB |

Dressing the P-51 now takes 57 ms of the page's thread on a desktop (Chromium).

What to take from it:

- **Code that runs once per texel or per vertex on the page's thread must not make an object
  there.** A literal list in a loop header, a `for...of` over it, a helper function declared
  inside the loop and a `slice()` of the buffer each look free and are not. Garbage made in
  bulk inside one call is new memory to the system while it lasts, and on a phone the page is
  ended for it whether or not the collector would have given it back a second later.
- **It did not show on a desktop.** Desktop WebKit rose 49 MB over the same boarding (read every
  3 ms), and the iOS Simulator showed nothing. The page's own counts (worker data, WebGL memory,
  canvases) were small because none of it was any of those. How it was found is under
  "Measuring": a system trace on the phone for the kind of allocation, then Chromium's
  allocation profile for the function.

### Arriving in a dense city

On 7 December 2026 a page on foot in Rome (by Piazza Barberini, beside a road tunnel and a
metro line) climbed from launch to 1,435 MB on an iPhone 14 Pro Max and was ended 51 seconds in,
with 20 tiles still loading. The view's own count of what it had on show was small (0.6 of its
budget, 78 MB given to WebGL). Chromium's allocation profile of the same minute on a desktop
showed 25 GB allocated on the page's thread, in two places:

- **The ground cutter, 16 GB** (`ground-cutout.ts` in the terrain package). It takes each
  opening (a tunnel bore's segments, a river, a landmark's footprint) out of each ground
  triangle near it, and keeps the triangle's remaining parts. Ground far from the viewer is
  coarse: one tile of 512 triangles lay under 1,304 openings. Two things made that quadratic.
  Every part was measured again for every opening, into a new list walked by an iterator. And
  an opening whose bounds overlapped a part was taken from it edge by edge even when it lay
  clear of the part, which cut the part along each of the opening's edge lines for nothing, so
  parts multiplied into thousands, each of which every later opening had to consider. Only 76
  cuts were made in that minute: about 200 MB of garbage a cut. The cutter now keeps each part's
  bounds beside it, in lists that keep their room from one triangle to the next; leaves a part
  whole when the opening lies clear of it (the test it already made for whole triangles);
  and splits a part by a plane in one walk where it took two.
- **Land-cover patches, 2.2 GB** (`landcover-patches.ts` in the earth package). The coarsest
  ground tile covers the whole planet, so every patch in the catalog overlapped it, and each one
  (tens of meters across, anywhere on Earth) was clipped out of that tile's thousand
  world-scale cover polygons, one polygon at a time. This happened wherever a view arrived. A
  patch narrower than a thousandth of a tile's side is now left off that tile.

| Arriving in Rome on foot | Before | After |
| --- | --- | --- |
| Allocated on the page's thread in the first minute (Chromium, a desktop) | 25.3 GB | 8.3 GB, with twice the frames drawn |
| Of that, the ground cutter | 16.1 GB | 0.35 GB |
| Of that, land-cover patches | 2.2 GB | none |
| Ground loaded (a desktop) | after about 38 s | after about 25 s |
| iPhone 14 Pro Max, on foot | 1,435 MB and ended at 51 s, ground not loaded | loaded in 20 s; 1,233 MB at most, then 1,100 |
| iPhone 14 Pro Max, then three minutes of flight | (ended before) | 1,200 to 1,327 MB |

The phone figures are with the cutter's change alone; the patches' change was checked on the
desktop. The cut ground is the same surface (compared with the earlier cutter at 30,000 points:
the same coverage, heights and layers) in 5 to 28% fewer vertices.

What to take from it:

- **Work that is quadratic in a tile's content shows only where content is dense**, and Seattle,
  where most of this guide was measured, did not show it. When a place fails, profile that
  place.
- **Coarse tiles are the dangerous ones.** A far tile is few triangles and looks cheap, but it
  lies under everything its whole extent holds: every opening, every patch. Code that runs per
  feature on a tile should ask whether the feature can show at that tile's scale.
- **Garbage of this size is also time.** The page's thread was cutting for most of that minute;
  with it gone the ground arrives twice as fast and frames run at 10 to 20 a second on the
  phone where they were a second apart.

## Memory WebKit holds and does not use

> **6 December 2026.** The relief described below recovered little on the phone in a later
> build: a page flying over Seattle held 1.1 to 1.2 GB with a relief every minute and 891 MB
> only once the app had really gone to the background. Read the figures below as what a
> release can give back, not as what a second and a half off screen reliably does.

Most of a page's footprint after a few minutes is memory WebKit has freed and kept. In desktop
WebKit over Seattle a heap snapshot showed 283 MiB live on the page, while `footprint -p` put
1.9 GB of the process's 2.1 GB in dirty "WebKit Malloc" regions. The engine's own count of what
it holds therefore says little about how close the page is to its limit, and no API says more:
the page cannot read its footprint or its limit, and an app can read only its own process.

WebKit gives that memory back when the page is about to be suspended. On the phone (iPhone 14 Pro
Max, the worker in its own process):

| Moment | Page process |
| --- | --- |
| Two minutes into a flight over Seattle | 1,142 MB |
| Ten seconds after the app went to the background | 694 MB |
| Back in the app, a 2D map panel opened over the view, panned and zoomed | 1,184 MB at most; the page lived |

Before that release, the same panel ended the page every time: the panel's map costs about 0.5 GB
on the phone while its tiles decode, and 1,142 + 0.5 GB is past the limit.

What triggers the release:

| Trigger | Desktop WebKit | iPhone |
| --- | --- | --- |
| The Darwin notification `org.WebKit.lowMemory` (`notifyutil -p` on a Mac, `devicectl device notification post` to a phone) | 1,237 MB → 775 MB in 2 s, and 620 to 650 MB through later tours; a 63 to 73 ms frame gap | Nothing (1,065 MB before, 1,088 and 1,170 MB after) |
| The app going to the background | — | 1,142 MB → 694 MB within 8 s |
| The web view taken out of its window for about 1.7 s, its media suspended, a still picture in its place | — | 1,241 MB → 922 MB |

So a native host can ask for it: take the web view off screen for a moment. The page sees
`visibilitychange` to hidden and back, with its timers and frames stopped in between. Good
moments are ones that can bear a still picture and are followed by a burst of allocation:

- **A panel of the host's own opening over the view**, which the host is pausing the view for
  anyway.
- **Before mounting a view after another** (a far jump on a fresh view, a remount).
- **A re-anchor**, between dropping one frame of ground and building the next. The view does not
  know how to ask a host's app, so it calls `relieveMemory` (an `EarthViewOptions` hook) there
  and waits for it.

It is not a gauge. After a release the footprint is close to what the page uses, which the
engine can count, so a budget sized from a measured footprint becomes possible; that has not
been built.

## A freeze that is not memory: WebGL queries

A page can also stop for good with nothing killed: the picture freezes, taps do nothing, and
after a switch to another app and back the web view is white. That is not the memory limit. It is
a deadlock inside WebKit, and `gl.endQuery()` sets it up.

`WebGL2RenderingContext.endQuery` holds the context's object-graph lock while it queues a
microtask, and queuing one allocates. If that allocation starts a garbage collection, the
collector's helper threads mark the WebGL context, wait for the same lock, and the main thread
waits for them. From a sysdiagnose of a frozen page (iPhone 14 Pro Max, iOS 27.2.1, WebKit
8625.2.8; its process at 1,191 MB of a 1,536 MB limit, the main thread parked for 225 s):

| Thread | Stack, outermost first |
| --- | --- |
| Main | `requestAnimationFrame` callback → `WebGL2RenderingContext::endQuery` → `EventLoopTaskGroup::queueMicrotask` → `JSMicrotaskDispatcher::create` → `LocalAllocator::allocateSlowCase` → `Heap::collectInMutatorThread` → `Heap::runTaskInParallel` → parked |
| Heap Helper Thread | `SlotVisitor::drainFromShared` → `WebGL2RenderingContext::addMembersToOpaqueRoots` → `WebGLRenderingContextBase::addMembersToOpaqueRoots` → `Lock::lockSlow` → parked |

Every `endQuery` is a small chance of it. The marker layer ended an occlusion query around each
marker's draw (a host with a hundred pins: a hundred chances a frame) and the GPU frame timer one
a sampled frame, so a phone met it within minutes, most often while a place loaded or the view
re-anchored, when collections come thickest.

So in WebKit the client ends no query (`packages/client/src/three/webgl-queries.ts`,
`webglQueriesSafe()`):

- **Markers** are still hidden by the depth test as they draw, but `markerScreenPosition().occluded`
  stays absent, as it does on any renderer without occlusion queries: a host's callout for a pin
  behind a hill is not told so, and a tap there picks the pin.
- **The GPU frame timer** is not created; automatic quality goes by frame time alone.

A page cannot detect or recover from the freeze, so anything else that ends a WebGL query in
WebKit (a host's own code, another library) brings it back.

**Catching one.** While the page is still frozen and in front, `xcrun devicectl device
sysdiagnose --device <id>` (it asks a person to accept a privacy notice) writes an archive whose
`spindump-nosymbols.txt` has every thread of the page's process (`WebContentExtension`, the one
with the large footprint). Its frames are addresses: open Xcode's device window once so it copies
the phone's symbols to `~/Library/Developer/Xcode/iOS DeviceSupport/<model> <version>/`, then
`atos -o <that>/arm64e/Symbols/System/Library/PrivateFrameworks/WebCore.framework/WebCore -arch
arm64e -l <WebCore's load address from the report's Binary Images> <addresses>`, and likewise for
JavaScriptCore.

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

- **Offer the shared worker**, as a `SharedWorker` in an iOS or iPadOS app whose pages are on a
  custom-scheme origin (see "The worker in a process of its own") and a `Worker` elsewhere. Fall
  back to the `Worker` for the rest of the page's life when the view reports `shared worker`
  through `onError`, or shows no ground. Do not pass a
  `memoryBudget` larger than the profile's without measuring. Qualla passes 64 MiB on touch-first devices: over Seattle in orbit that held 490 MiB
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
- **On a phone, what a moment allocates**: a system trace. `xcrun xctrace record --device <id>
  --template 'Activity Monitor' --instrument 'Virtual Memory Trace' --instrument 'Time Profiler'
  --all-processes` gives the page's footprint each second, every page it takes new (zero fill)
  with the stack that touched it, and where its threads spend their time. Start the recording
  with the phone at rest and launch the app after: the tracer does not connect while the view is
  running, and a recording over Wi-Fi drops, so use the cable. The stacks are addresses in the
  system's shared cache. To name them, find the cache's slide for that boot (a return address
  must follow a call instruction, which settles it from a handful of frames) and resolve against
  the symbols Xcode keeps for the device (`~/Library/Developer/Xcode/iOS DeviceSupport`) with
  `atos`. JavaScript frames have no names there, but the runtime's do, and they say what kind of
  allocation it is: `operationNewArrayWithSize` and `operationNewArrayBuffer` are arrays being
  made (here, array literals), `operationNewArrayIterator` a `for...of` over one, and
  `typedArrayViewProtoFuncSlice` a typed array's `slice()`.
- **Which function allocates**: Chromium's sampling allocation profiler over the same moment
  (`HeapProfiler.startSampling` through a CDP session, with `includeObjectsCollectedByMinorGC`
  and `includeObjectsCollectedByMajorGC` so that short-lived objects count). A host's production
  build keeps function names. Read it as a ranking (see the pitfall about boxed numbers below).

- **A `WKWebView` of your own, for anything Playwright's build and the Simulator cannot show.**
  A dozen lines of Swift on a Mac (an `NSApplication`, a `WKWebView`, `callAsyncJavaScript`)
  run a test page in Apple's own WebKit; the page's process id is the web view's
  `_webProcessIdentifier`, and `footprint -p` reads it. That is how the graphics memory above was
  measured.
- **The app in the iOS Simulator.** The real app runs there with the worker in its own process,
  and `footprint -p` and `heap -s` read each WebKit process by kind of memory. Qualla's notes
  have the steps (`docs/world-in-apps.md`, "Measuring without a person").

Pitfalls met:

- **Playwright's WebKit and the iOS Simulator do not charge a page for its graphics memory.**
  The same World that held 166 MiB of WebGL buffers and textures showed 35 MB of graphics on the
  page in Playwright and 16 to 36 MB in the Simulator. A footprint read in either is short by
  everything the page gave WebGL and by its canvases. Count those separately (wrap `bufferData`,
  `texImage2D`, `texStorage2D` and the canvas constructors and add up what is alive).
- **Playwright's WebKit never frees a `DecompressionStream`.** Each leaves about 39 KB of zlib
  state in the system allocator for good: 5,000 left 200 MB after a full collection and a
  memory-pressure response. The `pmtiles` library makes one for every tile it reads, so a view
  travelling in Playwright's WebKit grows by about 100 MB a minute, which is not the app's
  (`heap -s` shows it as tens of thousands of 32 KB and 7 KB blocks; the "18 MB in zlib" above
  was this). Apple's WebKit frees them: 20,000 in a `WKWebView` left 34 MB. For a soak, serve
  `pmtiles` on its other path (rewrite `typeof globalThis.DecompressionStream == "undefined"` to
  `true` in the dev server, so it inflates with fflate).
- **A heap snapshot leaves about a gigabyte in the page's process** when it is taken through
  Playwright's session. Do not read a footprint after one.
- **Chromium's sampling heap profiler counts boxed numbers** that WebKit never allocates. A
  function that only returns doubles topped its list at 1.4 GB. Read that profile as time spent,
  not bytes.
- **The collector log's "before" figure is heap capacity**, not live data.
- **iOS Simulator's Safari enforces no page limit** (a page stood at 2.2 GB and lived). It shows
  behavior, not where a phone gives up.
- **Xcode's `xctrace` cannot attach to the page process on the device**, and cannot start while
  the view is running. Recording every process from before the app launches works (above).
- **What desktop WebKit's graphics process does is not what a phone's does.** On a Mac, WebKit's
  Metal backend gives every WebGL buffer under 16 KB a Metal buffer of 131,072 bytes: boarding an
  aircraft made 3,830 of them, 478 MB, in the graphics process. Padding small uploads to 16 KB
  took that to 145 MB on the Mac and changed nothing on the phone (see "What did not work").
  Several such leads from the Mac's graphics process came to nothing on the device. When a
  phone and a desktop disagree, get the evidence from the phone.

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
| Padding WebGL buffer uploads under 16 KB to 16 KB in WebKit | On a Mac the graphics process's Metal buffers at boarding fell from 478 to 145 MB (above). On the phone the boarding peak was unchanged. Taken out |
| Coarser far ground on foot under memory pressure (`maxScreenSpaceError` raised in steps at the lowest level) | Nothing changed on show: a walker's selection is bounded by `maxSelectedTiles`. Taken out |
| Fewer selected tiles when a view at its lowest level is over the budget (three quarters a step: 16, 12, 9, 7) | In a car in the middle of Seattle, standing, one step took what was on show from 1.58 to 0.74 of the budget. Played on the phone it was worse than nothing: the tile count is how deep the ground refines where the viewer stands, so the walker's own tile lost its buildings and roads; every step rebuilt the view, bare for half a minute (4 tiles on show, 36 loading); and the page still stood at 1,363 MB in a car, at 12 to 19 frames a second. Taken out the same day. What a view gives up for memory has to be far ground, never the ground under the viewer, and must not be a rebuild |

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
- **A view at its lowest level has no answer to ground over its budget.** The memory guard
  lowers the level the world is built at, and at Minimum there is none left: a car in the middle
  of Seattle had 1.6 times the profile's 128 MiB on show (166 MiB of it in WebGL buffers and
  textures, which count against the page), and on foot there what is on show keeps touching the
  budget. Selecting fewer tiles is not the answer (see "What did not work"). Candidates not yet
  tried: detail the view cannot see from where it is (in Seattle about 20 MiB of tunnel fittings,
  supports and lights are on show from the street), and layers kept off ground past a distance.
- **What the page gives WebGL and draws on canvases is not budgeted as such.** `memoryBudget`
  counts displayed geometry, which is most of it, but not textures, instanced models, markers
  (146 small canvases stay alive over Seattle as marker images) or a host's own canvases. A map
  of canvas tiles beside the view (Qualla's tablet) costs the page 60 to 150 MB while it is open
  at a phone's pixel ratio.
- **The WebGPU renderer's share of a disposed view is not checked.** The listener release is
  installed on it too, but an asynchronous render adds listeners after an `await`, which the
  ledger does not see, and the one-time patches the WebGPU path puts on three's node classes are
  made inside per-renderer installs. No device that is short of memory uses that renderer.
- **A flight's memory on the phone is not all accounted for.** Flown for five minutes with the
  ground loaded before each reading, the page holds 200 to 400 MB more than the same view
  standing still (0.9 to 1.1 GB against 0.69), and an app's release does not return it. What is
  known (iPhone 14 Pro Max, 6 December 2026):
  - It is not graphics memory. With the view's WebGL context destroyed after a flight the page
    gave back 92 MB, which is what it had asked for by its own count (73 MB of buffers and
    textures, and the drawing buffers). A context that is only lost (`WEBGL_lose_context`) gives
    nothing back on a phone: WebKit keeps its storage, so losing a context is no test.
  - It belongs to the view and goes with it. With its graphics gone, a view that had flown held
    about 590 MB over the bare page; a new view with the same ground on show holds about 320.
    Disposing the view returns all of it, so a host that builds the view again starts where a
    first view does.
  - It is not WebGL's buffers and textures, canvases, markers, data still held from the worker,
    or the page's JavaScript objects as desktop WebKit counts them (the heap by class grew 62 MiB
    over the same flight), and neither the iOS Simulator nor desktop WebKit reproduces it. What
    it is needs evidence from the phone itself. The system trace under "Measuring" gives it
    (every new page with the stack that touched it) and has not been pointed at a flight yet.
- **Street level in a dense city is too heavy for the phone, and the view has no answer to it.**
  At one place in Seattle the page held, after an app's release: 584 to 695 MB looked down on,
  880 to 980 MB on foot, 1,093 MB in a car, 913 to 934 MB flying. On foot in Noida it stood at
  1,320 MB, 216 MB from the limit, and boarding an aircraft from there ended the page. (What
  boarding added is fixed, see "A vehicle built on the page's thread"; the standing weight is
  not.) The view reports its ground at 1.36 to 1.41 of the host's memory budget on foot and in
  a car, at its lowest level, where the memory guard has nothing left to lower. Coarser far
  ground does not help there: a walker's selection is bounded by `maxSelectedTiles`, not by
  `maxScreenSpaceError` (tried, three steps of 1.4 on the error changed nothing on show), and
  fewer tiles takes detail from the ground next to the walker.
- **Building a vehicle still makes garbage on the page's thread.** About 130 MB by Chromium's
  count in the five seconds after boarding an aircraft: three.js building shader source for the
  aircraft's programs (about 22 MB), the marking projection (three.js's `DecalGeometry` makes
  three objects for every vertex facing the projector, for every marking), and the frame's own
  work. The phone's page rises by the aircraft's weight and no more, so none of it is urgent.
- **The arrival is the highest moment.** A view loading its first ground peaked at 1,225 to
  1,250 MB on the phone in every run, about 500 MB over where it settles a minute later, and a
  view built again peaks as high.
- **The page cannot read its limit or its footprint**, and cannot ask for a collection; an app
  can have WebKit release what it holds (see "Memory WebKit holds and does not use"). Whether
  the `com.apple.developer.kernel.increased-memory-limit` entitlement reaches the page process
  is untested.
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
