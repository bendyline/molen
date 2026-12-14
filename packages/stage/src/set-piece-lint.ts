import type { ValidationIssue } from '@bendyline/molen-schema';
import { type DirectOptions, directSetPiece, type SetPieceShot, shotPose } from './director';
import type { V3, XZ } from './framing';
import { compileSetPiece } from './set-piece';

// What a viewer of a set piece would notice, as notices (the piece plays either way): a speaker
// out of frame or hidden in the shot their line plays in, people standing inside each other, a
// line too long to read in one bubble, someone speaking while off stage, a model with no size.

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Where a point falls in a camera's frame: -1..1 across both axes when it is in it. */
function framed(
  pose: { position: V3; lookAt: V3; fov: number },
  p: V3,
  aspect: number,
): { x: number; y: number; depth: number } {
  const fwd = norm(sub(pose.lookAt, pose.position));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const v = sub(p, pose.position);
  const depth = dot(v, fwd);
  const tanH = Math.tan((pose.fov * Math.PI) / 360);
  return {
    x: dot(v, right) / (Math.max(depth, 1e-6) * tanH * aspect),
    y: dot(v, up) / (Math.max(depth, 1e-6) * tanH),
    depth,
  };
}

const notice = (path: string, code: string, message: string, hint: string): ValidationIssue => ({
  path,
  code,
  message,
  hint,
  severity: 'notice',
});

/**
 * What a viewer of the piece would notice. Returns notices, or the document's validation issues
 * when it does not compile.
 */
export function lintSetPiece(doc: unknown, options: DirectOptions = {}): ValidationIssue[] {
  const r = compileSetPiece(doc);
  if (!r.ok) return r.issues;
  const plan = r.plan;
  const aspect = options.aspect ?? 16 / 9;
  const shots = directSetPiece(plan, options);
  const out: ValidationIssue[] = [];
  const shotFor = (beat: number): SetPieceShot | undefined =>
    shots.filter((s) => s.beat === beat && s.at === 0).at(-1);
  for (const beat of plan.beats) {
    const path = `/script/${beat.index}`;
    if (beat.kind === 'line') {
      if ((beat.text ?? '').length > 160)
        out.push(
          notice(
            path,
            'line_too_long',
            `line ${beat.index} is ${beat.text?.length} characters`,
            'split it in two: a bubble reads best under 160',
          ),
        );
      if (beat.who !== undefined && !beat.onStage.includes(beat.who))
        out.push(
          notice(
            `${path}/who`,
            'speaks_offstage',
            `"${beat.who}" speaks while off stage`,
            'bring them on with an "enter" first',
          ),
        );
      const shot = shotFor(beat.index);
      const who = beat.who;
      if (
        shot !== undefined &&
        who !== undefined &&
        (shot.on.includes(who) || shot.kind === 'establishing' || shot.kind === 'wide')
      ) {
        const at = beat.before[who] as XZ;
        const h = plan.cast.find((c) => c.id === who)?.height ?? 1.75;
        const head: V3 = [at[0], h * 0.9, at[1]];
        const f = framed(shotPose(shot, 0), head, aspect);
        if (f.depth < 0.2 || Math.abs(f.x) > 1 || Math.abs(f.y) > 1)
          out.push(
            notice(
              path,
              'speaker_out_of_frame',
              `in the ${shot.kind} shot of line ${beat.index}, "${who}" is out of frame`,
              'pin another shot, or move them',
            ),
          );
      }
    }
  }
  // People inside each other, at any beat.
  const reported = new Set<string>();
  for (const beat of plan.beats) {
    for (const where of [beat.before, beat.after]) {
      const ids = beat.onStage;
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) {
          const a = ids[i] as string;
          const b = ids[j] as string;
          const pa = where[a];
          const pb = where[b];
          if (pa === undefined || pb === undefined || reported.has(`${a}|${b}`)) continue;
          if (Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) < 0.6) {
            reported.add(`${a}|${b}`);
            out.push(
              notice(
                '/cast',
                'cast_overlap',
                `"${a}" and "${b}" stand inside each other at beat ${beat.index}`,
                'give one of them another mark',
              ),
            );
          }
        }
    }
  }
  const set = (doc as { set?: { props?: { id: string; model?: string; size?: unknown }[] } }).set;
  (set?.props ?? []).forEach((p, i) => {
    if (p.model !== undefined && p.size === undefined)
      out.push(
        notice(
          `/set/props/${i}/size`,
          'model_size',
          `model "${p.id}" has no size; it is framed as a car`,
          'give its [width, height, length] in meters',
        ),
      );
  });
  return out;
}
