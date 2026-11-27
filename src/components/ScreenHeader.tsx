import { Pressable, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { useLang } from '../lib/lang'
import { LangToggle } from './LangToggle'

/** Cabecera de las pantallas secundarias: vuelve a la portada y cambia el idioma. */
export function ScreenHeader() {
  const { t } = useLang()
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <Link href="/" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={t('appName')} testID="home-link" className="min-h-[44px] justify-center">
          <Text className="text-lg font-bold text-blue-700">‹ {t('appName')}</Text>
        </Pressable>
      </Link>
      <LangToggle />
    </View>
  )
}
