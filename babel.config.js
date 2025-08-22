module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Temporarily removing reanimated plugin to test
      // 'react-native-reanimated/plugin',
    ],
  };
};
