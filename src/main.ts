import './style.css'
import * as tf from '@tensorflow/tfjs'
import * as handpose from '@tensorflow-models/handpose'

type Rgba = [number, number, number, number]

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('Missing #app')

app.innerHTML = `
  <header class="topbar">
    <div class="title">
      <div class="appname">GestureDraw</div>
      <div class="subtitle">Webcam hand drawing (WebGL + TensorFlow.js)</div>
    </div>

    <div class="controls">
      <label class="field">
        <span>Brush</span>
        <input id="brush" type="range" min="2" max="40" step="1" value="10" />
      </label>

      <label class="field">
        <span>Color</span>
        <input id="color" type="color" value="#22c55e" />
      </label>

      <label class="field toggle">
        <input id="showVideo" type="checkbox" checked />
        <span>Show video</span>
      </label>

      <button id="clear" class="btn" type="button">Clear</button>
      <button id="pause" class="btn secondary" type="button">Pause</button>
    </div>
  </header>

  <main class="main">
    <section class="stage">
      <div class="stack">
        <video id="video" class="video" playsinline muted></video>
        <canvas id="gl" class="gl"></canvas>
        <canvas id="overlay" class="overlay"></canvas>
      </div>
      <div class="hint">
        <div><b>Draw:</b> pinch (thumb + index) and move your index finger.</div>
        <div><b>Lift pen:</b> release the pinch.</div>
      </div>
      <div id="status" class="status">Initializing…</div>
    </section>
  </main>
`

const video = document.querySelector<HTMLVideoElement>('#video')!
const canvas = document.querySelector<HTMLCanvasElement>('#gl')!
const overlay = document.querySelector<HTMLCanvasElement>('#overlay')!
const statusEl = document.querySelector<HTMLDivElement>('#status')!
const clearBtn = document.querySelector<HTMLButtonElement>('#clear')!
const pauseBtn = document.querySelector<HTMLButtonElement>('#pause')!
const showVideoEl = document.querySelector<HTMLInputElement>('#showVideo')!
const brushEl = document.querySelector<HTMLInputElement>('#brush')!
const colorEl = document.querySelector<HTMLInputElement>('#color')!

let paused = false
pauseBtn.addEventListener('click', () => {
  paused = !paused
  pauseBtn.textContent = paused ? 'Resume' : 'Pause'
})
showVideoEl.addEventListener('change', () => {
  video.classList.toggle('hidden', !showVideoEl.checked)
})

function hexToRgba(hex: string): Rgba {
  const h = hex.replace('#', '').trim()
  const r = Number.parseInt(h.slice(0, 2), 16) / 255
  const g = Number.parseInt(h.slice(2, 4), 16) / 255
  const b = Number.parseInt(h.slice(4, 6), 16) / 255
  return [r, g, b, 1]
}

function dist(a: [number, number], b: [number, number]) {
  const dx = a[0] - b[0]
  const dy = a[1] - b[1]
  return Math.hypot(dx, dy)
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v))
}

function createShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) throw new Error('Failed to create shader')
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || '(no log)'
    gl.deleteShader(sh)
    throw new Error(info)
  }
  return sh
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string) {
  const vs = createShader(gl, gl.VERTEX_SHADER, vsSrc)
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fsSrc)
  const prog = gl.createProgram()
  if (!prog) throw new Error('Failed to create program')
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || '(no log)'
    gl.deleteProgram(prog)
    throw new Error(info)
  }
  return prog
}

class PointRenderer {
  private gl: WebGL2RenderingContext
  private program: WebGLProgram
  private vbo: WebGLBuffer
  private vao: WebGLVertexArrayObject
  private uDpr: WebGLUniformLocation

  private capacity = 200_000
  private count = 0
  private data = new Float32Array(this.capacity * 8)

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { 
      antialias: true, 
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true
    })
    if (!gl) throw new Error('WebGL2 not supported in this browser')
    this.gl = gl

    const vs = `#version 300 es
      precision highp float;
      layout(location=0) in vec2 aPos;
      layout(location=1) in vec4 aColor;
      layout(location=2) in float aSize;
      uniform float uDpr;
      out vec4 vColor;
      void main() {
        gl_Position = vec4(aPos, 0.0, 1.0);
        gl_PointSize = aSize * uDpr;
        vColor = aColor;
      }
    `
    const fs = `#version 300 es
      precision highp float;
      in vec4 vColor;
      out vec4 outColor;
      void main() {
        // round brush using point sprites
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;
        float alpha = vColor.a * (1.0 - smoothstep(0.7, 1.0, length(p)));
        outColor = vec4(vColor.rgb, alpha);
      }
    `

    this.program = createProgram(gl, vs, fs)
    const vbo = gl.createBuffer()
    const vao = gl.createVertexArray()
    if (!vbo || !vao) throw new Error('Failed to create GL buffers')
    this.vbo = vbo
    this.vao = vao

    const uDpr = gl.getUniformLocation(this.program, 'uDpr')
    if (!uDpr) throw new Error('Missing uDpr uniform')
    this.uDpr = uDpr

    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo)
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW)

    const stride = 8 * 4
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 2 * 4)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 6 * 4)

    gl.bindVertexArray(null)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
    
    // Clear initially
    gl.clear(gl.COLOR_BUFFER_BIT)
  }

  clear() {
    this.count = 0
    // Also clear the framebuffer
    this.gl.clear(this.gl.COLOR_BUFFER_BIT)
  }

  getPointCount() {
    return this.count
  }

  addPoint(ndcX: number, ndcY: number, color: Rgba, sizePx: number) {
    if (this.count >= this.capacity) return
    const base = this.count * 8
    this.data[base + 0] = ndcX
    this.data[base + 1] = ndcY
    this.data[base + 2] = color[0]
    this.data[base + 3] = color[1]
    this.data[base + 4] = color[2]
    this.data[base + 5] = color[3]
    this.data[base + 6] = sizePx
    this.data[base + 7] = 0
    this.count++
  }

  resizeToDisplaySize() {
    const gl = this.gl
    const dpr = window.devicePixelRatio || 1
    const w = Math.floor(canvas.clientWidth * dpr)
    const h = Math.floor(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
  }

  render() {
    const gl = this.gl
    this.resizeToDisplaySize()
    
    // Don't clear on every render to preserve drawing
    // Instead, we'll draw on top of previous frames
    gl.useProgram(this.program)
    gl.uniform1f(this.uDpr, window.devicePixelRatio || 1)
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo)
    
    if (this.count > 0) {
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.count * 8))
      gl.drawArrays(gl.POINTS, 0, this.count)
    }
    
    gl.bindVertexArray(null)
  }
}

const renderer = new PointRenderer(canvas)

clearBtn.addEventListener('click', () => {
  renderer.clear()
  setStatus('Canvas cleared')
})

function resizeOverlay() {
  const dpr = window.devicePixelRatio || 1
  overlay.width = Math.floor(overlay.clientWidth * dpr)
  overlay.height = Math.floor(overlay.clientHeight * dpr)
}
window.addEventListener('resize', resizeOverlay)

function drawOverlayTip(xPx: number, yPx: number, drawing: boolean) {
  resizeOverlay()
  const ctx = overlay.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, overlay.width, overlay.height)
  const dpr = window.devicePixelRatio || 1
  ctx.save()
  ctx.scale(dpr, dpr)
  ctx.beginPath()
  ctx.arc(xPx, yPx, drawing ? 10 : 8, 0, Math.PI * 2)
  ctx.fillStyle = drawing ? 'rgba(34,197,94,0.35)' : 'rgba(148,163,184,0.25)'
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = drawing ? 'rgba(34,197,94,0.95)' : 'rgba(148,163,184,0.8)'
  ctx.stroke()
  ctx.restore()
}

async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { 
      facingMode: 'user', 
      width: { ideal: 1280 }, 
      height: { ideal: 720 } 
    },
    audio: false,
  })
  video.srcObject = stream
  await video.play()
}

function setStatus(msg: string) {
  statusEl.textContent = msg
}

async function main() {
  setStatus('Requesting camera permission…')
  await setupCamera()

  setStatus('Initializing TensorFlow.js backend…')
  await tf.setBackend('webgl')
  await tf.ready()

  setStatus('Loading hand pose model…')
  const model = await handpose.load()

  setStatus('Ready. Pinch to draw.')

  let isDrawing = false
  let lastDrawPos: [number, number] | null = null
  let inferenceBusy = false
  let latest: { nx: number; ny: number; pinch: boolean } | null = null

  const loop = async () => {
    if (!paused && video.videoWidth > 0 && video.videoHeight > 0) {
      if (!inferenceBusy) {
        inferenceBusy = true
        try {
          // We mirror the preview in CSS (`scaleX(-1)`), so keep the model unflipped
          // and mirror X ourselves once for consistent WebGL + overlay mapping.
          const hands = await model.estimateHands(video, false)
          const hand = hands[0]
          if (hand?.landmarks?.length) {
            const indexTip = hand.landmarks[8] as [number, number, number]
            const thumbTip = hand.landmarks[4] as [number, number, number]

            const vw = video.videoWidth
            const vh = video.videoHeight

            // Handpose returns pixel coordinates in video space.
            // Mirror X to match the CSS mirrored preview.
            const x = vw - indexTip[0]
            const y = indexTip[1]
            const txPx = vw - thumbTip[0]
            const tyPx = thumbTip[1]

            const nx = clamp01(x / vw)
            const ny = clamp01(y / vh)
            const ntx = clamp01(txPx / vw)
            const nty = clamp01(tyPx / vh)

            const pinchDist = Math.hypot(nx - ntx, ny - nty)
            const pinch = pinchDist < 0.06

            const result = { nx, ny, pinch }
            latest = result
          } else {
            latest = null
          }
        } catch (err) {
          console.error('Inference error:', err)
          latest = null
        } finally {
          inferenceBusy = false
        }
      }

      // Only draw when we have a current hand detection (no drawing on stale data).
      const current = latest

      if (current) {
        const { nx, ny, pinch } = current

        // Convert to NDC for WebGL [-1, 1]
        const ndcX = nx * 2 - 1
        const ndcY = (1 - ny) * 2 - 1

        const color = hexToRgba(colorEl.value)
        const sizePx = Number(brushEl.value)

        if (pinch) {
          if (isDrawing && lastDrawPos) {
            const spacing = 0.01
            const dist_ = dist([ndcX, ndcY], lastDrawPos)
            const steps = Math.min(30, Math.max(1, Math.floor(dist_ / spacing)))
            
            for (let i = 1; i <= steps; i++) {
              const t = i / steps
              const interpX = lastDrawPos[0] + (ndcX - lastDrawPos[0]) * t
              const interpY = lastDrawPos[1] + (ndcY - lastDrawPos[1]) * t
              renderer.addPoint(interpX, interpY, color, sizePx)
            }
          } else {
            renderer.addPoint(ndcX, ndcY, color, sizePx)
          }

          lastDrawPos = [ndcX, ndcY]
          isDrawing = true
        } else {
          isDrawing = false
          lastDrawPos = null
        }

        // Draw overlay marker
        const stageRect = overlay.getBoundingClientRect()
        const overlayX = nx * stageRect.width
        const overlayY = ny * stageRect.height
        drawOverlayTip(overlayX, overlayY, pinch)
      } else {
        isDrawing = false
        lastDrawPos = null
        drawOverlayTip(-100, -100, false)
      }

      renderer.render()
    }

    requestAnimationFrame(loop)
  }

  requestAnimationFrame(loop)
}

main().catch((err) => {
  console.error(err)
  setStatus(`Error: ${err instanceof Error ? err.message : String(err)}`)
})