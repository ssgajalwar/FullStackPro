import { useState, useCallback } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    found: '#22c55e', foundDim: 'rgba(34,197,94,0.15)',
    text: '#ffffff', muted: '#a1a1aa', nodeFill: '#27272a', nodeBorder: '#3f3f46',
    edge: '#3f3f46', fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

interface LayoutNode {
    value: number; index: number; x: number; y: number
    parentX?: number; parentY?: number
}

function dom(a: number, b: number, isMin: boolean) { return isMin ? a <= b : a >= b }
function siftDown(h: number[], i: number, isMin: boolean) {
    const n = h.length
    while (true) {
        let best = i; const l = 2 * i + 1; const r = 2 * i + 2
        if (l < n && !dom(h[best], h[l], isMin)) best = l
        if (r < n && !dom(h[best], h[r], isMin)) best = r
        if (best === i) break
            ;[h[i], h[best]] = [h[best], h[i]]; i = best
    }
}
function siftUp(h: number[], i: number, isMin: boolean) {
    while (i > 0) {
        const p = Math.floor((i - 1) / 2)
        if (dom(h[p], h[i], isMin)) break
            ;[h[p], h[i]] = [h[i], h[p]]; i = p
    }
}
function heapify(arr: number[], isMin: boolean): number[] {
    const h = [...arr]
    for (let i = Math.floor(h.length / 2) - 1; i >= 0; i--) siftDown(h, i, isMin)
    return h
}
function insertHeap(h: number[], v: number, isMin: boolean): number[] {
    const n = [...h, v]; siftUp(n, n.length - 1, isMin); return n
}
function extractRoot(h: number[], isMin: boolean): [number[], number] {
    if (!h.length) return [h, NaN]
    const root = h[0]; const n = [...h]; const last = n.pop()!
    if (n.length) { n[0] = last; siftDown(n, 0, isMin) }
    return [n, root]
}

const NODE_R = 22, H_GAP = 52, V_GAP = 64

function buildLayout(heap: number[]): LayoutNode[] {
    if (!heap.length) return []
    const xPos: number[] = Array(heap.length).fill(0); let counter = 0
    function inorder(i: number) {
        if (i >= heap.length) return; inorder(2 * i + 1)
        xPos[i] = counter++ * H_GAP + NODE_R + 8; inorder(2 * i + 2)
    }
    inorder(0)
    return heap.map((value, i) => {
        const depth = Math.floor(Math.log2(i + 1))
        const pi = i > 0 ? Math.floor((i - 1) / 2) : undefined
        const pd = pi !== undefined ? Math.floor(Math.log2(pi + 1)) : undefined
        return {
            value, index: i, x: xPos[i], y: depth * V_GAP + NODE_R + 12,
            parentX: pi !== undefined ? xPos[pi] : undefined,
            parentY: pd !== undefined ? pd * V_GAP + NODE_R + 12 : undefined,
        }
    })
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

function HeapSVG({ layout, hlIdx, foundIdx }: { layout: LayoutNode[]; hlIdx: number; foundIdx: number }) {
    if (!layout.length) return (
        <div style={{ color: T.muted, padding: '2rem', textAlign: 'center', fontStyle: 'italic' }}>∅ empty heap</div>
    )
    const maxX = Math.max(...layout.map(n => n.x)) + NODE_R + 12
    const maxY = Math.max(...layout.map(n => n.y)) + NODE_R + 18
    return (
        <svg width={maxX} height={maxY} style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}>
            {layout.map(n => n.parentX !== undefined ? (
                <line key={`e-${n.index}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y}
                    stroke={T.edge} strokeWidth={1.5} />
            ) : null)}
            {layout.map(n => {
                const isHL = n.index === hlIdx; const isF = n.index === foundIdx
                return (
                    <g key={`n-${n.index}`}>
                        <circle cx={n.x} cy={n.y} r={NODE_R}
                            fill={isHL ? T.accentDim : isF ? T.foundDim : T.nodeFill}
                            stroke={isHL ? T.accent : isF ? T.found : T.nodeBorder}
                            strokeWidth={isHL || isF ? 2.5 : 1.5}
                            style={{ transition: 'all 0.2s' }} />
                        <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle"
                            fill={isHL ? T.accent : isF ? T.found : T.text}
                            fontSize={12} fontWeight={700} fontFamily="monospace">{n.value}</text>
                    </g>
                )
            })}
        </svg>
    )
}

const DEFAULT_VALS = [30, 20, 40, 10, 25, 35, 50, 5, 15]

export default function HeapVisualizer() {
    const [isMin, setIsMin] = useState(true)
    const [heap, setHeap] = useState<number[]>(() => heapify([...DEFAULT_VALS], true))
    const [hlIdx, setHlIdx] = useState(-1)
    const [foundIdx, setFoundIdx] = useState(-1)
    const [stepText, setStepText] = useState('📦 Default min-heap created.')
    const [customVal, setCustomVal] = useState('25')

    const layout = buildLayout(heap)

    const handleSetMode = useCallback((min: boolean) => {
        setIsMin(min); setHeap(prev => heapify([...prev], min))
        setHlIdx(-1); setFoundIdx(-1)
        setStepText(`Switched to ${min ? 'min' : 'max'}-heap. Rebuilt via heapify.`)
    }, [])

    const handleCreate = useCallback(() => {
        setHeap(heapify([...DEFAULT_VALS], isMin)); setHlIdx(-1); setFoundIdx(-1)
        setStepText(`📦 Default ${isMin ? 'min' : 'max'}-heap created.`)
    }, [isMin])

    const handleInsert = useCallback(() => {
        const v = Math.floor(Math.random() * 90) + 10
        setHeap(prev => {
            const next = insertHeap(prev, v, isMin)
            setHlIdx(next.lastIndexOf(v)); return next
        })
        setFoundIdx(-1)
        setStepText(`➕ Inserted ${v}. Heapify-up maintained ${isMin ? 'min' : 'max'}-heap.`)
    }, [isMin])

    const handleInsertCustom = useCallback(() => {
        const v = parseInt(customVal, 10); if (isNaN(v)) return
        setHeap(prev => {
            const next = insertHeap(prev, v, isMin)
            setHlIdx(next.lastIndexOf(v)); return next
        })
        setFoundIdx(-1); setStepText(`➕ Inserted ${v}.`)
    }, [customVal, isMin])

    const handleExtract = useCallback(() => {
        setHeap(prev => {
            if (!prev.length) { setStepText('⚠️ Heap empty.'); return prev }
            const [next, root] = extractRoot(prev, isMin)
            setHlIdx(-1); setFoundIdx(-1)
            setStepText(`⬇️ Extracted root ${root}. Last element → root → heapify-down. New root = ${next[0] ?? 'null'}.`)
            return next
        })
    }, [isMin])

    const handlePeek = useCallback(() => {
        if (!heap.length) { setStepText('👀 Empty.'); return }
        setFoundIdx(0); setHlIdx(-1)
        setStepText(`👀 Root = ${heap[0]} (${isMin ? 'minimum' : 'maximum'}). O(1) peek.`)
    }, [heap, isMin])

    const handleClear = useCallback(() => {
        setHeap([]); setHlIdx(-1); setFoundIdx(-1); setStepText('🧹 Cleared.')
    }, [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>
                    📚 binary heap
                </span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    {isMin ? 'min-heap: smallest at root' : 'max-heap: largest at root'} · O(log n)
                </span>
                <div style={{ display: 'flex', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}`, overflow: 'hidden', marginLeft: 'auto' }}>
                    {([['Min', true], ['Max', false]] as const).map(([lbl, val]) => (
                        <button key={lbl} onClick={() => handleSetMode(val)} style={{
                            padding: '6px 16px', border: 'none', fontFamily: T.fontFamily,
                            background: isMin === val ? T.accent : 'transparent',
                            color: isMin === val ? '#000' : T.muted,
                            fontWeight: 700, fontSize: 12, cursor: 'pointer', transition: 'all 0.1s',
                        }}>{lbl}</button>
                    ))}
                </div>
            </div>

            {/* FULL-WIDTH tree */}
            <div style={{
                background: T.surface, borderRadius: 14, padding: '20px',
                border: `1px solid ${T.border}`, marginBottom: 16,
                minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflowX: 'auto',
            }}>
                <HeapSVG layout={layout} hlIdx={hlIdx} foundIdx={foundIdx} />
            </div>

            {/* array view */}
            {heap.length > 0 && (
                <div style={{ background: T.surface, borderRadius: 14, padding: '16px 20px', border: `1px solid ${T.border}`, marginBottom: 16 }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        🗂️ level-order array
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {heap.map((v, i) => (
                            <div key={i} style={{
                                background: i === hlIdx ? T.accentDim : i === foundIdx ? T.foundDim : T.card,
                                border: `1.5px solid ${i === hlIdx ? T.accent : i === foundIdx ? T.found : T.nodeBorder}`,
                                borderRadius: 8, padding: '6px 10px', display: 'flex', flexDirection: 'column',
                                alignItems: 'center', minWidth: 38, transition: 'all 0.15s',
                            }}>
                                <span style={{ fontSize: 9, color: T.accent, fontWeight: 700 }}>[{i}]</span>
                                <span style={{ fontSize: 13, color: T.text, fontWeight: 700, fontFamily: 'monospace' }}>{v}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 11, color: '#3f3f46', fontFamily: 'monospace' }}>
                        parent(i)=⌊(i−1)/2⌋ · left=2i+1 · right=2i+2
                    </div>
                </div>
            )}

            {/* controls */}
            <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                <div style={{ background: T.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${T.border}`, marginBottom: 14 }}>
                    <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                    <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                    <ActionBtn onClick={handleInsert} primary>➕ Insert random</ActionBtn>
                    <ActionBtn onClick={handleExtract}>⬇️ Extract root</ActionBtn>
                    <ActionBtn onClick={handlePeek}>👀 Peek</ActionBtn>
                    <ActionBtn onClick={handleClear}>🧹 Clear</ActionBtn>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input type="number" value={customVal} onChange={e => setCustomVal(e.target.value)}
                        style={{
                            background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                            padding: '8px 14px', color: T.text, width: 120, fontSize: 13,
                            outline: 'none', fontFamily: 'monospace',
                        }} />
                    <ActionBtn onClick={handleInsertCustom} primary>add</ActionBtn>
                </div>
                <div style={{ marginTop: 12, background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                    ⚡ root: <strong style={{ color: T.accent }}>{heap[0] ?? 'null'}</strong> · size: <strong style={{ color: T.accent }}>{heap.length}</strong>
                </div>
            </div>
        </div>
    )
}
