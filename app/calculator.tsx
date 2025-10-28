import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

const btuSchema = z.object({
  length: z.string()
    .min(1, "El largo es requerido")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Debe ser un número mayor a 0"
    }),
  width: z.string()
    .min(1, "El ancho es requerido")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Debe ser un número mayor a 0"
    }),
  height: z.string()
    .min(1, "El alto es requerido")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Debe ser un número mayor a 0"
    }),
  desiredTemp: z.string()
    .min(1, "La temperatura deseada es requerida")
    .refine((val) => !isNaN(parseFloat(val)), {
      message: "Debe ser un número válido"
    }),
  outsideTemp: z.string()
    .min(1, "La temperatura exterior es requerida")
    .refine((val) => !isNaN(parseFloat(val)), {
      message: "Debe ser un número válido"
    }),
});

type BtuFormData = z.infer<typeof btuSchema>;

export default function CalculatorPage() {
  const [btuResult, setBtuResult] = useState<string>("");

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BtuFormData>({
    resolver: zodResolver(btuSchema),
    defaultValues: {
      length: "",
      width: "",
      height: "",
      desiredTemp: "",
      outsideTemp: "",
    },
  });

  const calculateBtu = (data: BtuFormData) => {
    const lengthValue = parseFloat(data.length);
    const widthValue = parseFloat(data.width);
    const heightValue = parseFloat(data.height);
    const desiredTempValue = parseFloat(data.desiredTemp);
    const outsideTempValue = parseFloat(data.outsideTemp);

    const volume = lengthValue * widthValue * heightValue;
    const temperatureDifference = Math.abs(desiredTempValue - outsideTempValue);
    const btu = volume * temperatureDifference * 0.04;

    setBtuResult(btu.toFixed(3));
  };

  const clearForm = () => {
    reset();
    setBtuResult("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView className="flex-1 bg-blue-50">
        <View className="px-6 py-8">
          <Animated.View
            entering={FadeInUp.duration(600).springify()}
            className="bg-white rounded-3xl p-6 shadow-lg mb-6"
          >
            <Text className="text-2xl font-bold text-gray-800 mb-2">
              Dimensiones del Espacio
            </Text>
            <Text className="text-gray-500 mb-6">
              Ingresa las medidas en metros
            </Text>

            {/* Largo */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">
                Largo (mts.) 📏
              </Text>
              <Controller
                control={control}
                name="length"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-lg"
                    placeholder="Ej: 5.5"
                    keyboardType="decimal-pad"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.length && (
                <Text className="text-red-500 text-sm mt-1">
                  {errors.length.message}
                </Text>
              )}
            </View>

            {/* Ancho */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">
                Ancho (mts.) 📐
              </Text>
              <Controller
                control={control}
                name="width"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-lg"
                    placeholder="Ej: 4.0"
                    keyboardType="decimal-pad"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.width && (
                <Text className="text-red-500 text-sm mt-1">
                  {errors.width.message}
                </Text>
              )}
            </View>

            {/* Alto */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">
                Alto (mts.) 📊
              </Text>
              <Controller
                control={control}
                name="height"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-lg"
                    placeholder="Ej: 2.8"
                    keyboardType="decimal-pad"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.height && (
                <Text className="text-red-500 text-sm mt-1">
                  {errors.height.message}
                </Text>
              )}
            </View>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(200).duration(600).springify()}
            className="bg-white rounded-3xl p-6 shadow-lg mb-6"
          >
            <Text className="text-2xl font-bold text-gray-800 mb-2">
              Temperaturas
            </Text>
            <Text className="text-gray-500 mb-6">
              Ingresa las temperaturas en °C
            </Text>

            {/* Temperatura Deseada */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">
                Temperatura Deseada (°C) 🌡️
              </Text>
              <Controller
                control={control}
                name="desiredTemp"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-lg"
                    placeholder="Ej: 22"
                    keyboardType="decimal-pad"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.desiredTemp && (
                <Text className="text-red-500 text-sm mt-1">
                  {errors.desiredTemp.message}
                </Text>
              )}
            </View>

            {/* Temperatura Exterior */}
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold mb-2">
                Temperatura Exterior (°C) ☀️
              </Text>
              <Controller
                control={control}
                name="outsideTemp"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3 text-lg"
                    placeholder="Ej: 35"
                    keyboardType="decimal-pad"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />
              {errors.outsideTemp && (
                <Text className="text-red-500 text-sm mt-1">
                  {errors.outsideTemp.message}
                </Text>
              )}
            </View>
          </Animated.View>

          {/* Botones */}
          <Animated.View
            entering={FadeInUp.delay(400).duration(600).springify()}
            className="flex-row gap-3 mb-6"
          >
            <TouchableOpacity
              onPress={handleSubmit(calculateBtu)}
              className="flex-1 bg-blue-600 rounded-2xl py-4 shadow-lg active:scale-95"
            >
              <Text className="text-white text-lg font-bold text-center">
                Calcular BTU 🧮
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={clearForm}
              className="flex-1 bg-gray-200 rounded-2xl py-4 shadow-lg active:scale-95"
            >
              <Text className="text-gray-700 text-lg font-bold text-center">
                Limpiar 🗑️
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Resultado */}
          {btuResult && (
            <Animated.View
              entering={FadeInDown.duration(800).springify()}
              className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 shadow-2xl"
            >
              <Text className="text-white text-center text-lg mb-2">
                Resultado
              </Text>
              <Text className="text-white text-center text-5xl font-bold mb-2">
                {btuResult}
              </Text>
              <Text className="text-white/90 text-center text-xl">
                kBTU
              </Text>
              <View className="mt-6 bg-white/20 rounded-2xl p-4">
                <Text className="text-white text-center text-sm">
                  💡 Este es el BTU aproximado necesario para climatizar tu espacio
                </Text>
              </View>
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
