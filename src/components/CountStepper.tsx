import { Pressable, Text, View } from 'react-native'

interface Props { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; testID: string }

/** Contador con − y + y su etiqueta (equipos, plantas, personas). */
export function CountStepper({ label, value, onChange, min = 0, max = 50, testID }: Props) {
  const btn = 'h-11 w-11 items-center justify-center rounded-full bg-blue-600'
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <Text className="mr-3 flex-1 text-gray-700">{label}</Text>
      <View className="flex-row items-center gap-3">
        <Pressable testID={`${testID}-minus`} accessibilityRole="button" accessibilityLabel={`− ${label}`} disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} className={`${btn} ${value <= min ? 'opacity-30' : ''}`}>
          <Text className="text-xl font-bold text-white">−</Text>
        </Pressable>
        <Text testID={`${testID}-value`} accessibilityLiveRegion="polite" className="w-8 text-center text-xl font-bold text-gray-800">{value}</Text>
        <Pressable testID={`${testID}-plus`} accessibilityRole="button" accessibilityLabel={`+ ${label}`} disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} className={`${btn} ${value >= max ? 'opacity-30' : ''}`}>
          <Text className="text-xl font-bold text-white">+</Text>
        </Pressable>
      </View>
    </View>
  )
}
