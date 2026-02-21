import { ChevronRight, Cpu, Layers, MousePointer2, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '../lib/utils'

interface ContentProps {
    id: string
    title: string
    chapter: string
    description: string
    children: React.ReactNode
}

export default function ContentSection({ id, title, chapter, description, children }: ContentProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-32"
        >
            <div className="mb-16">
                <div className="flex items-center gap-3 text-[10px] text-[#ffe300] font-black mb-8 tracking-[0.2em] uppercase">
                    <Layers size={14} className="shadow-[0_0_10px_rgba(255,227,0,0.3)]" />
                    <span>{chapter}</span>
                    <ChevronRight size={14} className="text-zinc-700" />
                    <span className="text-zinc-500">{title}</span>
                </div>
                <h1 className="text-6xl font-black mb-10 tracking-tighter text-white uppercase italic leading-none selection:bg-[#ffe300] selection:text-black">
                    {title}
                </h1>
                <p className="text-2xl text-zinc-400 leading-relaxed font-medium max-w-3xl selection:bg-[#ffe300] selection:text-black">
                    {description}
                </p>
            </div>

            <div className="prose prose-invert max-w-none">
                {children}
            </div>
        </motion.div>
    )
}

export function VisualCard({ title, children, icon: Icon }: { title: string, children: React.ReactNode, icon: any }) {
    return (
        <div className="bg-[#18181b] border-2 border-zinc-800 rounded-3xl p-10 mb-12 shadow-2xl hover:border-[#ffe300] transition-colors group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                <Icon size={120} />
            </div>
            <div className="flex items-center gap-4 mb-8 relative z-10">
                <div className="p-3 bg-zinc-900 rounded-2xl text-[#ffe300] border border-zinc-700 shadow-[0_0_15px_rgba(255,227,0,0.1)] group-hover:scale-110 transition-transform">
                    <Icon size={28} />
                </div>
                <h3 className="text-2xl font-black text-white uppercase italic tracking-tight">{title}</h3>
            </div>
            <div className="relative z-10 text-zinc-400 text-lg leading-relaxed font-medium">
                {children}
            </div>
        </div>
    )
}

export function CodeBlock({ code, language = 'python' }: { code: string, language?: string }) {
    return (
        <div className="group relative my-12">
            <div className="absolute -inset-2 bg-gradient-to-r from-[#ffe300]/20 to-transparent rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <div className="relative bg-[#09090b] border-2 border-zinc-800 rounded-3xl overflow-hidden shadow-2xl group-hover:border-zinc-700 transition-colors">
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-[#09090b]">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-zinc-800 border border-zinc-700"></div>
                        <div className="w-3 h-3 rounded-full bg-zinc-800 border border-zinc-700"></div>
                        <div className="w-3 h-3 rounded-full bg-zinc-800 border border-zinc-700"></div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Sparkles size={12} className="text-[#ffe300] opacity-50" />
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{language}</span>
                    </div>
                </div>
                <pre className="p-10 text-base font-mono text-[#22c55e] overflow-x-auto leading-relaxed">
                    <code>{code}</code>
                </pre>
            </div>
        </div>
    )
}

export function Callout({ type = 'note', children }: { type?: 'note' | 'warning' | 'tip', children: React.ReactNode }) {
    const icons = {
        note: <MousePointer2 size={24} />,
        warning: <Sparkles size={24} />,
        tip: <Sparkles size={24} />
    }

    const styles = {
        note: 'border-[#ffe300] bg-[#ffe300]/5 text-white',
        warning: 'border-orange-500 bg-orange-500/5 text-white',
        tip: 'border-[#22c55e] bg-[#22c55e]/5 text-white'
    }

    return (
        <div className={cn("p-10 border-l-4 rounded-r-3xl my-12 relative overflow-hidden group transition-all hover:bg-zinc-800/10", styles[type])}>
            <div className="flex gap-6 items-start">
                <div className="p-2 bg-zinc-900 rounded-xl text-[#ffe300] border border-zinc-700 group-hover:scale-110 transition-transform">
                    {icons[type]}
                </div>
                <div className="text-lg leading-relaxed font-medium text-zinc-300">
                    {children}
                </div>
            </div>
        </div>
    )
}
