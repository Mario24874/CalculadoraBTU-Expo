import { Pressable, Text, View } from 'react-native'

interface Option<V extends string> { value: V; label: string }
interface Props<V extends string> { options: Option<V>[]; value: V; onChange: (v: V) => void; label: string; testIDPrefix: string }

/** Selección única con opciones que saltan de línea (para listas largas, donde Segmented no cabe). */
export function Chips<V extends string>({ options, value, onChange, label, testIDPrefix }: Props<V>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-2">
      {options.map((o) => {
        const checked = o.value === value
        return (
          <Pressable
            key={o.value}
            testID={`${testIDPrefix}-${o.value}`}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onChange(o.value)}
            className={`min-h-[44px] justify-center rounded-xl border-2 px-3 ${checked ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'}`}
          >
            <Text className={checked ? 'font-bold text-blue-700' : 'text-gray-700'}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
