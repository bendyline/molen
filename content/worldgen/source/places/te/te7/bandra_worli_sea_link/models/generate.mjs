import { generateCityBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-bundle.mjs';
import * as geometry from './bridge.mjs';

// Registered source model: 'bandra_worli_sea_link'.
await generateCityBridge(new URL('../', import.meta.url), geometry);
