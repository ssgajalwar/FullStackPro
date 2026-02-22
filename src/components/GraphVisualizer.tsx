import { useState, useCallback, useRef, useEffect } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    found: '#22c55e', foundDim: 'rgba(34,197,94,0.15)',
    text: '#ffffff', muted: '#a1a1aa', nodeFill: '#27272a', nodeBorder: '#3f3f46',
    edge: '#3f3f46', fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

interface GNode { id: string; x: number; y: number }
interface GEdge { from: string; to: string; weight: number }

function nextLabel(n: number): string { return n < 26 ? String.fromCharCode(65 + n) : `N${n - 25}` }
function buildAdj(nodes: GNode[], edges: GEdge[], directed: boolean): Map<string, string[]> {
    const adj = new Map<string, string[]>()
    nodes.forEach(n => adj.set(n.id, []))
    edges.forEach(e => { adj.get(e.from)!.push(e.to); if (!directed) adj.get(e.to)!.push(e.from) })
    return adj
}
function bfsOrder(start: string, adj: Map<string, string[]>): string[] {
    const visited = new Set([start]); const queue = [start]; const order: string[] = []
    while (queue.length) { const cur = queue.shift()!; order.push(cur); for (const nb of adj.get(cur) ?? []) { if (!visited.has(nb)) { visited.add(nb); queue.push(nb) } } }
    return order
}
function dfsOrder(start: string, adj: Map<string, string[]>): string[] {
    const visited = new Set<string>(); const order: string[] = []
    function dfs(n: string) { visited.add(n); order.push(n); for (const nb of adj.get(n) ?? []) { if (!visited.has(nb)) dfs(nb) } }
    dfs(start); return order
}

const CX = 240, CY = 140, R = 110
function defaultNodes(): GNode[] {
    return ['A', 'B', 'C', 'D'].map((id, i) => {
        const angle = (i / 4) * 2 * Math.PI - Math.PI / 2
        return { id, x: Math.round(CX + R * Math.cos(angle)), y: Math.round(CY + R * Math.sin(angle)) }
    })
}
function defaultEdges(): GEdge[] {
    return [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['A', 'C']].map(([from, to]) => ({ from, to, weight: 1 }))
}

function ActionBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
    const [hov, setHov] = useState(false)
    return (
        <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                background: primary ? (hov ? '#cbb500' : T.accent) : (hov ? '#3f3f46' : T.card),
                border: `1.5px solid ${primary ? T.accent : T.border}`, borderRadius: 8,
                padding: '8px 14px', color: primary ? '#000' : T.text,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily,
                flex: '1 0 auto', transition: 'all 0.1s',
            }}>{children}</button>
    )
}

const ARROW_ID = 'gv-arrow-app'
const NODE_R = 22

function GraphSVG({ nodes, edges, directed, weighted, highlighted, onCanvasClick }: {
    nodes: GNode[]; edges: GEdge[]; directed: boolean; weighted: boolean
    highlighted: Set<string>; onCanvasClick: (x: number, y: number) => void
}) {
    const svgRef = useRef<SVGSVGElement>(null)
    const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
        const rect = svgRef.current!.getBoundingClientRect()
        const scaleX = 480 / rect.width; const scaleY = 280 / rect.height
        const x = Math.round((e.clientX - rect.left) * scaleX)
        const y = Math.round((e.clientY - rect.top) * scaleY)
        const hit = nodes.find(n => Math.hypot(n.x - x, n.y - y) < NODE_R + 4)
        if (!hit) onCanvasClick(x, y)
    }
    return (
        <svg ref={svgRef} viewBox="0 0 480 280" onClick={handleClick}
            style={{ width: '100%', height: '100%', display: 'block', background: T.card, borderRadius: 12, cursor: 'crosshair' }}>
            <defs>
                <marker id={ARROW_ID} markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L0,6 L7,3 z" fill={T.accent} />
                </marker>
            </defs>
            {edges.map((e, i) => {
                const fn = nodes.find(n => n.id === e.from); const tn = nodes.find(n => n.id === e.to)
                if (!fn || !tn) return null
                const dx = tn.x - fn.x; const dy = tn.y - fn.y; const dist = Math.hypot(dx, dy) || 1
                const ux = dx / dist; const uy = dy / dist
                const x1 = fn.x + ux * (NODE_R + 2); const y1 = fn.y + uy * (NODE_R + 2)
                const x2 = tn.x - ux * (NODE_R + 6); const y2 = tn.y - uy * (NODE_R + 6)
                const mx = (fn.x + tn.x) / 2; const my = (fn.y + tn.y) / 2
                return (
                    <g key={i}>
                        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.edge} strokeWidth={1.8}
                            markerEnd={directed ? `url(#${ARROW_ID})` : undefined} />
                        {weighted && <text x={mx + 6} y={my - 6} fill={T.accent} fontSize={11} fontWeight={700} fontFamily="monospace" textAnchor="middle">{e.weight}</text>}
                    </g>
                )
            })}
            {nodes.map(node => {
                const isHL = highlighted.has(node.id)
                return (
                    <g key={node.id}>
                        <circle cx={node.x} cy={node.y} r={NODE_R}
                            fill={isHL ? T.accentDim : T.nodeFill}
                            stroke={isHL ? T.accent : T.nodeBorder} strokeWidth={isHL ? 2.5 : 1.5}
                            style={{ filter: isHL ? `drop-shadow(0 0 8px ${T.accentDim})` : undefined, transition: 'all 0.2s' }} />
                        <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="middle"
                            fill={isHL ? T.accent : T.text} fontSize={13} fontWeight={700} fontFamily="monospace">
                            {node.id}
                        </text>
                    </g>
                )
            })}
            {nodes.length === 0 && (
                <text x={240} y={140} textAnchor="middle" dominantBaseline="middle" fill="#3f3f46" fontSize={14} fontFamily={T.fontFamily}>
                    Click to add nodes
                </text>
            )}
        </svg>
    )
}

export default function GraphVisualizer() {
    const [nodes, setNodes] = useState<GNode[]>(defaultNodes)
    const [edges, setEdges] = useState<GEdge[]>(defaultEdges)
    const [directed, setDirected] = useState(false)
    const [weighted, setWeighted] = useState(false)
    const [highlighted, setHighlighted] = useState<Set<string>>(new Set())
    const [stepText, setStepText] = useState('📦 Default graph: 4 nodes, 5 edges. Click canvas to add nodes.')
    const [fromInput, setFromInput] = useState('A')
    const [toInput, setToInput] = useState('B')
    const [weightInput, setWeightInput] = useState('1')
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const clearTimer = () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null } }

    const adjMap = buildAdj(nodes, edges, directed)

    const handleCanvasClick = useCallback((x: number, y: number) => {
        setNodes(prev => {
            const label = nextLabel(prev.length)
            setStepText(`➕ Added node ${label}.`)
            return [...prev, { id: label, x, y }]
        })
    }, [])

    const handleAddEdge = useCallback(() => {
        const from = fromInput.trim().toUpperCase(); const to = toInput.trim().toUpperCase()
        const w = parseInt(weightInput) || 1
        if (!from || !to || from === to) { setStepText('❌ Need two different valid nodes.'); return }
        const hasFrom = nodes.some(n => n.id === from); const hasTo = nodes.some(n => n.id === to)
        if (!hasFrom || !hasTo) { setStepText(`❌ Node "${from}" or "${to}" not found.`); return }
        const exists = edges.some(e => directed ? e.from === from && e.to === to : (e.from === from && e.to === to) || (e.from === to && e.to === from))
        if (exists) { setStepText('⚠️ Edge already exists.'); return }
        setEdges(prev => [...prev, { from, to, weight: w }])
        setStepText(`➕ Added edge ${from}→${to}${weighted ? ` (w=${w})` : ''}. O(1).`)
    }, [fromInput, toInput, weightInput, nodes, edges, directed, weighted])

    const handleReset = useCallback(() => {
        clearTimer(); setNodes(defaultNodes()); setEdges(defaultEdges()); setHighlighted(new Set())
        setStepText('🔄 Reset to default graph.')
    }, [])

    const runTraversal = useCallback((algo: 'BFS' | 'DFS') => {
        clearTimer()
        if (!nodes.length) { setStepText('❌ No nodes.'); return }
        const start = nodes[0].id; const adj = buildAdj(nodes, edges, directed)
        const order = algo === 'BFS' ? bfsOrder(start, adj) : dfsOrder(start, adj)
        setStepText(`${algo} from ${start}: ${order.join(' → ')}`)
        setHighlighted(new Set()); let i = 0
        function step() {
            if (i < order.length) { setHighlighted(new Set(order.slice(0, i + 1))); i++; timerRef.current = setTimeout(step, 600) }
            else { timerRef.current = setTimeout(() => { setHighlighted(new Set()); timerRef.current = null }, 800) }
        }
        step()
    }, [nodes, edges, directed])

    useEffect(() => () => clearTimer(), [])

    const typeBadge = `${directed ? 'directed' : 'undirected'} · ${weighted ? 'weighted' : 'unweighted'}`

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>🕸️ graph</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>{typeBadge}</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>BFS / DFS → O(V+E)</span>
                <div style={{ display: 'flex', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}`, overflow: 'hidden', marginLeft: 'auto' }}>
                    {([['Undirected', false], ['Directed', true]] as const).map(([lbl, val]) => (
                        <button key={lbl} onClick={() => setDirected(val)} style={{
                            padding: '6px 14px', border: 'none', fontFamily: T.fontFamily,
                            background: directed === val ? T.accent : 'transparent',
                            color: directed === val ? '#000' : T.muted,
                            fontWeight: 700, fontSize: 11, cursor: 'pointer', transition: 'all 0.1s',
                        }}>{lbl}</button>
                    ))}
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: T.muted, fontSize: 12, cursor: 'pointer' }}>
                    <div onClick={() => setWeighted(w => !w)} style={{
                        width: 32, height: 18, borderRadius: 9, background: weighted ? T.accent : '#27272a',
                        position: 'relative', cursor: 'pointer', transition: 'background 0.2s', border: `1px solid ${T.border}`,
                    }}>
                        <div style={{ position: 'absolute', top: 2, left: weighted ? 14 : 2, width: 12, height: 12, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                    </div>
                    weighted
                </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                {/* graph + adjacency list */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        📌 canvas · click to add node
                    </div>
                    <div style={{ borderRadius: 12, height: 280, marginBottom: 16, overflow: 'hidden' }}>
                        <GraphSVG nodes={nodes} edges={edges} directed={directed} weighted={weighted}
                            highlighted={highlighted} onCanvasClick={handleCanvasClick} />
                    </div>
                    {/* adjacency list */}
                    <div style={{ background: T.card, borderRadius: 10, padding: '12px', border: `1px solid ${T.border}` }}>
                        <div style={{ color: T.muted, fontSize: 11, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Adjacency list</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {nodes.length === 0 ? <span style={{ color: '#3f3f46', fontSize: 12 }}>—</span> : nodes.map(n => (
                                <div key={n.id} style={{ background: T.surface, borderRadius: 8, padding: '4px 10px', border: `1px solid ${T.border}`, fontSize: 12, color: T.text, fontFamily: 'monospace' }}>
                                    <strong style={{ color: T.accent }}>{n.id}:</strong> [{(adjMap.get(n.id) ?? []).join(', ')}]
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* controls */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: T.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${T.border}`, marginBottom: 14, flex: 1 }}>
                        <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                        <ActionBtn onClick={handleReset}>🔄 Reset</ActionBtn>
                        <ActionBtn onClick={() => runTraversal('BFS')} primary>🔍 BFS from {nodes[0]?.id ?? 'A'}</ActionBtn>
                        <ActionBtn onClick={() => runTraversal('DFS')}>🔎 DFS from {nodes[0]?.id ?? 'A'}</ActionBtn>
                        <ActionBtn onClick={() => { clearTimer(); setHighlighted(new Set()); setStepText('✨ Cleared.') }}>✨ Clear</ActionBtn>
                    </div>
                    {/* edge input */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                        <input value={fromInput} onChange={e => setFromInput(e.target.value)} maxLength={3} placeholder="from"
                            style={{ background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, padding: '8px 10px', color: T.text, width: 55, fontSize: 13, outline: 'none', fontFamily: 'monospace', textAlign: 'center' }} />
                        <span style={{ color: T.accent, fontWeight: 700, lineHeight: '36px' }}>→</span>
                        <input value={toInput} onChange={e => setToInput(e.target.value)} maxLength={3} placeholder="to"
                            style={{ background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, padding: '8px 10px', color: T.text, width: 55, fontSize: 13, outline: 'none', fontFamily: 'monospace', textAlign: 'center' }} />
                        {weighted && <input type="number" value={weightInput} onChange={e => setWeightInput(e.target.value)} min={1}
                            style={{ background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, padding: '8px 10px', color: T.text, width: 65, fontSize: 13, outline: 'none', fontFamily: 'monospace' }} />}
                        <ActionBtn onClick={handleAddEdge} primary>➕ edge</ActionBtn>
                    </div>
                    <div style={{ background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                        ⚡ V: <strong style={{ color: T.accent }}>{nodes.length}</strong> · E: <strong style={{ color: T.accent }}>{edges.length}</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
