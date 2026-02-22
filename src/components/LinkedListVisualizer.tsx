import { useState, useCallback, useRef } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    text: '#ffffff', muted: '#a1a1aa',
    nodeBorder: '#3f3f46', found: '#22c55e',
    fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

function ActionBtn({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
    const [pressed, setPressed] = useState(false)
    const [hov, setHov] = useState(false)
    return (
        <button onClick={onClick}
            onMouseEnter={() => setHov(true)} onMouseLeave={() => { setHov(false); setPressed(false) }}
            onMouseDown={() => setPressed(true)} onMouseUp={() => setPressed(false)}
            style={{
                background: primary ? (hov ? '#cbb500' : T.accent) : (hov ? '#3f3f46' : T.card),
                border: `1.5px solid ${primary ? T.accent : T.border}`, borderRadius: 8,
                padding: '8px 14px', color: primary ? '#000' : T.text,
                fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: T.fontFamily,
                transition: 'all 0.1s', transform: pressed ? 'scale(0.96)' : 'scale(1)', flex: '1 0 auto',
            }}>{children}</button>
    )
}

interface LLNode { id: number; value: string; next: number | null; prev: number | null }

let _id = 0
const uid = () => ++_id

export default function LinkedListVisualizer() {
    const [nodes, setNodes] = useState<LLNode[]>([])
    const [headId, setHeadId] = useState<number | null>(null)
    const [tailId, setTailId] = useState<number | null>(null)
    const [isDoubly, setIsDoubly] = useState(false)
    const [hlId, setHlId] = useState<number | null>(null)
    const [foundId, setFoundId] = useState<number | null>(null)
    const [stepText, setStepText] = useState('📦 Press Create to initialise a linked list.')
    const [customVal, setCustomVal] = useState('node')
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const clearHL = () => { setHlId(null); setFoundId(null) }
    const flash = (id: number | null, found = false) => {
        timerRef.current && clearTimeout(timerRef.current)
        if (found) setFoundId(id)
        else setHlId(id)
        timerRef.current = setTimeout(clearHL, 900)
    }

    const VALS = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig', 'Grape']
    const randVal = () => VALS[Math.floor(Math.random() * VALS.length)]

    const handleCreate = useCallback(() => {
        const vals = ['Alpha', 'Beta', 'Gamma']
        const created: LLNode[] = []
        for (let i = 0; i < vals.length; i++) {
            const id = uid()
            created.push({ id, value: vals[i], next: null, prev: null })
        }
        for (let i = 0; i < created.length - 1; i++) {
            created[i].next = created[i + 1].id
            if (isDoubly) created[i + 1].prev = created[i].id
        }
        setNodes(created)
        setHeadId(created[0].id)
        setTailId(created[created.length - 1].id)
        clearHL()
        setStepText(`📦 ${isDoubly ? 'Doubly' : 'Singly'} linked list created: Alpha → Beta → Gamma`)
    }, [isDoubly])

    const handleAddTail = useCallback(() => {
        const val = randVal()
        const newNode: LLNode = { id: uid(), value: val, next: null, prev: null }
        setNodes(prev => {
            const ns = [...prev]
            if (tailId !== null) {
                const tail = ns.find(n => n.id === tailId)!
                tail.next = newNode.id
                if (isDoubly) newNode.prev = tailId
            }
            return [...ns, newNode]
        })
        setTailId(newNode.id)
        if (headId === null) setHeadId(newNode.id)
        flash(newNode.id)
        setStepText(`➕ Added "${val}" at tail. O(1) with tail pointer.`)
    }, [tailId, headId, isDoubly])

    const handleAddHead = useCallback(() => {
        const val = randVal()
        const newNode: LLNode = { id: uid(), value: val, next: headId, prev: null }
        if (isDoubly && headId !== null) {
            setNodes(prev => prev.map(n => n.id === headId ? { ...n, prev: newNode.id } : n))
        }
        setNodes(prev => [newNode, ...prev])
        setHeadId(newNode.id)
        if (tailId === null) setTailId(newNode.id)
        flash(newNode.id)
        setStepText(`➕ Added "${val}" at head. O(1).`)
    }, [headId, tailId, isDoubly])

    const handleRemoveTail = useCallback(() => {
        if (nodes.length === 0) { setStepText('⚠️ List empty.'); return }
        const removedVal = nodes.find(n => n.id === tailId)?.value ?? ''
        if (nodes.length === 1) {
            setNodes([]); setHeadId(null); setTailId(null)
        } else {
            const newTailNode = nodes.find(n => n.next === tailId)
            if (newTailNode) {
                setTailId(newTailNode.id)
                setNodes(prev => prev.filter(n => n.id !== tailId).map(n => n.id === newTailNode.id ? { ...n, next: null } : n))
            }
        }
        clearHL()
        setStepText(`✖️ Removed tail "${removedVal}". O(n) to find new tail without tail pointer.`)
    }, [nodes, tailId])

    const handleRemoveHead = useCallback(() => {
        if (nodes.length === 0) { setStepText('⚠️ List empty.'); return }
        const removedVal = nodes.find(n => n.id === headId)?.value ?? ''
        const headNode = nodes.find(n => n.id === headId)
        if (nodes.length === 1) {
            setNodes([]); setHeadId(null); setTailId(null)
        } else {
            setHeadId(headNode?.next ?? null)
            setNodes(prev => prev.filter(n => n.id !== headId))
        }
        clearHL()
        setStepText(`✖️ Removed head "${removedVal}". O(1).`)
    }, [nodes, headId])

    const handleSearch = useCallback(() => {
        const target = 'Beta'
        let cur = headId
        const visited: number[] = []
        while (cur !== null) {
            const node = nodes.find(n => n.id === cur)
            if (!node) break
            visited.push(node.id)
            if (node.value === target) {
                flash(node.id, true)
                setStepText(`🔍 Found "${target}" after ${visited.length} steps. O(n).`)
                return
            }
            cur = node.next
        }
        setStepText(`❌ "${target}" not found.`)
    }, [nodes, headId])

    const handleCustomAdd = useCallback(() => {
        const val = customVal.trim()
        if (!val) return
        const newNode: LLNode = { id: uid(), value: val, next: null, prev: null }
        setNodes(prev => {
            const ns = [...prev]
            if (tailId !== null) {
                const tail = ns.find(n => n.id === tailId)!
                tail.next = newNode.id
                if (isDoubly) newNode.prev = tailId
            }
            return [...ns, newNode]
        })
        setTailId(newNode.id)
        if (headId === null) setHeadId(newNode.id)
        flash(newNode.id)
        setStepText(`➕ Added "${val}" at tail.`)
    }, [customVal, tailId, headId, isDoubly])

    // Build ordered list by following .next pointers
    const orderedNodes: LLNode[] = []
    let cur: number | null = headId
    const seen = new Set<number>()
    while (cur !== null && !seen.has(cur)) {
        const node = nodes.find(n => n.id === cur)
        if (!node) break
        orderedNodes.push(node)
        seen.add(cur)
        cur = node.next
    }

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>
                    🔗 linked list
                </span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>
                    O(1) head/tail insert · O(n) search
                </span>
                <span style={{ marginLeft: 'auto' }}>
                    <div style={{ display: 'flex', background: T.surface, borderRadius: 8, border: `1px solid ${T.border}`, overflow: 'hidden' }}>
                        {[['Singly', false] as const, ['Doubly', true] as const].map(([lbl, val]) => (
                            <button key={lbl} onClick={() => setIsDoubly(val)} style={{
                                padding: '6px 16px', border: 'none', fontFamily: T.fontFamily,
                                background: isDoubly === val ? T.accent : 'transparent',
                                color: isDoubly === val ? '#000' : T.muted,
                                fontWeight: 700, fontSize: 12, cursor: 'pointer', transition: 'all 0.1s',
                            }}>{lbl}</button>
                        ))}
                    </div>
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
                {/* nodes visual */}
                <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                    <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {isDoubly ? 'Doubly' : 'Singly'} Linked List
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', minHeight: 60 }}>
                        {orderedNodes.length === 0 && <span style={{ color: '#3f3f46', fontSize: 13, fontStyle: 'italic' }}>— empty —</span>}
                        {orderedNodes.map((node, i) => {
                            const isHL = node.id === hlId
                            const isFound = node.id === foundId
                            return (
                                <div key={node.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <div style={{
                                        background: isHL ? T.accentDim : isFound ? 'rgba(34,197,94,0.12)' : T.card,
                                        border: `2px solid ${isHL ? T.accent : isFound ? T.found : T.nodeBorder}`,
                                        borderRadius: 10, padding: '8px 12px',
                                        transition: 'all 0.2s',
                                        boxShadow: isHL ? `0 0 14px ${T.accentDim}` : 'none',
                                    }}>
                                        {i === 0 && <span style={{ fontSize: 9, color: T.accent, display: 'block', marginBottom: 2, fontWeight: 700 }}>HEAD</span>}
                                        {i === orderedNodes.length - 1 && i !== 0 && <span style={{ fontSize: 9, color: '#60a5fa', display: 'block', marginBottom: 2, fontWeight: 700 }}>TAIL</span>}
                                        <span style={{ fontSize: 13, color: T.text, fontWeight: 700 }}>{node.value}</span>
                                        {isDoubly && (
                                            <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                                                <span style={{ fontSize: 9, color: T.muted, background: T.surface, borderRadius: 4, padding: '1px 5px' }}>prev</span>
                                                <span style={{ fontSize: 9, color: T.muted, background: T.surface, borderRadius: 4, padding: '1px 5px' }}>next</span>
                                            </div>
                                        )}
                                    </div>
                                    {i < orderedNodes.length - 1 && (
                                        <span style={{ color: T.accent, fontWeight: 700, fontSize: 14 }}>
                                            {isDoubly ? '⇌' : '→'}
                                        </span>
                                    )}
                                    {i === orderedNodes.length - 1 && <span style={{ color: '#3f3f46', fontSize: 12, fontWeight: 600 }}>→ NULL</span>}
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
                        <ActionBtn onClick={handleAddTail} primary>➕ Add tail</ActionBtn>
                        <ActionBtn onClick={handleAddHead}>➕ Add head</ActionBtn>
                        <ActionBtn onClick={handleRemoveTail}>✖️ Remove tail</ActionBtn>
                        <ActionBtn onClick={handleRemoveHead}>✖️ Remove head</ActionBtn>
                        <ActionBtn onClick={handleSearch}>🔍 Search Beta</ActionBtn>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <input value={customVal} onChange={e => setCustomVal(e.target.value)}
                            placeholder="node value"
                            style={{
                                background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8,
                                padding: '8px 14px', color: T.text, flex: 1, fontSize: 13,
                                outline: 'none', fontFamily: T.fontFamily,
                            }} />
                        <ActionBtn onClick={handleCustomAdd} primary>add</ActionBtn>
                    </div>
                    <div style={{ marginTop: 12, background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                        ⚡ size: <strong style={{ color: T.accent }}>{orderedNodes.length}</strong>
                        {' '}· mode: <strong style={{ color: T.accent }}>{isDoubly ? 'doubly' : 'singly'}</strong>
                    </div>
                </div>
            </div>
        </div>
    )
}
