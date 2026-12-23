/** Generate only recipe-backed fleet models. --ids=slug,slug narrows the authoring loop. */
import { createHash } from 'node:crypto';
import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { boxTruckModel } from './box-truck-geometry.mjs';
import { fleetModel } from './fleet-geometry.mjs';
import { locatePlateMounts } from './plate-mounts.mjs';
import { roadVehicleModel } from './road-vehicle-geometry.mjs';
import { recreationalVehicleModel } from './rv-geometry.mjs';
import { completeVehicleCollisionParts } from './vehicle-collision-parts.mjs';
import { addCarDetail } from './vehicle-detail.mjs';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.();
    });
  }
};
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../content/entities/source');
const selection = process.argv
  .find((arg) => arg.startsWith('--ids='))
  ?.slice(6)
  .split(',');
async function writeAtomic(path, bytes) {
  const temporary = `${path}.animation.tmp`;
  await writeFile(temporary, bytes);
  await rename(temporary, path);
}
const hash = (bytes) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
let count = 0;
for (const category of ['vehicles', 'cycles', 'watercraft']) {
  for (const name of (await readdir(resolve(root, category))).sort()) {
    if (selection && !selection.includes(name)) continue;
    const directory = resolve(root, category, name);
    const recipeText = await readFile(resolve(directory, 'models/recipe.json'), 'utf8').catch(
      (e) => {
        if (e.code === 'ENOENT') return undefined;
        throw e;
      },
    );
    if (!recipeText) continue;
    const recipe = JSON.parse(recipeText);
    const sourcePath = resolve(directory, 'source.json');
    const sourceText = await readFile(sourcePath, 'utf8');
    const source = JSON.parse(sourceText);
    // A generated recipe may name its output, e.g. a bundle that keeps a legacy source.glb master.
    const output = recipe.output
      ? `models/${recipe.output}`
      : recipe.master
        ? 'models/detailed.glb'
        : 'models/source.glb';
    const pin = source.files.models.find((m) => m.path === output).sha256;
    const definition = JSON.parse(await readFile(resolve(directory, 'entity.types.json'), 'utf8'));
    const components = definition.types[recipe.id].components;
    const driverEye = components.vehicle?.spec.driverEye ?? components.boat?.spec.driverEye;
    let model;
    if (recipe.master) {
      const master = await readFile(resolve(directory, 'models', recipe.master));
      model = (
        await new GLTFLoader().parseAsync(
          master.buffer.slice(master.byteOffset, master.byteOffset + master.byteLength),
          '',
        )
      ).scene;
      model.traverse((node) => {
        if (node.material?.name === 'vehicle-paint-and-trim') node.material.color.set(recipe.color);
      });
      addCarDetail(model, { ...recipe, driverEye }, true);
    } else {
      const generate =
        recipe.family === 'recreational-vehicle'
          ? recreationalVehicleModel
          : recipe.family === 'road-vehicle'
            ? roadVehicleModel
            : recipe.family === 'box-truck'
              ? boxTruckModel
              : fleetModel;
      model = generate({
        ...recipe,
        driverEye,
      });
    }
    // A repainted recipe repaints the vehicle, and its share of the traffic: a palette's repeated
    // entries are weights, so each stays where it is.
    if (components.vehicle?.color !== undefined && recipe.color !== undefined) {
      const before = components.vehicle.color,
        role = components.ambientRole;
      components.vehicle.color = recipe.color;
      if (role?.colors)
        role.colors = role.colors.map((color) => (color === before ? recipe.color : color));
    }
    if (components.vehicle)
      model.traverse((node) => {
        if (!node.userData.molenActuators) return;
        components.vehicle.spec.actuators = node.userData.molenActuators;
        components.vehicle.visual.animation = node.userData.molenAnimation;
      });
    if (components.vehicle) completeVehicleCollisionParts(model, components.vehicle);
    // Plate holders the builder recorded (plate-mounts.mjs), located in the finished model; the
    // record itself stays out of the exported file.
    const plates = model.userData.molenPlates;
    delete model.userData.molenPlates;
    if (components.vehicle) {
      const movable = new Set(
        (components.vehicle.visual.animation?.bindings ?? []).map((binding) => binding.node),
      );
      if (plates?.length)
        components.vehicle.visual.plates = locatePlateMounts(model, plates, movable);
      else delete components.vehicle.visual.plates;
    }
    const bytes = Buffer.from(
      await new GLTFExporter().parseAsync(model, { binary: true, onlyVisible: false }),
    );
    const path = resolve(directory, output);
    const previous = await readFile(path).catch((e) => {
      if (e.code === 'ENOENT') return undefined;
      throw e;
    });
    if (previous && hash(previous) !== pin && !previous.equals(bytes))
      throw new Error(`Preserving artist edits: ${path}`);
    if (process.argv.includes('--check')) {
      if (!previous?.equals(bytes) || hash(bytes) !== pin)
        throw new Error(`Stale fleet model: ${path}`);
    } else {
      if (components.vehicle)
        await writeAtomic(
          resolve(directory, 'entity.types.json'),
          `${JSON.stringify(definition, null, 2)}\n`,
        );
      if (!previous?.equals(bytes)) await writeFile(path, bytes);
      if (pin !== hash(bytes)) await writeAtomic(sourcePath, sourceText.replace(pin, hash(bytes)));
    }
    console.log(`${recipe.id}: ${bytes.length} bytes ${hash(bytes)}`);
    count++;
  }
}
if (!count) throw new Error('No fleet recipes matched.');
