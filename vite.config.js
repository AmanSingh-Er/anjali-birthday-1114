import {defineConfig} from 'vite'; import react from '@vitejs/plugin-react'
// Flat build: every file lands in one folder, so uploading to GitHub can't break the structure
export default defineConfig({plugins:[react()],base:'./',build:{assetsDir:'',chunkSizeWarningLimit:1500}})
