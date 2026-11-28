import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LangProvider } from "../src/lib/lang";

export default function RootLayout() {
  return (
    <LangProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: "Calculadora BTU" }} />
        <Stack.Screen name="calculator" options={{ title: "Calculadora BTU" }} />
        <Stack.Screen name="specific" options={{ title: "Cálculo específico · Calculadora BTU" }} />
        <Stack.Screen name="guide" options={{ title: "Guía · Calculadora BTU" }} />
        <Stack.Screen name="sources" options={{ title: "Fuentes · Calculadora BTU" }} />
      </Stack>
    </LangProvider>
  );
}
