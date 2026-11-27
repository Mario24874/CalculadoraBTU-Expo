import { Linking, Pressable, ScrollView, Text, View } from 'react-native'
import { LIMITS } from '../src/content/guide'
import { SOURCES } from '../src/content/sources'
import { useLang } from '../src/lib/lang'
import { ScreenHeader } from '../src/components/ScreenHeader'

export default function SourcesPage() {
  const { t, lang } = useLang()
  return (
    <ScrollView className="flex-1 bg-blue-50" contentContainerClassName="items-center">
      <View testID="sources" className="w-full max-w-md px-5 pb-10 pt-6">
        <ScreenHeader />
        <Text accessibilityRole="header" className="mb-2 text-2xl font-bold text-gray-800">{t('sourcesTitle')}</Text>
        <Text className="mb-1 text-gray-600">{t('sourcesIntro')}</Text>
        <Text className="mb-5 text-sm text-gray-500">{t('verifiedOn')}</Text>
        {Object.entries(SOURCES).map(([id, s]) => (
          <View key={id} testID={`source-${id}`} className="mb-3 rounded-2xl bg-white p-4">
            <Text className="text-xs font-bold uppercase text-blue-700">{s.org}</Text>
            <Text className="mb-1 font-semibold text-gray-800">{s.title[lang]}</Text>
            <Text className="mb-2 text-xs text-gray-500">{s.note[lang]}</Text>
            <Pressable accessibilityRole="link" accessibilityLabel={`${t('openSource')}: ${s.org}`} onPress={() => Linking.openURL(s.url)} className="min-h-[44px] justify-center">
              <Text testID={`source-url-${id}`} className="text-sm text-blue-700 underline" selectable>{s.url}</Text>
            </Pressable>
          </View>
        ))}
        <View testID="limits" className="mt-2 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <Text accessibilityRole="header" className="mb-2 font-bold text-amber-900">{t('limitsTitle')}</Text>
          {LIMITS.map((l, i) => <Text key={i} className="mb-2 text-amber-900">• {l[lang]}</Text>)}
        </View>
      </View>
    </ScrollView>
  )
}
