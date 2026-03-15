import reactRefresh from '@vitejs/plugin-react-refresh'
import Checker from 'vite-plugin-checker'
import { resolve } from 'path'
import { defineConfig, loadEnv } from 'vite'
import fs from 'fs'

function pathResolve(dir: string) {
  return resolve(__dirname, '.', dir)
}

export default defineConfig(({ mode }) => {
  // Check if .env file exists
  const envPath = '.env'
  const envExists = fs.existsSync(envPath)
  console.log(`Checking for .env file: ${envExists ? 'Found' : 'Not found'} at ${resolve(envPath)}`)

  // Custom environment loading as a fallback
  let customEnv: Record<string, string> = {}
  if (envExists) {
    try {
      const envContent = fs.readFileSync(envPath, 'utf-8')
      const envLines = envContent.split('\n')
      envLines.forEach(line => {
        if (line && !line.startsWith('#')) {
          const [key, value] = line.split('=')
          if (key && value) {
            customEnv[key.trim()] = value.trim()
          }
        }
      })
      console.log('Custom loaded environment variables:', Object.keys(customEnv))
    } catch (error) {
      console.error('Error reading .env file:', error)
    }
  }

  // Try the built-in Vite method first
  const env = loadEnv(mode, process.cwd())
  console.log('Vite loaded environment variables:', Object.keys(env))
  
  return {
    // Alternative: Use relative paths (works in any subdirectory)
    base: './',
    esbuild: {
      jsxFactory: '_jsx',
      jsxFragment: '_jsxFragment',
      jsxInject: `import { createElement as _jsx, Fragment as _jsxFragment } from 'react'`,
    },
    // Add server configuration to enable CORS
    server: {
      port: 3000,
      cors: true,
      proxy: {
        // Proxy API requests to GHL API - hardcoded URL since we're calling it directly
        '/api': {
          target: 'https://services.leadconnectorhq.com',
          changeOrigin: true,
          secure: false,
        }
      }
    },
    resolve: {
      alias: [
        {
          find: /@\//,
          replacement: pathResolve('src') + '/',
        },
      ],
    },
    plugins: [
      reactRefresh(),
      Checker({
        typescript: true,
        overlay: true,
        eslint: {
          files: 'src',
          extensions: ['.ts', '.tsx'],
        },
      }),
    ],
  }
})
