import { useState, useCallback, useRef } from 'react'

// ─── theme tokens ─────────────────────────────────────────────────────────────
const T = {
    bg: '#121212',
    surface: '#18181b',
    card: '#1e1e1e',
    border: '#27272a',
    accent: '#ffe300',
    accentDim: 'rgba(255,227,0,0.12)',
    text: '#ffffff',
    muted: '#a1a1aa',
    nodeDefault: '#27272a',
    nodeBorder: '#3f3f46',
    nodeHL: '#ffe300',
    nodeHLBorder: '#ffe300',
    found: '#22c55e',
    fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

// ─── action button ────────────────────────────────────────────────────────────
function ActionBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
    const [pressed, setPressed] = useState(false)
    const [hov, setHov] = useState(false)
    return (
        <button onClick={onClick}
            onMouseEnter={() => setHov(true)} onMouseLeave={() => { setHov(false); setPressed(false) }}
            onMouseDown={() => setPressed(true)} onMouseUp={() => setPressed(false)}
            style={{
                background: primary ? (hov ? '#cbb500' : T.accent) : (hov ? '#3f3f46' : T.card),
                border: `1.5px solid ${primary ? T.accent : T.border}`,
                borderRadius: 8, padding: '8px 14px',
                color: primary ? '#000' : T.text,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily,
                transition: 'all 0.1s',
                boxShadow: pressed ? 'none' : hov ? `0 0 12px ${T.accentDim}` : 'none',
                transform: pressed ? 'scale(0.96)' : 'scale(1)',
                flex: '1 0 auto',
            }}>{children}</button>
    )
}

// ─── types ────────────────────────────────────────────────────────────────────
type CellState = 'default' | 'highlight' | 'found'

export default function FruitsArrayVisualizer() {
    const [arr, setArr] = useState<string[]>([])
    const [cellStates, setCellStates] = useState<CellState[]>([])
    const [stepText, setStepText] = useState('📦 Press Create to initialise the array.')
    const [customVal, setCustomVal] = useState('mango')
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const FRUITS = ['🍎 apple', '🍌 banana', '🍇 grape', '🫐 blueberry', '🍊 orange', '🍓 strawberry', '🥭 mango']

    const flash = (states: CellState[], delay = 600) => {
        timerRef.current && clearTimeout(timerRef.current)
        setCellStates(states)
        timerRef.current = setTimeout(() => {
            setCellStates(prev => prev.map(() => 'default'))
        }, delay)
    }

    const handleCreate = useCallback(() => {
        const fruits = FRUITS.slice(0, 4)
        setArr(fruits)
        setCellStates(fruits.map(() => 'default'))
        setStepText('📦 Array created with 4 fruits. O(1) access by index.')
    }, [])

    const handleAddTail = useCallback(() => {
        const f = FRUITS[Math.floor(Math.random() * FRUITS.length)]
        setArr(prev => {
            const next = [...prev, f]
            flash(next.map((_, i) => i === next.length - 1 ? 'highlight' : 'default'))
            setStepText(`➕ Added "${f}" at tail (index ${next.length - 1}). O(1) amortized.`)
            return next
        })
    }, [])

    const handleAddHead = useCallback(() => {
        const f = FRUITS[Math.floor(Math.random() * FRUITS.length)]
        setArr(prev => {
            const next = [f, ...prev]
            flash(next.map((_, i) => i === 0 ? 'highlight' : 'default'))
            setStepText(`➕ Added "${f}" at head. O(n) — shifted all elements.`)
            return next
        })
    }, [])

    const handleRemoveTail = useCallback(() => {
        setArr(prev => {
            if (!prev.length) { setStepText('⚠️ Array is empty.'); return prev }
            const removed = prev[prev.length - 1]
            setStepText(`✖️ Removed tail "${removed}". O(1).`)
            return prev.slice(0, -1)
        })
    }, [])

    const handleRemoveHead = useCallback(() => {
        setArr(prev => {
            if (!prev.length) { setStepText('⚠️ Array is empty.'); return prev }
            const removed = prev[0]
            setStepText(`✖️ Removed head "${removed}". O(n) — shifted all elements.`)
            return prev.slice(1)
        })
    }, [])

    const handleSearch = useCallback(() => {
        const target = 'mango'
        const fullTarget = FRUITS.find(f => f.includes(target)) ?? target
        setArr(prev => {
            const idx = prev.findIndex(f => f.includes(target))
            if (idx === -1) {
                flash(prev.map(() => 'default'))
                setStepText(`🔍 "${target}" not found. O(n) linear scan.`)
            } else {
                flash(prev.map((_, i) => i === idx ? 'found' : 'default'))
                setStepText(`🔍 Found "${fullTarget}" at index ${idx}. O(n) linear scan.`)
            }
            return prev
        })
    }, [])

    const handleCustomAdd = useCallback(() => {
        const val = customVal.trim()
        if (!val) return
        setArr(prev => {
            const next = [...prev, val]
            flash(next.map((_, i) => i === next.length - 1 ? 'highlight' : 'default'))
            setStepText(`➕ Added "${val}" at tail.`)
            return next
        })
    }, [customVal])

    const handleClear = useCallback(() => {
        setArr([]); setCellStates([])
        setStepText('🧹 Array cleared.')
    }, [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{
                    background: T.accent, color: '#000', borderRadius: 6,
                    padding: '4px 14px', fontWeight: 800, fontSize: 13,
                }}>📦 array</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    O(1) access · O(n) insert/delete at head
                </span>
                <span style={{ marginLeft: 'auto', color: T.muted, fontSize: 12 }}>contiguous memory</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                {/* array visual */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Array elements</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, minHeight: 72, alignItems: 'center' }}>
                        {arr.length === 0 && <span style={{ color: '#3f3f46', fontStyle: 'italic', fontSize: 13 }}>— empty —</span>}
                        {arr.map((item, i) => {
                            const state = cellStates[i] ?? 'default'
                            const isHL = state === 'highlight'
                            const isFound = state === 'found'
                            return (
                                <div key={i} style={{
                                    background: isHL ? T.accentDim : isFound ? 'rgba(34,197,94,0.12)' : T.card,
                                    border: `2px solid ${isHL ? T.accent : isFound ? T.found : T.nodeBorder}`,
                                    borderRadius: 10, padding: '10px 14px',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                                    transition: 'all 0.2s',
                                    boxShadow: isHL ? `0 0 14px ${T.accentDim}` : 'none',
                                    minWidth: 70,
                                }}>
                                    <span style={{ fontSize: 11, color: T.accent, fontWeight: 700, marginBottom: 3 }}>[{i}]</span>
                                    <span style={{ fontSize: 13, color: T.text, fontWeight: 600 }}>{item}</span>
                                </div>
                            )
                        })}
                    </div>

                    {/* memory row */}
                    {arr.length > 0 && (
                        <div style={{ marginTop: 16, background: T.card, borderRadius: 8, padding: '10px 14px', border: `1px solid ${T.border}` }}>
                            <div style={{ fontSize: 11, color: T.muted, marginBottom: 6, fontWeight: 600 }}>Memory layout (contiguous)</div>
                            <div style={{ display: 'flex', gap: 4 }}>
                                {arr.map((_, i) => (
                                    <div key={i} style={{
                                        flex: 1, background: T.surface, border: `1px solid ${T.border}`,
                                        borderRadius: 4, padding: '4px 0', textAlign: 'center',
                                        fontSize: 10, color: T.muted,
                                    }}>0x{(200 + i * 4).toString(16).toUpperCase()}</div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* controls */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: T.card, borderRadius: 10, padding: '14px', border: `1px solid ${T.border}`, marginBottom: 14, flex: 1 }}>
                        <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
                        <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                        <ActionBtn onClick={handleAddTail} primary>➕ Add tail</ActionBtn>
                        <ActionBtn onClick={handleAddHead}>➕ Add head</ActionBtn>
                        <ActionBtn onClick={handleRemoveTail}>✖️ Remove tail</ActionBtn>
                        <ActionBtn onClick={handleRemoveHead}>✖️ Remove head</ActionBtn>
                        <ActionBtn onClick={handleSearch}>🔍 Search mango</ActionBtn>
                        <ActionBtn onClick={handleClear}>🧹 Clear</ActionBtn>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <input value={customVal} onChange={e => setCustomVal(e.target.value)}
                            placeholder="custom value"
                            style={{
                                background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                                padding: '8px 14px', color: T.text, flex: 1, fontSize: 13,
                                outline: 'none', fontFamily: T.fontFamily,
                            }} />
                        <ActionBtn onClick={handleCustomAdd} primary>add</ActionBtn>
                    </div>
                    <div style={{ marginTop: 12, background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                        ⚡ size: <strong style={{ color: T.accent }}>{arr.length}</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
