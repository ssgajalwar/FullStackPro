import { useState, useCallback } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    text: '#ffffff', muted: '#a1a1aa', nodeBorder: '#3f3f46',
    fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

function ActionBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
    const [hov, setHov] = useState(false)
    return (
        <button onClick={onClick}
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                background: primary ? (hov ? '#cbb500' : T.accent) : (hov ? '#3f3f46' : T.card),
                border: `1.5px solid ${primary ? T.accent : T.border}`, borderRadius: 8,
                padding: '8px 14px', color: primary ? '#000' : T.text,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily,
                transition: 'all 0.1s', flex: '1 0 auto',
            }}>{children}</button>
    )
}

type ElItem = { id: number; value: string; highlight?: boolean }
let _eid = 0

export default function StackQueueVisualizer() {
    const [isStack, setIsStack] = useState(true)
    const [elements, setElements] = useState<ElItem[]>([])
    const [stepText, setStepText] = useState('📦 Press Create to initialise.')
    const [customVal, setCustomVal] = useState('item')

    const flash = (id: number) => {
        setElements(prev => prev.map(e => ({ ...e, highlight: e.id === id })))
        setTimeout(() => setElements(prev => prev.map(e => ({ ...e, highlight: false }))), 700)
    }

    const DEFAULTS = isStack ? ['10', '20', '30'] : ['A', 'B', 'C']

    const handleCreate = useCallback(() => {
        const items = DEFAULTS.map(v => ({ id: ++_eid, value: v }))
        setElements(items)
        setStepText(`📦 ${isStack ? 'Stack (LIFO)' : 'Queue (FIFO)'} created with 3 elements.`)
    }, [isStack])

    const handlePush = useCallback(() => {
        const val = String(Math.floor(Math.random() * 90) + 10)
        const item = { id: ++_eid, value: val }
        if (isStack) {
            setElements(prev => [item, ...prev])
        } else {
            setElements(prev => [...prev, item])
        }
        setTimeout(() => flash(item.id), 50)
        setStepText(`➕ ${isStack ? 'Pushed' : 'Enqueued'} "${val}". O(1).`)
    }, [isStack])

    const handlePop = useCallback(() => {
        if (elements.length === 0) { setStepText('⚠️ Empty!'); return }
        const target = isStack ? elements[0] : elements[0]
        const val = target.value
        setElements(prev => isStack ? prev.slice(1) : prev.slice(1))
        setStepText(`⬇️ ${isStack ? 'Popped' : 'Dequeued'} "${val}". O(1).`)
    }, [elements, isStack])

    const handlePeek = useCallback(() => {
        if (elements.length === 0) { setStepText('⚠️ Empty!'); return }
        const top = isStack ? elements[0] : elements[0]
        flash(top.id)
        setStepText(`👀 ${isStack ? 'Top' : 'Front'} = "${top.value}". O(1) peek.`)
    }, [elements, isStack])

    const handleCustomAdd = useCallback(() => {
        const val = customVal.trim()
        if (!val) return
        const item = { id: ++_eid, value: val }
        if (isStack) setElements(prev => [item, ...prev])
        else setElements(prev => [...prev, item])
        setTimeout(() => flash(item.id), 50)
        setStepText(`➕ ${isStack ? 'Pushed' : 'Enqueued'} "${val}".`)
    }, [customVal, isStack])

    const handleClear = useCallback(() => { setElements([]); setStepText('🧹 Cleared.') }, [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>
                    {isStack ? '📚 stack (LIFO)' : '🚶 queue (FIFO)'}
                </span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    {isStack ? 'push / pop from top' : 'enqueue rear · dequeue front'}
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    <div style={{ display: 'flex', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}`, overflow: 'hidden' }}>
                        {[['Stack', true] as const, ['Queue', false] as const].map(([lbl, val]) => (
                            <button key={lbl} onClick={() => { setIsStack(val); setElements([]); setStepText('Switched mode.') }}
                                style={{
                                    padding: '6px 16px', border: 'none', fontFamily: T.fontFamily,
                                    background: isStack === val ? T.accent : 'transparent',
                                    color: isStack === val ? '#000' : T.muted,
                                    fontWeight: 700, fontSize: 12, cursor: 'pointer', transition: 'all 0.1s',
                                }}>{lbl}</button>
                        ))}
                    </div>
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                {/* visual */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {isStack ? '↑ top' : 'front →'} {isStack ? '(LIFO)' : '(FIFO)'}
                    </div>
                    <div style={{
                        display: 'flex',
                        flexDirection: isStack ? 'column' : 'row',
                        flexWrap: isStack ? 'nowrap' : 'wrap',
                        gap: 8, minHeight: 60, alignItems: isStack ? 'stretch' : 'center',
                    }}>
                        {elements.length === 0 && <span style={{ color: '#3f3f46', fontSize: 13, fontStyle: 'italic' }}>— empty —</span>}
                        {elements.map((el, i) => {
                            const isTop = i === 0
                            return (
                                <div key={el.id} style={{
                                    background: el.highlight ? T.accentDim : T.card,
                                    border: `2px solid ${el.highlight ? T.accent : isTop ? T.accent : T.nodeBorder}`,
                                    borderRadius: 10, padding: '10px 16px',
                                    display: 'flex', alignItems: 'center', gap: 8,
                                    transition: 'all 0.2s',
                                    boxShadow: el.highlight ? `0 0 14px ${T.accentDim}` : 'none',
                                }}>
                                    {isTop && <span style={{ fontSize: 9, color: T.accent, fontWeight: 800 }}>{isStack ? 'TOP' : 'FRONT'}</span>}
                                    <span style={{ fontSize: 14, color: T.text, fontWeight: 700 }}>{el.value}</span>
                                    <span style={{ fontSize: 10, color: T.muted, marginLeft: 'auto' }}>[{i}]</span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* controls */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: T.card, borderRadius: 10, padding: '14px', border: `1px solid ${T.border}`, marginBottom: 14, flex: 1 }}>
                        <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
                        <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                        <ActionBtn onClick={handlePush} primary>{isStack ? '➕ Push' : '➕ Enqueue'}</ActionBtn>
                        <ActionBtn onClick={handlePop}>{isStack ? '⬇️ Pop' : '⬇️ Dequeue'}</ActionBtn>
                        <ActionBtn onClick={handlePeek}>👀 Peek</ActionBtn>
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
                        ⚡ size: <strong style={{ color: T.accent }}>{elements.length}</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
