import React, { useEffect, useRef, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import Message from './Message'
import BrandLogo from './BrandLogo'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../utils/errorMessage'
import { readAttachment } from '../utils/readAttachment'

const MicIcon = ({ active }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3z"
      stroke="currentColor"
      strokeWidth="1.8"
      fill={active ? 'currentColor' : 'none'}
    />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const AttachIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M21.4 11.6l-8.5 8.5a5 5 0 0 1-7.1-7.1l9.2-9.2a3.2 3.2 0 0 1 4.5 4.5l-9.2 9.1a1.4 1.4 0 1 1-2-2l8.1-8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChatBox = () => {
  const containerRef = useRef(null)
  const textareaRef = useRef(null)
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)
  const voiceBaseRef = useRef('') // text already typed before this mic session
  const promptRef = useRef('')

  const { selectedChat, setSelectedChat, setChats, theme, user, axios, token } = useAppContext()

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState('text')
  const [isPublished, setIsPublished] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [listening, setListening] = useState(false)
  const [webSearchEnabled, setWebSearchEnabled] = useState(true)

  const isDark = theme === 'dark'

  useEffect(() => {
    promptRef.current = prompt
  }, [prompt])

  const resizePromptBox = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 192)}px`
  }

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop()
      } catch {
        /* ignore */
      }
    }
  }, [])

  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice input needs Chrome or Edge')
      return
    }

    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }

    // Freeze current box text once; rebuild voice text from session results only (no append loops)
    voiceBaseRef.current = promptRef.current.trim()

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1
    recognitionRef.current = recognition

    recognition.onstart = () => {
      setListening(true)
      toast.success('Listening… speak now')
    }

    recognition.onerror = (event) => {
      setListening(false)
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        toast.error(`Voice error: ${event.error}`)
      }
    }

    recognition.onend = () => setListening(false)

    recognition.onresult = (event) => {
      // Always rebuild full session transcript from index 0 (final + latest interim)
      let finalText = ''
      let interimText = ''
      for (let i = 0; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript || ''
        if (event.results[i].isFinal) finalText += `${piece} `
        else interimText += piece
      }

      const spoken = `${finalText}${interimText}`.replace(/\s+/g, ' ').trim()
      if (!spoken) return

      const base = voiceBaseRef.current
      const next = base ? `${base} ${spoken}` : spoken
      setPrompt(next)
      requestAnimationFrame(resizePromptBox)
    }

    recognition.start()
  }

  const onPickFiles = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return

    if (attachments.length + files.length > 4) {
      toast.error('Max 4 attachments per message')
      return
    }

    try {
      const parsed = []
      for (const file of files) {
        parsed.push(await readAttachment(file))
      }
      setAttachments((prev) => [...prev, ...parsed].slice(0, 4))
      toast.success(`${parsed.length} file(s) attached`)
    } catch (error) {
      toast.error(error.message || 'Failed to attach file')
    }
  }

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!user) return toast('Login to send message')
    if (!selectedChat?._id) return toast.error('No chat selected. Create a new chat first.')
    if (loading) return
    if (mode === 'image' && attachments.length) {
      return toast.error('Clear attachments before Image mode, or switch to Text mode')
    }

    const promptCopy = prompt.trim()
    if (!promptCopy && attachments.length === 0) return

    const attachmentPayload = attachments.map(({ name, mime, kind, text, dataUrl }) => ({
      name,
      mime,
      kind,
      text,
      dataUrl,
    }))

    const userMessage = {
      role: 'user',
      content: promptCopy || 'Please read the attached file(s)/image(s).',
      timestamp: Date.now(),
      isImage: false,
      attachments: attachments.map(({ name, mime, kind, previewUrl, dataUrl }) => ({
        name,
        mime,
        kind,
        previewUrl: kind === 'image' ? previewUrl || dataUrl : undefined,
      })),
    }

    const syncChat = (reply) => {
      const updatedMessages = [...(selectedChat.messages || []), userMessage, reply]
      const updatedChat = {
        ...selectedChat,
        messages: updatedMessages,
        name:
          selectedChat.messages?.length === 0
            ? (promptCopy || attachmentPayload[0]?.name || 'New Chat').slice(0, 40)
            : selectedChat.name,
        updatedAt: new Date().toISOString(),
      }
      setSelectedChat(updatedChat)
      setChats((prev) => {
        const next = prev.map((chat) => (chat._id === selectedChat._id ? updatedChat : chat))
        return [updatedChat, ...next.filter((chat) => chat._id !== selectedChat._id)]
      })
    }

    try {
      setLoading(true)
      setPrompt('')
      setAttachments([])
      requestAnimationFrame(resizePromptBox)
      setMessages((prev) => [...prev, userMessage])

      // Fast streaming path for text — tokens show as they arrive
      if (mode === 'text') {
        const baseURL = (axios.defaults.baseURL || '').replace(/\/$/, '')
        const controller = new AbortController()
        const abortTimer = setTimeout(() => controller.abort(), 90000)

        let res
        try {
          res = await fetch(`${baseURL}/api/message/text`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: token,
            },
            body: JSON.stringify({
              chatId: selectedChat._id,
              prompt: promptCopy,
              attachments: attachmentPayload,
              webSearch: webSearchEnabled,
              stream: true,
            }),
            signal: controller.signal,
          })
        } catch (fetchErr) {
          clearTimeout(abortTimer)
          if (fetchErr?.name === 'AbortError') {
            throw new Error('AI took too long. Please try again.')
          }
          throw fetchErr
        }

        if (!res.ok) {
          clearTimeout(abortTimer)
          throw new Error(`Request failed (${res.status})`)
        }

        const reader = res.body?.getReader()
        if (!reader) {
          clearTimeout(abortTimer)
          throw new Error('Streaming not supported')
        }

        const decoder = new TextDecoder()
        let buffer = ''
        let fullText = ''
        let finalReply = null
        let started = false
        let streamError = null

        const ensureAssistant = () => {
          if (started) return
          started = true
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: '', timestamp: Date.now(), isImage: false, attachments: [] },
          ])
        }

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const parts = buffer.split('\n\n')
            buffer = parts.pop() || ''

            for (const part of parts) {
              const line = part.trim()
              if (!line.startsWith('data:')) continue
              let payload
              try {
                payload = JSON.parse(line.slice(5).trim())
              } catch {
                continue
              }

              if (payload.type === 'delta' && payload.content) {
                ensureAssistant()
                fullText += payload.content
                const snapshot = fullText
                setMessages((prev) => {
                  const next = [...prev]
                  const last = next[next.length - 1]
                  if (last?.role === 'assistant') {
                    next[next.length - 1] = { ...last, content: snapshot }
                  }
                  return next
                })
              } else if (payload.type === 'done' && payload.reply) {
                finalReply = payload.reply
                if (payload.webSearchResults > 0) {
                  toast.success(`Answered with ${payload.webSearchResults} web source(s)`, { duration: 1800 })
                }
              } else if (payload.type === 'error') {
                streamError = payload.message || 'Stream failed'
              }
            }
          }
        } finally {
          clearTimeout(abortTimer)
        }

        if (streamError) throw new Error(streamError)

        const reply =
          finalReply ||
          (fullText
            ? { role: 'assistant', content: fullText, timestamp: Date.now(), isImage: false, attachments: [] }
            : null)

        if (!reply?.content) throw new Error('Empty response from AI')
        setMessages((prev) => {
          const next = [...prev]
          if (next[next.length - 1]?.role === 'assistant') {
            next[next.length - 1] = reply
            return next
          }
          return [...next, reply]
        })
        syncChat(reply)
      } else {
        const { data } = await axios.post(
          `/api/message/${mode}`,
          {
            chatId: selectedChat._id,
            prompt: promptCopy,
            isPublished,
          },
          {
            headers: { Authorization: token },
            timeout: 240000,
          }
        )

        if (data.success) {
          setMessages((prev) => [...prev, data.reply])
          syncChat(data.reply)
        } else {
          toast.error(data.message)
          setPrompt(promptCopy)
          setAttachments(attachments)
          setMessages((prev) => prev.slice(0, -1))
        }
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
      setPrompt(promptCopy)
      setAttachments(attachments)
      setMessages((prev) => {
        const next = [...prev]
        if (next[next.length - 1]?.role === 'assistant' && !next[next.length - 1]?.content) {
          next.pop()
        }
        if (next[next.length - 1]?.role === 'user') next.pop()
        return next
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedChat) {
      setMessages(selectedChat.messages || [])
    } else {
      setMessages([])
    }
  }, [selectedChat])

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [messages])

  return (
    <div className={`h-full min-h-0 w-full flex flex-col justify-between box-border px-3 sm:px-6 py-4 max-md:pt-14 ${isDark ? '' : 'bg-[#f7f7f8]'}`}>
      <div ref={containerRef} className='flex-1 min-h-0 overflow-y-auto mb-3'>
        {messages.length === 0 && (
          <div className='h-full flex flex-col items-center justify-center gap-3'>
            <BrandLogo className="pointer-events-none scale-110 sm:scale-125" />
            <p className={`mt-6 text-4xl sm:text-6xl text-center font-medium ${isDark ? 'text-white' : 'text-gray-500'}`}>
              Ask me anything.
            </p>
            <p className={`text-sm text-center ${isDark ? 'text-teal-100/80' : 'text-gray-500'}`}>
              Type, speak with the mic, or attach files/images
            </p>
          </div>
        )}

        <div className="chat-thread">
          {messages.map((message, index) => (
            <Message key={index} message={message} />
          ))}

          {loading && (
            <div className='loader flex items-center gap-1.5 mt-2'>
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce' />
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce' />
              <div className='w-1.5 h-1.5 rounded-full bg-gray-500 dark:bg-white animate-bounce' />
            </div>
          )}
        </div>
      </div>

      {mode === 'image' && (
        <label className='inline-flex items-center gap-2 mb-2 text-sm mx-auto shrink-0'>
          <p className='text-xs'>Publish Generated Image to Community</p>
          <input
            type="checkbox"
            className='cursor-pointer'
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
        </label>
      )}

      {attachments.length > 0 && (
        <div className='w-full max-w-2xl mx-auto mb-2 flex flex-wrap gap-2 shrink-0'>
          {attachments.map((file) => (
            <div
              key={file.id}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs ${
                isDark ? 'border-white/15 bg-white/5' : 'border-gray-200 bg-white'
              }`}
            >
              {file.kind === 'image' && file.previewUrl ? (
                <img src={file.previewUrl} alt="" className='w-8 h-8 rounded object-cover' />
              ) : (
                <span className={isDark ? 'text-teal-200' : 'text-teal-700'}>
                  {file.kind === 'pdf' ? 'PDF' : 'FILE'}
                </span>
              )}
              <span className='max-w-[140px] truncate'>{file.name}</span>
              <button
                type="button"
                onClick={() => removeAttachment(file.id)}
                className='opacity-70 hover:opacity-100'
                title="Remove"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={onSubmit} className={`chatgpt-composer shrink-0 ${isDark ? 'dark' : ''}`}>
        <select
          onChange={(e) => setMode(e.target.value)}
          value={mode}
          className='text-xs outline-none mb-1 bg-transparent text-gray-500'
          disabled={loading}
        >
          <option className='dark:bg-slate-900' value="text">Text</option>
          <option className='dark:bg-slate-900' value="image">Image</option>
        </select>

        <button
          type="button"
          disabled={loading || mode === 'image'}
          title={webSearchEnabled ? 'Web search ON' : 'Web search OFF'}
          onClick={() => setWebSearchEnabled((v) => !v)}
          className={`mb-1 px-2 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
            webSearchEnabled ? 'bg-sky-100 text-sky-700' : 'text-gray-400'
          } disabled:opacity-40`}
        >
          Web
        </button>

        <input
          ref={fileInputRef}
          type="file"
          className='hidden'
          multiple
          accept="image/*,.pdf,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.java,.c,.cpp,.h,.html,.css,.xml,.yml,.yaml,.sql,.log"
          onChange={onPickFiles}
        />

        <button
          type="button"
          disabled={loading || mode === 'image'}
          title="Attach file or image"
          onClick={() => fileInputRef.current?.click()}
          className='mb-0.5 p-1.5 rounded-full text-gray-500 hover:bg-black/5 disabled:opacity-40'
        >
          <AttachIcon />
        </button>

        <textarea
          ref={textareaRef}
          onChange={(e) => {
            setPrompt(e.target.value)
            resizePromptBox()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (!loading && (prompt.trim() || attachments.length)) e.currentTarget.form?.requestSubmit()
            }
          }}
          value={prompt}
          rows={1}
          placeholder={listening ? 'Listening…' : 'Ask anything'}
          className='flex-1 w-full text-[15px] outline-none bg-transparent resize-none max-h-48 overflow-y-auto leading-6 whitespace-pre-wrap text-gray-900 dark:text-white'
          style={{ minHeight: '1.5rem' }}
          required={attachments.length === 0}
          disabled={loading}
        />

        <button
          type="button"
          disabled={loading}
          title={listening ? 'Stop listening' : 'Speak your query'}
          onClick={toggleVoice}
          className={`mb-0.5 p-1.5 rounded-full shrink-0 ${
            listening ? 'text-red-500 bg-red-500/10 animate-pulse' : 'text-gray-500 hover:bg-black/5'
          }`}
        >
          <MicIcon active={listening} />
        </button>

        <button
          disabled={loading}
          type="submit"
          className='mb-0.5 shrink-0 w-8 h-8 rounded-full bg-[#0d6efd] flex items-center justify-center disabled:opacity-50'
        >
          <img src={loading ? assets.stop_icon : assets.send_icon} className='w-4 invert' alt="" />
        </button>
      </form>
    </div>
  )
}

export default ChatBox
