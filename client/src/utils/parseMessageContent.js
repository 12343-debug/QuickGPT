import { resolveLanguage } from './highlightCode'

const CODE_FENCE_REGEX = /```([\w#+.-]*)\n([\s\S]*?)```/g

const LANG_LABELS = {
  python: 'Python',
  py: 'Python',
  cpp: 'C++',
  'c++': 'C++',
  c: 'C',
  java: 'Java',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  csharp: 'C#',
  cs: 'C#',
  go: 'Go',
  rust: 'Rust',
  kotlin: 'Kotlin',
  swift: 'Swift',
  bash: 'Bash',
  sql: 'SQL',
}

const PREFERRED_ORDER = ['python', 'cpp', 'java', 'c', 'javascript', 'typescript']

export const getLanguageLabel = (lang = '') => {
  const key = String(lang).toLowerCase()
  return LANG_LABELS[key] || (lang ? lang.toUpperCase() : 'CODE')
}

/** Remove lone language headings left above tabbed code (### Python etc.) */
export const cleanLanguageHeadings = (text = '') =>
  text
    .replace(/^\s*#{1,6}\s*(Python|C\+\+|Cpp|C\+\+|Java|JavaScript|TypeScript|C#|Go|Rust)\s*$/gim, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

const isOnlyLanguageHeading = (text = '') => !cleanLanguageHeadings(text)

const sortBlocks = (blocks) => {
  return [...blocks].sort((a, b) => {
    const ai = PREFERRED_ORDER.indexOf(a.language)
    const bi = PREFERRED_ORDER.indexOf(b.language)
    const aRank = ai === -1 ? 999 : ai
    const bRank = bi === -1 ? 999 : bi
    return aRank - bRank
  })
}

export const splitMessageParts = (content = '') => {
  const rawParts = []
  let lastIndex = 0
  let match

  CODE_FENCE_REGEX.lastIndex = 0
  while ((match = CODE_FENCE_REGEX.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const text = content.slice(lastIndex, match.index)
      if (text.trim()) rawParts.push({ type: 'text', content: text })
    }

    rawParts.push({
      type: 'code',
      language: resolveLanguage(match[1] || 'javascript'),
      code: match[2].replace(/\n$/, ''),
    })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < content.length) {
    const text = content.slice(lastIndex)
    if (text.trim()) rawParts.push({ type: 'text', content: text })
  }

  // Merge code blocks even if model inserts "### Python" style headings between them
  const merged = []
  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i]

    if (part.type === 'code') {
      const prev = merged[merged.length - 1]
      if (prev?.type === 'codeGroup') {
        if (!prev.blocks.some((b) => b.language === part.language)) {
          prev.blocks.push(part)
        }
      } else {
        merged.push({ type: 'codeGroup', blocks: [part] })
      }
      continue
    }

    // If text between code is only a language heading, skip it (tabs replace headings)
    const next = rawParts[i + 1]
    const prev = merged[merged.length - 1]
    if (prev?.type === 'codeGroup' && next?.type === 'code' && isOnlyLanguageHeading(part.content)) {
      continue
    }

    merged.push(part)
  }

  // If a message has multiple distinct language blocks overall, prefer one tab panel
  const allCode = merged.filter((p) => p.type === 'codeGroup').flatMap((p) => p.blocks)
  const uniqueLangs = [...new Set(allCode.map((b) => b.language))]
  if (uniqueLangs.length >= 2) {
    const textParts = merged.filter((p) => p.type === 'text')
    return [
      ...textParts.map((p) => ({ ...p, content: cleanLanguageHeadings(p.content) })).filter((p) => p.content),
      { type: 'codeGroup', blocks: sortBlocks(allCode) },
    ]
  }

  return merged.map((part) => {
    if (part.type !== 'codeGroup') return part
    const blocks = sortBlocks(part.blocks)
    if (blocks.length === 1) {
      return { type: 'singleCode', language: blocks[0].language, code: blocks[0].code }
    }
    return { type: 'codeGroup', blocks }
  })
}
