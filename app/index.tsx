import { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Image, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Link } from "expo-router";
import { useLang } from "../src/lib/lang";
import { LangToggle } from "../src/components/LangToggle";

// Logo con entrada suave (se omite si el usuario pidió reducir el movimiento).
function AnimatedLogo({ label }: { label: string }) {
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) { scale.setValue(1); opacity.setValue(1); return; }
      const native = Platform.OS !== "web";
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: native }),
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: native }),
      ]).start();
    });
    return () => { cancelled = true; };
  }, [scale, opacity]);
  return (
    <Animated.View style={{ opacity, transform: [{ scale }], marginBottom: 28 }}>
      <Image testID="logo" source={require("../assets/logo.png")} accessibilityLabel={label}
        style={{ width: 132, height: 132, borderRadius: 30, borderWidth: 3, borderColor: "rgba(255,255,255,0.35)" }} />
    </Animated.View>
  );
}

export default function WelcomePage() {
  const { t } = useLang();
  return (
    <ScrollView className="flex-1 bg-blue-600" contentContainerClassName="min-h-full">
      <View className="flex-1 items-center justify-center px-6 py-12" style={{ minHeight: 640 }}>
        <View className="absolute right-5 top-6"><LangToggle light /></View>
        <AnimatedLogo label={t("appName")} />
        <Text accessibilityRole="header" className="mb-4 text-center text-4xl font-bold text-white">{t("appName")}</Text>
        <Text className="mb-10 max-w-md text-center text-lg leading-6 text-blue-100">{t("welcomeLead")}</Text>
        <View className="w-full max-w-md gap-3">
          <Link href="/calculator" asChild>
            <Pressable testID="start" accessibilityRole="button" className="min-h-[56px] w-full justify-center rounded-2xl bg-white px-6 py-4 active:opacity-80">
              <Text className="text-xl font-bold text-blue-700">{t("homeBasicTitle")}</Text>
              <Text className="mt-1 text-sm text-gray-600">{t("homeBasicDesc")}</Text>
            </Pressable>
          </Link>
          <Link href="/specific" asChild>
            <Pressable testID="start-specific" accessibilityRole="button" className="min-h-[56px] w-full justify-center rounded-2xl border-2 border-white bg-blue-800 px-6 py-4 active:opacity-80">
              <Text className="text-xl font-bold text-white">{t("homeSpecificTitle")}</Text>
              <Text className="mt-1 text-sm text-blue-100">{t("homeSpecificDesc")}</Text>
            </Pressable>
          </Link>
        </View>
        <View className="mt-6 w-full max-w-md flex-row gap-3">
          <Link href="/guide" asChild>
            <Pressable testID="open-guide" accessibilityRole="button" className="min-h-[48px] flex-1 items-center justify-center rounded-2xl border-2 border-white/60 px-3 active:opacity-80">
              <Text className="text-center font-semibold text-white">{t("openGuide")}</Text>
            </Pressable>
          </Link>
          <Link href="/sources" asChild>
            <Pressable testID="open-sources-home" accessibilityRole="button" className="min-h-[48px] items-center justify-center rounded-2xl border-2 border-white/60 px-5 active:opacity-80">
              <Text className="font-semibold text-white">{t("openSources")}</Text>
            </Pressable>
          </Link>
        </View>
        <View className="mt-12 items-center">
          <Text className="text-sm text-white/70">{t("byAuthor")}</Text>
          <Text className="mt-1 text-xs text-white/70">{t("authorRole")}</Text>
        </View>
      </View>
    </ScrollView>
  );
}
