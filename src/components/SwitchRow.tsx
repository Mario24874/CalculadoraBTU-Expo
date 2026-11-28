import { Switch, Text, View } from 'react-native'

export function SwitchRow({ label, value, onChange, testID }: { label: string; value: boolean; onChange: (v: boolean) => void; testID: string }) {
  return (
    <View className="mb-4 flex-row items-center justify-between">
      <Text className="mr-3 flex-1 text-gray-700">{label}</Text>
      <Switch testID={testID} accessibilityLabel={label} value={value} onValueChange={onChange} />
    </View>
  )
}
