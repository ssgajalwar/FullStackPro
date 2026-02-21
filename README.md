# FullStack Pro — Documentation

A comprehensive, beautifully designed documentation site for full stack developers. Covers everything from Python fundamentals to advanced web development, system design, and DevOps — all in one place.

## ✨ Features

- 📚 **15+ Chapters** of structured full stack content
- 🎨 **Dark, premium UI** built with TailwindCSS v4
- ⚡ **Instant navigation** with smooth Framer Motion animations
- 📖 **Full Markdown rendering** with syntax-highlighted code blocks
- 🔍 **Table of Contents** auto-generated from each section's headings
- 📱 **Fully responsive** — sidebar collapses on mobile

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Framework  | React 19                          |
| Language   | TypeScript                        |
| Styling    | TailwindCSS v4                    |
| Bundler    | Vite 6                            |
| Animations | Framer Motion                     |
| Icons      | Lucide React                      |
| Markdown   | markdown-to-jsx                   |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Install & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The output is placed in `dist/`. Preview the production build locally:

```bash
npm run preview
```

## 📦 Deployment

### Vercel (Recommended)

1. Push the repository to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Vite — just click **Deploy**

The included `vercel.json` handles SPA client-side routing and sets optimal cache headers for static assets.

### Manual / Other Platforms

Build the project with `npm run build` and serve the `dist/` folder as a static site. Ensure your host is configured to serve `index.html` for all routes (SPA fallback).

## 📁 Project Structure

```
FullStackPro/
├── public/             # Static assets (logo, etc.)
├── src/
│   ├── components/     # UI components (Navbar, Sidebar, etc.)
│   ├── data/           # Content JSON + navigation config
│   ├── lib/            # Utilities (cn helper)
│   ├── App.tsx         # Root app component
│   ├── main.tsx        # React entry point
│   └── index.css       # Global styles + Tailwind
├── index.html          # HTML entry point
├── vercel.json         # Vercel deployment config
├── vite.config.ts      # Vite + Tailwind plugin config
└── tsconfig.json       # TypeScript config
```

## 📄 License

MIT
