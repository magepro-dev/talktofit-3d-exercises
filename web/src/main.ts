import { ExercisePlayer, type Mistake, type Sex } from './player'
import { getI18n, initialLanguage, languages, saveLanguage, type I18n, type Language } from './i18n'

interface Exercise {
  id: string
  name: string
  fps: number
  frames: number
  /** In the order of the clip. The hardest working muscle has a share of 1. */
  muscles: { name: string; share: number }[]
  mistakes: (Mistake & { label: string })[]
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const time = $<HTMLInputElement>('time')
const search = $<HTMLInputElement>('search')
const filter = $<HTMLSelectElement>('muscle')
const message = $('message')
const languagePicker = $<HTMLSelectElement>('language')
const speed = $<HTMLSelectElement>('speed')
const heading = document.querySelector<HTMLElement>('#library h1')!
const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')

let lang: Language = initialLanguage()
let t: I18n = getI18n(lang)
let exercises: Exercise[] = []
let shown: Exercise[] = []
let current: Exercise | undefined
let sex: Sex = 'male'
let muscle = 0
let mistake: Mistake | null = null
let wrong = false

const player = new ExercisePlayer($<HTMLCanvasElement>('stage'), {
  data: import.meta.env.BASE_URL,
  onFrame(frame) {
    time.value = String(frame)
    time.style.setProperty('--at', `${(100 * frame) / Math.max(1, player.frames - 1)}%`)
    $('frame').textContent = `${frame + 1} / ${player.frames}`
  },
  onMuscle: (hit) => pickMuscle(hit === muscle ? 0 : hit),
})

function say(text: string) {
  message.textContent = text
  message.hidden = !text
}

function chip(text: string, onclick: () => void) {
  const button = document.createElement('button')
  button.textContent = text
  button.onclick = onclick
  return button
}

function pickMuscle(index: number) {
  muscle = index
  player.select(index)
  press()
}

/** Shows a mistake, or the good form at the same place. Without a mistake the whole body is shown. */
function show(next: Mistake | null, bad: boolean) {
  mistake = next
  wrong = Boolean(next) && bad
  player.compare(mistake, wrong)
  press()
}

function press() {
  ;[...$('muscles').children].forEach((b, i) => b.setAttribute('aria-pressed', String(muscle === i + 1)))
  ;[...$('mistakes').children].forEach((b, i) => {
    b.setAttribute('aria-pressed', String(mistake?.id === current!.mistakes[i].id))
    b.classList.toggle('good', !wrong)
  })
  for (const b of document.querySelectorAll<HTMLElement>('[data-form]')) {
    b.setAttribute('aria-pressed', String((b.dataset.form === 'wrong') === wrong))
  }
  for (const b of document.querySelectorAll<HTMLElement>('[data-sex]')) {
    b.setAttribute('aria-pressed', String(b.dataset.sex === sex))
  }
  $('play').textContent = player.playing ? t.pause : t.play
}

function applyLanguage() {
  document.documentElement.lang = t.lang
  description?.setAttribute('content', t.description)
  heading.textContent = t.title
  languagePicker.setAttribute('aria-label', t.language)
  search.placeholder = t.search
  search.setAttribute('aria-label', t.searchExercises)
  filter.setAttribute('aria-label', t.muscle)
  $('stage').setAttribute('aria-label', t.stage)
  $('muscles').setAttribute('aria-label', t.workingMuscles)
  $('sex').setAttribute('aria-label', t.body)
  for (const b of document.querySelectorAll<HTMLElement>('[data-sex]')) {
    b.textContent = b.dataset.sex === 'female' ? t.female : t.male
  }
  $('form').setAttribute('aria-label', t.form)
  for (const b of document.querySelectorAll<HTMLElement>('[data-form]')) {
    b.textContent = b.dataset.form === 'wrong' ? t.wrongForm : t.correctForm
  }
  $('mistakes').setAttribute('aria-label', t.commonMistakes)
  $('previous').setAttribute('aria-label', t.previousExercise)
  $('next').setAttribute('aria-label', t.nextExercise)
  time.setAttribute('aria-label', t.frame)
  speed.setAttribute('aria-label', t.speed)
  document.title = current ? `${t.exerciseName(current.id, current.name)} · ${t.titleSuffix}` : t.titleSuffix
}

function buildMuscles() {
  const names = [...new Set(exercises.flatMap((e) => e.muscles.map((m) => m.name)))].sort((a, b) =>
    t.muscleName(a).localeCompare(t.muscleName(b), t.lang),
  )
  const selected = filter.value
  filter.replaceChildren(new Option(t.allMuscles, ''), ...names.map((name) => new Option(t.muscleName(name), name)))
  filter.value = selected
}

function renderCurrent() {
  if (!current) return
  const name = t.exerciseName(current.id, current.name)
  document.title = `${name} · ${t.titleSuffix}`
  $('name').textContent = name
  $('muscles').replaceChildren(
    ...current.muscles.map((m, i) => chip(t.muscleName(m.name), () => pickMuscle(muscle === i + 1 ? 0 : i + 1))),
  )
  $('mistakes').replaceChildren(
    ...current.mistakes.map((m) => chip(t.mistakeLabel(m.label), () => (mistake?.id === m.id && wrong ? show(null, false) : show(m, true)))),
  )
  press()
}

function changeLanguage(next: Language) {
  lang = next
  t = getI18n(lang)
  saveLanguage(lang)
  applyLanguage()
  buildMuscles()
  renderCurrent()
  list()
}

async function open() {
  const [id, body] = location.hash.slice(1).split('/')
  const next = exercises.find((e) => e.id === id) ?? exercises[0]
  sex = body === 'female' ? 'female' : 'male'
  current = next
  muscle = 0
  mistake = null
  wrong = false
  $('forms').hidden = !next.mistakes.length
  renderCurrent()
  time.max = String(next.frames - 1)
  mark()
  press()
  say('')
  try {
    await player.load(next.id, sex, next.muscles.map((m) => m.share))
  } catch (error) {
    if (current !== next || (error instanceof DOMException && error.name === 'AbortError')) return
    console.error(error)
    say(t.loadError)
  }
}

function go(id: string) {
  location.hash = `${id}/${sex}`
}

function mark() {
  $('list').querySelector('[aria-current]')?.removeAttribute('aria-current')
  const link = $('list').querySelector(`[data-id="${current?.id}"]`)
  link?.setAttribute('aria-current', 'true')
  link?.scrollIntoView({ block: 'nearest' })
}

function list() {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  shown = exercises.filter(
    (e) =>
      words.every((w) =>
        [t.exerciseName(e.id, e.name), e.name].some((name) => name.toLowerCase().includes(w)),
      ) &&
      (!filter.value || e.muscles.some((m) => m.name === filter.value)),
  )
  $('count').textContent = t.count(shown.length)
  $('list').replaceChildren(
    ...shown.map((e) => {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = `#${e.id}/${sex}`
      link.dataset.id = e.id
      link.textContent = t.exerciseName(e.id, e.name)
      link.onclick = (event) => {
        if (event.metaKey || event.ctrlKey) return
        event.preventDefault()
        go(e.id)
      }
      item.append(link)
      return item
    }),
  )
  mark()
}

function step(by: number) {
  if (!shown.length) return
  const at = shown.findIndex((e) => e.id === current?.id)
  go(shown[at < 0 ? 0 : (at + by + shown.length) % shown.length].id)
}

function toggle() {
  if (player.playing) player.pause()
  else player.play()
  press()
}

languagePicker.replaceChildren(...languages.map((item) => new Option(item.label, item.code)))
languagePicker.value = lang
languagePicker.onchange = () => changeLanguage(languagePicker.value as Language)
$('previous').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('play').onclick = toggle
time.oninput = () => {
  player.pause()
  player.seek(Number(time.value))
  press()
}
speed.onchange = (e) => (player.speed = Number((e.target as HTMLSelectElement).value))
search.oninput = filter.onchange = list
for (const b of document.querySelectorAll<HTMLElement>('[data-sex]')) {
  b.onclick = () => (location.hash = `${current?.id}/${b.dataset.sex}`)
}
for (const b of document.querySelectorAll<HTMLElement>('[data-form]')) {
  // A second click on the good form goes back to the whole body.
  b.onclick = () => (b.dataset.form === 'wrong' ? show(mistake ?? current!.mistakes[0], true) : show(wrong ? mistake : null, false))
}
addEventListener('hashchange', open)
addEventListener('keydown', (e) => {
  if (e.target !== document.body) return
  if (e.key === ' ') {
    e.preventDefault()
    toggle()
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    player.pause()
    player.seek(player.frame + (e.key === 'ArrowLeft' ? -1 : 1))
    press()
  }
})

applyLanguage()

fetch(`${import.meta.env.BASE_URL}catalog.json`)
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
  .then((all: Exercise[]) => {
    exercises = all
    buildMuscles()
    list()
    return open()
  })
  .catch((error) => {
    console.error(error)
    say(t.listError)
  })
