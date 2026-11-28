import { Text, View } from 'react-native'
import { Link } from 'expo-router'
import { Pressable } from 'react-native'
import type { SpecificResult } from '../lib/specific'
import type { CityData } from '../lib/specific-form'
import { formatBtu, formatDecimal } from '../lib/format'
import { useLang } from '../lib/lang'
import type { Key } from '../lib/i18n'
import type { SummarySection } from '../lib/specific-summary'

const COMPONENT_KEY: Record<string, Key> = {
  walls: 'spC_walls', roof: 'spC_roof', floor: 'spC_floor', windows: 'spC_windows', doors: 'spC_doors', infiltration: 'spC_infiltration',
  people: 'spC_people', equipment: 'spC_equipment', lighting: 'spC_lighting', pets: 'spC_pets', plants: 'spC_plants',
}
const WARN_KEY: Record<string, Key> = {
  designBelowIndoor: 'spWdesignBelowIndoor', openingsExceedWall: 'spWopeningsExceedWall', windowsAbove30pct: 'spWwindowsAbove30pct', altitudeAbove6500ft: 'spWaltitudeAbove6500ft',
}
const LIMITS: Key[] = ['spLim1', 'spLim2', 'spLim3', 'spLim4', 'spLim5', 'spLim6', 'spLim7', 'spLim8']

export function SpecificResultView({ result, city, db1C, elevM, summary, onChange }: { result: SpecificResult; city: CityData; db1C: number; elevM: number; summary: SummarySection[]; onChange: (step: number) => void }) {
  const { t, lang } = useLang()
  const eq = result.equipment
  const sign = (n: number) => (n < 0 ? '−' : '') + formatBtu(Math.abs(Math.round(n)), lang)
  const row = 'flex-row justify-between py-2 border-b border-gray-100'
  const extra = result.roofSun ? result.roofSun.bound - result.roofSun.rlf : 0
  const ranged = Math.round(result.totalHigh) > Math.round(result.total)
  return (
    <View testID="sp-result">
      <View className="mb-5 rounded-3xl bg-emerald-600 p-8">
        <Text className="text-center text-lg text-white">{t('spResultTitle')}</Text>
        {ranged ? (
          <View className="my-2 flex-row flex-wrap items-center justify-center">
            <Text testID="sp-total" className="text-center text-4xl font-bold text-white">{formatBtu(Math.round(result.total), lang)}</Text>
            <Text className="mx-2 text-3xl font-bold text-white">–</Text>
            <Text testID="sp-total-high" className="text-center text-4xl font-bold text-white">{formatBtu(Math.round(result.totalHigh), lang)}</Text>
          </View>
        ) : <Text testID="sp-total" className="my-2 text-center text-5xl font-bold text-white">{formatBtu(Math.round(result.total), lang)}</Text>}
        <Text className="text-center text-xl text-white">{t('unitBtu')}</Text>
      </View>

      <View className="mb-5 rounded-2xl bg-white p-5">
        <Text className="mb-2 font-semibold text-gray-800">{t('spBreakdown')}</Text>
        {result.breakdown.filter((b) => Math.round(b.sensible) !== 0 || Math.round(b.latent) !== 0).map((b) => (
          <View key={b.key} className={row}>
            <Text className="text-gray-600">{t(COMPONENT_KEY[b.key])}</Text>
            <Text testID={`sp-c-${b.key}`} className="font-semibold text-gray-800">{sign(b.sensible + b.latent)}</Text>
          </View>
        ))}
        <View className={row}><Text className="text-gray-600">{t('spSensible')}</Text><Text testID="sp-sensible" className="font-semibold text-gray-800">{formatBtu(Math.round(result.sensible), lang)}</Text></View>
        <View className={row}><Text className="text-gray-600">{t('spLatent')}</Text><Text testID="sp-latent" className="font-semibold text-gray-800">{formatBtu(Math.round(result.latent), lang)}</Text></View>
        {ranged && <View className="flex-row justify-between pt-2"><Text className="text-gray-600">{t('spRoofExtra')}</Text><Text testID="sp-c-roofSun" className="font-semibold text-gray-800">+{formatBtu(Math.round(extra), lang)}</Text></View>}

      </View>

      {ranged && <View testID="sp-range-note" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4"><Text className="text-amber-900">{t('spRangeNote')}</Text></View>}

      {eq && (
        <View testID="sp-equip" className="mb-5 rounded-2xl bg-white p-5">
          <Text className="mb-2 font-semibold text-gray-800">{t('equipTitle')}</Text>
          {eq.recommended !== null && <Text testID="sp-equip-size" className="mb-1 text-3xl font-bold text-emerald-700">{formatBtu(eq.recommended, lang)} {t('unitBtu')}</Text>}
          <Text className="mb-2 text-gray-700">
            {eq.tooBig ? t('equipTooBig')
              : eq.tooSmall ? t('equipTooSmall')
              : eq.exact ? t('equipExact', { size: formatBtu(eq.recommended!, lang) })
              : ranged ? t('spEquipForHigh', { total: formatBtu(Math.round(result.requiredHighAtSite), lang), size: formatBtu(eq.recommended!, lang), pct: eq.excessPct })
              : t('equipBetween', { total: formatBtu(Math.round(result.requiredAtSite), lang), size: formatBtu(eq.recommended!, lang), pct: eq.excessPct })}
          </Text>
          {result.altitudeFactor < 1 && (
            <Text testID="sp-altitude" className="mb-2 text-sm text-gray-600">
              {t('spAltitudeNote', { elev: formatDecimal(elevM, lang, 0), pct: formatDecimal(result.altitudeFactor * 100, lang, 1), btu: formatBtu(Math.round(result.requiredHighAtSite), lang) })}
            </Text>
          )}
          <Text className="mb-2 text-sm text-gray-600">{t('equipHint')}</Text>
          <Text className="text-xs text-gray-500">{t('equipSource')}</Text>
        </View>
      )}

      <View testID="sp-summary" className="mb-5 rounded-2xl bg-white p-5">
        <Text className="mb-2 font-semibold text-gray-800">{t('spSummaryTitle')}</Text>
        {summary.map((s) => (
          <View key={s.step} testID={`sp-sum-${s.step}`} className="border-b border-gray-100 py-2">
            <View className="flex-row items-center justify-between">
              <Text className="font-semibold text-gray-700">{t(s.title)}</Text>
              <Pressable testID={`sp-sum-${s.step}-change`} accessibilityRole="button" onPress={() => onChange(s.step)} className="min-h-[44px] justify-center px-2"><Text className="font-semibold text-blue-700">{t('spChange')}</Text></Pressable>
            </View>
            {s.lines.map((l, i) => <Text key={i} className="text-sm text-gray-600">{l}</Text>)}
          </View>
        ))}
      </View>

      <View className="mb-5 gap-3">
        {result.warnings.map((w) => (
          <View key={w} testID={`sp-warn-${w}`} className="rounded-xl border border-amber-300 bg-amber-50 p-4"><Text className="text-amber-900">{t(WARN_KEY[w])}</Text></View>
        ))}
        <View className="rounded-xl border border-blue-200 bg-white p-4">
          <Text className="text-blue-900">{t('spBasisNote', { city: `${city.name}`, db1: formatDecimal(db1C, lang, 1) })}</Text>
          <Text className="mt-1 text-xs text-blue-900">{t('spStationInfo', { station: city.station.name, km: city.station.km, years: city.years })}</Text>
        </View>
      </View>

      <View testID="sp-limits" className="mb-5 rounded-2xl border border-gray-200 bg-white p-5">
        <Text className="mb-2 font-semibold text-gray-800">{t('spLimitsTitle')}</Text>
        {LIMITS.map((k) => <Text key={k} className="mb-2 text-sm text-gray-700">• {t(k)}</Text>)}
      </View>

      <Link href="/sources" asChild>
        <Pressable testID="sp-sources" accessibilityRole="link" className="mb-4 min-h-[48px] items-center justify-center rounded-2xl border-2 border-blue-300 bg-white px-4 active:opacity-80">
          <Text className="font-semibold text-blue-700">{t('spSeeSources')}</Text>
        </Pressable>
      </Link>
    </View>
  )
}
