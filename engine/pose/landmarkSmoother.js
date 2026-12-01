/**
 * @fileoverview One Euro Filter implementation and temporal smoothing for MediaPipe landmark sequences.
 * Based on Casiez, Roussel, and Vogel (CHI 2012): "1€ Filter: A Simple Speed-based Low-pass Filter for Noisy Input in Interactive Systems".
 * @module engine/pose/landmarkSmoother
 */

/**
 * Computes exponential smoothing factor alpha for a given cutoff frequency and time step.
 *
 * @param {number} cutoff - Cutoff frequency in Hz.
 * @param {number} dt - Sampling interval in seconds.
 * @returns {number} Smoothing factor in (0, 1].
 */
function smoothingAlpha(cutoff, dt) {
  const safeDt = Math.max(1e-6, dt);
  const tau = 1.0 / (2.0 * Math.PI * Math.max(1e-4, cutoff));
  return 1.0 / (1.0 + tau / safeDt);
}

/**
 * Simple first-order low-pass filter used internally by {@link OneEuroFilter}.
 */
class LowPassFilter {
  /**
   * @param {number} alpha - Initial smoothing factor.
   */
  constructor(alpha) {
    this.alpha = alpha;
    this.initialized = false;
    this.y = 0;
    this.s = 0;
  }

  /**
   * Filters a single scalar sample.
   *
   * @param {number} value - Raw input value.
   * @param {number} [alpha] - Optional updated alpha.
   * @returns {number} Filtered value.
   */
  filter(value, alpha) {
    if (alpha !== undefined) {
      this.alpha = alpha;
    }
    if (!this.initialized) {
      this.initialized = true;
      this.y = value;
      this.s = value;
      return value;
    }
    this.s = this.alpha * value + (1.0 - this.alpha) * this.s;
    this.y = value;
    return this.s;
  }

  /**
   * Resets filter state.
   */
  reset() {
    this.initialized = false;
    this.y = 0;
    this.s = 0;
  }
}

/**
 * Adaptive 1€ low-pass filter minimizing jitter at low speed and lag at high speed.
 */
export class OneEuroFilter {
  /**
   * Creates a new OneEuroFilter instance.
   *
   * @param {Object} [options={}] - Filter tuning parameters.
   * @param {number} [options.minCutoff=1.0] - Minimum cutoff frequency (Hz); lower reduces jitter.
   * @param {number} [options.beta=0.007] - Speed coefficient; higher reduces lag during rapid movement.
   * @param {number} [options.dCutoff=1.0] - Cutoff frequency for derivative smoothing (Hz).
   * @param {number} [options.freq=30] - Default sampling frequency (Hz) when timestamps are omitted.
   */
  constructor({ minCutoff = 1.0, beta = 0.007, dCutoff = 1.0, freq = 30 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.freq = freq;
    this.xFilter = new LowPassFilter(smoothingAlpha(minCutoff, 1 / freq));
    this.dxFilter = new LowPassFilter(smoothingAlpha(dCutoff, 1 / freq));
    this.lastTimestamp = null;
  }

  /**
   * Filters a single value at an optional timestamp (in seconds).
   *
   * @param {number} value - Current noisy measurement.
   * @param {number | null} [timestamp=null] - Monotonic timestamp in seconds.
   * @returns {number} Smoothed output value.
   */
  filter(value, timestamp = null) {
    if (!Number.isFinite(value)) {
      return this.xFilter.initialized ? this.xFilter.s : 0;
    }

    let dt = 1.0 / this.freq;
    if (timestamp !== null && Number.isFinite(timestamp)) {
      if (this.lastTimestamp !== null && timestamp > this.lastTimestamp) {
        dt = timestamp - this.lastTimestamp;
      }
      this.lastTimestamp = timestamp;
    }

    const prevX = this.xFilter.initialized ? this.xFilter.y : value;
    const dx = this.xFilter.initialized ? (value - prevX) / Math.max(1e-6, dt) : 0;
    const edValue = this.dxFilter.filter(dx, smoothingAlpha(this.dCutoff, dt));
    const cutoff = this.minCutoff + this.beta * Math.abs(edValue);

    return this.xFilter.filter(value, smoothingAlpha(cutoff, dt));
  }

  /**
   * Resets internal state for reuse on a new signal.
   */
  reset() {
    this.xFilter.reset();
    this.dxFilter.reset();
    this.lastTimestamp = null;
  }
}

/**
 * Smooths an entire sequence of MediaPipe 33-point landmark frames using independent 1€ filters per joint axis.
 *
 * @param {Array<Array<Object> | { landmarks: Array<Object>, timestamp?: number }>} frames - Sequence of landmark frames.
 * @param {Object} [options={}] - Smoothing configuration.
 * @param {number} [options.minCutoff=1.0] - OneEuroFilter minimum cutoff frequency (Hz).
 * @param {number} [options.beta=0.007] - OneEuroFilter speed coefficient.
 * @param {number} [options.dCutoff=1.0] - Derivative cutoff frequency (Hz).
 * @param {number} [options.fps=30] - Fallback frame rate when frames lack `timestamp` (in seconds or ms).
 * @param {number} [options.minVisibility=0.2] - Minimum confidence to feed raw value into filter.
 * @returns {Array<Array<Object> | { landmarks: Array<Object>, timestamp?: number }>} Smoothed sequence matching input shape.
 */
export function smoothLandmarkSequence(frames, options = {}) {
  if (!Array.isArray(frames) || frames.length === 0) {
    return [];
  }

  const {
    minCutoff = 1.0,
    beta = 0.007,
    dCutoff = 1.0,
    fps = 30,
    minVisibility = 0.2,
  } = options;

  const isWrapped = !Array.isArray(frames[0]);
  const firstLandmarks = isWrapped ? frames[0]?.landmarks : frames[0];
  const landmarkCount = Array.isArray(firstLandmarks) ? firstLandmarks.length : 33;

  const filters = Array.from({ length: landmarkCount }, () => ({
    x: new OneEuroFilter({ minCutoff, beta, dCutoff, freq: fps }),
    y: new OneEuroFilter({ minCutoff, beta, dCutoff, freq: fps }),
    z: new OneEuroFilter({ minCutoff, beta, dCutoff, freq: fps }),
  }));

  return frames.map((frame, frameIdx) => {
    const rawLandmarks = isWrapped ? frame?.landmarks : frame;
    if (!Array.isArray(rawLandmarks)) {
      return isWrapped ? { ...frame, landmarks: [] } : [];
    }

    let timestampSec = frameIdx / fps;
    if (isWrapped && Number.isFinite(frame.timestamp)) {
      // Auto-detect milliseconds vs seconds if timestamp exceeds typical clip range or step
      timestampSec = frame.timestamp > 1e4 ? frame.timestamp / 1000 : frame.timestamp;
    }

    const smoothedLandmarks = rawLandmarks.map((lm, lmIdx) => {
      if (!lm || lmIdx >= filters.length) {
        return lm;
      }

      const vis = lm.visibility ?? lm.score ?? lm.confidence ?? 1;
      const validCoords = Number.isFinite(lm.x) && Number.isFinite(lm.y);
      const f = filters[lmIdx];

      if (!validCoords || vis < minVisibility) {
        // Hold last smoothed state if initialized, otherwise pass through
        if (f.x.xFilter.initialized) {
          return {
            ...lm,
            x: f.x.xFilter.s,
            y: f.y.xFilter.s,
            z: f.z.xFilter.s,
          };
        }
        return { ...lm };
      }

      return {
        ...lm,
        x: f.x.filter(lm.x, timestampSec),
        y: f.y.filter(lm.y, timestampSec),
        z: f.z.filter(Number.isFinite(lm.z) ? lm.z : 0, timestampSec),
      };
    });

    return isWrapped ? { ...frame, landmarks: smoothedLandmarks } : smoothedLandmarks;
  });
}
