import React, { useMemo, useState } from 'react'
import { highlightCode, resolveLanguage } from '../utils/highlightCode'
import { getLanguageLabel } from '../utils/parseMessageContent'
import CopyButton from './CopyButton'

const CodeTabs = ({ blocks = [] }) => {
  const normalized = useMemo(
    () =>
      blocks.map((block) => ({
        language: resolveLanguage(block.language),
        code: block.code || '',
        label: getLanguageLabel(block.language),
      })),
    [blocks]
  )

  const [activeLang, setActiveLang] = useState(normalized[0]?.language || 'python')
  const active = normalized.find((b) => b.language === activeLang) || normalized[0]

  if (!active) return null

  const highlighted = highlightCode(active.code, active.language)

  return (
    <div className="code-window code-tabs">
      <div className="code-tabs-header">
        <div className="code-tabs-list" role="tablist" aria-label="Code languages">
          {normalized.map((block) => {
            const isActive = block.language === active.language
            return (
              <button
                key={block.language}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`code-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveLang(block.language)}
              >
                {block.label}
              </button>
            )
          })}
        </div>
        <CopyButton text={active.code} label="Copy" className="copy-btn-code" />
      </div>
      <pre className={`language-${active.language}`}>
        <code
          className={`language-${active.language}`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  )
}

export default CodeTabs
