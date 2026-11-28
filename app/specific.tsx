import { useMemo, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { Link, router } from 'expo-router'
import climate from '../src/content/climate-data.json'
import { computeSpecific, type SpecificResult } from '../src/lib/specific'
import { buildSummary, type SummarySection } from '../src/lib/specific-summary'
import {
  buildInput, defaultForm, filterCities, newDoor, newWall, newWindow, validateStep, COUNTRY_NAME, ORIENTATIONS, ORIENT_LABEL, STEPS,
  type CityData, type Code, type Errors, type SpecificForm,
} from '../src/lib/specific-form'
import { COLORS, FLOOR_COVERS, FRAMES, GLASSES, INSULATIONS, ROOF_MATERIALS, WALL_MATERIALS } from '../src/lib/materials'
import { useLang } from '../src/lib/lang'
import type { Key } from '../src/lib/i18n'
import { LangToggle } from '../src/components/LangToggle'
import { NumberField } from '../src/components/NumberField'
import { Chips } from '../src/components/Chips'
import { CountStepper } from '../src/components/CountStepper'
import { SwitchRow } from '../src/components/SwitchRow'
import { SpecificResultView } from '../src/components/SpecificResult'

const CITIES = (climate as unknown as { cities: CityData[] }).cities
const primary = 'min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-blue-600 px-4 active:opacity-80'
const secondary = 'min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-gray-200 px-4 active:opacity-80'
const card = 'rounded-3xl bg-white p-5'
const sub = 'mb-4 rounded-2xl border border-gray-200 p-4'
const label = 'mb-2 mt-1 font-semibold text-gray-700'
const STEP_KEY: Key[] = ['spStep1', 'spStep2', 'spStep3', 'spStep4', 'spStep5', 'spStep6', 'spStep7', 'spStep8']
const AIR_KEY = { tight: 'spAirTight', good: 'spAirGood', average: 'spAirAverage', leaky: 'spAirLeaky', veryLeaky: 'spAirVeryLeaky' } as const

export default function SpecificPage() {
  const { t, lang } = useLang()
  const [form, setForm] = useState<SpecificForm>(defaultForm)
  const [step, setStep] = useState(1) // 1..8 = preguntas, 9 = resultado
  const [errors, setErrors] = useState<Errors>({})
  const [query, setQuery] = useState('')
  const [out, setOut] = useState<{ result: SpecificResult; city: CityData; db1C: number; elevM: number; summary: SummarySection[] } | null>(null)
  const [editing, setEditing] = useState(false) // corrigiendo datos desde el resultado: cualquier paso puede recalcular
  const [fatal, setFatal] = useState<string | null>(null)

  const upd = (patch: Partial<SpecificForm>) => { setForm((f) => ({ ...f, ...patch })); setErrors({}) }
  const err = (key: string): string | undefined => {
    const c: Code | undefined = errors[key]
    return c === 'required' ? t('errRequired') : c === 'invalid' ? t('errInvalid') : c === 'range' ? t('spOutOfRange') : undefined
  }
  const city = form.cityId === null ? null : CITIES.find((c) => c.id === form.cityId) ?? null
  const matches = useMemo(() => filterCities(CITIES, query).slice(0, 8), [query])
  const mat = (m: { es: string; en: string }) => m[lang]

  const next = () => {
    const r = validateStep(step, form, CITIES)
    if (!r.ok) return setErrors(r.errors)
    setErrors({})
    if (step < STEPS && !editing) return setStep(step + 1)
    const b = buildInput(form, CITIES)
    if (!b.ok) { setStep(b.step); return setErrors(b.errors) }
    try {
      setOut({ result: computeSpecific(b.input), city: b.city, db1C: b.input.climate.db1C, elevM: b.input.climate.elevM, summary: buildSummary(form, CITIES, lang) })
      setFatal(null)
      setEditing(false)
      setStep(STEPS + 1)
    } catch (e) {
      console.error('[btu] el cálculo específico falló con datos ya validados', e)
      setFatal(t('errUnexpected'))
    }
  }
  const editFrom = (n: number) => { setEditing(true); setErrors({}); setFatal(null); setStep(n) }
  const goBack = () => {
    setErrors({})
    if (editing) { setEditing(false); return setStep(STEPS + 1) } // cancelar la corrección: el resultado sigue siendo el de los datos anteriores
    if (step > 1) return setStep(step - 1)
    router.navigate('/')
  }
  const reset = () => { setEditing(false); setForm(defaultForm()); setStep(1); setErrors({}); setOut(null); setFatal(null); setQuery('') }

  const setWall = (i: number, p: Partial<SpecificForm['walls'][number]>) => upd({ walls: form.walls.map((w, k) => (k === i ? { ...w, ...p } : w)) })
  const setWin = (i: number, p: Partial<SpecificForm['windows'][number]>) => upd({ windows: form.windows.map((w, k) => (k === i ? { ...w, ...p } : w)) })
  const setDoor = (i: number, p: Partial<SpecificForm['doors'][number]>) => upd({ doors: form.doors.map((d, k) => (k === i ? { ...d, ...p } : d)) })
  const orient = (v: string, on: (o: (typeof ORIENTATIONS)[number]) => void, id: string) => (
    <Chips label={t('spOrientation')} testIDPrefix={id} value={v as never} onChange={on} options={ORIENTATIONS.map((o) => ({ value: o, label: ORIENT_LABEL[lang][o] }))} />
  )
  const removeBtn = (id: string, on: () => void) => (
    <Pressable testID={id} accessibilityRole="button" onPress={on} className="mt-2 min-h-[44px] items-center justify-center rounded-xl border border-red-300 px-4"><Text className="font-semibold text-red-700">{t('spRemove')}</Text></Pressable>
  )
  const addBtn = (id: string, text: string, on: () => void) => (
    <Pressable testID={id} accessibilityRole="button" onPress={on} className="mb-2 min-h-[48px] items-center justify-center rounded-2xl border-2 border-blue-300 px-4 active:opacity-80"><Text className="font-semibold text-blue-700">{text}</Text></Pressable>
  )
  const insulationChips = (id: string, value: string, on: (v: string) => void) => (
    <Chips label={t('spInsulation')} testIDPrefix={id} value={value} onChange={on} options={[{ value: 'none', label: t('spNone') }, ...INSULATIONS.map((i) => ({ value: i.id, label: mat(i) }))]} />
  )

  const roofMat = ROOF_MATERIALS.find((m) => m.id === form.roofMaterial)!
  const roofFinish = roofMat.finishes.find((f) => f.id === form.roofFinish) ?? roofMat.finishes[0]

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

          <View className="mb-6" testID="sp-step-header">
            <View className="mb-3 flex-row gap-1" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {Array.from({ length: STEPS + 1 }, (_, i) => i + 1).map((n) => <View key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-blue-600' : 'bg-blue-200'}`} />)}
            </View>
            <Text className="text-sm text-gray-500">{step <= STEPS ? t('stepOf', { n: step, total: STEPS }) : t('homeSpecificTitle')}</Text>
            <Text accessibilityRole="header" className="text-2xl font-bold text-gray-800">{step <= STEPS ? t(STEP_KEY[step - 1]) : t('stepResult')}</Text>
          </View>

          {step === 1 && (
            <View testID="sp-step-1" className={card}>
              <Text className="mb-4 text-gray-500">{t('spCityHint')}</Text>
              {city ? (
                <View testID="sp-city-chosen" className={sub}>
                  <Text className="text-sm text-gray-500">{t('spCityChosen')}</Text>
                  <Text className="text-xl font-bold text-gray-800">{city.name} · {COUNTRY_NAME[lang][city.country] ?? city.country}</Text>
                  <Text className="mt-1 text-xs text-gray-500">{t('spStationInfo', { station: city.station.name, km: city.station.km, years: city.years })}</Text>
                  <Pressable testID="sp-city-change" accessibilityRole="button" onPress={() => upd({ cityId: null, db1Override: '', elevOverride: '' })} className="mt-2 min-h-[44px] justify-center"><Text className="font-semibold text-blue-700">{t('spChoose')}</Text></Pressable>
                </View>
              ) : (
                <View className="mb-4">
                  <TextInput testID="sp-city-search" accessibilityLabel={t('spCitySearch')} placeholder={t('spCitySearch')} value={query} onChangeText={setQuery} className="mb-2 rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-lg" />
                  {matches.length === 0 ? <Text className="text-gray-500">{t('spCityNone')}</Text> : matches.map((c) => (
                    <Pressable key={c.id} testID={`sp-city-${c.id}`} accessibilityRole="button" onPress={() => { upd({ cityId: c.id }); setQuery('') }} className="min-h-[48px] justify-center border-b border-gray-100 px-1">
                      <Text className="text-gray-800">{c.name} <Text className="text-gray-500">· {COUNTRY_NAME[lang][c.country] ?? c.country}</Text></Text>
                    </Pressable>
                  ))}
                  {err('city') ? <Text testID="sp-city-error" accessibilityRole="alert" className="mt-2 text-sm text-red-600">{t('spChoose')}</Text> : null}
                </View>
              )}
              <NumberField testID="sp-indoor" label={t('spIndoor')} suffix="°C" value={form.indoorC} onChangeText={(v) => upd({ indoorC: v })} error={err('indoorC')} />
              {city && (
                <View>
                  <Text className="mb-3 text-sm text-gray-500">{t('spAdjustHint')}</Text>
                  <NumberField testID="sp-db1" label={t('spDb1')} suffix="°C" placeholder={String(city.db1C)} value={form.db1Override} onChangeText={(v) => upd({ db1Override: v })} error={err('db1')} />
                  <NumberField testID="sp-elev" label={t('spElev')} suffix="m" placeholder={String(Math.round(city.elevM))} value={form.elevOverride} onChangeText={(v) => upd({ elevOverride: v })} error={err('elev')} />
                </View>
              )}
            </View>
          )}

          {step === 2 && (
            <View testID="sp-step-2" className={card}>
              <Text className="mb-4 text-gray-500">{t('spSpaceHint')}</Text>
              <NumberField testID="sp-length" label={t('spLength')} suffix="m" placeholder="5,5" value={form.length} onChangeText={(v) => upd({ length: v })} error={err('length')} />
              <NumberField testID="sp-width" label={t('spWidth')} suffix="m" placeholder="4" value={form.width} onChangeText={(v) => upd({ width: v })} error={err('width')} />
              <NumberField testID="sp-height" label={t('spHeight')} suffix="m" placeholder="2,6" value={form.height} onChangeText={(v) => upd({ height: v })} error={err('height')} />
              <NumberField testID="sp-connected" label={t('spConnected')} suffix="m²" placeholder="0" value={form.connectedArea} onChangeText={(v) => upd({ connectedArea: v })} error={err('connected')} />
            </View>
          )}

          {step === 3 && (
            <View testID="sp-step-3" className={card}>
              <Text className="mb-4 text-gray-500">{t('spWallsHint')}</Text>
              {form.walls.map((w, i) => {
                const m = WALL_MATERIALS.find((x) => x.id === w.material)!
                return (
                  <View key={i} testID={`sp-wall-${i}`} className={sub}>
                    <Text className="mb-2 text-lg font-bold text-gray-800">{t('spWallN', { n: i + 1 })}</Text>
                    <Text className={label}>{t('spFaces')}</Text>
                    <Chips label={t('spFaces')} testIDPrefix={`sp-wall-${i}-faces`} value={w.faces} onChange={(v) => setWall(i, { faces: v })}
                      options={[{ value: 'exterior', label: t('spFacesExterior') }, { value: 'buffer', label: t('spFacesBuffer') }, { value: 'conditioned', label: t('spFacesConditioned') }]} />
                    {w.faces !== 'conditioned' && (
                      <View>
                        {w.faces === 'exterior' && (<View><Text className={label}>{t('spOrientation')}</Text>{orient(w.orientation, (o) => setWall(i, { orientation: o }), `sp-wall-${i}-or`)}</View>)}
                        <View className="mt-3"><NumberField testID={`sp-wall-${i}-length`} label={t('spWallLength')} suffix="m" placeholder="4" value={w.length} onChangeText={(v) => setWall(i, { length: v })} error={err(`wall${i}.length`)} /></View>
                        <Text className={label}>{t('spMaterial')}</Text>
                        <Chips label={t('spMaterial')} testIDPrefix={`sp-wall-${i}-mat`} value={w.material} onChange={(v) => setWall(i, { material: v, thickness: String(WALL_MATERIALS.find((x) => x.id === v)!.thicknesses[0].cm) })} options={WALL_MATERIALS.map((x) => ({ value: x.id, label: mat(x) }))} />
                        <Text className={label}>{t('spThickness')}</Text>
                        <Chips label={t('spThickness')} testIDPrefix={`sp-wall-${i}-th`} value={w.thickness} onChange={(v) => setWall(i, { thickness: v })} options={m.thicknesses.map((x) => ({ value: String(x.cm), label: x.label ?? `${x.cm} cm` }))} />
                        {err(`wall${i}.thickness`) ? <Text className="mt-1 text-sm text-red-600">{t('errInvalid')}</Text> : null}
                        <View className="mt-3"><SwitchRow testID={`sp-wall-${i}-plaster`} label={t('spPlaster')} value={w.plaster} onChange={(v) => setWall(i, { plaster: v })} /></View>
                        <Text className={label}>{t('spInsulation')}</Text>
                        {insulationChips(`sp-wall-${i}-ins`, w.insulationId, (v) => setWall(i, { insulationId: v }))}
                        {w.insulationId !== 'none' && <View className="mt-3"><NumberField testID={`sp-wall-${i}-inscm`} label={t('spInsulationCm')} suffix="cm" placeholder="5" value={w.insulationCm} onChangeText={(v) => setWall(i, { insulationCm: v })} error={err(`wall${i}.insulation`)} /></View>}
                        {w.faces === 'exterior' && <View className="mt-3"><SwitchRow testID={`sp-wall-${i}-sun`} label={t('spSunlit')} value={w.sunlit} onChange={(v) => setWall(i, { sunlit: v })} /></View>}
                      </View>
                    )}
                    {removeBtn(`sp-wall-${i}-remove`, () => upd({ walls: form.walls.filter((_, k) => k !== i) }))}
                  </View>
                )
              })}
              {form.walls.length < 8 && addBtn('sp-add-wall', t('spAddWall'), () => upd({ walls: [...form.walls, newWall()] }))}
            </View>
          )}

          {step === 4 && (
            <View testID="sp-step-4" className={card}>
              <Text className="mb-4 text-gray-500">{t('spRoofHint')}</Text>
              <Text className={label}>{t('spRoofAbove')}</Text>
              <Chips label={t('spRoofAbove')} testIDPrefix="sp-roof-above" value={form.roofAbove} onChange={(v) => upd({ roofAbove: v })}
                options={[{ value: 'exposed', label: t('spAboveExposed') }, { value: 'conditioned', label: t('spAboveConditioned') }, { value: 'buffer', label: t('spAboveBuffer') }]} />
              {form.roofAbove === 'exposed' && (
                <View>
                  <Text className={label}>{t('spRoofMaterial')}</Text>
                  <Chips label={t('spRoofMaterial')} testIDPrefix="sp-roof-mat" value={form.roofMaterial}
                    onChange={(v) => { const m = ROOF_MATERIALS.find((x) => x.id === v)!; upd({ roofMaterial: v, roofThickness: m.thicknesses.length ? String(m.thicknesses[0].cm) : '', roofFinish: m.finishes[0].id }) }}
                    options={ROOF_MATERIALS.map((x) => ({ value: x.id, label: mat(x) }))} />
                  {roofMat.note && <Text className="mt-2 text-xs text-gray-500">{roofMat.note[lang]}</Text>}
                  {roofMat.thicknesses.length > 0 && (
                    <View><Text className={label}>{t('spThickness')}</Text>
                      <Chips label={t('spThickness')} testIDPrefix="sp-roof-th" value={form.roofThickness} onChange={(v) => upd({ roofThickness: v })} options={roofMat.thicknesses.map((x) => ({ value: String(x.cm), label: x.label ?? `${x.cm} cm` }))} /></View>
                  )}
                  {roofMat.finishes.length > 1 && (
                    <View><Text className={label}>{t('spRoofFinish')}</Text>
                      <Chips label={t('spRoofFinish')} testIDPrefix="sp-roof-fin" value={form.roofFinish} onChange={(v) => upd({ roofFinish: v })} options={roofMat.finishes.map((x) => ({ value: x.id, label: mat(x) }))} /></View>
                  )}
                  {roofFinish.needsColor && (
                    <View><Text className={label}>{t('spColor')}</Text>
                      <Chips label={t('spColor')} testIDPrefix="sp-roof-color" value={form.roofColor} onChange={(v) => upd({ roofColor: v })} options={COLORS.map((c) => ({ value: c.id, label: mat(c) }))} /></View>
                  )}
                  <View className="mt-3"><SwitchRow testID="sp-roof-ceiling" label={t('spCeiling')} value={form.roofCeiling} onChange={(v) => upd({ roofCeiling: v })} /></View>
                  <Text className={label}>{t('spInsulation')}</Text>
                  {insulationChips('sp-roof-ins', form.roofInsulationId, (v) => upd({ roofInsulationId: v }))}
                  {form.roofInsulationId !== 'none' && <View className="mt-3"><NumberField testID="sp-roof-inscm" label={t('spInsulationCm')} suffix="cm" placeholder="5" value={form.roofInsulationCm} onChangeText={(v) => upd({ roofInsulationCm: v })} error={err('roof.insulation')} /></View>}
                </View>
              )}
              <Text className={`${label} mt-4`}>{t('spFloorBelow')}</Text>
              <Chips label={t('spFloorBelow')} testIDPrefix="sp-floor-below" value={form.floorBelow} onChange={(v) => upd({ floorBelow: v })}
                options={[{ value: 'ground', label: t('spBelowGround') }, { value: 'conditioned', label: t('spBelowConditioned') }, { value: 'buffer', label: t('spBelowBuffer') }]} />
              {form.floorBelow === 'ground' && (
                <View><Text className={label}>{t('spFloorCover')}</Text>
                  <Chips label={t('spFloorCover')} testIDPrefix="sp-floor-cover" value={form.floorCover} onChange={(v) => upd({ floorCover: v })} options={FLOOR_COVERS.map((x) => ({ value: x.id, label: mat(x) }))} /></View>
              )}
            </View>
          )}

          {step === 5 && (
            <View testID="sp-step-5" className={card}>
              <Text className="mb-4 text-gray-500">{t('spWindowsHint')}</Text>
              {form.windows.map((w, i) => (
                <View key={i} testID={`sp-window-${i}`} className={sub}>
                  <Text className="mb-2 text-lg font-bold text-gray-800">{t('spWindowN', { n: i + 1 })}</Text>
                  <Text className={label}>{t('spOrientation')}</Text>
                  {orient(w.orientation, (o) => setWin(i, { orientation: o }), `sp-window-${i}-or`)}
                  <View className="mt-3"><NumberField testID={`sp-window-${i}-w`} label={t('spWidth')} suffix="m" placeholder="1,2" value={w.width} onChangeText={(v) => setWin(i, { width: v })} error={err(`window${i}.width`)} /></View>
                  <NumberField testID={`sp-window-${i}-h`} label={t('spWinHeight')} suffix="m" placeholder="1" value={w.height} onChangeText={(v) => setWin(i, { height: v })} error={err(`window${i}.height`)} />
                  <Text className={label}>{t('spGlass')}</Text>
                  <Chips label={t('spGlass')} testIDPrefix={`sp-window-${i}-glass`} value={w.glass} onChange={(v) => setWin(i, { glass: v })} options={GLASSES.map((g) => ({ value: g.id, label: mat(g) }))} />
                  <Text className={label}>{t('spFrame')}</Text>
                  <Chips label={t('spFrame')} testIDPrefix={`sp-window-${i}-frame`} value={w.frame} onChange={(v) => setWin(i, { frame: v })} options={FRAMES.map((g) => ({ value: g.id, label: mat(g) }))} />
                  <View className="mt-3">
                    <SwitchRow testID={`sp-window-${i}-operable`} label={t('spOperable')} value={w.operable} onChange={(v) => setWin(i, { operable: v })} />
                    <SwitchRow testID={`sp-window-${i}-curtain`} label={t('spCurtain')} value={w.curtain} onChange={(v) => setWin(i, { curtain: v })} />
                    <SwitchRow testID={`sp-window-${i}-screen`} label={t('spScreen')} value={w.screen} onChange={(v) => setWin(i, { screen: v })} />
                  </View>
                  <CountStepper testID={`sp-window-${i}-count`} label={t('spCount')} value={w.count} min={1} max={20} onChange={(n) => setWin(i, { count: n })} />
                  {removeBtn(`sp-window-${i}-remove`, () => upd({ windows: form.windows.filter((_, k) => k !== i) }))}
                </View>
              ))}
              {addBtn('sp-add-window', t('spAddWindow'), () => upd({ windows: [...form.windows, newWindow()] }))}
            </View>
          )}

          {step === 6 && (
            <View testID="sp-step-6" className={card}>
              <Text className="mb-4 text-gray-500">{t('spDoorsHint')}</Text>
              {form.doors.map((d, i) => (
                <View key={i} testID={`sp-door-${i}`} className={sub}>
                  <Text className="mb-2 text-lg font-bold text-gray-800">{t('spDoorN', { n: i + 1 })}</Text>
                  <Text className={label}>{t('spFaces')}</Text>
                  <Chips label={t('spFaces')} testIDPrefix={`sp-door-${i}-faces`} value={d.faces} onChange={(v) => setDoor(i, { faces: v })} options={[{ value: 'exterior', label: t('spFacesExterior') }, { value: 'buffer', label: t('spFacesBuffer') }]} />
                  {d.faces === 'exterior' && (<View><Text className={label}>{t('spOrientation')}</Text>{orient(d.orientation, (o) => setDoor(i, { orientation: o }), `sp-door-${i}-or`)}</View>)}
                  <View className="mt-3"><NumberField testID={`sp-door-${i}-area`} label={t('spDoorArea')} suffix="m²" placeholder="1,8" value={d.area} onChangeText={(v) => setDoor(i, { area: v })} error={err(`door${i}.area`)} /></View>
                  {d.faces === 'exterior' && <SwitchRow testID={`sp-door-${i}-sun`} label={t('spSunlit')} value={d.sunlit} onChange={(v) => setDoor(i, { sunlit: v })} />}
                  {removeBtn(`sp-door-${i}-remove`, () => upd({ doors: form.doors.filter((_, k) => k !== i) }))}
                </View>
              ))}
              {addBtn('sp-add-door', t('spAddDoor'), () => upd({ doors: [...form.doors, newDoor()] }))}
            </View>
          )}

          {step === 7 && (
            <View testID="sp-step-7" className={card}>
              <CountStepper testID="sp-people" label={t('spPeopleTitle')} value={form.people} min={0} max={50} onChange={(n) => upd({ people: n })} />
              <Text className="mb-2 mt-3 font-semibold text-gray-700">{t('spEquipTitle')}</Text>
              <CountStepper testID="sp-laptop" label={t('spLaptop')} value={form.equip.laptop} onChange={(n) => upd({ equip: { ...form.equip, laptop: n } })} />
              <CountStepper testID="sp-tv" label={t('spTv')} value={form.equip.tv} onChange={(n) => upd({ equip: { ...form.equip, tv: n } })} />
              <CountStepper testID="sp-pc" label={t('spPc')} value={form.equip.pc} onChange={(n) => upd({ equip: { ...form.equip, pc: n } })} />
              <NumberField testID="sp-otherw" label={t('spOtherW')} suffix="W" placeholder="0" value={form.otherEquipW} onChangeText={(v) => upd({ otherEquipW: v })} error={err('otherW')} />
              <Text className="-mt-2 mb-4 text-xs text-gray-500">{t('spEquipNote')}</Text>
              <NumberField testID="sp-lighting" label={t('spLighting')} suffix="W" placeholder="0" value={form.lightingW} onChangeText={(v) => upd({ lightingW: v })} error={err('lighting')} />
              <SwitchRow testID="sp-kitchen" label={t('spKitchen')} value={form.kitchen} onChange={(v) => upd({ kitchen: v })} />
              <NumberField testID="sp-dogs" label={t('spDogs')} suffix="" placeholder="0" value={form.dogs} onChangeText={(v) => upd({ dogs: v })} error={err('dogs')} />
              {(Number(form.dogs.replace(',', '.')) || 0) > 0 && <NumberField testID="sp-dogkg" label={t('spDogKg')} suffix="kg" placeholder="10" value={form.dogKg} onChangeText={(v) => upd({ dogKg: v })} error={err('dogKg')} />}
              <NumberField testID="sp-cats" label={t('spCats')} suffix="" placeholder="0" value={form.cats} onChangeText={(v) => upd({ cats: v })} error={err('cats')} />
              {(Number(form.cats.replace(',', '.')) || 0) > 0 && <NumberField testID="sp-catkg" label={t('spCatKg')} suffix="kg" placeholder="4" value={form.catKg} onChangeText={(v) => upd({ catKg: v })} error={err('catKg')} />}
              <CountStepper testID="sp-plants" label={t('spPlants')} value={form.plants} onChange={(n) => upd({ plants: n })} />
            </View>
          )}

          {step === 8 && (
            <View testID="sp-step-8" className={card}>
              <Text className="mb-4 text-gray-500">{t('spAirHint')}</Text>
              <Chips label={t('spStep8')} testIDPrefix="sp-air" value={form.airtightness} onChange={(v) => upd({ airtightness: v })}
                options={(Object.keys(AIR_KEY) as Array<keyof typeof AIR_KEY>).map((k) => ({ value: k, label: t(AIR_KEY[k]) }))} />
            </View>
          )}

          {step === STEPS + 1 && out && <SpecificResultView result={out.result} city={out.city} db1C={out.db1C} elevM={out.elevM} summary={out.summary} onChange={editFrom} />}

        </View>
      </ScrollView>
      <View testID="sp-nav" className="w-full items-center border-t border-gray-200 bg-white px-5 py-3">
        <View className="w-full max-w-md">
          {Object.keys(errors).length > 0 && <Text testID="sp-errors" accessibilityRole="alert" className="mb-2 rounded-xl bg-red-50 p-3 text-red-700">{t('spFixErrors')}</Text>}
          {fatal ? <Text testID="sp-fatal" accessibilityRole="alert" className="mb-2 rounded-xl bg-red-50 p-4 text-red-700">{fatal}</Text> : null}
          <View className="flex-row gap-3">
            {step === STEPS + 1 ? (
              <>
                <Pressable testID="sp-edit" accessibilityRole="button" onPress={() => editFrom(1)} className={secondary}><Text className="text-center text-lg font-bold text-gray-700">{t('editData')}</Text></Pressable>
                <Pressable testID="sp-new" accessibilityRole="button" onPress={reset} className={primary}><Text className="text-center text-lg font-bold text-white">{t('newCalc')}</Text></Pressable>
              </>
            ) : (
              <>
                <Pressable testID="sp-back" accessibilityRole="button" onPress={goBack} className={secondary}><Text className="text-lg font-bold text-gray-700">{editing ? t('spCancelEdit') : t('back')}</Text></Pressable>
                <Pressable testID="sp-next" accessibilityRole="button" onPress={next} className={primary}><Text className="text-lg font-bold text-white">{editing ? t('spRecalc') : step === STEPS ? t('calculate') : t('next')}</Text></Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}
