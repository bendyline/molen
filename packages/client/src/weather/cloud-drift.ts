// How far the wind has carried a weather's clouds, for every layer the visual draws.
//
// While the wind holds, the pattern is sampled at absolute weather time: its displacement is the
// mean wind times the time, as the schema's `cloudPatternOffset` gives by default, so a capture or
// a replay at any instant draws the same sky and the flight model's cumulus stand where they are
// drawn. A host that changes the weather's wind (a typical day's sky pushed every few seconds) would
// move every cloud by the change of wind times all the time elapsed, at once: 0.6 m/s more wind an
// hour in moved the cumulus 2 km, and the higher sheets, oriented along the wind about the world's
// origin thousands of kilometers away, became a different sky at every push. The drift carries the
// pattern on from where it stands instead, and holds the sheets' heading.

/** Below this speed, m/s, the wind has no heading (as the sheets' default axis, +X). */
const CALM = 0.01;

export class CloudDrift {
  private started = false;
  private seed: number | undefined;
  /** Displacement at `since`, meters along world X and Z. */
  private x = 0;
  private z = 0;
  private since = 0;
  private windX = 0;
  private windZ = 0;
  private axisX = 1;
  private axisZ = 0;
  /** Whether the axis was taken from a wind (not the calm default). */
  private headed = false;

  /**
   * Take a weather's mean wind (world m/s; Y is ignored) and seed at `seconds` of weather time.
   * The first weather, and a new seed (a different pattern), start at absolute time; after that a
   * new wind moves the pattern on from where it is at `seconds`.
   */
  set(wind: readonly [number, number, number], seed: number, seconds: number): void {
    const windX = wind[0];
    const windZ = wind[2];
    const newPattern = !this.started || seed !== this.seed;
    if (newPattern) {
      this.x = 0;
      this.z = 0;
      this.since = 0;
      this.headed = false;
      this.axisX = 1;
      this.axisZ = 0;
    } else if (windX !== this.windX || windZ !== this.windZ) {
      const [x, z] = this.at(seconds);
      this.x = x;
      this.z = z;
      this.since = seconds;
    }
    this.windX = windX;
    this.windZ = windZ;
    // The heading a seed's sheets lie along: its first wind's. A sheet turned with the wind spins
    // about the world origin, so every later change of heading would be a new sky.
    const speed = Math.hypot(windX, windZ);
    if (!this.headed && speed > CALM) {
      this.axisX = windX / speed;
      this.axisZ = windZ / speed;
      this.headed = true;
    }
    this.seed = seed;
    this.started = true;
  }

  /** How far the wind has carried the pattern at `seconds`, meters along world X and Z. */
  at(seconds: number): [number, number] {
    const dt = seconds - this.since;
    return [this.x + this.windX * dt, this.z + this.windZ * dt];
  }

  /** The unit heading (world X, Z) the middle and high sheets' pattern lies along. */
  get axis(): readonly [number, number] {
    return [this.axisX, this.axisZ];
  }
}
