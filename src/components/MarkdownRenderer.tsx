import Markdown from 'markdown-to-jsx'

const options = {
    overrides: {
        h1: {
            component: ({ children }: any) => (
                <h1 className="text-5xl font-black mb-12 tracking-tighter text-white uppercase italic leading-none selection:bg-[#ffe300] selection:text-black mt-20">
                    {children}
                </h1>
            )
        },
        h2: {
            component: ({ children }: any) => (
                <h2 className="text-3xl font-black mt-24 mb-10 tracking-tight text-[#ffe300] uppercase italic selection:bg-white selection:text-black">
                    {children}
                </h2>
            )
        },
        h3: {
            component: ({ children }: any) => (
                <h3 className="text-xl font-bold mt-16 mb-6 text-zinc-100 uppercase tracking-widest">
                    {children}
                </h3>
            )
        },
        p: {
            component: ({ children }: any) => (
                <p className="text-xl leading-relaxed text-zinc-400 mb-10 font-medium selection:bg-[#ffe300] selection:text-black">
                    {children}
                </p>
            )
        },
        code: {
            component: ({ className, children }: any) => {
                const isInline = !className?.includes('lang-');
                if (isInline) {
                    return (
                        <code className="bg-zinc-800 text-[#ffe300] px-2 py-0.5 rounded-lg font-mono text-sm border border-zinc-700 font-bold mx-1">
                            {children}
                        </code>
                    );
                }
                return (
                    <div className="relative my-12 group">
                        <div className="absolute -inset-3 bg-gradient-to-r from-[#ffe300]/10 to-transparent rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <pre className="bg-[#09090b] border-2 border-zinc-800 p-10 rounded-3xl overflow-x-auto font-mono text-sm relative shadow-2xl group-hover:border-zinc-700 transition-colors">
                            <div className="flex gap-2 mb-8 opacity-40 group-hover:opacity-100 transition-opacity">
                                <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                                <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                            </div>
                            <code className="text-[#22c55e] block leading-relaxed font-medium">{children}</code>
                        </pre>
                    </div>
                );
            }
        },
        ul: {
            component: ({ children }: any) => (
                <ul className="space-y-6 mb-12 list-none pl-0">
                    {children}
                </ul>
            )
        },
        li: {
            component: ({ children }: any) => (
                <li className="flex items-start gap-4 text-zinc-400 text-lg font-medium group cursor-default">
                    <div className="w-2 h-2 rounded-full bg-[#ffe300] mt-3 shrink-0 group-hover:scale-150 transition-transform shadow-[0_0_10px_rgba(255,227,0,0.4)]" />
                    <span className="group-hover:text-zinc-200 transition-colors">{children}</span>
                </li>
            )
        },
        blockquote: {
            component: ({ children }: any) => (
                <div className="relative pl-10 my-12 border-l-4 border-[#ffe300] bg-zinc-900/30 py-8 pr-8 rounded-r-3xl italic text-xl text-zinc-300 font-medium shadow-xl">
                    <span className="absolute left-4 top-4 text-4xl text-[#ffe300]/20 font-serif">"</span>
                    {children}
                </div>
            )
        }
    }
}

export default function MarkdownRenderer({ content }: { content: string }) {
    return (
        <div className="prose prose-invert max-w-none font-outfit">
            <Markdown options={options}>{content}</Markdown>
        </div>
    )
}
