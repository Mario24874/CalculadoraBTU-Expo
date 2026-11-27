import { Text, View } from 'react-native'
import { useLang } from '../lib/lang'
import type { Key } from '../lib/i18n'

const TITLES: Record<1 | 2 | 3, Key> = { 1: 'stepSpace', 2: 'stepConditions', 3: 'stepResult' }

export function StepHeader({ step }: { step: 1 | 2 | 3 }) {
  const { t } = useLang()
  return (
    <View className="mb-6" testID="step-header">
      <View className="mb-3 flex-row gap-2" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[1, 2, 3].map((n) => <View key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-blue-600' : 'bg-blue-200'}`} />)}
      </View>
      <Text className="text-sm text-gray-500">{t('stepOf', { n: step, total: 3 })}</Text>
      <Text accessibilityRole="header" className="text-2xl font-bold text-gray-800">{t(TITLES[step])}</Text>
    </View>
  )
}
