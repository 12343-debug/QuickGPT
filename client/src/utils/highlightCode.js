import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-css'
import 'prismjs/components/prism-clike'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-typescript'
import 'prismjs/components/prism-tsx'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-csharp'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-go'
import 'prismjs/components/prism-rust'
import 'prismjs/components/prism-ruby'
import 'prismjs/components/prism-kotlin'
import 'prismjs/components/prism-swift'
// NOTE: do not import prism-php — it breaks Prism.highlight for all languages in this Vite setup

const LANGUAGE_ALIASES = {
  js: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
  py: 'python',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  yml: 'markup',
  yaml: 'markup',
  html: 'markup',
  xml: 'markup',
  md: 'markup',
  csharp: 'csharp',
  cs: 'csharp',
  'c#': 'csharp',
  cpp: 'cpp',
  'c++': 'cpp',
  php: 'javascript', // fallback — php grammar disabled
}

export const resolveLanguage = (lang = '') => {
  const key = String(lang).toLowerCase().trim()
  return LANGUAGE_ALIASES[key] || key || 'javascript'
}

export const extractText = (children) => {
  if (children == null || children === false) return ''
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(extractText).join('')
  if (typeof children === 'object' && children.props?.children) {
    return extractText(children.props.children)
  }
  return ''
}

export const highlightCode = (code, language) => {
  const lang = resolveLanguage(language)
  const grammar = Prism.languages[lang] || Prism.languages.javascript || Prism.languages.markup
  if (!grammar) {
    return escapeHtml(code)
  }
  try {
    return Prism.highlight(code, grammar, lang)
  } catch (error) {
    console.warn('Syntax highlight failed:', error)
    return escapeHtml(code)
  }
}

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
