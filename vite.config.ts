import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // React runtime — cached separately since it never changes
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Animation library — large, split to avoid blocking
          'vendor-motion': ['framer-motion'],
          // Icon library
          'vendor-icons': ['lucide-react'],
          // Misc utilities
          'vendor-utils': ['clsx', 'tailwind-merge', 'markdown-to-jsx'],
        },
      },
    },
  },
})

