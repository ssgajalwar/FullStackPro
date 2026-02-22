import { useState, useCallback, useRef, useEffect } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    found: '#22c55e', foundDim: 'rgba(34,197,94,0.15)',
    text: '#ffffff', muted: '#a1a1aa', nodeFill: '#27272a', nodeBorder: '#3f3f46',
    edge: '#3f3f46', fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

interface AVLNode { value: number; left: AVLNode | null; right: AVLNode | null; height: number }
interface LayoutNode { value: number; bf: number; x: number; y: number; parentX?: number; parentY?: number }

const h = (n: AVLNode | null) => n?.height ?? 0
const bf = (n: AVLNode | null) => n ? h(n.left) - h(n.right) : 0
function upd(n: AVLNode): AVLNode { return { ...n, height: Math.max(h(n.left), h(n.right)) + 1 } }
function rotR(y: AVLNode): AVLNode { const x = y.left!; return upd({ ...x, right: upd({ ...y, left: x.right }) }) }
function rotL(x: AVLNode): AVLNode { const y = x.right!; return upd({ ...y, left: upd({ ...x, right: y.left }) }) }
function rebal(n: AVLNode): AVLNode {
    const node = upd(n); const b = bf(node)
    if (b > 1) return rotR(b > 0 && bf(node.left) < 0 ? { ...node, left: rotL(node.left!) } : node)
    if (b < -1) return rotL(b < 0 && bf(node.right) > 0 ? { ...node, right: rotR(node.right!) } : node)
    return node
}
function insertAVL(r: AVLNode | null, v: number): AVLNode {
    if (!r) return { value: v, left: null, right: null, height: 1 }
    if (v < r.value) return rebal({ ...r, left: insertAVL(r.left, v) })
    if (v > r.value) return rebal({ ...r, right: insertAVL(r.right, v) })
    return r
}
function deleteAVL(r: AVLNode | null, v: number): AVLNode | null {
    if (!r) return null
    if (v < r.value) return rebal({ ...r, left: deleteAVL(r.left, v) })
    if (v > r.value) return rebal({ ...r, right: deleteAVL(r.right, v) })
    if (!r.left && !r.right) return null
    if (!r.left) return r.right; if (!r.right) return r.left
    let m = r.right; while (m.left) m = m.left
    return rebal({ ...r, value: m.value, right: deleteAVL(r.right, m.value) })
}
function inorderAVL(r: AVLNode | null): number[] { if (!r) return []; return [...inorderAVL(r.left), r.value, ...inorderAVL(r.right)] }
function countAVL(r: AVLNode | null): number { if (!r) return 0; return 1 + countAVL(r.left) + countAVL(r.right) }
function searchAVL(r: AVLNode | null, v: number): boolean { if (!r) return false; if (v === r.value) return true; return v < r.value ? searchAVL(r.left, v) : searchAVL(r.right, v) }

const NODE_R = 22, H_GAP = 56, V_GAP = 70

function buildLayout(root: AVLNode | null): LayoutNode[] {
    const posMap = new Map<number, { x: number; y: number; bf: number }>()
    let counter = 0
    function assignPos(n: AVLNode | null, d: number) {
        if (!n) return; assignPos(n.left, d + 1)
        posMap.set(n.value, { x: counter * H_GAP + NODE_R + 8, y: d * V_GAP + NODE_R + 12, bf: bf(n) }); counter++
        assignPos(n.right, d + 1)
    }
    assignPos(root, 0)
    const layout: LayoutNode[] = []
    function collect(n: AVLNode | null, pv?: number) {
        if (!n) return; const p = posMap.get(n.value)!; const pp = pv !== undefined ? posMap.get(pv) : undefined
        layout.push({ value: n.value, bf: p.bf, x: p.x, y: p.y, parentX: pp?.x, parentY: pp?.y })
        collect(n.left, n.value); collect(n.right, n.value)
    }
    collect(root); return layout
}

function ActionBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
    const [hov, setHov] = useState(false)
    return (
        <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                background: primary ? (hov ? '#cbb500' : T.accent) : (hov ? '#3f3f46' : T.card),
                border: `1.5px solid ${primary ? T.accent : T.border}`, borderRadius: 8,
                padding: '8px 14px', color: primary ? '#000' : T.text,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily, flex: '1 0 auto', transition: 'all 0.1s',
            }}>{children}</button>
    )
}

function TreeSVG({ layout, hlValue, foundValue }: { layout: LayoutNode[]; hlValue: number | null; foundValue: number | null }) {
    if (layout.length === 0) return <div style={{ color: T.muted, padding: '2rem', textAlign: 'center', fontStyle: 'italic' }}>∅ empty AVL tree</div>
    const maxX = Math.max(...layout.map(n => n.x)) + NODE_R + 12
    const maxY = Math.max(...layout.map(n => n.y)) + NODE_R + 22
    return (
        <svg width={maxX} height={maxY} style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}>
            {layout.map(n => n.parentX !== undefined ? (
                <line key={`e-${n.value}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y} stroke={T.edge} strokeWidth={1.5} />
            ) : null)}
            {layout.map(n => {
                const isHL = n.value === hlValue; const isF = n.value === foundValue
                const bfColor = n.bf === 0 ? '#22c55e' : Math.abs(n.bf) === 1 ? '#eab308' : '#ef4444'
                return (
                    <g key={`n-${n.value}`}>
                        <circle cx={n.x} cy={n.y} r={NODE_R}
                            fill={isHL ? T.accentDim : isF ? T.foundDim : T.nodeFill}
                            stroke={isHL ? T.accent : isF ? T.found : T.nodeBorder} strokeWidth={isHL || isF ? 2.5 : 1.5}
                            style={{ transition: 'all 0.2s' }} />
                        <text x={n.x} y={n.y - 5} textAnchor="middle" dominantBaseline="middle"
                            fill={isHL ? T.accent : isF ? T.found : T.text} fontSize={12} fontWeight={700} fontFamily="monospace">{n.value}</text>
                        <rect x={n.x - 14} y={n.y + 12} width={28} height={11} rx={5} fill={T.card} stroke={bfColor} strokeWidth={1} opacity={0.9} />
                        <text x={n.x} y={n.y + 17} textAnchor="middle" dominantBaseline="middle" fill={bfColor} fontSize={8} fontWeight={700} fontFamily="monospace">bf={n.bf}</text>
                    </g>
                )
            })}
        </svg>
    )
}

const DEFAULT_VALS = [30, 20, 40, 10, 25, 35, 50, 5, 15]
function buildDefault(): AVLNode | null { let r: AVLNode | null = null; DEFAULT_VALS.forEach(v => r = insertAVL(r, v)); return r }

export default function AVLVisualizer() {
    const [tree, setTree] = useState<AVLNode | null>(buildDefault)
    const [hlValue, setHlValue] = useState<number | null>(null)
    const [foundValue, setFoundValue] = useState<number | null>(null)
    const [stepText, setStepText] = useState('📦 Default AVL tree created with auto-balancing.')
    const [customVal, setCustomVal] = useState('25')
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const clearTimer = () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null } }

    const layout = buildLayout(tree)
    const size = countAVL(tree)
    const treeH = tree?.height ?? 0

    const handleCreate = useCallback(() => { clearTimer(); setTree(buildDefault()); setHlValue(null); setFoundValue(null); setStepText('📦 Default AVL: 30,20,40,10,25,35,50,5,15 — auto-balanced.') }, [])
    const handleInsert = useCallback(() => {
        clearTimer(); const v = Math.floor(Math.random() * 90) + 10
        setTree(p => insertAVL(p, v)); setHlValue(v); setFoundValue(null)
        setStepText(`➕ Inserted ${v}. Rotations applied if |bf| > 1.`)
    }, [])
    const handleInsertCustom = useCallback(() => {
        clearTimer(); const v = parseInt(customVal, 10); if (isNaN(v)) return
        setTree(p => insertAVL(p, v)); setHlValue(v); setFoundValue(null)
        setStepText(`➕ Inserted ${v}. Rebalanced if needed.`)
    }, [customVal])
    const handleSearch = useCallback(() => {
        clearTimer(); const target = 45; const f = searchAVL(tree, target)
        if (f) { setFoundValue(target); setHlValue(null); setStepText(`🔍 Found ${target}! O(log n). Height=${treeH}.`) }
        else { clearTimer(); setFoundValue(null); setHlValue(null); setStepText(`❌ ${target} not found.`) }
    }, [tree, treeH])
    const handleDelete = useCallback(() => {
        clearTimer(); const target = 20
        setTree(p => deleteAVL(p, target)); setHlValue(null); setFoundValue(null)
        setStepText(`✖️ Deleted ${target}. Rebalanced with rotations.`)
    }, [])
    const handleTraverse = useCallback(() => {
        clearTimer(); if (!tree) { setStepText('🚶 Tree empty.'); return }
        const vals = inorderAVL(tree); setStepText(`🚶 In-order: ${vals.join(' → ')}`)
        let i = 0
        timerRef.current = setInterval(() => {
            if (i < vals.length) { setHlValue(vals[i]); setFoundValue(null); i++ }
            else { clearTimer(); setHlValue(null); setStepText(`✅ In-order complete: ${vals.join(' → ')}`) }
        }, 650)
    }, [tree])
    const handleClear = useCallback(() => { clearTimer(); setTree(null); setHlValue(null); setFoundValue(null); setStepText('🧹 Cleared.') }, [])
    useEffect(() => () => clearTimer(), [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>⚖️ AVL tree</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    |bf| ≤ 1 · LL · RR · LR · RL rotations · O(log n)
                </span>
                <span style={{ marginLeft: 'auto', color: T.muted, fontSize: 12 }}>
                    root: <strong style={{ color: T.accent }}>{tree?.value ?? '—'}</strong> · h: <strong style={{ color: T.accent }}>{treeH}</strong> · n: <strong style={{ color: T.accent }}>{size}</strong>
                </span>
            </div>

            {/* bf legend */}
            <div style={{ display: 'flex', gap: 14, marginBottom: 14, flexWrap: 'wrap' }}>
                {[['#22c55e', 'bf=0 balanced'], ['#eab308', 'bf=±1 ok'], ['#ef4444', 'bf=±2 rotate!']].map(([color, label]) => (
                    <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: T.muted }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: color as string, display: 'inline-block' }} />
                        <strong style={{ color: color as string }}>{label.split(' ')[0]}</strong> {label.split(' ').slice(1).join(' ')}
                    </span>
                ))}
            </div>

            {/* FULL-WIDTH tree panel */}
            <div style={{
                background: T.surface, borderRadius: 14, padding: '20px',
                border: `1px solid ${T.border}`, marginBottom: 16,
                minHeight: 220, display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflowX: 'auto',
            }}>
                <TreeSVG layout={layout} hlValue={hlValue} foundValue={foundValue} />
            </div>

            {/* controls */}
            <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                <div style={{ background: T.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${T.border}`, marginBottom: 14 }}>
                    <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                    <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                    <ActionBtn onClick={handleInsert} primary>➕ Insert random</ActionBtn>
                    <ActionBtn onClick={handleSearch}>🔍 Search 45</ActionBtn>
                    <ActionBtn onClick={handleDelete}>✖️ Delete 20</ActionBtn>
                    <ActionBtn onClick={handleTraverse}>🚶 In-order</ActionBtn>
                    <ActionBtn onClick={handleClear}>🧹 Clear</ActionBtn>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input type="number" value={customVal} onChange={e => setCustomVal(e.target.value)}
                        placeholder="value"
                        style={{
                            background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                            padding: '8px 14px', color: T.text, width: 120, fontSize: 13,
                            outline: 'none', fontFamily: 'monospace',
                        }} />
                    <ActionBtn onClick={handleInsertCustom} primary>add</ActionBtn>
                </div>
            </div>
        </div>
    )
}
