# Controller database

One `molen/controller@1` description per file. `node packages/client/scripts/build-controllers.mjs`
validates them and embeds them in `src/controllers/database.generated.ts`, the
`@bendyline/molen-client/controllers/database` entry. `pnpm docs:check` fails when that file is stale.

Each description names a device's physical controls, what each is for (`role`) and where they sit
in the browser's axes and buttons per browser engine and operating system (`layouts`). Chromium on
Windows numbers axes by HID usage (X 0, Y 1, Z 2, Rx 3, Ry 4, Rz 5, Slider 6, Dial 7, Wheel 8,
hat 9), reports at most 32 buttons, and drops a repeated usage (a second Slider) rather than moving
it, so a description written from a device's HID usages places it there without a hardware check.

- `status: "unverified"`: written from public specifications. Players confirm each control once
  (the controls screen's "Check its controls") before the recommended mapping applies.
- `status: "verified"` with a `verified` date on a layout: checked on real hardware on that platform;
  the mapping applies the moment the device connects.

Facts come from the device's documentation, HID descriptors, `evtest`/`jstest` dumps and the like,
recorded in your own words with their `sources`; never copy another project's mapping files.

## Adding a device from a controller report

The controls screen's **Copy controller report** gives a `molen/controller-report@1` JSON file:

```sh
node packages/client/scripts/add-controller.mjs report.json            # where its controls sit
node packages/client/scripts/add-controller.mjs report.json --verified --controls
```

`--verified` marks the report's layout as checked on real hardware; `--controls` also takes the
names, roles and directions the player confirmed. A report from Chromium on Windows gives each axis
its HID usage; others are placed explicitly.
