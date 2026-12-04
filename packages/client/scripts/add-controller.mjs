#!/usr/bin/env node
// Add a controller report (the JSON "Copy controller report" gives, molen/controller-report@1)
// to the controller database: a new description, or a new layout for an existing one, then
// rebuild the embedded database.
//
//   node packages/client/scripts/add-controller.mjs report.json [--id honeycomb-echo]
//     [--name "Honeycomb Echo"] [--maker Honeycomb] [--verified] [--controls]
//
// --verified  the report comes from real hardware whose controls a person checked: the layout is
//             marked verified on the report's date, and a new description is `verified`.
// --controls  also take the report's control names, roles and directions into an existing
//             description (otherwise only where the controls sit is added).
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = join(here, 'controllers');
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};
const file = args.find((arg, i) => !arg.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!file) {
  console.error(
    'usage: add-controller.mjs report.json [--id id] [--name name] [--verified] [--controls]',
  );
  process.exit(2);
}
const report = JSON.parse(readFileSync(file, 'utf8'));
if (report.format !== 'molen/controller-report@1') {
  console.error(`${file} is not a controller report (format ${report.format})`);
  process.exit(1);
}

// Chromium on Windows numbers axes by HID usage, so a report from it gives each axis its usage.
const USAGES = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'slider', 'dial', 'wheel', 'hat'];
const byUsage = report.platform?.engine === 'chromium' && report.platform?.os === 'windows';
const verified = flag('verified') ? report.created : undefined;

const descriptors = readdirSync(dir)
  .filter((name) => name.endsWith('.json'))
  .map((name) => ({ name, data: JSON.parse(readFileSync(join(dir, name), 'utf8')) }));
const { vendor, product } = report.device;
let entry =
  descriptors.find(({ data }) =>
    data.match.some((m) => vendor && m.vendor === vendor && m.product === product),
  ) ?? descriptors.find(({ data }) => data.id === (option('id') ?? report.descriptor));

const control = (c) => {
  const out = { id: c.id, label: c.label, type: c.type };
  if (c.axis !== undefined && byUsage && USAGES[c.axis]) out.usage = USAGES[c.axis];
  if (c.button !== undefined) out.button = c.button;
  for (const key of ['rest', 'role', 'invert', 'positions'])
    if (c[key] !== undefined) out[key] = c[key];
  return out;
};
const layout = {
  when: {
    ...(report.platform?.engine ? { engine: report.platform.engine } : {}),
    ...(report.platform?.os ? { os: report.platform.os } : {}),
  },
  numbering: byUsage ? 'hid-usage' : 'explicit',
  axisCount: report.device.axisCount,
  buttonCount: report.device.buttonCount,
  ...(verified ? { verified } : {}),
};
const axes = Object.fromEntries(
  report.controls
    .filter((c) => c.axis !== undefined && !(byUsage && USAGES[c.axis]))
    .map((c) => [c.id, c.axis]),
);
if (Object.keys(axes).length) layout.axes = axes;

if (entry === undefined) {
  const id =
    option('id') ??
    report.device.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const data = {
    format: 'molen/controller@1',
    id,
    name: option('name') ?? report.device.name,
    ...(option('maker') ? { maker: option('maker') } : {}),
    kind: report.kind,
    match: vendor && product ? [{ vendor, product }] : [{ name: report.device.name }],
    controls: report.controls.map(control),
    layouts: [layout],
    status: verified ? 'verified' : 'unverified',
    sources: [`Controller report, ${report.created}`],
  };
  entry = { name: `${id}.json`, data };
  console.log(`new description ${id}`);
} else {
  const { data } = entry;
  const same = (l) => l.when?.engine === layout.when.engine && l.when?.os === layout.when.os;
  data.layouts = [...data.layouts.filter((l) => !same(l)), layout];
  if (flag('controls')) {
    const known = new Map(data.controls.map((c) => [c.id, c]));
    for (const c of report.controls.map(control)) known.set(c.id, { ...known.get(c.id), ...c });
    data.controls = [...known.values()];
  } else {
    // Controls the description does not have yet are added; the rest keep their names.
    const ids = new Set(data.controls.map((c) => c.id));
    for (const c of report.controls) if (!ids.has(c.id)) data.controls.push(control(c));
  }
  if (verified && flag('controls')) data.status = 'verified';
  data.sources = [...new Set([...(data.sources ?? []), `Controller report, ${report.created}`])];
  console.log(`updated ${data.id}: layout for ${JSON.stringify(layout.when)}`);
}
const target = join(dir, entry.name);
writeFileSync(target, `${JSON.stringify(entry.data, null, 2)}\n`);
console.log(`wrote ${target}`);
execFileSync(process.execPath, [join(here, 'scripts', 'build-controllers.mjs')], {
  stdio: 'inherit',
});
