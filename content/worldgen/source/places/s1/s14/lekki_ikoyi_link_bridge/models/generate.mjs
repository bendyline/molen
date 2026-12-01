import { generateCityBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-bundle.mjs';
import * as geometry from './bridge.mjs';

// Registered source model: 'lekki_ikoyi_link_bridge'.
await generateCityBridge(new URL('../', import.meta.url), geometry);
