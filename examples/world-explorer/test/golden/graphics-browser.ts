import { join } from 'node:path';
import type { LaunchOptions } from 'playwright';

// Match the tooling backend suite. Keep hardware samples separate from SwiftShader goldens.
const channel = process.env.MOLEN_WEBGPU_CHANNEL;
export const graphicsOutput = join(
  process.cwd(),
  channel ? '.artifacts/graphics-eval' : 'test/golden/__output__',
);
export const graphicsBrowser: LaunchOptions = {
  headless: true,
  ...(channel ? { channel } : {}),
  args: process.env.MOLEN_WEBGPU_ARGS
    ? (JSON.parse(process.env.MOLEN_WEBGPU_ARGS) as string[])
    : [
        '--enable-unsafe-webgpu',
        '--use-webgpu-adapter=swiftshader',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
};
