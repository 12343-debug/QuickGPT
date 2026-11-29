import React, { useEffect, useMemo, useState } from 'react'
import Markdown from 'react-markdown'
import { useAppContext } from '../context/AppContext'
import { highlightCode, resolveLanguage } from '../utils/highlightCode'
import { cleanLanguageHeadings, getLanguageLabel, splitMessageParts } from '../utils/parseMessageContent'
import CodeTabs from './CodeTabs'
import toast from 'react-hot-toast'

const SingleCode = ({ language, code }) => {
  const lang = resolveLanguage(language)
  const highlighted = highlightCode(code, lang)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code || '')
      toast.success('Copied')
    } catch {
      toast.error('Copy failed')
    }
  }

  return (
    <div className="code-window">
      <div className="code-window-header">
        <span className="code-window-lang">{getLanguageLabel(lang)}</span>
        <button type="button" className="chat-action-btn" title="Copy" onClick={copy}>
          <CopyIcon />
        </button>
      </div>
      <pre className={`language-${lang}`}>
        <code
          className={`language-${lang}`}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
      </pre>
    </div>
  )
}

const markdownComponents = {
  code({ className, children, ...props }) {
    const text = String(children)
    if (className || text.includes('\n')) return null
    return (
      <code className="inline-code" {...props}>
        {children}
      </code>
    )
  },
}

const CopyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3v12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M8 7l4-4 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

const SpeakerIcon = ({ active }) =>
  active ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 10v4h4l5 4V6L7 10H3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M16 9a3.5 3.5 0 010 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )

const AttachmentChips = ({ attachments = [], isDark }) => {
  if (!attachments?.length) return null
  return (
    <div className="flex flex-wrap gap-2 mb-2">
      {attachments.map((file, i) => (
        <div
          key={`${file.name}-${i}`}
          className={`flex items-center gap-2 rounded-lg px-2 py-1 text-xs ${
            isDark ? 'bg-black/20' : 'bg-white/55'
          }`}
        >
          {file.kind === 'image' && file.previewUrl ? (
            <img src={file.previewUrl} alt={file.name} className="w-8 h-8 rounded object-cover" />
          ) : (
            <span>{file.kind === 'pdf' ? 'PDF' : 'FILE'}</span>
          )}
          <span className="max-w-[140px] truncate">{file.name}</span>
        </div>
      ))}
    </div>
  )
}

const ActionBtn = ({ title, onClick, children }) => (
  <button type="button" title={title} onClick={onClick} className="chat-action-btn">
    {children}
  </button>
)

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(String(text || ''))
    toast.success('Copied')
  } catch {
    toast.error('Copy failed')
  }
}

const Message = ({ message }) => {
  const { theme } = useAppContext()
  const [imageError, setImageError] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const isDark = theme === 'dark'

  const parts = useMemo(
    () => (message.isImage ? [] : splitMessageParts(message.content || '')),
    [message.content, message.isImage]
  )

  useEffect(() => {
    setImageError(false)
  }, [message.content])

  const toggleSpeak = () => {
    if (!window.speechSynthesis) {
      toast.error('Speech not supported in this browser')
      return
    }
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utter = new SpeechSynthesisUtterance(String(message.content || '').slice(0, 4000))
    utter.lang = 'en-IN'
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utter)
  }

  // USER — ChatGPT blue bubble (right)
  if (message.role === 'user') {
    return (
      <div className="chat-turn chat-turn-user">
        <div className={`user-bubble ${isDark ? 'user-bubble-dark' : ''}`}>
          <AttachmentChips attachments={message.attachments} isDark={isDark} />
          <p className="user-bubble-text">{message.content}</p>
        </div>
        <div className="chat-turn-actions chat-turn-actions-user">
          <ActionBtn title="Copy" onClick={() => copyText(message.content)}>
            <CopyIcon />
          </ActionBtn>
          <ActionBtn
            title="Share"
            onClick={async () => {
              try {
                if (navigator.share) {
                  await navigator.share({ text: message.content })
                } else {
                  await copyText(message.content)
                }
              } catch {
                /* cancelled */
              }
            }}
          >
            <ShareIcon />
          </ActionBtn>
        </div>
      </div>
    )
  }

  // ASSISTANT — plain left text (no bubble)
  return (
    <div className="chat-turn chat-turn-assistant">
      {message.isImage ? (
        imageError ? (
          <p className="text-sm text-red-500">Image failed to load. Please regenerate.</p>
        ) : (
          <img
            src={message.content}
            alt="Generated"
            className="w-full max-w-md rounded-xl"
            onError={() => setImageError(true)}
          />
        )
      ) : (
        <>
          <div className={`chatgpt-md ${isDark ? 'text-[#ececec]' : 'text-[#0d0d0d]'}`}>
            {parts.map((part, index) => {
              if (part.type === 'text') {
                const text = cleanLanguageHeadings(part.content)
                if (!text) return null
                return (
                  <Markdown key={`text-${index}`} components={markdownComponents}>
                    {text}
                  </Markdown>
                )
              }
              if (part.type === 'singleCode') {
                return <SingleCode key={`code-${index}`} language={part.language} code={part.code} />
              }
              if (part.type === 'codeGroup') {
                return <CodeTabs key={`tabs-${index}`} blocks={part.blocks} />
              }
              return null
            })}
          </div>
          <div className="chat-turn-actions">
            <ActionBtn title="Copy" onClick={() => copyText(message.content)}>
              <CopyIcon />
            </ActionBtn>
            <ActionBtn title={speaking ? 'Stop' : 'Read aloud'} onClick={toggleSpeak}>
              <SpeakerIcon active={speaking} />
            </ActionBtn>
          </div>
        </>
      )}
    </div>
  )
}

export default Message
