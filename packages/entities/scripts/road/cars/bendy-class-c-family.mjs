/** Bendy Class C Family: the cutaway cab with a deep three-bar grille under the coach's cab-over. */
import { cutawayCab } from '../cutaway-cab.mjs';

export default cutawayCab({
  length: 9.45,
  height: 2.35,
  cabRear: 2.45,
  roof: 2.34,
  face: 'tall',
  interior: {
    seats: 'lounge',
    dashForm: 'upright',
    clusterForm: 'visor',
    doorCard: 'slab',
    consoleForm: 'walk',
    wheel: { hub: 'wide', spokes: 'four' },
  },
});
