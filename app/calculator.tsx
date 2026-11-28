import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Switch, Text, View } from 'react-native'
import { Link } from 'expo-router'
import { calculateBtu, type BtuResult, type Sun, type Unit } from '../src/lib/btu'
import { convertText, limits, validateSpace, type Field, type FieldError, type SpaceForm } from '../src/lib/form'
import { formatDecimal } from '../src/lib/format'
import { useLang } from '../src/lib/lang'
import { LangToggle } from '../src/components/LangToggle'
import { NumberField } from '../src/components/NumberField'
import { PeopleStepper } from '../src/components/PeopleStepper'
import { ResultView } from '../src/components/ResultView'
import { Segmented } from '../src/components/Segmented'
import { StepHeader } from '../src/components/StepHeader'

type Step = 1 | 2 | 3
type Dims = { lengthM: number; widthM: number; heightM: number }

const primary = 'min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-blue-600 px-4 active:opacity-80'
const secondary = 'min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-gray-200 px-4 active:opacity-80'

function BasicNotice() {
  const { t } = useLang()
  return (
    <View testID="basic-warning" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
      <Text className="text-amber-900">{t('basicWarning')}</Text>
      <Link href="/specific" asChild>
        <Pressable testID="basic-to-specific" accessibilityRole="link" className="mt-2 min-h-[44px] justify-center"><Text className="font-semibold text-blue-700">{t('basicWarningLink')} ›</Text></Pressable>
      </Link>
    </View>
  )
}

export default function CalculatorPage() {
  const { t, lang } = useLang()
  const [step, setStep] = useState<Step>(1)
  const [unit, setUnit] = useState<Unit>('m')
  const [space, setSpace] = useState<SpaceForm>({ length: '', width: '', height: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, FieldError>>>({})
  const [dims, setDims] = useState<Dims | null>(null)
  const [people, setPeople] = useState(2)
  const [sun, setSun] = useState<Sun>('normal')
  const [kitchen, setKitchen] = useState(false)
  const [result, setResult] = useState<BtuResult | null>(null)
  const [fatal, setFatal] = useState<string | null>(null)

  const unitLabel = unit === 'm' ? 'm' : 'ft'
  const errorText = (f: Field): string | undefined => {
    const e = errors[f]
    if (!e) return undefined
    if (e === 'required') return t('errRequired')
    if (e === 'invalid') return t('errInvalid')
    const [min, max] = limits(unit)[f]
    return t('rangeError', { min: formatDecimal(min, lang), max: formatDecimal(max, lang), unit: unitLabel })
  }
  const set = (f: Field) => (v: string) => { setSpace((s) => ({ ...s, [f]: v })); setErrors((e) => ({ ...e, [f]: undefined })) }

  const changeUnit = (u: Unit) => {
    if (u === unit) return
    setSpace((s) => ({ length: convertText(s.length, unit, u, lang), width: convertText(s.width, unit, u, lang), height: convertText(s.height, unit, u, lang) }))
    setErrors({})
    setUnit(u)
  }

  const goConditions = () => {
    const r = validateSpace(space, unit)
    if (!r.ok) return setErrors(r.errors)
    setErrors({})
    setDims({ lengthM: r.lengthM, widthM: r.widthM, heightM: r.heightM })
    setStep(2)
  }

  const calculate = () => {
    if (!dims) return setStep(1)
    try {
      setResult(calculateBtu({ ...dims, people, kitchen, sun }))
      setFatal(null)
      setStep(3)
    } catch (e) {
      console.error('[btu] el cálculo falló con datos ya validados', e)
      setFatal(t('errUnexpected'))
    }
  }

  const reset = () => {
    setSpace({ length: '', width: '', height: '' }); setErrors({}); setDims(null)
    setPeople(2); setSun('normal'); setKitchen(false); setResult(null); setFatal(null); setStep(1)
  }

  const ph = { length: lang === 'es' ? '5,5' : '5.5', width: '4', height: unit === 'm' ? (lang === 'es' ? '2,4' : '2.4') : '8' }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-blue-50">
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" contentContainerClassName="items-center">
        <View className="w-full max-w-md px-5 pb-10 pt-6">
          <View className="mb-4 flex-row items-center justify-between">
            <Link href="/" asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={t('appName')} testID="home-link" className="min-h-[44px] justify-center">
                <Text className="text-lg font-bold text-blue-700">‹ {t('appName')}</Text>
              </Pressable>
            </Link>
            <LangToggle />
          </View>

          <StepHeader step={step} />
          {step !== 2 && <BasicNotice />}

          {step === 1 && (
            <View testID="step-space" className="rounded-3xl bg-white p-5">
              <Text className="mb-4 text-gray-500">{t('spaceHint')}</Text>
              <View className="mb-5">
                <Segmented
                  label={t('unitLabel')}
                  testIDPrefix="unit"
                  value={unit}
                  onChange={changeUnit}
                  options={[{ value: 'm', label: t('unitMeters') }, { value: 'ft', label: t('unitFeet') }]}
                />
              </View>
              <NumberField testID="field-length" label={t('length')} suffix={unitLabel} placeholder={ph.length} value={space.length} onChangeText={set('length')} error={errorText('length')} />
              <NumberField testID="field-width" label={t('width')} suffix={unitLabel} placeholder={ph.width} value={space.width} onChangeText={set('width')} error={errorText('width')} />
              <NumberField testID="field-height" label={t('height')} suffix={unitLabel} placeholder={ph.height} value={space.height} onChangeText={set('height')} error={errorText('height')} />
              <Pressable testID="next" accessibilityRole="button" onPress={goConditions} className={`${primary} mt-2`}>
                <Text className="text-lg font-bold text-white">{t('next')}</Text>
              </Pressable>
            </View>
          )}

          {step === 2 && (
            <View testID="step-conditions" className="rounded-3xl bg-white p-5">
              <Text className="mb-3 font-semibold text-gray-700">{t('people')}</Text>
              <PeopleStepper value={people} onChange={setPeople} minusLabel={t('peopleMinus')} plusLabel={t('peoplePlus')} />
              <Text className="mb-6 mt-2 text-center text-sm text-gray-500">{t('peopleHint')}</Text>

              <Text className="mb-3 font-semibold text-gray-700">{t('sunTitle')}</Text>
              <View className="mb-6">
                <Segmented
                  label={t('sunTitle')}
                  testIDPrefix="sun"
                  value={sun}
                  onChange={setSun}
                  options={[{ value: 'shaded', label: t('sunShaded') }, { value: 'normal', label: t('sunNormal') }, { value: 'sunny', label: t('sunSunny') }]}
                />
              </View>

              <View className="mb-6 flex-row items-center justify-between">
                <Text className="flex-1 font-semibold text-gray-700">{t('kitchen')}</Text>
                <Switch testID="kitchen" accessibilityLabel={t('kitchen')} value={kitchen} onValueChange={setKitchen} />
              </View>

              {fatal ? <Text testID="fatal" accessibilityRole="alert" className="mb-3 rounded-xl bg-red-50 p-4 text-red-700">{fatal}</Text> : null}
              <View className="flex-row gap-3">
                <Pressable testID="back" accessibilityRole="button" onPress={() => setStep(1)} className={secondary}><Text className="text-lg font-bold text-gray-700">{t('back')}</Text></Pressable>
                <Pressable testID="calculate" accessibilityRole="button" onPress={calculate} className={primary}><Text className="text-lg font-bold text-white">{t('calculate')}</Text></Pressable>
              </View>
            </View>
          )}

          {step === 3 && result && (
            <View>
              <ResultView result={result} people={people} />
              <Link href="/guide" asChild>
                <Pressable testID="open-guide-result" accessibilityRole="link" className="mb-4 min-h-[48px] items-center justify-center rounded-2xl border-2 border-blue-300 bg-white px-4 active:opacity-80">
                  <Text className="font-semibold text-blue-700">{t('openGuide')}</Text>
                </Pressable>
              </Link>
              <View className="flex-row gap-3">
                <Pressable testID="edit" accessibilityRole="button" onPress={() => setStep(1)} className={secondary}><Text className="text-center text-lg font-bold text-gray-700">{t('editData')}</Text></Pressable>
                <Pressable testID="new" accessibilityRole="button" onPress={reset} className={primary}><Text className="text-center text-lg font-bold text-white">{t('newCalc')}</Text></Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
