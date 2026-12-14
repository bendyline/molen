/**
 * Where a human head's face is, as it was built: the frame its features were laid out in and the
 * vertices they are made of. Plain numbers in figure space at rest, recorded by the head builder
 * (body-human-head.ts) on every human body (`FigureBody.face`), so a client can move the face
 * (expressions, a blink) with morph targets without rebuilding the head: see
 * client/face-morphs.ts, which reads nothing else.
 *
 * Coordinates follow the head builder's: `x` in head widths (`W` meters) from the head's
 * centerline, `t` from the chin (0) to the crown (1) over `L` meters above `baseY`. The eye,
 * brow and mouth are the left side's (+x); the face is mirror-symmetric.
 */

import type { FigureStyle } from './types';

export interface FigureFaceFrame {
  /** Absent for classic faces. */
  style?: FigureStyle;
  /** The head's width unit (m). */
  W: number;
  /** Chin to crown (m). */
  L: number;
  /** Height of the chin in figure space at rest (m). */
  baseY: number;
  eye: {
    /** Centre of the left eye: x (head widths) and t. */
    x: number;
    t: number;
    /** Half the eye's width (head widths). */
    half: number;
    /** Rise of its outer corner over its inner one (t per unit of the eye's half width). */
    tilt: number;
    /** How far the upper and lower lid margins stand from the centre at the eye's middle (t). */
    openUp: number;
    openLow: number;
    /** Height of the upper lid's fold over its margin (t); 0 where no lid is drawn. */
    fold: number;
  };
  /** The brows' line, about halfway along (t). */
  brow: { t: number };
  /** The mouth: where the lips part (t) and half its width (head widths). */
  mouth: { t: number; half: number };
  /**
   * The face's vertices, `[start, end)`: skull, features (eyes, lids, brows, nose, ears, lips)
   * and facial hair; never the hair or anything worn, which are built after it.
   */
  range: [number, number];
  /** The upper lids (fold and lashes) of both eyes as `[start, end)` ranges; empty when undrawn. */
  lids: [number, number][];
}
