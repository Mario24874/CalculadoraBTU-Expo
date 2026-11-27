import { Text, TextInput, View } from 'react-native'

interface Props {
  label: string
  value: string
  onChangeText: (v: string) => void
  suffix: string
  placeholder?: string
  error?: string
  testID: string
}

export function NumberField({ label, value, onChangeText, suffix, placeholder, error, testID }: Props) {
  return (
    <View className="mb-4">
      <Text className="mb-2 font-semibold text-gray-700">{label}</Text>
      <View className={`flex-row items-center rounded-xl border-2 bg-gray-50 px-4 ${error ? 'border-red-400' : 'border-gray-200'}`}>
        <TextInput
          testID={testID}
          className="flex-1 py-3 text-lg"
          keyboardType="decimal-pad"
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          accessibilityLabel={label}
        />
        <Text className="ml-2 text-gray-500">{suffix}</Text>
      </View>
      {error ? (
        <Text testID={`${testID}-error`} accessibilityRole="alert" className="mt-1 text-sm text-red-600">
          {error}
        </Text>
      ) : null}
    </View>
  )
}
