// A small neural field, written from scratch: a multi-resolution grid of learned
// features feeding a tiny MLP, trained with Adam to map a pixel position to the
// two ink channels of a target image. No DOM in this file, so it runs in a worker.

const LEVELS = 5
const FEATS = 2
const BASE_NX = 8
const IN = LEVELS * FEATS
const HID = 24
export const CHANNELS = 2

const BETA1 = 0.9
const BETA2 = 0.99
const EPS = 1e-8

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Field {
  readonly w: number
  readonly h: number
  readonly paramCount: number
  step = 0

  private rand: () => number
  private nx: number[] = []
  private ny: number[] = []
  private off: number[] = []
  private gridEnd: number
  private oW1: number
  private oB1: number
  private oW2: number
  private oB2: number
  private oW3: number
  private oB3: number

  private p: Float32Array
  private g: Float32Array
  private m: Float32Array
  private v: Float32Array

  // Per-sample scratch
  private feat = new Float32Array(IN)
  private h1 = new Float32Array(HID)
  private h2 = new Float32Array(HID)
  private out = new Float32Array(CHANNELS)
  private d1 = new Float32Array(HID)
  private d2 = new Float32Array(HID)
  private dz = new Float32Array(CHANNELS)
  private idx = new Int32Array(LEVELS * 4)
  private wgt = new Float32Array(LEVELS * 4)

  constructor(w: number, h: number, seed = 1) {
    this.w = w
    this.h = h
    this.rand = mulberry32(seed)

    let offset = 0
    for (let l = 0; l < LEVELS; l++) {
      const nx = BASE_NX << l
      const ny = Math.max(2, Math.round((nx * h) / w))
      this.nx.push(nx)
      this.ny.push(ny)
      this.off.push(offset)
      offset += (nx + 1) * (ny + 1) * FEATS
    }
    this.gridEnd = offset
    this.oW1 = offset
    offset += HID * IN
    this.oB1 = offset
    offset += HID
    this.oW2 = offset
    offset += HID * HID
    this.oB2 = offset
    offset += HID
    this.oW3 = offset
    offset += CHANNELS * HID
    this.oB3 = offset
    offset += CHANNELS
    this.paramCount = offset

    this.p = new Float32Array(offset)
    this.g = new Float32Array(offset)
    this.m = new Float32Array(offset)
    this.v = new Float32Array(offset)
    this.reset()
  }

  /** Random weights: the picture starts as multi-scale noise. */
  reset() {
    const { p, rand } = this
    for (let i = 0; i < this.gridEnd; i++) p[i] = (rand() * 2 - 1) * 0.9
    const init = (from: number, count: number, fanIn: number) => {
      const s = Math.sqrt(6 / fanIn)
      for (let i = 0; i < count; i++) p[from + i] = (rand() * 2 - 1) * s
    }
    init(this.oW1, HID * IN, IN)
    init(this.oW2, HID * HID, HID)
    init(this.oW3, CHANNELS * HID, HID / 6)
    p.fill(0, this.oB1, this.oB1 + HID)
    p.fill(0, this.oB2, this.oB2 + HID)
    // Start mostly dark, so the first frames are sparse static, not a grey slab.
    p.fill(-2.5, this.oB3, this.oB3 + CHANNELS)
    this.m.fill(0)
    this.v.fill(0)
    this.step = 0
  }

  private forward(u: number, v: number) {
    const { p, feat, h1, h2, out, idx, wgt } = this
    for (let l = 0; l < LEVELS; l++) {
      const nx = this.nx[l]
      const ny = this.ny[l]
      const fx = u * nx
      const fy = v * ny
      let x0 = fx | 0
      let y0 = fy | 0
      if (x0 > nx - 1) x0 = nx - 1
      if (y0 > ny - 1) y0 = ny - 1
      const tx = fx - x0
      const ty = fy - y0
      const row = nx + 1
      const base = this.off[l]
      const i00 = base + (y0 * row + x0) * FEATS
      const i10 = i00 + FEATS
      const i01 = i00 + row * FEATS
      const i11 = i01 + FEATS
      const w00 = (1 - tx) * (1 - ty)
      const w10 = tx * (1 - ty)
      const w01 = (1 - tx) * ty
      const w11 = tx * ty
      const k = l * 4
      idx[k] = i00
      idx[k + 1] = i10
      idx[k + 2] = i01
      idx[k + 3] = i11
      wgt[k] = w00
      wgt[k + 1] = w10
      wgt[k + 2] = w01
      wgt[k + 3] = w11
      for (let f = 0; f < FEATS; f++) {
        feat[l * FEATS + f] = w00 * p[i00 + f] + w10 * p[i10 + f] + w01 * p[i01 + f] + w11 * p[i11 + f]
      }
    }
    for (let j = 0; j < HID; j++) {
      let s = p[this.oB1 + j]
      const r = this.oW1 + j * IN
      for (let i = 0; i < IN; i++) s += p[r + i] * feat[i]
      h1[j] = s > 0 ? s : 0
    }
    for (let j = 0; j < HID; j++) {
      let s = p[this.oB2 + j]
      const r = this.oW2 + j * HID
      for (let i = 0; i < HID; i++) s += p[r + i] * h1[i]
      h2[j] = s > 0 ? s : 0
    }
    for (let c = 0; c < CHANNELS; c++) {
      let s = p[this.oB3 + c]
      const r = this.oW3 + c * HID
      for (let i = 0; i < HID; i++) s += p[r + i] * h2[i]
      out[c] = 1 / (1 + Math.exp(-s))
    }
  }

  /** One Adam step on a random batch of pixels. Returns the mean cross-entropy. */
  train(target: Uint8Array, batch: number, lr: number): number {
    const { p, g, m, v, feat, h1, h2, out, d1, d2, dz, idx, wgt, w, h, rand } = this
    g.fill(0)
    let loss = 0
    const inv = 1 / batch
    const pixels = w * h

    for (let n = 0; n < batch; n++) {
      const pix = (rand() * pixels) | 0
      const x = pix % w
      const y = (pix / w) | 0
      this.forward((x + 0.5) / w, (y + 0.5) / h)

      for (let c = 0; c < CHANNELS; c++) {
        const t = target[pix * CHANNELS + c] / 255
        const o = out[c]
        loss -= t * Math.log(o + 1e-7) + (1 - t) * Math.log(1 - o + 1e-7)
        dz[c] = (o - t) * inv
      }

      d2.fill(0)
      for (let c = 0; c < CHANNELS; c++) {
        const d = dz[c]
        g[this.oB3 + c] += d
        const r = this.oW3 + c * HID
        for (let i = 0; i < HID; i++) {
          g[r + i] += d * h2[i]
          d2[i] += d * p[r + i]
        }
      }
      d1.fill(0)
      for (let j = 0; j < HID; j++) {
        if (h2[j] <= 0) continue
        const d = d2[j]
        g[this.oB2 + j] += d
        const r = this.oW2 + j * HID
        for (let i = 0; i < HID; i++) {
          g[r + i] += d * h1[i]
          d1[i] += d * p[r + i]
        }
      }
      for (let l = 0; l < LEVELS; l++) {
        for (let f = 0; f < FEATS; f++) {
          const i = l * FEATS + f
          let df = 0
          for (let j = 0; j < HID; j++) {
            if (h1[j] > 0) df += d1[j] * p[this.oW1 + j * IN + i]
          }
          const k = l * 4
          g[idx[k] + f] += wgt[k] * df
          g[idx[k + 1] + f] += wgt[k + 1] * df
          g[idx[k + 2] + f] += wgt[k + 2] * df
          g[idx[k + 3] + f] += wgt[k + 3] * df
        }
      }
      for (let j = 0; j < HID; j++) {
        if (h1[j] <= 0) continue
        const d = d1[j]
        g[this.oB1 + j] += d
        const r = this.oW1 + j * IN
        for (let i = 0; i < IN; i++) g[r + i] += d * feat[i]
      }
    }

    this.step++
    const c1 = 1 - Math.pow(BETA1, this.step)
    const c2 = 1 - Math.pow(BETA2, this.step)
    const a = (lr * Math.sqrt(c2)) / c1
    for (let i = 0; i < p.length; i++) {
      const gi = g[i]
      m[i] = BETA1 * m[i] + (1 - BETA1) * gi
      v[i] = BETA2 * v[i] + (1 - BETA2) * gi * gi
      p[i] -= (a * m[i]) / (Math.sqrt(v[i]) + EPS)
    }
    return (loss * inv) / CHANNELS
  }

  /** Evaluate every pixel. Writes three bytes per pixel: channel 0, channel 1, and ink that should not be there. */
  render(target: Uint8Array, dst: Uint8ClampedArray) {
    const { w, h, out } = this
    let o = 0
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / h
      for (let x = 0; x < w; x++) {
        this.forward((x + 0.5) / w, v)
        const t = (y * w + x) * CHANNELS
        const a = out[0] * 255
        const b = out[1] * 255
        dst[o++] = a
        dst[o++] = b
        dst[o++] = Math.max(0, a - target[t]) + Math.max(0, b - target[t + 1])
      }
    }
  }

  /** Scramble the learned features around a point, so the network has to relearn them. */
  perturb(u: number, v: number, radius: number, amount: number) {
    const { p, rand } = this
    const aspect = this.w / this.h
    for (let l = 0; l < LEVELS; l++) {
      const nx = this.nx[l]
      const ny = this.ny[l]
      const row = nx + 1
      const x0 = Math.max(0, Math.floor((u - radius) * nx))
      const x1 = Math.min(nx, Math.ceil((u + radius) * nx))
      const y0 = Math.max(0, Math.floor((v - radius * aspect) * ny))
      const y1 = Math.min(ny, Math.ceil((v + radius * aspect) * ny))
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x / nx - u
          const dy = (y / ny - v) / aspect
          const d = Math.sqrt(dx * dx + dy * dy) / radius
          if (d >= 1) continue
          const k = this.off[l] + (y * row + x) * FEATS
          const s = amount * (1 - d)
          for (let f = 0; f < FEATS; f++) {
            p[k + f] += (rand() * 2 - 1) * s
            this.m[k + f] = 0
          }
        }
      }
    }
  }
}
