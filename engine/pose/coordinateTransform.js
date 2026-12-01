/**
 * @fileoverview Coordinate transformations between normalized pose space, screen pixels, and 2D anatomical planes.
 * @module engine/pose/coordinateTransform
 */

/**
 * Converts a normalized [0, 1] landmark coordinate into pixel coordinates on a screen or canvas.
 *
 * @param {{ x: number, y: number, z?: number }} point - Normalized landmark point.
 * @param {number} width - Target viewport/canvas width in pixels.
 * @param {number} height - Target viewport/canvas height in pixels.
 * @param {Object} [options={}] - Optional transform adjustments.
 * @param {boolean} [options.mirrorX=false] - Mirror horizontally (useful for front-facing camera).
 * @param {number} [options.offsetX=0] - Horizontal pixel offset (letterboxing).
 * @param {number} [options.offsetY=0] - Vertical pixel offset (letterboxing).
 * @returns {{ x: number, y: number, z: number }} Screen-space coordinates.
 */
export function normalizedToScreen(point, width, height, options = {}) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new TypeError('Invalid normalized point provided to normalizedToScreen');
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError('Width and height must be positive finite numbers');
  }

  const { mirrorX = false, offsetX = 0, offsetY = 0 } = options;
  const normX = mirrorX ? 1 - point.x : point.x;

  return {
    x: normX * width + offsetX,
    y: point.y * height + offsetY,
    z: Number.isFinite(point.z) ? point.z * width : 0,
  };
}

/**
 * Converts screen pixel coordinates back into normalized [0, 1] landmark space.
 *
 * @param {{ x: number, y: number, z?: number }} point - Screen-space coordinates.
 * @param {number} width - Viewport/canvas width in pixels.
 * @param {number} height - Viewport/canvas height in pixels.
 * @param {Object} [options={}] - Optional transform adjustments.
 * @param {boolean} [options.mirrorX=false] - Un-mirror horizontally.
 * @param {number} [options.offsetX=0] - Horizontal pixel offset (letterboxing).
 * @param {number} [options.offsetY=0] - Vertical pixel offset (letterboxing).
 * @returns {{ x: number, y: number, z: number }} Normalized coordinates.
 */
export function screenToNormalized(point, width, height, options = {}) {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new TypeError('Invalid screen point provided to screenToNormalized');
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new RangeError('Width and height must be positive finite numbers');
  }

  const { mirrorX = false, offsetX = 0, offsetY = 0 } = options;
  const rawX = (point.x - offsetX) / width;

  return {
    x: mirrorX ? 1 - rawX : rawX,
    y: (point.y - offsetY) / height,
    z: Number.isFinite(point.z) ? point.z / width : 0,
  };
}

/**
 * Projects a 3D landmark point onto a 2D anatomical or perspective plane.
 *
 * @param {{ x: number, y: number, z?: number }} point3D - 3D point.
 * @param {'frontal' | 'sagittal' | 'transverse' | 'perspective'} [plane='frontal'] - Target 2D projection plane.
 * @param {Object} [options={}] - Projection parameters.
 * @param {number} [options.focalLength=1] - Focal length for perspective projection.
 * @param {number} [options.cameraDistance=2] - Camera distance along z for perspective projection.
 * @returns {{ u: number, v: number, x: number, y: number }} Projected 2D coordinates (`u, v` and alias `x, y`).
 */
export function project2D(point3D, plane = 'frontal', options = {}) {
  if (!point3D || !Number.isFinite(point3D.x) || !Number.isFinite(point3D.y)) {
    throw new TypeError('Invalid 3D point provided to project2D');
  }

  const x = point3D.x;
  const y = point3D.y;
  const z = Number.isFinite(point3D.z) ? point3D.z : 0;

  let u;
  let v;

  switch (plane) {
    case 'sagittal':
      // Depth (z) as horizontal axis, vertical (y) as vertical axis
      u = z;
      v = y;
      break;
    case 'transverse':
      // Lateral (x) and depth (z) top-down plane
      u = x;
      v = z;
      break;
    case 'perspective': {
      const { focalLength = 1, cameraDistance = 2 } = options;
      const denom = Math.max(0.05, cameraDistance + z);
      const scale = focalLength / denom;
      u = x * scale;
      v = y * scale;
      break;
    }
    case 'frontal':
    default:
      u = x;
      v = y;
      break;
  }

  return { u, v, x: u, y: v };
}
