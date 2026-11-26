import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { FromWorker, ToWorker } from '../neural/field.worker'

const W = 240
const H = 104
const LINES = ['MAX', 'KENDALL'] as const

function themeRgb(name: string, fallback: [number, number, number]): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name)
  const parts = raw.split(',').map((n) => Number(n.trim()))
  return parts.length === 3 && parts.every((n) => Number.isFinite(n)) ? [parts[0], parts[1], parts[2]] : fallback
}

/** Push faint ink to nothing and strong ink to solid, so edges read as edges. */
function contrast(x: number) {
  const t = Math.min(1, Math.max(0, (x - 0.2) / 0.6))
  return t * t * (3 - 2 * t)
}

/** Rasterise the two lines of the name into one byte per line per pixel. */
async function drawTarget(centred: boolean): Promise<Uint8Array> {
  const family = '"Chakra Petch", ui-sans-serif, sans-serif'
  try {
    await document.fonts.load(`700 40px ${family}`)
  } catch {
    // Falls back to the system font.
  }
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('no 2d context')

  const pad = 4
  ctx.font = `700 100px ${family}`
  const widest = Math.max(...LINES.map((line) => ctx.measureText(line).width))
  const metrics = ctx.measureText('M')
  const capHeight = metrics.actualBoundingBoxAscent / 100
  const gap = 0.24
  const size = Math.min(((W - pad * 2) / widest) * 100, (H - pad * 2) / (capHeight * 2 + gap))
  ctx.font = `700 ${size}px ${family}`
  ctx.textBaseline = 'alphabetic'
  const blockHeight = size * (capHeight * 2 + gap)
  const top = (H - blockHeight) / 2

  const target = new Uint8Array(W * H * 2)
  LINES.forEach((line, c) => {
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#fff'
    const width = ctx.measureText(line).width
    const x = centred ? (W - width) / 2 : pad
    const y = top + size * capHeight * (c + 1) + size * gap * c
    ctx.fillText(line, x, y)
    const data = ctx.getImageData(0, 0, W, H).data
    for (let i = 0; i < W * H; i++) target[i * 2 + c] = data[i * 4 + 3]
  })
  return target
}

function NeuralName() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stepRef = useRef<HTMLSpanElement>(null)
  const lossRef = useRef<HTMLSpanElement>(null)
  const paramsRef = useRef<HTMLSpanElement>(null)
  const workerRef = useRef<Worker | null>(null)
  const [failed, setFailed] = useState(() => typeof Worker === 'undefined')
  const [live, setLive] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let cancelled = false
    const cream = themeRgb('--theme-cream-rgb', [232, 240, 248])
    const hot = themeRgb('--theme-hot-rgb', [255, 140, 154])
    const electric = themeRgb('--theme-electric-rgb', [94, 179, 245])
    const image = ctx.createImageData(W, H)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const centred = !window.matchMedia('(min-width: 1024px)').matches

    const worker = new Worker(new URL('../neural/field.worker.ts', import.meta.url), { type: 'module' })
    workerRef.current = worker
    const send = (msg: ToWorker) => worker.postMessage(msg)

    worker.onerror = () => setFailed(true)
    worker.onmessage = (e: MessageEvent<FromWorker>) => {
      const { pixels, step, loss, params } = e.data
      const out = image.data
      for (let i = 0, o = 0; i < pixels.length; i += 3, o += 4) {
        const a = contrast(pixels[i] / 255)
        const b = contrast(pixels[i + 1] / 255)
        const wrong = (a + b > 0 ? 1 : 0) * Math.min(1, pixels[i + 2] / 255)
        const ink = a + b
        const norm = ink > 1 ? 1 / ink : 1
        const keep = 1 - wrong
        for (let k = 0; k < 3; k++) {
          const base = ink > 0 ? ((cream[k] * a + hot[k] * b) * norm) / Math.min(1, ink) : 0
          out[o + k] = base * keep + electric[k] * wrong
        }
        out[o + 3] = Math.min(1, ink) * 255
      }
      ctx.putImageData(image, 0, 0)
      if (stepRef.current) stepRef.current.textContent = String(step).padStart(4, '0')
      if (lossRef.current) lossRef.current.textContent = loss.toFixed(3)
      if (paramsRef.current) paramsRef.current.textContent = params.toLocaleString('en-GB')
      setLive(true)
    }

    drawTarget(centred)
      .then((target) => {
        if (!cancelled) send({ type: 'init', w: W, h: H, target, instant: reduceMotion })
      })
      .catch(() => setFailed(true))

    // Only train while the name is on screen and the tab is visible.
    let onScreen = true
    const syncPause = () => send({ type: 'pause', paused: !onScreen || document.hidden })
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      syncPause()
    })
    observer.observe(canvas)
    document.addEventListener('visibilitychange', syncPause)

    let pending: { u: number; v: number } | null = null
    let raf = 0
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pending = { u: (e.clientX - rect.left) / rect.width, v: (e.clientY - rect.top) / rect.height }
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        if (pending) send({ type: 'poke', ...pending })
        pending = null
      })
    }
    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerdown', onPointer)

    return () => {
      cancelled = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPause)
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerdown', onPointer)
      if (raf) cancelAnimationFrame(raf)
      worker.terminate()
      workerRef.current = null
    }
  }, [])

  if (failed) {
    return (
      <h1 className="font-display font-bold text-5xl sm:text-6xl md:text-7xl lg:text-[4.5rem] xl:text-[5.25rem] leading-[0.92] tracking-tight uppercase glitch-text">
        <span className="text-cream">Max</span>
        <br />
        <span className="text-hot">Kendall</span>
      </h1>
    )
  }

  return (
    <div className="max-w-xl mx-auto lg:mx-0">
      <h1 className="sr-only">Max Kendall</h1>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        aria-hidden
        className="block w-full h-auto cursor-crosshair select-none"
        style={{ aspectRatio: `${W} / ${H}`, imageRendering: 'pixelated', touchAction: 'pan-y' }}
      />
      <div
        className={`mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 font-display text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-cream/45 transition-opacity duration-500 ${
          live ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span>
          Step <span ref={stepRef} className="text-electric tabular-nums">0000</span>
        </span>
        <span>
          Loss <span ref={lossRef} className="text-electric tabular-nums">0.000</span>
        </span>
        <span>
          <span ref={paramsRef} className="text-electric tabular-nums">0</span> weights
        </span>
        <button
          type="button"
          onClick={() => workerRef.current?.postMessage({ type: 'reset' } satisfies ToWorker)}
          className="inline-flex items-center gap-1.5 uppercase tracking-[0.2em] text-cream/70 border-2 border-cream/25 px-2.5 py-1 hover:border-electric hover:text-electric transition-colors"
        >
          <RotateCcw size={12} strokeWidth={2.5} />
          Retrain
        </button>
      </div>
      <p className="mt-2 text-center lg:text-left text-xs sm:text-sm font-medium text-cream/60">
        A neural network is learning to draw this name in your browser, from random weights. Drag across it to break
        what it has learned.
      </p>
    </div>
  )
}

export default NeuralName
