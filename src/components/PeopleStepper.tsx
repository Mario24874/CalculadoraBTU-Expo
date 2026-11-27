import { Pressable, Text, View } from 'react-native'

interface Props { value: number; onChange: (n: number) => void; min?: number; max?: number; minusLabel: string; plusLabel: string }

export function PeopleStepper({ value, onChange, min = 1, max = 50, minusLabel, plusLabel }: Props) {
  const btn = 'h-12 w-12 items-center justify-center rounded-full bg-blue-600'
  return (
    <View className="flex-row items-center justify-center gap-6">
      <Pressable testID="people-minus" accessibilityRole="button" accessibilityLabel={minusLabel} disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))} className={`${btn} ${value <= min ? 'opacity-30' : ''}`}>
        <Text className="text-2xl font-bold text-white">−</Text>
      </Pressable>
      <Text testID="people-value" accessibilityLiveRegion="polite" className="w-16 text-center text-4xl font-bold text-gray-800">{value}</Text>
      <Pressable testID="people-plus" accessibilityRole="button" accessibilityLabel={plusLabel} disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))} className={`${btn} ${value >= max ? 'opacity-30' : ''}`}>
        <Text className="text-2xl font-bold text-white">+</Text>
      </Pressable>
    </View>
  )
}
