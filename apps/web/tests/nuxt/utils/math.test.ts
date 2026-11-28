/**
 * Why: `normalizeAround`, `angleToHour` and `isWithinWrappedRange` do wrap-around
 * arithmetic that is easy to get wrong at the edges (negatives, ranges across the seam).
 *
 * Left out on purpose: `lerp` and `invLerp` (one-line formulas) and `dateToHour`
 * (needs a fixed time zone to be deterministic).
 */
import { describe, expect, it } from 'vitest';
import { angleToHour, isWithinWrappedRange, normalizeAround } from '~/utils/math';


describe('normalizeAround', () =>
{
  it('keeps values already inside the range', () =>
  {
    expect(normalizeAround(0, 360)).toBe(0);
    expect(normalizeAround(359, 360)).toBe(359);
  });

  it('wraps values past the max', () =>
  {
    expect(normalizeAround(360, 360)).toBe(0);
    expect(normalizeAround(725, 360)).toBe(5);
  });

  it('wraps negative values to the positive side', () =>
  {
    expect(normalizeAround(-1, 360)).toBe(359);
    expect(normalizeAround(-725, 360)).toBe(355);
  });
});


describe('angleToHour', () =>
{
  it('maps a full turn to 24 hours', () =>
  {
    expect(angleToHour(0)).toBe(0);
    expect(angleToHour(90)).toBe(6);
    expect(angleToHour(180)).toBe(12);
  });

  it('wraps angles outside of a turn', () =>
  {
    expect(angleToHour(360)).toBe(0);
    expect(angleToHour(-90)).toBe(18);
  });
});


describe('isWithinWrappedRange', () =>
{
  it('checks a range that does not cross the seam', () =>
  {
    expect(isWithinWrappedRange(10, 8, 18)).toBe(true);
    expect(isWithinWrappedRange(7, 8, 18)).toBe(false);
    expect(isWithinWrappedRange(19, 8, 18)).toBe(false);
  });

  it('checks a range that crosses the seam', () =>
  {
    expect(isWithinWrappedRange(23, 22, 6)).toBe(true);
    expect(isWithinWrappedRange(3, 22, 6)).toBe(true);
    expect(isWithinWrappedRange(12, 22, 6)).toBe(false);
  });

  it('includes both ends of the range', () =>
  {
    expect(isWithinWrappedRange(8, 8, 18)).toBe(true);
    expect(isWithinWrappedRange(18, 8, 18)).toBe(true);
    expect(isWithinWrappedRange(22, 22, 6)).toBe(true);
    expect(isWithinWrappedRange(6, 22, 6)).toBe(true);
  });
});
