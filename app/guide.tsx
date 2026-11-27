import { Pressable, ScrollView, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { GUIDE } from '../src/content/guide'
import { useLang } from '../src/lib/lang'
import { ScreenHeader } from '../src/components/ScreenHeader'
import { SourceChips } from '../src/components/SourceChips'

export default function GuidePage() {
  const { t, lang } = useLang()
  return (
    <ScrollView className="flex-1 bg-blue-50" contentContainerClassName="items-center">
      <View testID="guide" className="w-full max-w-md px-5 pb-10 pt-6">
        <ScreenHeader />
        <Text accessibilityRole="header" className="mb-2 text-2xl font-bold text-gray-800">{t('guideTitle')}</Text>
        <Text className="mb-5 text-gray-600">{t('guideIntro')}</Text>
        {GUIDE.map((sec) => (
          <View key={sec.id} testID={`guide-section-${sec.id}`} className="mb-5 rounded-3xl bg-white p-5">
            <Text accessibilityRole="header" className="mb-3 text-xl font-bold text-gray-800">{sec.title[lang]}</Text>
            {sec.items.map((it) => (
              <View key={it.id} testID={`guide-item-${it.id}`} className={`mb-4 rounded-xl p-3 ${it.kind === 'limit' ? 'border border-amber-300 bg-amber-50' : 'border border-gray-100'}`}>
                {it.kind === 'limit' && <Text className="mb-1 text-xs font-bold uppercase text-amber-800">{t('limitLabel')}</Text>}
                <Text className={it.kind === 'limit' ? 'text-amber-900' : 'text-gray-800'}>{it.text[lang]}</Text>
                {it.kind === 'tip' && <SourceChips ids={it.sources} />}
              </View>
            ))}
          </View>
        ))}
        <Link href="/sources" asChild>
          <Pressable testID="open-sources" accessibilityRole="button" className="min-h-[52px] items-center justify-center rounded-2xl bg-blue-600 px-4 active:opacity-80">
            <Text className="text-lg font-bold text-white">{t('openSources')}</Text>
          </Pressable>
        </Link>
      </View>
    </ScrollView>
  )
}
