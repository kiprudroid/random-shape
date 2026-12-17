import { useMemo, useState } from 'react'
import './App.css'

type Point = { x: number; y: number }

type Shape = {
  n: number
  path: string
  fill: string
  stroke: string
}

const rand = (min: number, max: number) => Math.random() * (max - min) + min
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min

function randomRgba(alphaMin = 0.35, alphaMax = 1): string {
  const r = randInt(0, 255)
  const g = randInt(0, 255)
  const b = randInt(0, 255)
  const a = Math.round(rand(alphaMin, alphaMax) * 100) / 100
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function polarToCartesian(cx: number, cy: number, radius: number, angle: number): Point {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  }
}

function buildPath(points: Point[]): string {
  if (points.length === 0) return ''
  const parts: string[] = []
  parts.push(`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`)

  for (let i = 0; i < points.length; i++) {
    const current = points[i]
    const next = points[(i + 1) % points.length]
    const useArc = Math.random() < 0.35 // sometimes make a side an arc

    if (useArc) {
      const dx = next.x - current.x
      const dy = next.y - current.y
      const chord = Math.sqrt(dx * dx + dy * dy) || 1
      // radius must be >= chord/2; add a bit of randomness for bow amount
      const r = (chord / 2) * rand(1.05, 1.8)
      const sweep = Math.random() < 0.5 ? 0 : 1
      const largeArc = Math.random() < 0.2 ? 1 : 0
      parts.push(
        `A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} ${sweep} ${next.x.toFixed(2)} ${next.y.toFixed(2)}`,
      )
    } else {
      parts.push(`L ${next.x.toFixed(2)} ${next.y.toFixed(2)}`)
    }
  }

  parts.push('Z')
  return parts.join(' ')
}

function generateShape(): Shape {
  const n = randInt(3, 10)
  const cx = 160
  const cy = 160
  const base = rand(70, 115)
  const points: Point[] = []

  // distribute angles around the circle but jitter them for an irregular shape
  const angles: number[] = []
  for (let i = 0; i < n; i++) {
    const baseAngle = (Math.PI * 2 * i) / n - Math.PI / 2
    const jitter = ((Math.PI * 2) / n) * rand(-0.22, 0.22)
    angles.push(baseAngle + jitter)
  }
  angles.sort((a, b) => a - b)

  for (let i = 0; i < n; i++) {
    const radius = base * rand(0.55, 1.25)
    // clamp so it stays inside the viewbox
    const r = Math.min(radius, 135)
    points.push(polarToCartesian(cx, cy, Math.max(35, r), angles[i]))
  }

  // ensure we have a non-self-intersecting-ish simple polygon by using sorted angles
  return {
    n,
    path: buildPath(points),
    fill: randomRgba(0.35, 0.9),
    stroke: randomRgba(0.7, 1),
  }
}

function App() {
  const [shape, setShape] = useState<Shape>(() => generateShape())
  // background color also random; regenerate on tap
  const [bg, setBg] = useState<string>(() => randomRgba(0.15, 0.45))

  const handleTap = () => {
    setShape(generateShape())
    setBg(randomRgba(0.15, 0.45))
  }

  const viewBox = useMemo(() => '0 0 320 320', [])

  return (
    <main className="page" style={{ backgroundColor: bg }} onClick={handleTap}>
      <div className="content">
        <p className="eyebrow">random shape</p>
        <h1 className="title">Tap for a new polygon</h1>

        <div className="stage" aria-label="Random polygon display" role="button" tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTap(); } }}>
          <svg
            className="shape-svg"
            viewBox={viewBox}
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <filter id="softShadow" x="-10%" y="-10%" width="130%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.2" />
              </filter>
            </defs>
            <path
              d={shape.path}
              fill={shape.fill}
              stroke={shape.stroke}
              strokeWidth="4"
              strokeLinejoin="round"
              filter="url(#softShadow)"
            />
          </svg>
        </div>

        <div className="meta">
          <span className="pill">{shape.n} sides</span>
          <span className="hint">tap anywhere</span>
        </div>

        <div className="colors">
          <div className="color-row">
            <span className="swatch" style={{ background: shape.fill }} />
            <span className="color-label">inside</span>
            <code className="color-value">{shape.fill}</code>
          </div>
          <div className="color-row">
            <span className="swatch" style={{ background: shape.stroke }} />
            <span className="color-label">outside</span>
            <code className="color-value">{shape.stroke}</code>
          </div>
          <div className="color-row">
            <span className="swatch" style={{ background: bg }} />
            <span className="color-label">page</span>
            <code className="color-value">{bg}</code>
          </div>
        </div>
      </div>
    </main>
  )
}

export default App
