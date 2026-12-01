/**
 * @fileoverview Video thumbnail generator wrapping expo-video-thumbnails.
 */

import * as VideoThumbnails from 'expo-video-thumbnails';

/**
 * Generates a preview thumbnail image for a recorded run video.
 *
 * @param {string} videoUri
 * @param {number} [timestampMs=500]
 * @returns {Promise<string|null>}
 */
export async function generateThumbnail(videoUri, timestampMs = 500) {
  if (!videoUri) return null;
  try {
    const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: Math.max(0, timestampMs),
      quality: 0.7,
    });
    return uri;
  } catch {
    return null;
  }
}

