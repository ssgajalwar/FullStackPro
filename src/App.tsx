import { useState, useMemo, useEffect } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import MarkdownRenderer from './components/MarkdownRenderer'
import { allSections } from './data/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from './lib/utils'


function App() {
    const [activeSection, setActiveSection] = useState('preface')
    const [chaptersContent, setChaptersContent] = useState<Record<string, string>>({})
    const [isLoading, setIsLoading] = useState(true)

    // Lazy-load content from public/ to keep JS bundle lean
    useEffect(() => {
        fetch('/content.json')
            .then(res => res.json())
            .then((data: Record<string, string>) => {
                setChaptersContent(data)
                setIsLoading(false)
            })
            .catch(() => setIsLoading(false))
    }, [])

    const currentContent = useMemo(() => {
        if (isLoading) return ''
        return chaptersContent[activeSection] || '# Coming Soon\n\nThis section is currently under development. Stay tuned!'
    }, [activeSection, chaptersContent, isLoading])

    const { prevSection, nextSection } = useMemo(() => {
        const currentIndex = allSections.findIndex(s => s.id === activeSection);
        return {
            prevSection: currentIndex > 0 ? allSections[currentIndex - 1] : null,
            nextSection: currentIndex < allSections.length - 1 ? allSections[currentIndex + 1] : null
        };
    }, [activeSection]);

    const toc = useMemo(() => {
        const matches = currentContent.match(/^#{2,3}\s+.+$/gm) || [];
        return matches.map(m => m.replace(/^#+\s+/, '').replace(/\*/g, '').trim());
    }, [currentContent]);


    // Scroll to top on section change
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [activeSection]);

    return (
        <div className="min-h-screen bg-[#121212] text-white font-outfit selection:bg-[#ffe300] selection:text-black">
            <Navbar />
            <div className="pt-16 flex">
                <Sidebar activeId={activeSection} onSelect={setActiveSection} />
                <main className="flex-1 lg:ml-72 min-h-[calc(100vh-64px)] overflow-hidden">
                    <div className="max-w-4xl mx-auto p-6 md:p-12 xl:p-20">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeSection}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                            >
                                <MarkdownRenderer content={currentContent} />
                            </motion.div>
                        </AnimatePresence>

                        {/* Footer Navigation */}
                        <div className="mt-32 pt-16 border-t border-zinc-800 flex justify-between items-center pb-20">
                            {prevSection ? (
                                <button
                                    onClick={() => setActiveSection(prevSection.id)}
                                    className="flex flex-col gap-2 group text-left transition-all"
                                >
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-black group-hover:text-zinc-300 transition-colors">Previous</span>
                                    <span className="text-lg font-black group-hover:text-[#ffe300] transition-all group-hover:-translate-x-1 underline decoration-zinc-800 group-hover:decoration-[#ffe300] underline-offset-8">
                                        {prevSection.title}
                                    </span>
                                </button>
                            ) : <div></div>}

                            {nextSection ? (
                                <button
                                    onClick={() => setActiveSection(nextSection.id)}
                                    className="flex flex-col gap-2 items-end group text-right transition-all"
                                >
                                    <span className="text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-black group-hover:text-zinc-300 transition-colors">Next</span>
                                    <span className="text-lg font-black group-hover:text-[#ffe300] transition-all group-hover:translate-x-1 underline decoration-zinc-800 group-hover:decoration-[#ffe300] underline-offset-8">
                                        {nextSection.title}
                                    </span>
                                </button>
                            ) : <div></div>}
                        </div>
                    </div>
                </main>

                {/* Table of Contents - Hidden on smaller screens */}
                <aside className="w-64 fixed right-0 top-16 bottom-0 hidden xl:block p-10 font-outfit overflow-y-auto no-scrollbar">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-8 px-4">ON THIS PAGE</h4>
                    <ul className="space-y-6 text-sm font-bold text-zinc-500 border-l border-zinc-800">
                        {toc.length > 0 ? toc.map((item, i) => (
                            <li key={i} className={cn(
                                "relative px-6 cursor-pointer hover:text-white transition-colors",
                                i === 0 ? "text-[#ffe300]" : ""
                            )}>
                                {i === 0 && (
                                    <motion.div layoutId="toc-indicator" className="absolute left-0 top-0 bottom-0 w-1 bg-[#ffe300] rounded-r-full shadow-[0_0_10px_rgba(255,227,0,0.5)]" />
                                )}
                                {item}
                            </li>
                        )) : (
                            <li className="px-6 text-zinc-600 italic">Overview</li>
                        )}
                    </ul>
                </aside>
            </div>
        </div>
    )
}

export default App
