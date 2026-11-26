/// <reference lib="webworker" />
import { Field } from './field'

export type ToWorker =
  | { type: 'init'; w: number; h: number; target: Uint8Array; instant: boolean }
  | { type: 'poke'; u: number; v: number }
  | { type: 'reset' }
  | { type: 'pause'; paused: boolean }

export type FromWorker = {
  type: 'frame'
  pixels: Uint8ClampedArray
  step: number
  loss: number
  params: number
}

const BATCH = 1024
const LR = 0.01
const FRAME_MS = 33
const IDLE_MS = 250
const SETTLED_STEP = 450
const POKE_BURST_MS = 2500

let field: Field | null = null
let target: Uint8Array | null = null
let paused = false
let instant = false
let loss = 1
let lastPoke = -Infinity
let timer: ReturnType<typeof setTimeout> | undefined

function post() {
  if (!field || !target) return
  const pixels = new Uint8ClampedArray(field.w * field.h * 3)
  field.render(target, pixels)
  const msg: FromWorker = { type: 'frame', pixels, step: field.step, loss, params: field.paramCount }
  self.postMessage(msg, [pixels.buffer])
}

function trainSteps(n: number) {
  if (!field || !target) return
  for (let i = 0; i < n; i++) {
    const l = field.train(target, BATCH, LR)
    loss = field.step === 1 ? l : loss * 0.9 + l * 0.1
  }
}

function tick() {
  timer = undefined
  if (!field || paused) return
  const started = performance.now()
  const settled = field.step >= SETTLED_STEP && started - lastPoke > POKE_BURST_MS
  // Slow at first so the early chaos is visible, then faster to finish.
  trainSteps(settled ? 1 : field.step < 90 ? 1 : 3)
  post()
  const wait = (settled ? IDLE_MS : FRAME_MS) - (performance.now() - started)
  timer = setTimeout(tick, Math.max(0, wait))
}

function schedule() {
  if (timer === undefined && !paused) timer = setTimeout(tick, 0)
}

self.onmessage = (e: MessageEvent<ToWorker>) => {
  const msg = e.data
  if (msg.type === 'init') {
    field = new Field(msg.w, msg.h, (Math.random() * 2 ** 31) | 0)
    target = msg.target
    instant = msg.instant
    loss = 1
    if (instant) {
      // Reduced motion: learn out of sight and show only the result.
      trainSteps(400)
      post()
      return
    }
    post()
    schedule()
  } else if (msg.type === 'poke') {
    if (!field || instant) return
    field.perturb(msg.u, msg.v, 0.09, 4)
    lastPoke = performance.now()
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    schedule()
  } else if (msg.type === 'reset') {
    if (!field) return
    field.reset()
    loss = 1
    if (instant) {
      trainSteps(400)
      post()
      return
    }
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
    schedule()
  } else if (msg.type === 'pause') {
    paused = msg.paused
    if (paused && timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    } else if (!instant) {
      schedule()
    }
  }
}
