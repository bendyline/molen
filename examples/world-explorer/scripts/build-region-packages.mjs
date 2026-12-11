import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DEFAULT_WORLD_REGION, WORLD_REGIONS } from '../src/regions.ts';

function argument(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index < 0) return fallback;
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error(`${name} requires a value`);
  return value;
}

const regionId = argument('--region');
const regions = WORLD_REGIONS.filter((region) =>
  regionId ? region.id === regionId : region.id !== DEFAULT_WORLD_REGION.id,
);
if (regions.length === 0) throw new Error(`Unknown region: ${regionId}`);
const pmtilesCli = argument('--pmtiles-cli', process.env.PMTILES_CLI);
// --skip-vector keeps each world.pmtiles (adding only detail-window tiles, which need no CLI).
const skipVector = process.argv.includes('--skip-vector');
if (!pmtilesCli && !skipVector)
  throw new Error('--pmtiles-cli or PMTILES_CLI must name the go-pmtiles executable');
// Daily Protomaps builds expire: a window added after the main extract reads a newer one.
const windowVectorUrl = argument('--window-vector-url', undefined);
const windowVectorRelease = argument('--window-vector-release', undefined);
const version = argument('--version', '2026-10-23');
const vectorUrl = argument(
  '--vector-url',
  `https://build.protomaps.com/${version.replaceAll('-', '')}.pmtiles`,
);
const elevationRelease = argument(
  '--elevation-release',
  'AWS open-data snapshot accessed 2026-10-23',
);
const builder = fileURLToPath(new URL('./build-sammamish-package.mjs', import.meta.url));
const globalElevationCredit = {
  text: 'NOAA ETOPO1; Global ETOPO1 terrain data, U.S. National Oceanic and Atmospheric Administration',
  license: 'US public domain',
  licenseUrl: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md#etopo1',
};
// Mapzen's European tiles draw on EU-DEM, which covers the EEA member countries.
const euDemCredit = {
  text: 'EU-DEM; Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers',
  license: 'Copernicus free, full and open data policy (Regulation (EU) No 1159/2013)',
  licenseUrl:
    'https://github.com/tilezen/joerd/blob/master/docs/attribution.md#digital-terrain-model-over-europe-eu-dem',
};
const regionalElevationCredits = {
  sydney: {
    text: 'Geoscience Australia; Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017',
    license: 'CC-BY-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  yuma: {
    text: 'INEGI; Mexico terrain data source: INEGI, Continental relief, 2016',
    license: 'INEGI free use of information',
    licenseUrl: 'https://www.inegi.org.mx/inegi/terminos.html',
  },
  amsterdam: euDemCredit,
  rome: euDemCredit,
};

for (const region of regions) {
  const extraCredits = [globalElevationCredit];
  if (regionalElevationCredits[region.id]) extraCredits.push(regionalElevationCredits[region.id]);
  const args = [
    builder,
    ...(pmtilesCli ? ['--pmtiles-cli', pmtilesCli] : []),
    '--output',
    fileURLToPath(new URL(`../public/terrain/${region.id}`, import.meta.url)),
    '--name',
    region.label,
    '--bbox',
    region.detailBounds.join(','),
    '--coverage-bbox',
    region.coverageBounds.join(','),
    '--version',
    version,
    '--vector-url',
    vectorUrl,
    '--elevation-release',
    elevationRelease,
    '--extra-elevation-attribution',
    JSON.stringify(extraCredits),
  ];
  for (const window of region.detailWindows ?? []) {
    const level = window.elevationMaxLevel === undefined ? '' : `@${window.elevationMaxLevel}`;
    args.push('--detail-window', `${window.id}=${window.bounds.join(',')}${level}`);
  }
  if (skipVector) args.push('--skip-vector');
  if (windowVectorUrl) args.push('--window-vector-url', windowVectorUrl);
  if (windowVectorRelease) args.push('--window-vector-release', windowVectorRelease);
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: 'inherit', shell: false });
    child.once('error', reject);
    child.once('exit', (code) =>
      code === 0 ? resolve() : reject(new Error(`${region.label} build exited with code ${code}`)),
    );
  });
}
