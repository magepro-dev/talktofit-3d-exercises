import { exercises as ruExercises, mistakes as ruMistakes, muscles as ruMuscles } from './i18n/ru'
import { exercises as ukExercises, mistakes as ukMistakes, muscles as ukMuscles } from './i18n/uk'

export type Language = 'en' | 'ru' | 'uk'

export const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
]

const STORAGE_KEY = 'talktofit-language'

interface Strings {
  title: string
  description: string
  language: string
  search: string
  searchExercises: string
  allMuscles: string
  muscle: string
  count: (n: number) => string
  stage: string
  workingMuscles: string
  body: string
  male: string
  female: string
  form: string
  correctForm: string
  wrongForm: string
  commonMistakes: string
  previousExercise: string
  nextExercise: string
  pause: string
  play: string
  frame: string
  speed: string
  loadError: string
  listError: string
  titleSuffix: string
}

function russianCount(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  const word =
    mod10 === 1 && mod100 !== 11
      ? 'упражнение'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'упражнения'
        : 'упражнений'
  return `${n} ${word}`
}

function ukrainianCount(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  const word =
    mod10 === 1 && mod100 !== 11
      ? 'вправа'
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? 'вправи'
        : 'вправ'
  return `${n} ${word}`
}

const strings: Record<Language, Strings> = {
  en: {
    title: '3D Exercises',
    description: '680 exercises in 3D. Turn the body, slow it down, and see the common mistakes.',
    language: 'Language',
    search: 'Search',
    searchExercises: 'Search exercises',
    allMuscles: 'All muscles',
    muscle: 'Muscle',
    count: (n) => (n === 1 ? '1 exercise' : `${n} exercises`),
    stage: '3D exercise. Drag to turn, scroll to zoom.',
    workingMuscles: 'Working muscles',
    body: 'Body',
    male: 'Male',
    female: 'Female',
    form: 'Form',
    correctForm: 'Correct form',
    wrongForm: 'Wrong form',
    commonMistakes: 'Common mistakes',
    previousExercise: 'Previous exercise',
    nextExercise: 'Next exercise',
    pause: 'Pause',
    play: 'Play',
    frame: 'Frame',
    speed: 'Speed',
    loadError: 'This exercise could not be loaded. Check your connection and try again.',
    listError: 'The exercise list could not be loaded.',
    titleSuffix: 'TalktoFit 3D Exercises',
  },
  ru: {
    title: '3D упражнения',
    description: '680 упражнений в 3D. Поворачивайте тело, замедляйте движение и смотрите на частые ошибки.',
    language: 'Язык',
    search: 'Поиск',
    searchExercises: 'Поиск упражнений',
    allMuscles: 'Все мышцы',
    muscle: 'Мышца',
    count: russianCount,
    stage: '3D-упражнение. Потяните, чтобы повернуть, прокрутите, чтобы приблизить.',
    workingMuscles: 'Работающие мышцы',
    body: 'Тело',
    male: 'Мужское',
    female: 'Женское',
    form: 'Техника',
    correctForm: 'Правильная техника',
    wrongForm: 'Неправильная техника',
    commonMistakes: 'Частые ошибки',
    previousExercise: 'Предыдущее упражнение',
    nextExercise: 'Следующее упражнение',
    pause: 'Пауза',
    play: 'Продолжить',
    frame: 'Кадр',
    speed: 'Скорость',
    loadError: 'Не удалось загрузить упражнение. Проверьте соединение и попробуйте ещё раз.',
    listError: 'Не удалось загрузить список упражнений.',
    titleSuffix: 'TalktoFit 3D упражнения',
  },
  uk: {
    title: '3D вправи',
    description: '680 вправ у 3D. Повертайте тіло, сповільнюйте рух і дивіться на часті помилки.',
    language: 'Мова',
    search: 'Пошук',
    searchExercises: 'Пошук вправ',
    allMuscles: 'Усі м’язи',
    muscle: 'М’яз',
    count: ukrainianCount,
    stage: '3D-вправа. Потягніть, щоб повернути, прокрутіть, щоб наблизити.',
    workingMuscles: 'Задіяні м’язи',
    body: 'Тіло',
    male: 'Чоловіче',
    female: 'Жіноче',
    form: 'Техніка',
    correctForm: 'Правильна техніка',
    wrongForm: 'Неправильна техніка',
    commonMistakes: 'Часті помилки',
    previousExercise: 'Попередня вправа',
    nextExercise: 'Наступна вправа',
    pause: 'Пауза',
    play: 'Продовжити',
    frame: 'Кадр',
    speed: 'Швидкість',
    loadError: 'Не вдалося завантажити вправу. Перевірте з’єднання та спробуйте ще раз.',
    listError: 'Не вдалося завантажити список вправ.',
    titleSuffix: 'TalktoFit 3D вправи',
  },
}

const catalogs: Record<Language, { muscles: Record<string, string>; mistakes: Record<string, string>; exercises: Record<string, string> } | undefined> = {
  en: undefined,
  ru: { muscles: ruMuscles, mistakes: ruMistakes, exercises: ruExercises },
  uk: { muscles: ukMuscles, mistakes: ukMistakes, exercises: ukExercises },
}

export type I18n = Strings & {
  lang: Language
  exerciseName: (id: string, name: string) => string
  muscleName: (name: string) => string
  mistakeLabel: (label: string) => string
}

export function getI18n(lang: Language): I18n {
  const catalog = catalogs[lang]
  return {
    ...strings[lang],
    lang,
    exerciseName: (id, name) => catalog?.exercises[id] ?? name,
    muscleName: (name) => catalog?.muscles[name] ?? name,
    mistakeLabel: (label) => catalog?.mistakes[label] ?? label,
  }
}

function isLanguage(value: string | null): value is Language {
  return value === 'en' || value === 'ru' || value === 'uk'
}

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLanguage(saved)) return saved
  } catch {
    // Storage can be unavailable in private or embedded contexts.
  }
  const browser = typeof navigator === 'undefined' ? 'en' : navigator.language.toLowerCase()
  if (browser.startsWith('ru')) return 'ru'
  if (browser.startsWith('uk')) return 'uk'
  return 'en'
}

export function saveLanguage(lang: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // The choice still applies for the current visit.
  }
}
