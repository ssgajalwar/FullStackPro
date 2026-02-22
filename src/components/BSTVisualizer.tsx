import { useState, useCallback, useRef, useEffect } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    found: '#22c55e', foundDim: 'rgba(34,197,94,0.15)',
    text: '#ffffff', muted: '#a1a1aa', nodeFill: '#27272a', nodeBorder: '#3f3f46',
    edge: '#3f3f46', fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

// ─── BST logic ────────────────────────────────────────────────────────────────
interface BSTNode { value: number; left: BSTNode | null; right: BSTNode | null }
interface LayoutNode { value: number; x: number; y: number; parentX?: number; parentY?: number }

function insertBST(root: BSTNode | null, v: number): BSTNode {
    if (!root) return { value: v, left: null, right: null }
    if (v < root.value) return { ...root, left: insertBST(root.left, v) }
    if (v > root.value) return { ...root, right: insertBST(root.right, v) }
    return root
}
function deleteBST(root: BSTNode | null, v: number): BSTNode | null {
    if (!root) return null
    if (v < root.value) return { ...root, left: deleteBST(root.left, v) }
    if (v > root.value) return { ...root, right: deleteBST(root.right, v) }
    if (!root.left && !root.right) return null
    if (!root.left) return root.right
    if (!root.right) return root.left
    let min = root.right; while (min.left) min = min.left
    return { ...root, value: min.value, right: deleteBST(root.right, min.value) }
}
function inorderBST(root: BSTNode | null): number[] {
    if (!root) return []
    return [...inorderBST(root.left), root.value, ...inorderBST(root.right)]
}
function countBST(root: BSTNode | null): number { if (!root) return 0; return 1 + countBST(root.left) + countBST(root.right) }

const NODE_R = 22, H_GAP = 52, V_GAP = 64

function buildLayout(root: BSTNode | null): LayoutNode[] {
    const posMap = new Map<number, { x: number; y: number }>()
    let counter = 0
    function assignPos(n: BSTNode | null, d: number) {
        if (!n) return
        assignPos(n.left, d + 1)
        posMap.set(n.value, { x: counter * H_GAP + NODE_R + 8, y: d * V_GAP + NODE_R + 12 })
        counter++
        assignPos(n.right, d + 1)
    }
    assignPos(root, 0)
    const layout: LayoutNode[] = []
    function collect(n: BSTNode | null, pv?: number) {
        if (!n) return
        const p = posMap.get(n.value)!
        const pp = pv !== undefined ? posMap.get(pv) : undefined
        layout.push({ value: n.value, x: p.x, y: p.y, parentX: pp?.x, parentY: pp?.y })
        collect(n.left, n.value); collect(n.right, n.value)
    }
    collect(root)
    return layout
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
    if (layout.length === 0) return <div style={{ color: T.muted, padding: '2rem', textAlign: 'center', fontStyle: 'italic' }}>∅ empty tree</div>
    const maxX = Math.max(...layout.map(n => n.x)) + NODE_R + 12
    const maxY = Math.max(...layout.map(n => n.y)) + NODE_R + 18
    return (
        <svg width={maxX} height={maxY} style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}>
            {layout.map(n => n.parentX !== undefined ? (
                <line key={`e-${n.value}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y}
                    stroke={T.edge} strokeWidth={1.5} />
            ) : null)}
            {layout.map(n => {
                const isHL = n.value === hlValue
                const isF = n.value === foundValue
                return (
                    <g key={`n-${n.value}`}>
                        <circle cx={n.x} cy={n.y} r={NODE_R}
                            fill={isHL ? T.accentDim : isF ? T.foundDim : T.nodeFill}
                            stroke={isHL ? T.accent : isF ? T.found : T.nodeBorder} strokeWidth={isHL || isF ? 2.5 : 1.5}
                            style={{ filter: isHL ? `drop-shadow(0 0 6px ${T.accentDim})` : isF ? `drop-shadow(0 0 6px ${T.foundDim})` : undefined, transition: 'all 0.2s' }} />
                        <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="middle"
                            fill={isHL ? T.accent : isF ? T.found : T.text}
                            fontSize={12} fontWeight={700} fontFamily="monospace">{n.value}</text>
                    </g>
                )
            })}
        </svg>
    )
}

const DEFAULT = [50, 30, 70, 20, 40, 60, 80]
function buildDefault(): BSTNode | null { let r: BSTNode | null = null; DEFAULT.forEach(v => r = insertBST(r, v)); return r }

export default function BSTVisualizer() {
    const [tree, setTree] = useState<BSTNode | null>(buildDefault)
    const [hlValue, setHlValue] = useState<number | null>(null)
    const [foundValue, setFoundValue] = useState<number | null>(null)
    const [stepText, setStepText] = useState('📦 Default BST created: 50, 30, 70, 20, 40, 60, 80')
    const [customVal, setCustomVal] = useState('25')
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const clearTimer = () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null } }

    const layout = buildLayout(tree)
    const size = countBST(tree)

    const handleCreate = useCallback(() => { clearTimer(); setTree(buildDefault()); setHlValue(null); setFoundValue(null); setStepText('📦 Default BST: 50, 30, 70, 20, 40, 60, 80.') }, [])
    const handleInsert = useCallback(() => {
        clearTimer(); const v = Math.floor(Math.random() * 90) + 10
        setTree(p => insertBST(p, v)); setHlValue(v); setFoundValue(null)
        setStepText(`➕ Inserted ${v}. BST property maintained.`)
    }, [])
    const handleInsertCustom = useCallback(() => {
        clearTimer(); const v = parseInt(customVal, 10); if (isNaN(v)) return
        setTree(p => insertBST(p, v)); setHlValue(v); setFoundValue(null)
        setStepText(`➕ Inserted ${v}.`)
    }, [customVal])
    const handleSearch = useCallback(() => {
        clearTimer(); const target = 50
        let n = tree; const path: number[] = []
        while (n) { path.push(n.value); if (n.value === target) break; n = target < n.value ? n.left : n.right }
        if (n && n.value === target) { setFoundValue(target); setHlValue(null); setStepText(`🔍 Found ${target}. Path: ${path.join(' → ')}. O(log n) avg.`) }
        else { setFoundValue(null); setHlValue(null); setStepText(`❌ ${target} not found.`) }
    }, [tree])
    const handleDelete = useCallback(() => {
        clearTimer(); const target = 30
        setTree(p => deleteBST(p, target)); setHlValue(null); setFoundValue(null)
        setStepText(`✖️ Deleted ${target}. In-order successor used when needed.`)
    }, [])
    const handleTraverse = useCallback(() => {
        clearTimer(); if (!tree) { setStepText('🚶 Tree empty.'); return }
        const vals = inorderBST(tree)
        setStepText(`🚶 In-order: ${vals.join(' → ')}`)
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
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>🌳 BST</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    left &lt; node &lt; right · O(h) operations
                </span>
                <span style={{ marginLeft: 'auto', color: T.muted, fontSize: 12 }}>
                    root: <strong style={{ color: T.accent }}>{tree?.value ?? '—'}</strong> · size: <strong style={{ color: T.accent }}>{size}</strong>
                </span>
            </div>

            {/* FULL-WIDTH tree panel */}
            <div style={{
                background: T.surface, borderRadius: 14, padding: '20px',
                border: `1px solid ${T.border}`, marginBottom: 16,
                minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflowX: 'auto',
            }}>
                <TreeSVG layout={layout} hlValue={hlValue} foundValue={foundValue} />
            </div>

            {/* controls row */}
            <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                <div style={{ background: T.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${T.border}`, marginBottom: 14 }}>
                    <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                    <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                    <ActionBtn onClick={handleInsert} primary>➕ Insert random</ActionBtn>
                    <ActionBtn onClick={handleSearch}>🔍 Search 50</ActionBtn>
                    <ActionBtn onClick={handleDelete}>✖️ Delete 30</ActionBtn>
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

            {/* legend */}
            <div style={{ marginTop: 14, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {[['#ffe300', 'highlighted'], ['#22c55e', 'found'], ['#3f3f46', 'default']].map(([color, label]) => (
                    <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: T.muted }}>
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: color as string, display: 'inline-block', border: `1px solid ${color}` }} />
                        {label}
                    </span>
                ))}
            </div>
        </div>
    )
}
