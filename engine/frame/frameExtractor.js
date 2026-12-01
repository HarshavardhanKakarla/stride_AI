/**
 * @fileoverview Video frame extraction utilities wrapping expo-video-thumbnails.
 */

import * as VideoThumbnails from 'expo-video-thumbnails';

/**
 * Extracts a single frame image URI at a given timestamp in milliseconds.
 *
 * @param {string} videoUri
 * @param {number} timestampMs
 * @returns {Promise<{uri:string, timestampMs:number}>}
 */
export async function extractFrameAtTimestamp(videoUri, timestampMs) {
  if (!videoUri) throw new Error('videoUri is required');
  const result = await VideoThumbnails.getThumbnailAsync(videoUri, {
    time: Math.max(0, Math.round(timestampMs)),
    quality: 0.8,
  });
  return { uri: result.uri, timestampMs };
}

/**
 * Extracts evenly spaced frames from a video at the requested FPS up to maxFrames.
 *
 * @param {string} videoUri
 * @param {number} durationMs
 * @param {number} [fps=10]
 * @param {number} [maxFrames=120]
 * @returns {Promise<Array<{frameIndex:number, timestampMs:number, uri:string}>>}
 */
export async function extractFramesFromVideo(videoUri, durationMs, fps = 10, maxFrames = 120) {
  if (!videoUri || durationMs <= 0) return [];

  const intervalMs = 1000 / Math.max(1, fps);
  const totalPossible = Math.floor(durationMs / intervalMs);
  const count = Math.min(maxFrames, Math.max(1, totalPossible));
  const stepMs = durationMs / count;

  const frames = [];
  for (let i = 0; i < count; i++) {
    const timestampMs = Math.round(i * stepMs);
    try {
      const { uri } = await extractFrameAtTimestamp(videoUri, timestampMs);
      frames.push({ frameIndex: i, timestampMs, uri });
    } catch {
      // Skip unreadable frame without aborting pipeline
    }
  }
  return frames;
}

