# Weather and physical atmosphere

The singleton `weather` component describes atmospheric conditions independently of the
`environment` component's Earth or authored sky. Clouds, precipitation and visibility are
separate axes. Overcast need not rain; temperature never silently selects rain versus snow.
There is no forecast service, browser geolocation request, or implicit host clock.

Add this entity to a `molen/scene@3` manifest:

```json
{
  "id": "conditions",
  "components": {
    "weather": {
      "atmosphere": {
        "temperatureK": 282.15,
        "pressurePa": 100200,
        "relativeHumidity": 0.95,
        "windVelocity": [7, 0, 3],
        "referenceAltitude": 0,
        "gasConstant": 287.05
      },
      "clouds": { "type": "stratus", "coverage": 0.98, "density": 0.95, "baseAltitude": 1600, "thickness": 1200, "scale": 16000 },
      "precipitation": { "kind": "rain", "intensity": 0.7 },
      "visibility": 4500,
      "seed": 1
    }
  }
}
```

One weather entity is supported: the first entity carrying the component wins. Changes,
component removal and keyframe replacement propagate through the snapshot/delta path.
Weather participates in state hashes, checkpoints and replays.

## Units and profiles

`WeatherData`, `weatherSchema`, `resolveWeather`, `WeatherProfile` and `weatherProfile` are
exported by `@bendyline/molen-schema`. The client re-exports the types, resolver and presets.
`weatherProfile('sunny' | 'partly-cloudy' | 'overcast' | 'rain' | 'storm' | 'snow' | 'fog')`
returns fresh editable data. `resolveWeather(data)` supplies defaults and copies nested values. Validate
external data with `weatherSchema.parse` before using it in typed code.

| Parameter | Meaning |
| --- | --- |
| `atmosphere.model` | `standard` (default): layered Earth atmosphere; `isothermal`: uniform temperature, including alternate-world use. |
| `atmosphere.moistAir` | Apply humidity's ideal-gas density correction; default false for dry reference air. |
| `atmosphere.temperatureK` | Kelvin at the reference altitude; default 288.15 K (15 °C). |
| `atmosphere.pressurePa` | Absolute pressure at the reference altitude; default 101325 Pa. Zero allows vacuum. |
| `atmosphere.relativeHumidity` | 0–1; stored for consumers, independent of precipitation. |
| `atmosphere.windVelocity` | World XYZ velocity in m/s; +X east and -Z north in Earth worlds. A velocity toward a direction, not a meteorological "from" bearing. |
| `atmosphere.referenceAltitude` | Absolute world Y where temperature/pressure apply, default 0 m. |
| `atmosphere.gasConstant` | Specific gas constant, default 287.05 J/(kg·K) for dry air; configurable for other worlds. |
| `clouds.type` | The main layer, drawn as a volume. `cumulus` (default): separate fair-weather heaps; `stratocumulus`: a lumpy, closed layer; `stratus`: a flat grey sheet; `nimbostratus`: a deep, dark rain layer; `cumulonimbus`: towering storm cells with anvil tops (give the last two a deep layer). |
| `clouds.coverage`, `density` | Independent 0–1 controls: the share of the sky the layer covers (1 closes it) and its optical density. |
| `clouds.baseAltitude`, `thickness`, `scale` | Absolute base Y and depth of the layer, and the horizontal pattern repeat size, in meters. |
| `clouds.middle` | One middle layer, drawn as a shaded sheet: `type` `altocumulus` (rows or fields of small puffs) or `altostratus` (an even grey sheet the sun shows through as through ground glass), `coverage`, and optional `density`, `baseAltitude` (default 4000 m), `thickness`, `scale`, `virga`. |
| `clouds.high` | One high layer, drawn as a shaded sheet: `type` `cirrus` (wind-combed fibres), `cirrocumulus` (fine ripples) or `cirrostratus` (a milky veil), `coverage`, and optional `density`, `baseAltitude` (default 9000 m), `thickness`, `scale`. |
| `clouds.cirrus`, `cirrusAltitude` | The short form of a plain cirrus `high` layer: its coverage 0–1 (default 0) and base Y (default 9000 m). Give one or the other. Resolved weather holds it as `high`, with `cirrus` 0. |
| `clouds.virga`, `caps` | 0–1 strengths of fall streaks under the main layer and of cap clouds over peaks a host names; drawn only, default 0. |
| `fogTop` | Absolute Y where `visibility` ends: air below it has that visibility, air above it is clear, so fog fills valleys and lies on water while higher ground stands clear. Default: no top. |
| `precipitation.kind`, `intensity` | Explicit none/rain/snow and 0–1 visual intensity; not calibrated mm/hour. |
| `snowCover.level`, `transition`, `depth`, `depthGain`, `maxDepth` | Snow lying on the ground above a snow line at absolute world Y `level`, building over `transition` meters to `depth` and deepening with height. Absent: bare ground. Independent of falling snow; see [Snow cover](snow.md). |
| `visibility` | Approximate visual fade distance in meters, independent of clouds and precipitation. |
| `wind.referenceHeight` | Height above ground in meters where `windVelocity` applies; default 10. |
| `wind.shear` | Power-law exponent of wind speed with height, to 600 m; default 0 (uniform). About 0.14 over open country, 0.3 over cities. |
| `wind.turbulence` | 0–1 intensity; default 0. About 0.15 light chop, 0.4 moderate, 0.8 severe. |
| `wind.gusts` | 0–1 along-wind gust swing as a fraction of the mean wind; default 0. |
| `wind.terrain` | 0–1 strength of slope flow: lift up windward hillsides, sink and rougher air in the lee; default 0. |
| `wind.convection` | 0–1 strength of the air in and under cumulus and cumulonimbus: lift beneath each cloud, gentle sink beside it, rough air inside it; default 0. At 1, about 2 m/s under a small cumulus and 9 m/s in a 4 km tower. |

Presets are starting points, not classifications that constrain these independent parameters.
Each follows the WMO cloud atlas: partly cloudy is cumulus 1250-2150 m under cirrus, overcast a
closed stratocumulus deck 800-1200 m, rain nimbostratus 600-3600 m under altostratus, snow lower
nimbostratus, storm scattered cumulonimbus from 750 m to the tropopause under cirrostratus, and fog
has no cloud above it. cumulusBaseAltitude(weather, ground) gives the base cumulus form at in a
weather's air: the lifting condensation level, about 125 m for each kelvin the dew point lies below
the temperature. Partly cloudy and storm set wind.convection.
Every preset includes a `wind` block: light chop and gusts for sunny skies, rougher air in rain,
and nearly still, strongly sheared air in fog.

## Simulation and physics

Scripts read and update the ordinary component:

```ts
const current = molen.get('conditions', 'weather');
if (current) molen.patch('conditions', 'weather', {
  atmosphere: { ...current.atmosphere, temperatureK: 271.15 }
});
```

Typed systems use `Weather`, `weatherOf(world)` and `sampleAtmosphere(data, altitude, gravity?)`
from `@bendyline/molen-kernel`. The sample contains `temperatureK`, `pressurePa`, `densityKgM3`,
`relativeHumidity`, `windVelocity` and `speedOfSound`. It uses deterministic math and the
US Standard Atmosphere 1976 lower-atmosphere lapse layers, with geometric-to-geopotential
altitude conversion, anchored to authored reference temperature/pressure. The supported range
is -2 to 100 km; values beyond it sample the nearest endpoint. Gravity defaults to 9.80665 m/s².
`model: 'isothermal'` retains the former uniform-temperature hydrostatic profile.
Dry ideal-gas density is the default; `moistAir: true` adds a water-vapor correction using
relative humidity and saturation vapor pressure. This does not select rain/snow or simulate fluid flow.

`installAircraft` reads the world's weather each physics tick. Wind changes airspeed, and
temperature/pressure change aerodynamic density. Explicit `AircraftEnvironment.weather`
overrides the component; explicit `wind` overrides its wind with a uniform velocity. `stepAircraft`
accepts the same optional weather value and a `time`. Without weather, aircraft use the dry
standard atmosphere. Ground friction and character temperature exposure are
not implicitly changed.

## Wind shear, turbulence and gusts

The `wind` block shapes the air around the mean `windVelocity`. `windField(weather)` returns its
deterministic field, and `sampleWind(weather, position, time, groundHeight?)` samples it, both
from `@bendyline/molen-kernel`:

```ts
import { sampleWind, weatherOf } from '@bendyline/molen-kernel';

world.addSystem((w, ctx) => {
  const weather = weatherOf(w);
  if (!weather) return;
  // Air velocity in m/s at a point, on the world clock, over the world's terrain.
  const air = sampleWind(weather, [0, 120, 0], ctx.tick * ctx.dt, (x, z) => ground(x, z));
});
```

- **Shear.** The mean wind's horizontal speed follows `(height / referenceHeight) ^ shear` with
  height above the ground beneath the point, up to 600 m. Below the reference height it is
  lighter.
- **Turbulence.** Eddies from 20 m to 1.2 km across, with the -5/3 energy spectrum of real air,
  are carried downwind with the mean wind and slowly evolve. Their strength grows with
  `turbulence` and with wind speed, comes in patches a few kilometers across, fades above the
  1 km boundary layer, and near the ground loses its vertical part.
- **Gusts.** Along-wind speed swings of up to `gusts` times the mean, in fronts a few hundred
  meters apart that sweep past with the wind.
- **Terrain.** With a ground-height function, wind blowing up a slope rises and wind blowing
  down one sinks, fading over a few hundred meters of height; the lee side is also rougher.

The field is a pure function of the weather, the point and simulation time, so it needs no state
in snapshots and consumes no simulation random numbers; `seed` varies the pattern. Two aircraft
crossing the same air feel the same bump, and a replay feels every bump again. The renderer's
clouds and precipitation still drift with the mean wind; audio's wind level follows the mean too.

## Rendering and clocks

The normal client mirrors weather automatically. Standalone hosts can call:

```ts
import { weatherProfile } from '@bendyline/molen-client';
viewer.renderer.setWeather(weatherProfile('partly-cloudy'));
viewer.renderer.setWeatherTimeOverride(20); // absolute preview seconds
viewer.renderer.setWeatherTimeOverride(undefined); // resume simulation time
viewer.renderer.setWeather(undefined); // remove weather effects
```

The main layer is a volume, ray-marched between `baseAltitude` and the top of the layer. Cumulus
and cumulonimbus stand on a field of convective cells with real sizes (`convectionAt` in
`@bendyline/molen-schema`, the same footprints the flight model feels); layer clouds on a noise
field. Each cloud is a dome over its footprint, cut flat at the base, with its surface pushed in and
out by 3D billow noise and its water rising with height, so cumulus have flat grey bases, steep
billowed sides and bright, crisp tops; a closed deck is lumpy underneath and grey from below; a
storm tower spreads an anvil downwind. The march skips clear air by the distance to the nearest
cloud and finds each surface by bisection, so the steps go into the clouds. Light comes from
several orders of scattering toward the sun (or moon), the sky above a point and the ground below
it, each dimmed by the cloud in the way. You can fly over, under and into it; inside a cloud the
view whites out.

The middle and high layers are shaded sheets that follow the Earth's curve: altocumulus as puff
fields in rows, altostratus as a grey sheet with the sun a blurred glow, cirrus as fibres combed
along the wind, cirrocumulus as fine ripples, cirrostratus as a milky veil. Clouds drift with the
mean wind, cumulus slowly boil, high layers ride faster, and all of them occlude celestial bodies,
tint through dusk and night and take the scene's haze (less of it looking up). Fog with a `fogTop`
fogs only the stretch of each surface view below the top on both backends. Under mature convective cells with
precipitation, or with `clouds.virga`, soft curtains of rain, snow or virga hang from the base in the
grey of its shade, leaning downwind and thinning into the sky with distance (snow's are the faintest); `viewer.renderer.setCloudPeaks([{ x, z, height }])` names summits (absolute world
coordinates) that cap clouds stand over while `clouds.caps` is above 0. Rain and snow share a
bounded camera-local
particle batch with wind drift. Seed/time sampling is deterministic; floating-origin changes
preserve world alignment. No simulation random numbers are consumed.

Clouds and murk pass light as a light budget (`cloudLight` in the client): the sun keeps the beam
the layers let through, the sky fill carries what they scatter on, and both are held near a clear
day's brightness as the beam goes, as an eye adapts. An overcast noon is soft and shadowless
rather than dim, and fog casts no shadows. Hosts that drive a sky themselves can still use
`SkyVisual.setCloudAttenuation`.

`viewer.renderer.setCloudQuality('low' | 'medium' | 'high' | 'ultra')` (default `'medium'`) sets
the work per pixel: ray-march iterations, how the light toward the sun is found (from the depth
already known at low, one probe at medium, a short march at high and ultra), fine wisps and finer
high layers from `'high'`, and from `'high'` cloud shadows. Cloud shadows project the cloud field
along the sun onto every lit surface, terrain, buildings and vehicles alike, and replace the even
dimming of direct light at lower qualities. The quality is uniform-driven, so changing it, even
every frame, rebuilds no shader. `mountEarthView` sets it from its performance tier: low at the
two lowest levels, medium up to Balanced, high and ultra above (with cloud shadows). Measured on a
1280x720 view on a laptop GPU, the main layer costs about 0.3-0.5 ms at low, 0.5-0.8 ms at medium
and 0.8-1.3 ms at high for fair or overcast skies, and up to about twice that for storms seen from
an airliner.

The main layer is one draw (a camera-centred plane where view rays enter the layer, or nested
shells around a camera inside it, so nearer geometry hides it through the ordinary depth test),
each middle or high layer one more, and precipitation one. The noise is generated once per page, a
few milliseconds per frame, and the clouds appear when it is ready (about a second); sunny startup
generates no cloud noise and allocates no particle batch. Animation follows simulation time
independently of a sky-time preview override, so pauses and captures remain repeatable.
Clouds drift with `windVelocity`. When `setWeather` changes it, they carry on from where they
stand at the new speed and heading. The middle and high sheets keep the heading their seed's first
wind gave them, so a turning wind does not spin them into a different sky. A new `seed` is a new
sky. The flight model's cumulus lift stays under the drawn clouds while the wind holds.
Both backends draw the same volume and wind-aligned sheets. Scattered cumulus fade out after
several cells, with a wider radius when viewed from well above or below. A storm keeps its long
view. The layer remains in the simulation beyond that visual limit. WebGPU shadows sample a
bilinear 64² copy of the cell field, one level coarser than WebGL. The main rays on both backends
run at drawing-buffer resolution and retain no history from earlier frames.

On WebGL, cloud shadows reach a lit material through three's lighting chunks. A material that
installs its own `onBeforeCompile` keeps them by calling the prototype's first:

```ts
material.onBeforeCompile = (shader, renderer) => {
  THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
  // ...the material's own changes
};
```

On WebGPU every node material receives them through the directional lights.

Weather visibility temporarily limits scene fog; a nearer authored terrain fog limit and its
clear foreground are preserved when weather visibility reaches beyond that limit. Under a closed
deck the fog turns grey. Removing weather restores the authored fog and lighting. Clouds are a
visual volume: flying through one does not simulate icing, turbulence or condensation (wind
turbulence is the `wind` block's). Precipitation is a local visual field, including above cloud
layers, without roof/terrain collision, splash or wet-material response, and it does not build
up: snow on the ground is the authored `snowCover` block, which whitens the ground, roofs and
trees above its snow line ([Snow cover](snow.md)).

## World explorer

The Weather dropdown includes Typical here, Fair, Sunny / clear, Partly cloudy, Overcast, Rain,
Thunderstorms, Snow and Fog.
The explorer opens on Typical here: the region's typical sky for the sky's date and hour, from a
built-in climate table (`earthTypicalWeather` in `@bendyline/molen-earth/client`; no forecast
service), asked again each minute of sky time, so the day moves through a marine layer burning off,
afternoon cumulus or a storm building. About a third of broken-cumulus days have altocumulus
above them. `?skySeed=2` tries another run of days. Fair is the
explorer's own preset: Sunny with two eighths of fair-weather cumulus based at the sunny air's
condensation level. Weather details mixes cloud type, coverage, density, base, depth, a middle
and a high layer, precipitation, intensity,
visibility, temperature, pressure and wind, marking the profile Custom. Cloud quality follows the
graphics quality; High casts cloud shadows. Temperature and pressure controls
refer to sea level, displayed in °C and hPa and stored in kelvin and pascals. The same component
is installed in the explorer's vehicle/aircraft simulation.

A host that keeps its own calendar, where each day's weather follows the day before, picks the
kinds of day itself and lets molen draw their hours. `earthSkySeason({ latitude, longitude, utcMs })`
gives the place's climate class and the season's share of each kind of day (`EARTH_DAY_KINDS`:
clear, fair, broken, overcast, rain, storm; a Seattle winter is mostly overcast and rain, a desert
mostly clear), and `earthTypicalWeather({ ..., day: { kind, previous, next } })` draws that kind for
the local day `utcMs` falls in (numbered `Math.floor(utcMs / 86_400_000 + longitude / 360)`, local
mean solar time): the afternoon cumulus or storm, a morning's fog, rain or snow by the air's
temperature. When the day before or after is of another kind the sky changes over in the small
hours, so midnight never pops. Its wind is the latitude's prevailing mean at every hour, so asking
again as the clock runs moves no cloud. Its cloud bases stand on `elevationM`. A host following a
traveller should pass ground that changes slowly, such as a running average, not the height of
every hill below.

```ts
const { days } = earthSkySeason({ latitude, longitude, utcMs });
const today = pickToday(days, yesterday); // the host's own run of days
view.setWeather(earthTypicalWeather({ latitude, longitude, utcMs, day: { kind: today, previous: yesterday } }));
```

The Snow level list lays snow on the ground: everywhere, or above a line from sea level to
4,000 m (`?snow=1500`, `?snow=all`, `?snow=off`); see [Snow cover](snow.md#world-explorer).

Use `?weather=rain` or another preset id. Custom edits are session-local. `?freeze=1` freezes
weather motion for comparisons. The day slider changes lighting without moving the camera
or seeking precipitation animation. The legacy `?sky=daylight` path stays weather-free unless
a weather profile is explicitly requested.
