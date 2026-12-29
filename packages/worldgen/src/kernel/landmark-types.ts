import type { Vec3 } from './types';
export interface SignDesign {
  /** Font id or semantic role from the host's font library. */
  font?: string;
  /** Additional letter spacing in em units. */
  letterSpacing?: number;
  text: string;
  background: string;
  foreground: string;
  mark: string;
  symbol:
    | 'arches'
    | 'spark'
    | 'disc'
    | 'target'
    | 'cross'
    | 'letters'
    | 'cup'
    | 'tag'
    | 'roofline'
    | 'star'
    | 'burger'
    | 'bell'
    | 'bucket'
    | 'domino';
  letters?: string;
}
interface LandmarkBase {
  format: 'molen/landmark@1';
  id: string;
  version: number;
  title: string;
}
export interface SignLandmarkDoc extends LandmarkBase {
  generator: 'sign';
  sign: SignDesign;
  appearance: { wall: string; accent: string };
  storefront: { width: number; sharedWidth: number; style?: string };
}
/**
 * A box part that gives light after dark: a street lamp's lens. `aim: 'down'` (the default) is a
 * mast arm's downward lens, lit on its underside; `'around'` a post-top lantern, lit all round.
 * The part keeps its colour by day; a host that lights lamps reads it (`landmarkLamps`).
 */
export interface LandmarkPartLight {
  kind: 'lamp';
  aim?: 'down' | 'around';
}
export interface LandmarkBoxPart {
  center: Vec3;
  size: Vec3;
  color: string;
  yaw?: number;
  /** Tips the part about its own X before `yaw`, radians, its +Z end up: a ramp, a conveyor. */
  pitch?: number;
  /** A prism with this many faces round `axis` in place of a box: a column, a wheel, a tank. */
  sides?: number;
  /** The axis a prism stands or lies along (default `y`). */
  axis?: 'x' | 'y' | 'z';
  /** How wide the part's far (+) end along `axis` is beside its near one: 0 a cone, 1 straight. */
  top?: number;
  tiers?: Array<0 | 1 | 2>;
  light?: LandmarkPartLight;
}
/** A lit part of a box landmark in its model's frame (base Y = 0), as `landmarkLamps` gives it. */
export interface LandmarkLamp {
  center: Vec3;
  size: Vec3;
  yaw: number;
  aim: 'down' | 'around';
}
export interface BoxLandmarkDoc extends LandmarkBase {
  generator: 'boxes';
  parts: LandmarkBoxPart[];
}
export type LandmarkDoc = SignLandmarkDoc | BoxLandmarkDoc;
export type LandmarkDefinitions = Readonly<Record<string, LandmarkDoc>>;
export interface LandmarkCatalogDoc {
  format: 'molen/landmark-catalog@1';
  version: number;
  models: Record<string, string>;
}
