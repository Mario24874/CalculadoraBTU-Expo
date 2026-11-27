import { Pressable, Text } from 'react-native'
import { useLang } from '../lib/lang'

export function LangToggle({ light = false }: { light?: boolean }) {
  const { t, toggle } = useLang()
  return (
    <Pressable
      onPress={toggle}
      testID="lang-toggle"
      accessibilityRole="button"
      accessibilityLabel={t('langToggleLabel')}
      className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full border-2 px-3 ${light ? 'border-white/60' : 'border-blue-200'}`}
    >
      <Text className={`font-bold ${light ? 'text-white' : 'text-blue-700'}`}>{t('langToggle')}</Text>
    </Pressable>
  )
}
