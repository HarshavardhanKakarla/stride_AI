/**
 * @fileoverview Intelligent frame sampling prioritizing biomechanically significant gait events.
 */

/**
 * Selects representative frames from a sequence, prioritizing frames near gait events.
 *
 * @param {Array<{frameIndex:number}>} frames
 * @param {Array<{frameIndex:number, type:string}>} gaitEvents
 * @param {number} [maxFrames=12]
 * @returns {Array}
 */
export function sampleKeyFrames(frames, gaitEvents = [], maxFrames = 12) {
  if (!Array.isArray(frames) || frames.length === 0) return [];
  if (frames.length <= maxFrames) return frames;

  const selectedIndices = new Set();
  for (const evt of gaitEvents) {
    if (selectedIndices.size >= maxFrames) break;
    if (typeof evt?.frameIndex === 'number') {
      const match = frames.find((f) => f.frameIndex === evt.frameIndex);
      if (match) selectedIndices.add(match.frameIndex);
    }
  }

  // Fill remaining slots with uniform stride
  if (selectedIndices.size < maxFrames) {
    const step = Math.max(1, Math.floor(frames.length / maxFrames));
    for (let i = 0; i < frames.length && selectedIndices.size < maxFrames; i += step) {
      selectedIndices.add(frames[i].frameIndex ?? i);
    }
  }

  return frames.filter((f, idx) => selectedIndices.has(f.frameIndex ?? idx));
}

/**
 * Selects one representative frame per unique gait event type.
 *
 * @param {Array<{frameIndex:number}>} frames
 * @param {Array<{frameIndex:number, type:string}>} gaitEvents
 * @returns {Array<{eventType:string, frame:object}>}
 */
export function selectRepresentativeFrames(frames, gaitEvents = []) {
  if (!Array.isArray(frames) || !Array.isArray(gaitEvents)) return [];
  const frameMap = new Map(frames.map((f, idx) => [f.frameIndex ?? idx, f]));
  const seenTypes = new Set();
  const result = [];

  for (const evt of gaitEvents) {
    if (!seenTypes.has(evt.type)) {
      const frame = frameMap.get(evt.frameIndex);
      if (frame) {
        seenTypes.add(evt.type);
        result.push({ eventType: evt.type, frame });
      }
    }
  }
  return result;
}

