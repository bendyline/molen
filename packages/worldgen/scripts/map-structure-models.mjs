import { smockOperatingDefinition } from './map-smock-windmill-operating.mjs';
import { turbineOperatingDefinition } from './map-wind-turbine-operating.mjs';

const smockModule = 'map-smock-windmill-operating.mjs';
const turbineModule = 'map-wind-turbine-operating.mjs';
const source = (path) => new URL(path, import.meta.url);
const modulePath = (file) => `packages/worldgen/scripts/${file}`;
const smockScripts = [
  'models/map-smock-windmill-model.mjs',
  'models/map-smock-windmill-interior.mjs',
  'models/map-smock-windmill-drivetrain.mjs',
];

/** Authored generic replacements for mapped wind features. Model dimensions are in meters. */
export const mapStructures = [
  {
    id: 'map_smock_windmill',
    title: 'Traditional gallery smock windmill',
    class: 'windmill',
    size: [23.3, 30.6, 16.5],
    module: modulePath(smockModule),
    export: 'smockOperatingDefinition',
    level: smockOperatingDefinition,
    scripts: smockScripts,
    inputs: [
      source(`./${smockModule}`),
      ...smockScripts.map((file) =>
        source(`../../../content/worldgen/source/map-structures/map_smock_windmill/${file}`),
      ),
    ],
    errors: [0.85, 0.55, 0.22, 0.005],
    brief:
      'Octagonal brick base, lapped timber smock, accessible gallery and interior stairs, four canvas common sails, and a working gear train and millstone.',
    scaleBasis:
      'The mill is an original generic Kent-style design. Historic sources inform its construction and appearance. Meter-scale dimensions and gear counts are representative estimates.',
    animation:
      'A 40-second demonstration turns the sails on a 10-degree shaft and yaws the cap through about 15 degrees. Coupled gearing turns the upright shaft and millstone.',
    refs: [
      'https://collection.sciencemuseumgroup.org.uk/objects/co50772/sectioned-model-scale-1-24-of-smock-windmill-from-cranbrook-kent-c-1840-windmills',
      'https://www.kent.gov.uk/leisure-and-community/history-and-heritage/kent-windmills',
      'https://commons.wikimedia.org/wiki/File:Smock_Mill,_Woodchurch.JPG',
      'https://commons.wikimedia.org/wiki/File:Union_Mill,_Cranbrook_-_geograph.org.uk_-_7773659.jpg',
      'https://commons.wikimedia.org/wiki/File:Cranbrook_Mill_brake_wheel.JPG',
      'https://commons.wikimedia.org/wiki/File:Cranbrook_Mill,_great_spur_wheel.JPG',
      'https://commons.wikimedia.org/wiki/File:Cranbrook_Mill,_millstones.JPG',
      'https://www.unionmill.org.uk/Cap.htm',
      'https://millsarchive.org/2019/09/13/technical-descriptions-of-english-windmills/24/',
    ],
    limitations: [
      'The operating cycle illustrates one generic milling arrangement. The site of a mapped instance supplies its terrain and heading. An independently modeled and identified mill takes precedence.',
      'The two nearest details include the floors, stairs and rotating machinery. Digital walking uses stationary surfaces and stair collision ramps. Mechanical loads, grain handling and the movement of the air are outside the model.',
    ],
    qaCameras: [
      { name: 'near-sails', position: [12, 20, 25], lookAt: [0, 19, 3] },
      { name: 'near-gallery', position: [15, 8, 17], lookAt: [0, 8, 0] },
      { name: 'gallery-access', position: [17, 9.5, -15], lookAt: [5, 4.3, -5.5] },
      { name: 'far-silhouette', position: [44, 24, 61], lookAt: [0, 14, 0] },
    ],
  },
  {
    id: 'map_wind_turbine',
    title: 'Three-blade utility wind turbine',
    class: 'wind_turbine',
    size: [126, 153, 24],
    module: modulePath(turbineModule),
    export: 'turbineOperatingDefinition',
    level: turbineOperatingDefinition,
    inputs: [source(`./${turbineModule}`)],
    errors: [2.2, 1.4, 0.47, 0.02],
    mediumFiContext: { scale: 2.5, focus: { center: [0, 52, 0] } },
    brief:
      'Tapered steel tower, yawing nacelle, original cambered blade stations and an articulated representative three-stage drivetrain inside the shell.',
    scaleBasis:
      'The NREL 5 MW reference fixes the 90 m hub, nominal 126 m rotor, 87.6 m tower, 5-degree shaft tilt and 2.5-degree precone. The station planform comes from the open OpenFAST numerical reference.',
    animation:
      'Six turns at 12.1 rpm close the approximately 29.75-second demonstration loop. The nacelle yaws through a small illustrative range and the gearbox produces a 97:1 high-speed shaft step-up.',
    refs: [
      'https://doi.org/10.2172/947422',
      'https://www.nrel.gov/docs/fy10osti/45891.pdf',
      'https://commons.wikimedia.org/wiki/File:Vattenfall_REpower_5M_offshore_wind_turbine.jpg',
      'https://commons.wikimedia.org/wiki/File:Vestas_V90_3MW.JPG',
      'https://github.com/OpenFAST/r-test/blob/dd5feaaaa500ba7283140107806300d551cff0a7/glue-codes/openfast/5MW_Baseline/NRELOffshrBsline5MW_AeroDyn_blade.dat',
      'https://digital.library.unt.edu/ark:/67531/metadc836285/',
      'https://wisdem.readthedocs.io/en/latest/wisdem/drivetrainse/layout.html',
      'https://doi.org/10.1002/we.1884',
    ],
    limitations: [
      'The blade section coordinates use an original cambered fit to published numerical dimensions and scalar thicknesses. The nacelle and internal equipment are representative engineering geometry.',
      'Walking collision uses the fixed tower, foundation and service steps. The rotor clearance checks sample the articulated digital geometry. The operating clip represents rigid motion without aerodynamic loads or a live wind controller.',
    ],
    qaCameras: [
      { name: 'near-nacelle', position: [18, 98, 28], lookAt: [0, 90, 0] },
      { name: 'near-tower', position: [10, 5, 15], lookAt: [0, 3, 0] },
      { name: 'far-silhouette', position: [130, 95, 240], lookAt: [0, 76, 0] },
    ],
  },
];
