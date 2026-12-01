/**
 * Babel configuration for StrideAI (Expo SDK 55).
 * Note: `react-native-reanimated/plugin` MUST remain the last item in `plugins`.
 *
 * @param {import('@babel/core').ConfigAPI} api
 * @returns {import('@babel/core').TransformOptions}
 */
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
