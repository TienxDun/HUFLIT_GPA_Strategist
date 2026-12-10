export const SNOW_STORAGE_KEY = "huflit-snow-enabled";
export const DEFAULT_SNOW_ENABLED = true;

const MIN_SNOW_FLAKES = 32;
const MAX_SNOW_FLAKES = 72;

/**
 * Parses a persisted or unknown snow preference into a boolean.
 * Defaults to enabled unless explicitly set to "false" / false.
 */
export function parseSnowPreference(value: unknown): boolean {
  if (value === false || value === "false") {
    return false;
  }
  return DEFAULT_SNOW_ENABLED;
}

/**
 * Computes a viewport-scaled snowflake count clamped for smooth frame pacing.
 */
export function getSnowFlakeCount(viewportWidth: number): number {
  const safeWidth =
    Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 0;
  const scaled = Math.round(safeWidth / 22);
  return Math.max(MIN_SNOW_FLAKES, Math.min(MAX_SNOW_FLAKES, scaled));
}

/**
 * Returns the maximum snow-bank height (in px) along the bottom viewport edge.
 */
export function getMaxSnowBankHeight(viewportWidth: number): number {
  const safeWidth =
    Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 0;
  if (safeWidth < 640) return 20;
  if (safeWidth < 1024) return 30;
  return 46;
}
