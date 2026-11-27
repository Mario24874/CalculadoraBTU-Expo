import { Pressable, Text, View } from 'react-native'

interface Option<V extends string> { value: V; label: string }
interface Props<V extends string> { options: Option<V>[]; value: V; onChange: (v: V) => void; label: string; testIDPrefix: string }

export function Segmented<V extends string>({ options, value, onChange, label, testIDPrefix }: Props<V>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row rounded-xl bg-gray-100 p-1">
      {options.map((o) => {
        const checked = o.value === value
        return (
          <Pressable
            key={o.value}
            testID={`${testIDPrefix}-${o.value}`}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onChange(o.value)}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-lg px-2 ${checked ? 'bg-white shadow' : ''}`}
          >
            <Text className={`text-center ${checked ? 'font-bold text-blue-700' : 'text-gray-600'}`}>{o.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
