import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/hbase-01-architecture-overview/',
  server: {
    port: 54301,
  },
})
