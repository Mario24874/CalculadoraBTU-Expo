import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#007bff",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Calculadora BTU",
            headerShown: false
          }}
        />
        <Stack.Screen
          name="calculator"
          options={{
            title: "Calculador BTU",
            presentation: "card"
          }}
        />
      </Stack>
    </>
  );
}
