import { generateCityBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-bundle.mjs';
import * as geometry from './bridge.mjs';

// Registered source model: 'sixth_street_viaduct_2022'.
await generateCityBridge(new URL('../', import.meta.url), geometry);
