import { Linking, Pressable, Text, View } from 'react-native'
import { SOURCES } from '../content/sources'
import { useLang } from '../lib/lang'

/** Fuentes de una recomendación: cada nombre abre la página oficial. */
export function SourceChips({ ids }: { ids: string[] }) {
  const { t } = useLang()
  return (
    <View className="mt-2 flex-row flex-wrap items-center gap-2">
      <Text className="text-xs text-gray-500">{t('sourceLabel')}:</Text>
      {ids.map((id) => (
        <Pressable key={id} testID={`src-${id}`} accessibilityRole="link" accessibilityLabel={`${t('openSource')}: ${SOURCES[id].org}`}
          onPress={() => Linking.openURL(SOURCES[id].url)} className="min-h-[32px] justify-center rounded-full bg-blue-50 px-3">
          <Text className="text-xs font-semibold text-blue-700">{SOURCES[id].org}</Text>
        </Pressable>
      ))}
    </View>
  )
}
