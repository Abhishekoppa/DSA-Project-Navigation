import { useMemo, useState } from 'react'
import {
  nodes,
  edges,
  type Category,
  type CampusNode,
  type CampusEdge,

} from './data/campus'


const COLORS: Record<Category, string> = {
  gate: '#f59e0b',
  academic: '#818cf8',
  library: '#a78bfa',
  food: '#fb7185',
  sports: '#34d399',
  hostel: '#38bdf8',
  service: '#f472b6',
}

interface Props {
  selected?: string
  destination?: string
  /** ordered node ids of a computed route, e.g. ['main_gate','main_bldg','anna_aud','library'] */
  path?: string[]
  /** node ids visited by the algorithm, for the visualizer */
  visited?: string[]
  onSelect?: (id: string) => void
}

const W = 800
const H = 520
const PAD = 60

export default function CampusGraph({ selected, destination, path = [], visited = [], onSelect }: Props) {
  const [hover, setHover] = useState<string | null>(null)

  const pos = useMemo(() => {
    const m: Record<string, { x: number; y: number }> = {}
    // fit the normalised 0..1 layout into the viewBox, keeping aspect ratio
    const maxX = Math.max(...nodes.map((n: CampusNode) => n.x))
    const maxY = Math.max(...nodes.map((n: CampusNode) => n.y))
    const scale = Math.min((W - 2 * PAD) / (maxX || 1), (H - 2 * PAD) / (maxY || 1))
    const offX = (W - maxX * scale) / 2
    const offY = (H - maxY * scale) / 2
    nodes.forEach((n: CampusNode) => {
      m[n.id] = {
        x: offX + n.x * scale,
        y: offY + n.y * scale,
      }
    })
    return m
  }, [])

  const pathEdges = new Set(path.slice(1).map((id, i) => [path[i], id].sort().join('|')))
  const visitedSet = new Set(visited)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="campus-graph" role="img" aria-label="VIT campus graph">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="rgba(255,255,255,0.04)" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#grid)" />

      {edges.map((e: CampusEdge) => {
        const a = pos[e.from], b = pos[e.to]
        const onPath = pathEdges.has([e.from, e.to].sort().join('|'))
        const active = hover === e.from || hover === e.to
        return (
          <g key={e.from + e.to}>
            <line
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={onPath ? '#a78bfa' : active ? '#64748b' : '#334155'}
              strokeWidth={onPath ? 4 : 1.5}
              strokeDasharray={onPath ? undefined : '5 5'}
            />
            {(onPath || active) && (
              <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" fontSize="11" fill="#cbd5e1">
                {e.weight} m
              </text>
            )}
          </g>
        )
      })}

      {nodes.map((n: CampusNode) => {
        const p = pos[n.id]
        const isSel = n.id === selected
        const isDest = n.id === destination
        const onPath = path.includes(n.id)
        return (
          <g
            key={n.id}
            transform={`translate(${p.x},${p.y})`}
            style={{ cursor: onSelect ? 'pointer' : 'default' }}
            onClick={() => onSelect?.(n.id)}
            onMouseEnter={() => setHover(n.id)}
            onMouseLeave={() => setHover(null)}
          >
            <circle
              r={isSel || isDest ? 17 : 13}
              fill={visitedSet.has(n.id) || onPath ? COLORS[n.category] : '#1e293b'}
              stroke={isSel || isDest ? '#fff' : COLORS[n.category]}
              strokeWidth={isSel || isDest ? 3 : 2}
            />
            <text textAnchor="middle" dy="4" fontSize="10" fontWeight="700" fill="#fff">
              {String(nodes.indexOf(n) + 1).padStart(2, '0')}
            </text>
            <text textAnchor="middle" y={30} fontSize="12" fill="#cbd5e1">
              {n.short}
            </text>
          </g>
        )
      })}

      <text x={16} y={H - 14} fontSize="10" letterSpacing="1" fill="#64748b">
        POSITIONS FROM CAMPUS COORDINATES · EDGE WEIGHTS = HAVERSINE × 1.25
      </text>
    </svg>
  )
}
