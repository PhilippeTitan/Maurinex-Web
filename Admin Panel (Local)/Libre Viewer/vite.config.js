import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // This will match the port the backend/main server is running on
    port: 3001, 
    // Proxy API requests to the backend server
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  // We need to define the root to be this directory
  root: __dirname,
  build: {
    // We can output the built files to a 'dist' directory
    outDir: 'dist',
  }
})
