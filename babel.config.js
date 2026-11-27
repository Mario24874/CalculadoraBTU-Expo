module.exports = function (api) {
  api.cache(true);
  return {
    // NativeWind v4: nativewind/babel es un PRESET. babel-preset-expo (SDK 54) ya añade el plugin de react-native-worklets/reanimated.
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
  };
};
