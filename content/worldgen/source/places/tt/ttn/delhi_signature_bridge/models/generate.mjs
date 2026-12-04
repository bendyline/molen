import { generateCityBridge } from '../../../../../../../../packages/worldgen/scripts/city-cable-bridge-bundle.mjs';
import * as geometry from './bridge.mjs';

// Registered source model: 'delhi_signature_bridge'.
await generateCityBridge(new URL('../', import.meta.url), geometry);
