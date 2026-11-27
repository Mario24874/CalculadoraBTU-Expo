import { Pressable, ScrollView, Text, View } from "react-native";
import { Link } from "expo-router";
import { useLang } from "../src/lib/lang";
import { LangToggle } from "../src/components/LangToggle";

export default function WelcomePage() {
  const { t } = useLang();
  return (
    <ScrollView className="flex-1 bg-blue-600" contentContainerClassName="min-h-full">
      <View className="flex-1 items-center justify-center px-6 py-12" style={{ minHeight: 640 }}>
        <View className="absolute right-5 top-6"><LangToggle light /></View>
        <View className="mb-6 h-32 w-32 items-center justify-center rounded-full bg-white">
          <Text className="text-6xl">❄️</Text>
        </View>
        <Text accessibilityRole="header" className="mb-4 text-center text-4xl font-bold text-white">{t("appName")}</Text>
        <Text className="mb-10 max-w-md text-center text-lg leading-6 text-blue-100">{t("welcomeLead")}</Text>
        <Link href="/calculator" asChild>
          <Pressable testID="start" accessibilityRole="button" className="min-h-[56px] w-full max-w-md items-center justify-center rounded-2xl bg-white px-8 active:opacity-80">
            <Text className="text-xl font-bold text-blue-700">{t("start")}</Text>
          </Pressable>
        </Link>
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
