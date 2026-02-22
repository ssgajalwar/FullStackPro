import { useState, useCallback } from 'react'

const T = {
    bg: '#121212', surface: '#18181b', card: '#1e1e1e', border: '#27272a',
    accent: '#ffe300', accentDim: 'rgba(255,227,0,0.12)',
    found: '#22c55e', foundDim: 'rgba(34,197,94,0.15)',
    text: '#ffffff', muted: '#a1a1aa', nodeFill: '#27272a', nodeBorder: '#3f3f46',
    edge: '#3f3f46', fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
}

// ─── types ─────────────────────────────────────────────────────────────────--
interface TrieNode { children: Record<string, TrieNode>; isEnd: boolean }
function makeNode(): TrieNode { return { children: {}, isEnd: false } }

function insertTrie(root: TrieNode, word: string): TrieNode {
    function go(node: TrieNode, i: number): TrieNode {
        if (i === word.length) return { ...node, isEnd: true }
        const ch = word[i]
        return { ...node, children: { ...node.children, [ch]: go(node.children[ch] ?? makeNode(), i + 1) } }
    }
    return go(root, 0)
}
function searchTrie(root: TrieNode, word: string): 'found' | 'prefix-only' | 'not-found' {
    let n: TrieNode | undefined = root
    for (const ch of word) { if (!n.children[ch]) return 'not-found'; n = n.children[ch] }
    return n.isEnd ? 'found' : 'prefix-only'
}
function deleteTrie(root: TrieNode, word: string): TrieNode {
    function go(node: TrieNode, i: number): TrieNode | null {
        if (i === word.length) {
            if (!node.isEnd) return node
            const n2 = { ...node, isEnd: false }
            return Object.keys(n2.children).length === 0 ? null : n2
        }
        const ch = word[i]
        if (!node.children[ch]) return node
        const sub = go(node.children[ch], i + 1)
        if (sub === null) {
            const { [ch]: _r, ...rest } = node.children
            const n2 = { ...node, children: rest }
            return !n2.isEnd && Object.keys(n2.children).length === 0 ? null : n2
        }
        return { ...node, children: { ...node.children, [ch]: sub } }
    }
    return go(root, 0) ?? makeNode()
}
function getAllWords(node: TrieNode, prefix = '', out: string[] = []): string[] {
    if (node.isEnd) out.push(prefix)
    for (const [ch, child] of Object.entries(node.children).sort(([a], [b]) => a.localeCompare(b)))
        getAllWords(child, prefix + ch, out)
    return out
}
function prefixWords(root: TrieNode, prefix: string): string[] {
    let n: TrieNode | undefined = root
    for (const ch of prefix) { if (!n.children[ch]) return []; n = n.children[ch] }
    return getAllWords(n, prefix)
}
function countNodes(node: TrieNode): number {
    return 1 + Object.values(node.children).reduce((s, c) => s + countNodes(c), 0)
}
function buildDefault(): TrieNode {
    let r = makeNode()
    for (const w of ['cat', 'car', 'dog', 'dot', 'bat']) r = insertTrie(r, w)
    return r
}

// ─── SVG layout ────────────────────────────────────────────────────────────--
interface LayoutNode { char: string; path: string; isEnd: boolean; x: number; y: number; parentX?: number; parentY?: number; inHL: boolean; inFound: boolean }
const NODE_R = 22, H_GAP = 54, V_GAP = 68

function buildLayout(node: TrieNode, hlPrefix: string, foundWord: string): LayoutNode[] {
    const result: LayoutNode[] = []; let counter = 0
    const xMap = new Map<string, number>()
    function assignX(n: TrieNode, path: string) {
        const keys = Object.keys(n.children).sort()
        for (const ch of keys) assignX(n.children[ch], path + ch)
        if (keys.length === 0) xMap.set(path, counter++ * H_GAP + NODE_R + 10)
        else { const xs = keys.map(ch => xMap.get(path + ch)!); xMap.set(path, (xs[0] + xs[xs.length - 1]) / 2) }
    }
    const rootKeys = Object.keys(node.children).sort()
    for (const ch of rootKeys) assignX(node.children[ch], ch)
    function collect(n: TrieNode, path: string, depth: number, parentX?: number, parentY?: number) {
        const x = xMap.get(path) ?? counter * H_GAP + NODE_R + 10
        const y = depth * V_GAP + NODE_R + 16
        const inHL = hlPrefix.length > 0 && path.length <= hlPrefix.length && hlPrefix.startsWith(path)
        const inFound = foundWord.length > 0 && foundWord.startsWith(path) && path.length <= foundWord.length
        result.push({ char: path[path.length - 1], path, isEnd: n.isEnd, x, y, parentX, parentY, inHL: inHL && !inFound, inFound })
        for (const ch of Object.keys(n.children).sort()) collect(n.children[ch], path + ch, depth + 1, x, y)
    }
    for (const ch of rootKeys) collect(node.children[ch], ch, 0, undefined, undefined)
    return result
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

function TrieSVG({ layout }: { layout: LayoutNode[] }) {
    if (!layout.length) return <div style={{ color: T.muted, padding: '2rem', textAlign: 'center', fontStyle: 'italic' }}>∅ empty trie</div>
    const maxX = Math.max(...layout.map(n => n.x)) + NODE_R + 14
    const maxY = Math.max(...layout.map(n => n.y)) + NODE_R + 20
    return (
        <svg width={maxX} height={maxY} style={{ overflow: 'visible', display: 'block', margin: '0 auto' }}>
            {layout.map(n => n.parentX !== undefined ? (
                <line key={`e-${n.path}`} x1={n.parentX} y1={n.parentY} x2={n.x} y2={n.y}
                    stroke={n.inFound ? T.found : n.inHL ? T.accent : T.edge}
                    strokeWidth={n.inFound || n.inHL ? 2 : 1.5} style={{ transition: 'stroke 0.2s' }} />
            ) : null)}
            {layout.map(n => {
                const stroke = n.inFound ? T.found : n.inHL ? T.accent : T.nodeBorder
                const fill = n.inFound ? T.foundDim : n.inHL ? T.accentDim : T.nodeFill
                return (
                    <g key={`n-${n.path}`}>
                        <circle cx={n.x} cy={n.y} r={NODE_R} fill={fill} stroke={stroke} strokeWidth={n.inFound || n.inHL ? 2.5 : 1.5}
                            style={{ filter: n.inFound ? `drop-shadow(0 0 6px ${T.foundDim})` : n.inHL ? `drop-shadow(0 0 6px ${T.accentDim})` : undefined, transition: 'all 0.2s' }} />
                        <text x={n.x} y={n.y - (n.isEnd ? 5 : 0)} textAnchor="middle" dominantBaseline="middle"
                            fill={n.inFound ? T.found : n.inHL ? T.accent : T.text} fontSize={14} fontWeight={700} fontFamily="monospace">
                            {n.char}
                        </text>
                        {n.isEnd && (
                            <>
                                <rect x={n.x - 12} y={n.y + 10} width={24} height={11} rx={5} fill={T.card} stroke={stroke} strokeWidth={1} />
                                <text x={n.x} y={n.y + 15} textAnchor="middle" dominantBaseline="middle" fill={stroke} fontSize={7} fontWeight={700} fontFamily="monospace">END</text>
                            </>
                        )}
                    </g>
                )
            })}
        </svg>
    )
}

const WORD_POOL = ['catalog', 'doge', 'ball', 'balloon', 'apple', 'apricot', 'banana', 'care', 'cart']

export default function TrieVisualizer() {
    const [trie, setTrie] = useState<TrieNode>(buildDefault)
    const [hlPrefix, setHlPrefix] = useState('')
    const [foundWord, setFoundWord] = useState('')
    const [stepText, setStepText] = useState('📦 Default trie: cat, car, dog, dot, bat.')
    const [customWord, setCustomWord] = useState('bat')

    const layout = buildLayout(trie, hlPrefix, foundWord)
    const words = getAllWords(trie)
    const nodeCount = countNodes(trie)

    const clearHL = () => { setHlPrefix(''); setFoundWord('') }

    const handleCreate = useCallback(() => { setTrie(buildDefault()); clearHL(); setStepText('📦 Default trie created.') }, [])

    const handleInsertRandom = useCallback(() => {
        const w = WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]
        setTrie(prev => insertTrie(prev, w)); setHlPrefix(w); setFoundWord('')
        setStepText(`➕ Inserted "${w}". Shared prefix nodes reused.`)
    }, [])

    const handleInsertCustom = useCallback(() => {
        const w = customWord.trim().toLowerCase(); if (!w) return
        setTrie(prev => insertTrie(prev, w)); setHlPrefix(w); setFoundWord('')
        setStepText(`➕ Inserted "${w}".`)
    }, [customWord])

    const handleSearch = useCallback(() => {
        const target = 'cat'; const result = searchTrie(trie, target)
        if (result === 'found') { setFoundWord(target); setHlPrefix(''); setStepText(`🔍 Found "${target}"! ${target.length} nodes traversed. O(L).`) }
        else if (result === 'prefix-only') { setHlPrefix(target); setFoundWord(''); setStepText(`⚠️ "${target}" is a prefix but not a complete word.`) }
        else { clearHL(); setStepText(`❌ "${target}" not found.`) }
    }, [trie])

    const handleDelete = useCallback(() => {
        const target = 'dog'
        if (searchTrie(trie, target) !== 'found') { setStepText(`❌ "${target}" not in trie.`); return }
        setTrie(prev => deleteTrie(prev, target)); clearHL()
        setStepText(`✖️ Deleted "${target}". Pruned orphan nodes.`)
    }, [trie])

    const handlePrefix = useCallback(() => {
        const prefix = 'ca'; const found = prefixWords(trie, prefix)
        setHlPrefix(prefix); setFoundWord('')
        setStepText(found.length === 0 ? `🔎 No words with prefix "${prefix}".` : `🔎 Prefix "${prefix}" → words: ${found.join(', ')}`)
    }, [trie])

    const handleClear = useCallback(() => { setTrie(makeNode()); clearHL(); setStepText('🧹 Trie cleared.') }, [])

    return (
        <div style={{
            background: T.bg, borderRadius: 20, padding: '24px 26px',
            border: `1px solid ${T.border}`, marginBottom: 40, marginTop: 40,
            fontFamily: T.fontFamily,
        }}>
            {/* header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 22, flexWrap: 'wrap' }}>
                <span style={{ background: T.accent, color: '#000', borderRadius: 6, padding: '4px 14px', fontWeight: 800, fontSize: 13 }}>🌲 trie</span>
                <span style={{ background: T.surface, color: T.muted, borderRadius: 6, padding: '4px 12px', fontSize: 12, border: `1px solid ${T.border}` }}>prefix tree · shared prefixes · O(L)</span>
                <div style={{ display: 'flex', gap: 16, marginLeft: 'auto', flexWrap: 'wrap' }}>
                    {[['#ffe300', 'prefix highlight'], ['#22c55e', 'found word'], ['END', '#a1a1aa', 'word end']].map((item) => {
                        const isEnd = item.length === 3
                        return (
                            <span key={item[isEnd ? 2 : 1]} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: T.muted }}>
                                {isEnd
                                    ? <><code style={{ fontSize: 9, color: '#a1a1aa', background: T.card, padding: '1px 4px', borderRadius: 3 }}>END</code>{item[2]}</>
                                    : <><span style={{ width: 8, height: 8, borderRadius: '50%', background: item[0] as string, display: 'inline-block' }} />{item[1]}</>
                                }
                            </span>
                        )
                    })}
                </div>
            </div>

            {/* FULL-WIDTH trie SVG panel */}
            <div style={{
                background: T.surface, borderRadius: 14, padding: '20px',
                border: `1px solid ${T.border}`, marginBottom: 16,
                minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflowX: 'auto',
            }}>
                <TrieSVG layout={layout} />
            </div>

            {/* word list */}
            <div style={{ background: T.surface, borderRadius: 14, padding: '16px 20px', border: `1px solid ${T.border}`, marginBottom: 16 }}>
                <div style={{ color: T.muted, fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    📋 words in trie ({words.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {words.length === 0 ? <span style={{ color: '#3f3f46', fontSize: 13, fontStyle: 'italic' }}>—</span> : words.map(w => (
                        <span key={w} style={{
                            background: foundWord === w ? T.foundDim : hlPrefix && w.startsWith(hlPrefix) ? T.accentDim : T.card,
                            borderRadius: 6, padding: '4px 12px',
                            border: `1.5px solid ${foundWord === w ? T.found : hlPrefix && w.startsWith(hlPrefix) ? T.accent : T.nodeBorder}`,
                            color: T.text, fontSize: 13, fontFamily: 'monospace', transition: 'all 0.2s',
                        }}>{w}</span>
                    ))}
                </div>
            </div>

            {/* controls */}
            <div style={{ background: T.surface, borderRadius: 14, padding: '20px', border: `1px solid ${T.border}` }}>
                <div style={{ background: T.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${T.border}`, marginBottom: 14 }}>
                    <p style={{ color: T.text, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{stepText}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
                    <ActionBtn onClick={handleCreate}>📦 Create</ActionBtn>
                    <ActionBtn onClick={handleInsertRandom} primary>➕ Insert random</ActionBtn>
                    <ActionBtn onClick={handleSearch}>🔍 Search "cat"</ActionBtn>
                    <ActionBtn onClick={handleDelete}>✖️ Delete "dog"</ActionBtn>
                    <ActionBtn onClick={handlePrefix}>🔎 Prefix "ca"</ActionBtn>
                    <ActionBtn onClick={handleClear}>🧹 Clear</ActionBtn>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input value={customWord} onChange={e => setCustomWord(e.target.value)} placeholder="word"
                        style={{ background: T.card, border: `1.5px solid ${T.border}`, borderRadius: 8, padding: '8px 14px', color: T.text, flex: 1, fontSize: 13, outline: 'none', fontFamily: 'monospace' }} />
                    <ActionBtn onClick={handleInsertCustom} primary>add</ActionBtn>
                </div>
                <div style={{ marginTop: 12, background: T.card, borderRadius: 8, padding: '8px 14px', color: T.muted, fontSize: 12, border: `1px solid ${T.border}` }}>
                    ⚡ words: <strong style={{ color: T.accent }}>{words.length}</strong> · nodes: <strong style={{ color: T.accent }}>{nodeCount}</strong>
                </div>
            </div>
        </div>
    )
}
