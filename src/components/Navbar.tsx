import { Search, Github, Menu } from 'lucide-react'

type Tab = 'docs' | 'resources'

interface NavbarProps {
    activeTab: Tab
    onTabChange: (tab: Tab) => void
}

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
    return (
        <nav className="fixed top-0 left-0 right-0 h-16 border-b border-[#27272a] bg-[#09090b]/80 backdrop-blur-md z-50 flex items-center justify-between px-6 font-outfit">
            <div className="flex items-center gap-4">
                <button className="lg:hidden p-2 hover:bg-[#27272a] rounded-lg transition-colors text-white">
                    <Menu size={20} />
                </button>
                <div className="flex items-center gap-2 group cursor-pointer">
                    <img src="/logo.svg" alt="FullStackPro Logo" className="w-8 h-8 group-hover:scale-105 transition-transform drop-shadow-[0_0_10px_rgba(255,227,0,0.3)]" />
                    <span className="font-black text-2xl hidden sm:block text-white">FULLSTACK<span className="text-[#ffe300]">&nbsp;PRO</span></span>
                </div>

                {/* Tab switcher */}
                <div className="hidden sm:flex items-center gap-1 ml-6 bg-[#18181b] border border-[#27272a] rounded-xl p-1">
                    {(['docs', 'resources'] as Tab[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => onTabChange(tab)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab
                                    ? 'bg-[#ffe300] text-black shadow-[0_2px_10px_rgba(255,227,0,0.25)]'
                                    : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            {tab === 'docs' ? '📖 Docs' : '🔗 Resources'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 max-w-xl mx-8 hidden md:block">
                <div className="relative group">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-[#ffe300] transition-colors" />
                    <input
                        type="text"
                        placeholder="Search documentation (⌘K)"
                        className="w-full bg-[#18181b] border-2 border-[#27272a] outline-none text-sm px-12 py-2.5 rounded-2xl focus:border-[#ffe300] focus:ring-4 focus:ring-[#ffe300]/10 transition-all text-white placeholder:text-zinc-600 font-medium"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
                <a href="https://github.com" target="_blank" rel="noreferrer"
                    className="p-2.5 hover:bg-[#27272a] rounded-xl transition-all text-zinc-400 hover:text-white hover:scale-110 active:scale-95">
                    <Github size={20} />
                </a>
                <div className="h-6 w-px bg-zinc-800 mx-1 hidden sm:block" />
                <button className="bg-[#ffe300] hover:bg-[#fdef00] text-black px-6 py-2.5 rounded-2xl text-sm font-black transition-all shadow-[0_4px_15px_rgba(255,227,0,0.2)] active:scale-95 border-b-4 border-yellow-600">
                    SIGN IN
                </button>
            </div>
        </nav>
    )
}
