import { Text, View } from 'react-native'
import type { BtuResult, Note } from '../lib/btu'
import { suggestEquipment } from '../lib/equipment'
import { formatArea, formatBtu } from '../lib/format'
import { useLang } from '../lib/lang'
import type { Key } from '../lib/i18n'

const NOTE_KEY: Record<Note, Key> = { 'no-oversize': 'noteNoOversize', 'high-ceiling': 'noteHighCeiling' }
const ADJ_KEY = { sun: 'adjSun', people: 'adjPeople', kitchen: 'adjKitchen' } as const

// Tarjeta con borde: el fondo pálido solo no se distingue del fondo de la página.
function Note({ testID, tone, children }: { testID: string; tone: 'info' | 'warn'; children: string }) {
  const box = tone === 'warn' ? 'border-amber-300 bg-amber-50' : 'border-blue-200 bg-white'
  const txt = tone === 'warn' ? 'text-amber-900' : 'text-blue-900'
  return (
    <View testID={testID} className={`rounded-xl border p-4 ${box}`}>
      <Text className={txt}>{children}</Text>
    </View>
  )
}

export function ResultView({ result, people }: { result: BtuResult; people: number }) {
  const { t, lang } = useLang()
  const equip = suggestEquipment(result.totalBtu)
  const sign = (n: number) => (n > 0 ? '+' : '−') + formatBtu(Math.abs(n), lang)
  const row = 'flex-row justify-between py-2 border-b border-gray-100'
  return (
    <View testID="result">
      <View className="mb-5 rounded-3xl bg-emerald-600 p-8">
        <Text className="text-center text-lg text-white">{t('resultTitle')}</Text>
        {result.totalBtu === null ? (
          <Text testID="result-total" className="my-2 text-center text-3xl font-bold text-white">{t('noFigure')}</Text>
        ) : (
          <>
            <Text testID="result-total" className="my-2 text-center text-5xl font-bold text-white">{formatBtu(result.totalBtu, lang)}</Text>
            <Text className="text-center text-xl text-white">{t('unitBtu')}</Text>
          </>
        )}
      </View>

      <View className="mb-5 rounded-2xl bg-white p-5">
        <View className={row}><Text className="text-gray-600">{t('area')}</Text><Text testID="result-area" className="font-semibold text-gray-800">{formatArea(result.areaM2, lang)}</Text></View>
        {result.baseBtu !== null && (
          <View className={row}><Text className="text-gray-600">{t('baseCapacity')}</Text><Text testID="result-base" className="font-semibold text-gray-800">{formatBtu(result.baseBtu, lang)}</Text></View>
        )}
        {result.breakdown.map((a) => (
          <View key={a.key} className={row}>
            <Text className="text-gray-600">{t(ADJ_KEY[a.key])}{a.key === 'people' ? ` (×${people - 2})` : ''}</Text>
            <Text testID={`result-adj-${a.key}`} className="font-semibold text-gray-800">{sign(a.btu)}</Text>
          </View>
        ))}
        {result.totalBtu !== null && (
          <View className="flex-row justify-between pt-3"><Text className="font-bold text-gray-800">{t('total')}</Text><Text className="font-bold text-gray-800">{formatBtu(result.totalBtu, lang)} {t('unitBtu')}</Text></View>
        )}
      </View>

      {equip && (
        <View testID="equip" className="mb-5 rounded-2xl bg-white p-5">
          <Text className="mb-2 font-semibold text-gray-800">{t('equipTitle')}</Text>
          {equip.recommended !== null && (
            <Text testID="equip-size" className="mb-1 text-3xl font-bold text-emerald-700">{formatBtu(equip.recommended, lang)} {t('unitBtu')}</Text>
          )}
          <Text testID="equip-line" className="mb-2 text-gray-700">
            {equip.tooBig ? t('equipTooBig')
              : equip.tooSmall ? t('equipTooSmall')
              : equip.exact ? t('equipExact', { size: formatBtu(equip.recommended!, lang) })
              : t('equipBetween', { total: formatBtu(result.totalBtu!, lang), size: formatBtu(equip.recommended!, lang), pct: equip.excessPct })}
          </Text>
          <Text className="mb-2 text-sm text-gray-600">{t('equipHint')}</Text>
          <Text className="text-xs text-gray-500">{t('equipSource')}</Text>
        </View>
      )}

      <View className="mb-3 gap-3">
        {result.outOfTable === 'below' && <Note testID="note-below" tone="warn">{t('noteBelowTable')}</Note>}
        {result.outOfTable === 'above' && <Note testID="note-above" tone="warn">{t('noteAboveTable')}</Note>}
        {result.notes.map((n) => <Note key={n} testID={`note-${n}`} tone="info">{t(NOTE_KEY[n])}</Note>)}
      </View>
      <Text className="mb-2 text-xs text-gray-500">{t('source')}</Text>
    </View>
  )
}
