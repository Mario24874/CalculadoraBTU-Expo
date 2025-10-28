module.exports = function (api) {
  api.cache(true);

  // Detectar si estamos en build web
  const isWeb = process.env.EXPO_PLATFORM === 'web';

  const plugins = ["nativewind/babel"];

  // Solo incluir Reanimated en plataformas nativas (iOS/Android)
  if (!isWeb) {
    plugins.push("react-native-reanimated/plugin");
  }

  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }]
    ],
    plugins,
  };
};
