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

const NUM_BUCKETS = 8
interface HTNode { key: string; value: string }
type Bucket = HTNode[]

function hashFn(key: string): number {
    let h = 0
    for (const c of key) h = (h * 31 + c.charCodeAt(0)) % NUM_BUCKETS
    return h
}

function emptyTable(): Bucket[] { return Array.from({ length: NUM_BUCKETS }, () => []) }
function defaultTable(): Bucket[] {
    const t = emptyTable()
    const pairs: [string, string][] = [['name', 'Alice'], ['age', '30'], ['city', 'NYC'], ['lang', 'TS'], ['job', 'Dev']]
    pairs.forEach(([k, v]) => t[hashFn(k)].push({ key: k, value: v }))
    return t
}

export default function HashTableVisualizer() {
    const [table, setTable] = useState<Bucket[]>(defaultTable)
    const [isMap, setIsMap] = useState(true)
    const [hlKey, setHlKey] = useState<string | null>(null)
    const [stepText, setStepText] = useState('📦 Default hash table with 5 entries.')
    const [customKey, setCustomKey] = useState('hello')
    const [customVal, setCustomVal] = useState('world')

    const size = table.reduce((s, b) => s + b.length, 0)
    const loadFactor = (size / NUM_BUCKETS).toFixed(2)

    const insert = useCallback((key: string, value: string) => {
        const idx = hashFn(key)
        setTable(prev => {
            const next = prev.map(b => [...b])
            const bucket = next[idx]
            const existing = bucket.findIndex(n => n.key === key)
            if (existing >= 0) bucket[existing] = { key, value }
            else bucket.push({ key, value: isMap ? value : '' })
            return next
        })
        setHlKey(key)
        setTimeout(() => setHlKey(null), 900)
        setStepText(`➕ Inserted "${key}"${isMap ? `="${value}"` : ''}. Hash: ${idx}. O(1) avg.`)
    }, [isMap])

    const search = useCallback((key: string) => {
        const idx = hashFn(key)
        const found = table[idx].find(n => n.key === key)
        if (found) {
            setHlKey(key)
            setTimeout(() => setHlKey(null), 900)
            setStepText(`🔍 Found "${key}"${isMap ? `="${found.value}"` : ''} in bucket ${idx}. O(1) avg.`)
        } else {
            setStepText(`❌ "${key}" not found. Hash: ${idx}.`)
        }
    }, [table, isMap])

    const deleteKey = useCallback((key: string) => {
        const idx = hashFn(key)
        setTable(prev => {
            const next = prev.map(b => [...b])
            next[idx] = next[idx].filter(n => n.key !== key)
            return next
        })
        setHlKey(null)
        setStepText(`✖️ Deleted "${key}" from bucket ${idx}.`)
    }, [])

    const handleInsertRandom = useCallback(() => {
        const pairs: [string, string][] = [['user', 'Bob'], ['score', '99'], ['theme', 'dark'], ['mode', 'strict'], ['tag', 'ts']]
        const [k, v] = pairs[Math.floor(Math.random() * pairs.length)]
        insert(k, v)
    }, [insert])

    const handleClear = useCallback(() => {
        setTable(emptyTable())
        setHlKey(null)
        setStepText('🧹 Table cleared.')
    }, [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>
                    #️⃣ hash table
                </span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    {NUM_BUCKETS} buckets · separate chaining · O(1) avg
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    <div style={{ display: 'flex', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}`, overflow: 'hidden' }}>
                        {[['Map', true] as const, ['Set', false] as const].map(([lbl, val]) => (
                            <button key={lbl} onClick={() => setIsMap(val)} style={{
                                padding: '6px 16px', border: 'none', fontFamily: T.fontFamily,
                                background: isMap === val ? T.accent : 'transparent',
                                color: isMap === val ? '#000' : T.muted,
                                fontWeight: 700, fontSize: 12, cursor: 'pointer', transition: 'all 0.1s',
                            }}>{lbl}</button>
                        ))}
                    </div>
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                {/* buckets visual */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Buckets (hash % {NUM_BUCKETS})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {table.map((bucket, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{
                                    background: T.card, border: `1px solid ${T.border}`, borderRadius: 6,
                                    width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 11, color: T.accent, fontWeight: 800, flexShrink: 0,
                                }}>{i}</div>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {bucket.length === 0 && (
                                        <span style={{ fontSize: 12, color: '#3f3f46', fontStyle: 'italic' }}>∅</span>
                                    )}
                                    {bucket.map((n, j) => {
                                        const isHL = n.key === hlKey
                                        return (
                                            <div key={j} style={{
                                                background: isHL ? T.accentDim : T.card,
                                                border: `1.5px solid ${isHL ? T.accent : T.nodeBorder}`,
                                                borderRadius: 8, padding: '4px 10px',
                                                display: 'flex', alignItems: 'center', gap: 6,
                                                transition: 'all 0.2s',
                                            }}>
                                                <span style={{ fontSize: 12, color: T.accent, fontWeight: 700 }}>{n.key}</span>
                                                {isMap && <><span style={{ fontSize: 10, color: T.muted }}>→</span><span style={{ fontSize: 12, color: T.text }}>{n.value}</span></>}
                                                {j < bucket.length - 1 && <span style={{ fontSize: 10, color: '#3f3f46' }}>→</span>}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                        <span style={{ background: T.card, borderRadius: 6, padding: '4px 12px', fontSize: 12, color: T.muted, border: `1px solid ${T.border}` }}>
                            size: <strong style={{ color: T.accent }}>{size}</strong>
                        </span>
                        <span style={{ background: T.card, borderRadius: 6, padding: '4px 12px', fontSize: 12, color: T.muted, border: `1px solid ${T.border}` }}>
                            load: <strong style={{ color: parseFloat(loadFactor) > 0.75 ? '#ef4444' : T.accent }}>{loadFactor}</strong>
                        </span>
                    </div>
                </div>

                {/* controls */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ background: T.card, borderRadius: 10, padding: '14px', border: `1px solid ${T.border}`, marginBottom: 14, flex: 1 }}>
                        <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
                        <ActionBtn onClick={() => setTable(defaultTable())}>📦 Default</ActionBtn>
                        <ActionBtn onClick={handleInsertRandom} primary>➕ Insert random</ActionBtn>
                        <ActionBtn onClick={() => search('name')}>🔍 Search "name"</ActionBtn>
                        <ActionBtn onClick={() => deleteKey('age')}>✖️ Delete "age"</ActionBtn>
                        <ActionBtn onClick={handleClear}>🧹 Clear</ActionBtn>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                        <input value={customKey} onChange={e => setCustomKey(e.target.value)}
                            placeholder="key"
                            style={{
                                background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                                padding: '8px 12px', color: T.text, flex: 1, fontSize: 13, outline: 'none', fontFamily: T.fontFamily,
                            }} />
                        {isMap && <input value={customVal} onChange={e => setCustomVal(e.target.value)}
                            placeholder="value"
                            style={{
                                background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                                padding: '8px 12px', color: T.text, flex: 1, fontSize: 13, outline: 'none', fontFamily: T.fontFamily,
                            }} />}
                        <ActionBtn onClick={() => insert(customKey, customVal)} primary>add</ActionBtn>
                    </div>
                    <div style={{ background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                        ⚡ {isMap ? 'map' : 'set'} · size: <strong style={{ color: T.accent }}>{size}</strong> · load: <strong style={{ color: T.accent }}>{loadFactor}</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
