import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { exercises as ruExercises, mistakes as ruMistakes, muscles as ruMuscles } from '../src/i18n/ru'
import { exercises as ukExercises, mistakes as ukMistakes, muscles as ukMuscles } from '../src/i18n/uk'

interface CatalogExercise {
  id: string
  muscles: { name: string }[]
  mistakes: { label: string }[]
}

const catalog: CatalogExercise[] = JSON.parse(readFileSync(new URL('../../data/catalog.json', import.meta.url), 'utf8'))

describe.each([
  ['ru', ruExercises, ruMuscles, ruMistakes],
  ['uk', ukExercises, ukMuscles, ukMistakes],
])('%s translations', (_, exercises, muscles, mistakeLabels) => {
  it('cover every exercise, muscle and mistake label with no extras', () => {
    const ids = catalog.map((e) => e.id)
    const muscleNames = [...new Set(catalog.flatMap((e) => e.muscles.map((m) => m.name)))]
    const labels = [...new Set(catalog.flatMap((e) => e.mistakes.map((m) => m.label)))]

    expect(Object.keys(exercises).sort()).toEqual([...ids].sort())
    expect(Object.keys(muscles).sort()).toEqual([...muscleNames].sort())
    expect(Object.keys(mistakeLabels).sort()).toEqual([...labels].sort())
    expect([...Object.values(exercises), ...Object.values(muscles), ...Object.values(mistakeLabels)].every((s) => s.trim())).toBe(true)
  })
})
