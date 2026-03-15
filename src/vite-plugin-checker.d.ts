declare module 'vite-plugin-checker' {
  interface CheckerOptions {
    typescript?: boolean
    eslint?: {
      files: string
      extensions: string[]
    }
    overlay?: boolean
  }

  export default function Checker(options?: CheckerOptions): Plugin
}
