import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { Link } from "expo-router";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

export default function WelcomePage() {
  return (
    <ScrollView className="flex-1 bg-gradient-to-b from-blue-500 to-blue-700">
      <View className="flex-1 items-center justify-center px-6 py-12 min-h-screen">
        <Animated.View
          entering={FadeInUp.duration(1000).springify()}
          className="items-center mb-8"
        >
          <View className="w-32 h-32 bg-white rounded-full items-center justify-center mb-6 shadow-lg">
            <Text className="text-6xl">❄️</Text>
          </View>

          <Text className="text-4xl font-bold text-white text-center mb-4">
            Calculadora BTU
          </Text>

          <Text className="text-lg text-blue-100 text-center leading-6">
            Calcula los BTU necesarios para climatizar tu espacio
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(200).duration(1000).springify()}
          className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-3xl p-8 mb-8"
        >
          <View className="mb-6">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
                <Text className="text-2xl">📏</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold text-lg">Preciso</Text>
                <Text className="text-blue-100 text-sm">Cálculos exactos para tu espacio</Text>
              </View>
            </View>

            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
                <Text className="text-2xl">⚡</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold text-lg">Rápido</Text>
                <Text className="text-blue-100 text-sm">Resultados instantáneos</Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white/20 rounded-full items-center justify-center mr-4">
                <Text className="text-2xl">🎯</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold text-lg">Fácil</Text>
                <Text className="text-blue-100 text-sm">Interfaz intuitiva y simple</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(400).duration(1000).springify()}
          className="w-full max-w-md"
        >
          <Link href="/calculator" asChild>
            <TouchableOpacity className="bg-white rounded-2xl py-5 px-8 shadow-xl active:scale-95">
              <Text className="text-blue-600 text-xl font-bold text-center">
                Empezar 🚀
              </Text>
            </TouchableOpacity>
          </Link>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(600).duration(1000)}
          className="mt-12"
        >
          <Text className="text-white/60 text-sm text-center">
            Desarrollado por Mario Moreno
          </Text>
          <Text className="text-white/60 text-xs text-center mt-1">
            Full Stack Developer
          </Text>
        </Animated.View>
      </View>
    </ScrollView>
  );
}
