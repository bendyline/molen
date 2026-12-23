/** Bendy Box Truck: a square-nosed cutaway cab, its egg-crate grille between wide-set lamps. */
import { cutawayCab } from '../cutaway-cab.mjs';

export default cutawayCab({
  length: 6.8,
  height: 2.3,
  cabRear: 2.45,
  face: 'bars',
  interior: {
    seats: 'utility',
    dashForm: 'upright',
    clusterForm: 'box',
    doorCard: 'utility',
    consoleForm: 'low',
    wheel: { rim: 'slim', hub: 'wide', spokes: 'four' },
  },
});
