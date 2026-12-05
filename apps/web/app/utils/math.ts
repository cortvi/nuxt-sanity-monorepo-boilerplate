const DEGREES_PER_TURN = 360;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_HOUR = 3600;

/**
 * Wraps a value into the range `[0, max)`, also for negative values.
 * @param value - The value to wrap.
 * @param max - The upper bound, exclusive.
 * @returns The wrapped value.
 */
export const normalizeAround = (value: number, max: number) => ((value % max) + max) % max;

/**
 * Converts an angle to the hour it points at on a 24-hour dial, where a full turn is a day.
 * @param angle - The angle in degrees, wrapped when outside of a turn.
 * @returns The hour, from 0 up to 24 (exclusive).
 */
export const angleToHour = (angle: number) =>
  normalizeAround(angle, DEGREES_PER_TURN) * HOURS_PER_DAY / DEGREES_PER_TURN;

/**
 * Reads the time of a date as a fractional hour, seconds included (`13:30` is `13.5`).
 * @param date - The date to read, in its local time.
 * @returns The hour, from 0 up to 24 (exclusive).
 */
export const dateToHour = (date: Date) =>
  date.getHours() +
  date.getMinutes() / MINUTES_PER_HOUR +
  date.getSeconds() / SECONDS_PER_HOUR;

/**
 * Whether a value lies in a range that may cross the seam (`start` greater than `end`,
 * as in 22 to 6), both ends included.
 * @param value - The value to check.
 * @param start - Where the range starts.
 * @param end - Where the range ends.
 * @returns `true` when the value is in the range.
 */
export const isWithinWrappedRange = (value: number, start: number, end: number) =>
{
  if (start <= end) return value >= start && value <= end;
  return value >= start || value <= end;
};


/**
 * Linear interpolation between two values.
 * @param a - The value at `t` 0.
 * @param b - The value at `t` 1.
 * @param t - How far between `a` and `b`, from 0 to 1.
 * @returns The interpolated value.
 */
export const lerp = (a: number, b: number, t: number) =>
{
  return a + t * (b - a);
};
/**
 * Inverse of `lerp`: how far a value is between two others.
 * @param a - The value at 0.
 * @param b - The value at 1.
 * @param v - The value to place between `a` and `b`.
 * @returns How far `v` is from `a` to `b`, from 0 to 1 when it lies between them.
 */
export const invLerp = (a: number, b: number, v: number) =>
{
  return (v - a) / (b - a);
};
