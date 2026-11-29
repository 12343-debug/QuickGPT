import React, { useEffect, useRef, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import BrandLogo from './BrandLogo'
import toast from 'react-hot-toast'
import { getErrorMessage } from '../utils/errorMessage'

const titleCase = (text = '') =>
  text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 8)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')

const getChatLabel = (chat) => {
  if (chat?.name && chat.name !== 'New Chat') return chat.name
  if (!chat?.messages?.length) return chat?.name || 'New Chat'
  const first = chat.messages[0]
  if (first.isImage) return chat.name || 'Image Chat'
  return titleCase(String(first.content || '').slice(0, 48)) || 'New Chat'
}

const PinIcon = ({ filled = false }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} aria-hidden="true">
    <path
      d="M15 4.5l4.5 4.5-3.2.7-4.1 4.1V18l-2.2-2.2L5 20.6 3.4 19l4.8-5.2L6 11.6v-2.1l4.1-4.1.7-3.2z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
)

const MoreIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="19" cy="12" r="1.7" />
  </svg>
)

const ChevronIcon = ({ open }) => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    className={`transition-transform ${open ? 'rotate-0' : '-rotate-90'}`}
    aria-hidden="true"
  >
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SectionHeader = ({ label, open, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    className="sidebar-section-label mb-1 flex items-center gap-1.5 select-none hover:opacity-80"
  >
    <span>{label}</span>
    <ChevronIcon open={open} />
  </button>
)

const ChatRow = ({
  chat,
  active,
  menuOpen,
  isDark,
  onSelect,
  onTogglePin,
  onToggleMenu,
  onRename,
  onDelete,
}) => (
  <div
    onClick={onSelect}
    className={`group relative flex items-center gap-1 rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
      active
        ? isDark
          ? 'bg-white/10'
          : 'bg-gray-100'
        : isDark
          ? 'hover:bg-white/10'
          : 'hover:bg-gray-100'
    }`}
  >
    <p className="sidebar-chat-title flex-1 min-w-0 truncate">
      {getChatLabel(chat)}
    </p>

    <div
      className={`flex items-center gap-0.5 shrink-0 ${
        menuOpen || active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      }`}
    >
      <button
        type="button"
        title={chat.pinned ? 'Unpin' : 'Pin'}
        onClick={onTogglePin}
        className={`p-1 rounded-md ${
          isDark ? 'text-gray-300 hover:bg-white/10' : 'text-gray-500 hover:bg-gray-200'
        } ${chat.pinned ? (isDark ? 'text-teal-300' : 'text-teal-600') : ''}`}
      >
        <PinIcon filled={!!chat.pinned} />
      </button>

      <button
        type="button"
        title="More"
        onClick={onToggleMenu}
        className={`p-1 rounded-md ${
          isDark ? 'text-gray-300 hover:bg-white/10' : 'text-gray-500 hover:bg-gray-200'
        }`}
      >
        <MoreIcon />
      </button>
    </div>

    {menuOpen && (
      <div
        className={`absolute right-1 top-full mt-1 z-20 min-w-[140px] rounded-lg border shadow-lg py-1 ${
          isDark ? 'bg-[#1f1a24] border-white/10' : 'bg-white border-gray-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={`w-full text-left px-3 py-1.5 text-xs ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'}`}
          onClick={onRename}
        >
          Rename
        </button>
        <button
          type="button"
          className={`w-full text-left px-3 py-1.5 text-xs ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'}`}
          onClick={onTogglePin}
        >
          {chat.pinned ? 'Unpin' : 'Pin'}
        </button>
        <button
          type="button"
          className={`w-full text-left px-3 py-1.5 text-xs text-red-500 ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-50'}`}
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    )}
  </div>
)

const Sidebar = ({ isMenuOpen, setIsMenuOpen }) => {
  const {
    chats,
    setSelectedChat,
    theme,
    setTheme,
    user,
    navigate,
    createNewChat,
    axios,
    setChats,
    setToken,
    token,
    selectedChat,
  } = useAppContext()

  const SIDEBAR_MIN = 200
  const SIDEBAR_MAX = 480
  const SIDEBAR_DEFAULT = 288

  const [search, setSearch] = useState('')
  const [pinnedOpen, setPinnedOpen] = useState(true)
  const [recentsOpen, setRecentsOpen] = useState(true)
  const [menuOpenId, setMenuOpenId] = useState(null)
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = Number(localStorage.getItem('quickgpt_sidebar_width'))
    if (Number.isFinite(saved) && saved >= SIDEBAR_MIN && saved <= SIDEBAR_MAX) return saved
    return SIDEBAR_DEFAULT
  })
  const [isResizing, setIsResizing] = useState(false)
  const menuRef = useRef(null)
  const isDark = theme === 'dark'

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenId(null)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  useEffect(() => {
    if (!isResizing) return

    const onMove = (e) => {
      const next = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, e.clientX))
      setSidebarWidth(next)
    }
    const onUp = () => {
      setIsResizing(false)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [isResizing])

  useEffect(() => {
    if (!isResizing) {
      localStorage.setItem('quickgpt_sidebar_width', String(sidebarWidth))
    }
  }, [sidebarWidth, isResizing])

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    toast.success('Logged out successfully')
  }

  const byRecent = (list) =>
    [...list].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))

  const deleteChat = async (e, chatId) => {
    try {
      e.stopPropagation()
      setMenuOpenId(null)
      if (!window.confirm('Are you sure you want to delete this chat?')) return

      const { data } = await axios.post('/api/chat/delete', { chatId }, { headers: { Authorization: token } })
      if (data.success) {
        const remaining = chats.filter((chat) => chat._id !== chatId)
        setChats(remaining)
        if (selectedChat?._id === chatId) {
          setSelectedChat(remaining[0] || null)
        }
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const togglePin = async (e, chat) => {
    e.stopPropagation()
    setMenuOpenId(null)
    const nextPinned = !chat.pinned
    try {
      const { data } = await axios.post(
        '/api/chat/update',
        { chatId: chat._id, pinned: nextPinned },
        { headers: { Authorization: token } }
      )
      if (data.success) {
        setChats((prev) => prev.map((c) => (c._id === chat._id ? { ...c, pinned: nextPinned } : c)))
        if (nextPinned) setPinnedOpen(true)
        toast.success(nextPinned ? 'Pinned' : 'Unpinned')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const renameChat = async (e, chat) => {
    e.stopPropagation()
    setMenuOpenId(null)
    const next = window.prompt('Rename chat', getChatLabel(chat))
    if (next == null) return
    const name = next.trim()
    if (!name) return

    try {
      const { data } = await axios.post(
        '/api/chat/update',
        { chatId: chat._id, name },
        { headers: { Authorization: token } }
      )
      if (data.success) {
        setChats((prev) => prev.map((c) => (c._id === chat._id ? { ...c, name } : c)))
        if (selectedChat?._id === chat._id) {
          setSelectedChat((prev) => (prev ? { ...prev, name } : prev))
        }
        toast.success('Renamed')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const filtered = chats.filter((chat) =>
    getChatLabel(chat).toLowerCase().includes(search.toLowerCase())
  )
  const pinnedChats = byRecent(filtered.filter((c) => c.pinned))
  const recentChats = byRecent(filtered.filter((c) => !c.pinned))

  const renderChat = (chat) => (
    <ChatRow
      key={chat._id}
      chat={chat}
      active={selectedChat?._id === chat._id}
      menuOpen={menuOpenId === chat._id}
      isDark={isDark}
      onSelect={() => {
        navigate('/')
        setSelectedChat(chat)
        setIsMenuOpen(false)
        setMenuOpenId(null)
      }}
      onTogglePin={(e) => togglePin(e, chat)}
      onToggleMenu={(e) => {
        e.stopPropagation()
        setMenuOpenId(menuOpenId === chat._id ? null : chat._id)
      }}
      onRename={(e) => renameChat(e, chat)}
      onDelete={(e) => deleteChat(e, chat._id)}
    />
  )

  return (
    <div
      style={{ width: sidebarWidth }}
      className={`relative flex flex-col h-screen shrink-0 p-5 border-r backdrop-blur-3xl max-md:absolute left-0 z-1 ${
        isDark
          ? 'bg-[#0B1220]/80 border-[rgba(45,212,191,0.22)] text-white'
          : 'bg-white/90 border-teal-100 text-gray-900'
      } ${!isMenuOpen && 'max-md:-translate-x-full'} ${!isResizing ? 'max-md:transition-transform duration-300' : ''}`}
    >
      {/* Drag right edge to resize */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        title="Drag to resize"
        onMouseDown={(e) => {
          e.preventDefault()
          setIsResizing(true)
        }}
        onDoubleClick={() => setSidebarWidth(SIDEBAR_DEFAULT)}
        className={`sidebar-resizer absolute top-0 right-0 h-full w-1.5 cursor-col-resize z-20 ${
          isResizing ? 'bg-teal-500/50' : 'bg-transparent hover:bg-teal-500/40'
        }`}
      />

      <BrandLogo onClick={() => navigate('/')} />

      <button
        onClick={createNewChat}
        className='flex justify-center items-center w-full py-2 mt-10 text-white bg-gradient-to-r from-teal-600 to-sky-600 text-sm rounded-md cursor-pointer hover:opacity-95'
      >
        <span className='mr-2 text-xl'>+</span> New Chat
      </button>

      <div className={`flex items-center gap-2 p-3 mt-4 border rounded-md ${isDark ? 'border-white/20' : 'border-gray-400'}`}>
        <img src={assets.search_icon} className='w-4 not-dark:invert' alt="" />
        <input
          onChange={(e) => setSearch(e.target.value)}
          value={search}
          type="text"
          placeholder='Search conversations'
          className='text-xs placeholder:text-gray-400 outline-none bg-transparent w-full'
        />
      </div>

      <div className='sidebar-nav flex-1 overflow-y-auto mt-5 pr-0.5' ref={menuRef}>
        {/* Pinned — above Recents */}
        <SectionHeader
          label="Pinned"
          open={pinnedOpen}
          onToggle={() => setPinnedOpen((v) => !v)}
        />
        {pinnedOpen && (
          <div className='mb-4'>
            {pinnedChats.length === 0 ? (
              <p className="sidebar-section-label px-2.5 py-1.5 opacity-70">
                Pin chats to keep them here
              </p>
            ) : (
              pinnedChats.map(renderChat)
            )}
          </div>
        )}

        {/* Recents */}
        <SectionHeader
          label="Recents"
          open={recentsOpen}
          onToggle={() => setRecentsOpen((v) => !v)}
        />
        {recentsOpen && (
          <div>
            {recentChats.length === 0 ? (
              <p className="sidebar-section-label px-2.5 py-1.5 opacity-70">
                {filtered.length === 0 ? 'No chats yet' : 'No unpinned chats'}
              </p>
            ) : (
              recentChats.map(renderChat)
            )}
          </div>
        )}
      </div>

      <div
        onClick={() => {
          navigate('/community')
          setIsMenuOpen(false)
        }}
        className={`flex items-center gap-2 p-3 mt-4 border rounded-md cursor-pointer hover:scale-103 transition-all ${
          isDark ? 'border-white/15' : 'border-gray-300'
        }`}
      >
        <img src={assets.gallery_icon} className='w-4.5 not-dark:invert' alt="" />
        <div className='flex flex-col text-sm'>
          <p>Community Images</p>
        </div>
      </div>

      <div className={`flex items-center justify-between gap-2 p-3 mt-4 border rounded-md ${isDark ? 'border-white/15' : 'border-gray-300'}`}>
        <div className='flex items-center gap-2 text-sm'>
          <img src={assets.theme_icon} className='w-4 not-dark:invert' alt="" />
          <p>Dark Mode</p>
        </div>
        <label className='relative inline-flex cursor-pointer'>
          <input
            onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            type="checkbox"
            className="sr-only peer"
            checked={theme === 'dark'}
          />
          <div className='w-9 h-5 bg-gray-400 rounded-full peer-checked:bg-teal-600 transition-all' />
          <span className='absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4' />
        </label>
      </div>

      <div className={`flex items-center gap-3 p-3 mt-4 border rounded-md ${isDark ? 'border-white/15' : 'border-gray-300'}`}>
        <img src={assets.user_icon} className='w-7 rounded-full' alt="" />
        <p className={`flex-1 text-sm truncate ${isDark ? 'text-teal-100' : 'text-gray-800'}`}>{user ? user.name : 'Login your account'}</p>
        {user && (
          <button
            type="button"
            onClick={logout}
            title="Logout"
            className={`inline-flex items-center gap-1.5 shrink-0 text-xs font-semibold px-2.5 py-1.5 rounded-md border ${
              isDark
                ? 'border-teal-500/30 text-teal-100 hover:bg-white/10'
                : 'border-gray-300 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <img src={assets.logout_icon} className='h-3.5 not-dark:invert' alt="" />
            Logout
          </button>
        )}
      </div>

      <img
        onClick={() => setIsMenuOpen(false)}
        src={assets.close_icon}
        className='absolute top-3 right-3 w-5 h-5 cursor-pointer md:hidden not-dark:invert'
        alt=""
      />
    </div>
  )
}

export default Sidebar
