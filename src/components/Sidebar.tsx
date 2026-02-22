import { ChevronRight, ChevronDown, Layers, Settings, HelpCircle, Code, Database, Sparkles, Box, Cpu, BrainCircuit } from 'lucide-react'
import { useState, ReactNode } from 'react'
import { cn } from '../lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { chapterList } from '../data/navigation'

const IconMap: Record<string, ReactNode> = {
    Layers: <Layers size={18} />,
    Code: <Code size={18} />,
    Database: <Database size={18} />,
    Cpu: <Cpu size={18} />,
    Sparkles: <Sparkles size={18} />,
    HelpCircle: <HelpCircle size={18} />,
    BrainCircuit: <BrainCircuit size={18} />,
}

export default function Sidebar({ activeId, onSelect }: { activeId: string, onSelect: (id: string) => void }) {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({ 'DATA STRUCTURES & ALGORITHMS': true })

    const toggle = (title: string) => {
        setExpanded(prev => ({ ...prev, [title]: !prev[title] }))
    }

    return (
        <aside className="w-72 fixed left-0 top-16 bottom-0 bg-[#09090b] border-r border-zinc-800 overflow-y-auto hidden lg:block no-scrollbar font-outfit">
            <div className="flex flex-col h-full p-6">
                <div className="flex-1 space-y-8">
                    {chapterList.map((chapter) => (
                        <div key={chapter.title} className="space-y-3">
                            <button
                                onClick={() => toggle(chapter.title)}
                                title={chapter.title}
                                className="flex items-center justify-between w-full text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 hover:text-white transition-colors group"
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-zinc-600 group-hover:text-[#ffe300] transition-colors shrink-0">{IconMap[chapter.iconName]}</span>
                                    <span className="truncate">{chapter.title}</span>
                                </div>
                                {expanded[chapter.title] ? <ChevronDown size={14} className="shrink-0" /> : <ChevronRight size={14} className="shrink-0" />}
                            </button>

                            <AnimatePresence initial={false}>
                                {expanded[chapter.title] && (
                                    <motion.ul
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="space-y-1 overflow-hidden"
                                    >
                                        {chapter.sections.map((section) => (
                                            <li key={section.id}>
                                                <button
                                                    onClick={() => onSelect(section.id)}
                                                    title={section.title}
                                                    className={cn(
                                                        "group relative flex items-center w-full text-sm py-2.5 px-4 rounded-xl transition-all duration-300",
                                                        activeId === section.id
                                                            ? "bg-[#ffe300] text-black font-black shadow-[0_4px_20px_rgba(255,227,0,0.15)] scale-[1.02]"
                                                            : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                                                    )}
                                                >
                                                    {activeId === section.id && (
                                                        <motion.div
                                                            layoutId="sidebar-active"
                                                            className="absolute left-0 w-1.5 h-6 bg-black rounded-r-full"
                                                        />
                                                    )}
                                                    <span className={cn(
                                                        "truncate",
                                                        activeId === section.id ? "ml-2" : "ml-0 transition-all group-hover:ml-2"
                                                    )}>
                                                        {section.title}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                    </motion.ul>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>

                <div className="mt-auto pt-8 flex flex-col items-center">
                    <div className="w-full h-px bg-zinc-800 mb-8" />

                    <ul className="w-full space-y-1 mb-10">
                        <li>
                            <button className="flex items-center gap-3 w-full text-sm font-bold text-zinc-400 px-4 py-3 rounded-xl hover:bg-zinc-800/50 hover:text-white transition-all group">
                                <Settings size={18} className="group-hover:rotate-90 transition-transform duration-500" />
                                Settings
                            </button>
                        </li>
                        <li>
                            <button className="flex items-center gap-3 w-full text-sm font-bold text-zinc-400 px-4 py-3 rounded-xl hover:bg-zinc-800/50 hover:text-white transition-all">
                                <HelpCircle size={18} />
                                Support
                            </button>
                        </li>
                    </ul>

                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="p-4 bg-zinc-900 rounded-3xl border-2 border-zinc-800 relative group cursor-pointer hover:border-[#ffe300] transition-colors"
                    >
                        <Box size={32} className="text-[#ffe300]" />
                        <Sparkles size={16} className="absolute -top-1 -right-1 text-[#ffe300] animate-pulse" />
                    </motion.div>
                    <p className="mt-4 text-[10px] font-black text-zinc-600 tracking-widest uppercase mb-2">FullStack Pro v1.0</p>
                </div>
            </div>
        </aside>
    )
}
