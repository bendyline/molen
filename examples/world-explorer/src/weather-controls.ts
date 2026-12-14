import {
  type CloudType,
  type Renderer,
  resolveWeather,
  type WeatherData,
  weatherProfile,
} from '@bendyline/molen-client';
import { earthWeatherHaze } from '@bendyline/molen-earth/client';
import { Weather, type World } from '@bendyline/molen-kernel/world';
import {
  type CloudSheetData,
  cumulusBaseAltitude,
  type HighCloudType,
  type MiddleCloudType,
  type SnowCoverData,
} from '@bendyline/molen-schema';
import { snowCoverChoice } from './snow-level.js';

const profiles = [
  'typical',
  'fair',
  'sunny',
  'partly-cloudy',
  'overcast',
  'rain',
  'storm',
  'snow',
  'fog',
] as const;
type ExplorerProfile = (typeof profiles)[number];

/**
 * The explorer opens on a fair day: sunny conditions with scattered fair-weather cumulus (two
 * eighths of the sky, about as deep as they are wide, based at the sunny air's condensation
 * level), so a street-level sky is not a bare gradient. Scattered cloud dims the sun only a little.
 */
function explorerProfile(
  profile: ExplorerProfile,
  typical?: () => WeatherData | undefined,
): WeatherData {
  if (profile === 'typical') return typical?.() ?? explorerProfile('fair');
  if (profile !== 'fair') return weatherProfile(profile);
  const sunny = weatherProfile('sunny');
  return {
    ...sunny,
    wind: { ...sunny.wind, convection: 0.6 },
    clouds: {
      type: 'cumulus',
      coverage: 0.25,
      density: 0.5,
      baseAltitude: Math.round(cumulusBaseAltitude(sunny) / 50) * 50,
      thickness: 450,
      scale: 24000,
    },
  };
}

/** The high layer from the controls: its kind and cover, keeping the rest of the sky's. */
function highLayer(
  high: CloudSheetData<HighCloudType> | undefined,
  type: HighCloudType,
  coverage: number,
): CloudSheetData<HighCloudType> | undefined {
  if (coverage <= 0) return undefined;
  return high?.type === type ? { ...high, coverage } : { type, coverage };
}

/** The middle layer from the controls; 'none' (or no cover) removes it. */
function middleLayer(
  middle: CloudSheetData<MiddleCloudType> | undefined,
  type: string,
  coverage: number,
): CloudSheetData<MiddleCloudType> | undefined {
  if (type === 'none' || coverage <= 0) return undefined;
  const kind = type as MiddleCloudType;
  return middle?.type === kind ? { ...middle, coverage } : { type: kind, coverage };
}

/** The UI authors the same weather component consumed by flight physics and rendering. */
export function createWeatherControls(
  renderer: Renderer,
  params: URLSearchParams,
  world: World,
  options: {
    /** The region's own snow line in meters, used until `?snow=` or the control says otherwise. */
    snowLevel?: number;
    /**
     * The place's typical sky now (`earthTypicalWeather` from the Earth package), for the 'typical' profile, the default;
     * undefined until the sky has a date. Asked again each minute of sky time.
     */
    typical?: () => WeatherData | undefined;
  } = {},
): {
  update(seconds: number): void;
  /** Snow lying on the ground now, for the ground materials. */
  snowCover(): SnowCoverData | undefined;
  /** Published data, without resolving or cloning the full cloud deck per frame. */
  weather(): WeatherData;
  /** The weather clock the last update drew clouds and precipitation at, seconds. */
  seconds(): number;
} {
  const root = document.getElementById('weather-controls') as HTMLFieldSetElement;
  const profile = document.getElementById('weather-profile') as HTMLSelectElement;
  const status = document.getElementById('weather-status') as HTMLElement;
  const snow = document.getElementById('weather-snow') as HTMLSelectElement;
  const input = (id: string): HTMLInputElement =>
    document.getElementById(`weather-${id}`) as HTMLInputElement;
  const kind = document.getElementById('weather-precipitation') as HTMLSelectElement;
  const type = document.getElementById('weather-type') as HTMLSelectElement;
  const middleType = document.getElementById('weather-middle-type') as HTMLSelectElement;
  const highType = document.getElementById('weather-high-type') as HTMLSelectElement;
  let data: WeatherData = {};
  let first = true;
  const publish = (next: WeatherData): void => {
    data = next;
    renderer.setWeather(data);
    if (renderer.backend === 'webgl' && params.get('sky') !== 'daylight')
      renderer.setHaze(earthWeatherHaze(data));
    if (first) {
      world.spawnRaw({ weather: data }, 'world-weather');
      first = false;
    } else world.set('world-weather', Weather, data);
  };
  if (params.get('sky') === 'daylight' && !params.has('weather')) {
    root.hidden = true;
    // The weather-free daylight path keeps its bare ground unless snow is asked for by name.
    const cover = snowCoverChoice(params.get('snow') ?? '');
    if (cover !== undefined) publish({ snowCover: cover });
    return { update() {}, snowCover: () => cover, weather: () => data, seconds: () => 0 };
  }
  // `?snow=1200` may name a line the list does not offer.
  const requested = params.get('snow') ?? String(options.snowLevel ?? 'off');
  const choice = requested === 'off' || snowCoverChoice(requested) ? requested : 'off';
  if (![...snow.options].some((option) => option.value === choice))
    snow.add(new Option(`${Number(choice).toLocaleString('en-US')} m`, choice));
  snow.value = choice;
  /** The weather with the snow control's lying snow, replacing any it carried. */
  const withSnow = (weather: WeatherData): WeatherData => {
    const { snowCover: _previous, ...rest } = weather;
    const cover = snowCoverChoice(snow.value);
    return cover ? { ...rest, snowCover: cover } : rest;
  };
  const apply = (next: WeatherData): void => {
    publish(next);
    const w = resolveWeather(data);
    input('coverage').value = String(Math.round(w.clouds.coverage * 100));
    input('density').value = String(Math.round(w.clouds.density * 100));
    input('base').value = String(w.clouds.baseAltitude);
    input('thickness').value = String(w.clouds.thickness);
    input('cirrus').value = String(Math.round((w.clouds.high?.coverage ?? 0) * 100));
    highType.value = w.clouds.high?.type ?? 'cirrus';
    middleType.value = w.clouds.middle?.type ?? 'none';
    input('middle-coverage').value = String(Math.round((w.clouds.middle?.coverage ?? 0) * 100));
    type.value = w.clouds.type;
    input('intensity').value = String(Math.round(w.precipitation.intensity * 100));
    input('visibility').value = String(w.visibility / 1000);
    input('temperature').value = (w.atmosphere.temperatureK - 273.15).toFixed(1);
    input('pressure').value = String(w.atmosphere.pressurePa / 100);
    input('east').value = String(w.atmosphere.windVelocity[0]);
    input('north').value = String(-w.atmosphere.windVelocity[2]);
    kind.value = w.precipitation.kind;
    const lying =
      w.snowCover === undefined
        ? ''
        : snow.value === 'all'
          ? ' · snow on the ground'
          : ` · snow above ${w.snowCover.level.toLocaleString('en-US')} m`;
    status.textContent = `${Math.round(w.clouds.coverage * 100)}% cloud · ${w.precipitation.kind === 'none' ? 'dry' : w.precipitation.kind} · ${(w.atmosphere.temperatureK - 273.15).toFixed(0)} °C · ${(w.atmosphere.pressurePa / 100).toFixed(0)} hPa · ${w.visibility / 1000} km visibility${lying}`;
    status.dataset.weather = JSON.stringify(w);
  };
  const initial = params.get('weather') ?? 'typical';
  profile.value = profiles.includes(initial as ExplorerProfile) ? initial : 'typical';
  apply(withSnow(explorerProfile(profile.value as ExplorerProfile, options.typical)));
  root.disabled = false;
  profile.addEventListener('change', () => {
    if (profile.value === 'custom') return;
    typicalMinute = undefined;
    apply(withSnow(explorerProfile(profile.value as ExplorerProfile, options.typical)));
    const url = new URL(location.href);
    url.searchParams.set('weather', profile.value);
    history.replaceState(null, '', url);
  });
  snow.addEventListener('change', () => {
    apply(withSnow(data));
    const url = new URL(location.href);
    url.searchParams.set('snow', snow.value);
    history.replaceState(null, '', url);
  });
  const customize = (): void => {
    const fields = [...root.querySelectorAll<HTMLInputElement>('input')];
    if (fields.some((field) => !field.checkValidity() || field.value === '')) return;
    const w = resolveWeather(data);
    profile.value = 'custom';
    apply({
      ...w,
      clouds: {
        ...w.clouds,
        coverage: Number(input('coverage').value) / 100,
        density: Number(input('density').value) / 100,
        baseAltitude: Number(input('base').value),
        thickness: Number(input('thickness').value),
        type: type.value as CloudType,
        high: highLayer(
          w.clouds.high,
          highType.value as HighCloudType,
          Number(input('cirrus').value) / 100,
        ),
        middle: middleLayer(
          w.clouds.middle,
          middleType.value,
          Number(input('middle-coverage').value) / 100,
        ),
      },
      precipitation: {
        kind: kind.value as 'none' | 'rain' | 'snow',
        intensity: Number(input('intensity').value) / 100,
      },
      visibility: Number(input('visibility').value) * 1000,
      atmosphere: {
        ...w.atmosphere,
        temperatureK: Number(input('temperature').value) + 273.15,
        pressurePa: Number(input('pressure').value) * 100,
        windVelocity: [Number(input('east').value), 0, -Number(input('north').value)],
      },
    });
    const url = new URL(location.href);
    url.searchParams.delete('weather');
    history.replaceState(null, '', url);
  };
  root.querySelector('details')?.addEventListener('change', customize);
  let weatherSeconds = 0;
  /** The sky minute the typical sky was last asked for. */
  let typicalMinute: number | undefined;
  return {
    update(seconds) {
      if (profile.value === 'typical' && options.typical) {
        const minute = Math.floor((renderer.sky?.frame.earth?.utcMs ?? 0) / 60_000);
        if (minute !== typicalMinute) {
          typicalMinute = minute;
          const next = options.typical();
          if (next) apply(withSnow(next));
        }
      }
      weatherSeconds = params.has('freeze') ? 0 : seconds;
      renderer.setWeatherTimeOverride(weatherSeconds);
      status.dataset.effects = JSON.stringify(renderer.weather?.stats);
    },
    snowCover: () => data.snowCover,
    weather: () => data,
    seconds: () => weatherSeconds,
  };
}
