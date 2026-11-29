import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import { Route, Routes, useLocation } from 'react-router-dom'
import ChatBox from './components/ChatBox'
import Community from './pages/Community'
import { assets } from './assets/assets'
import './assets/prism.css'
import Loading from './pages/Loading'
import { useAppContext } from './context/AppContext'
import Login from './pages/Login'
import { Toaster } from 'react-hot-toast'

const App = () => {

  const { user, loadingUser, theme } = useAppContext()

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { pathname } = useLocation()

  if (pathname === '/loading' || loadingUser) return <Loading />

  const isDark = theme === 'dark'

  return (
    <>
      <Toaster />
      {!isMenuOpen && <img src={assets.menu_icon} className={`absolute top-3 left-3 w-8 h-8 cursor-pointer md:hidden z-20 ${isDark ? '' : 'invert'}`} onClick={() => setIsMenuOpen(true)} />}

      {user ? (
        <div className={`min-h-screen w-screen ${isDark ? 'bg-gradient-to-b from-[#0B1220] to-[#061018] text-white' : 'bg-[#f7f7f8] text-gray-900'}`}>
          <div className='flex h-screen w-screen'>
            <Sidebar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
            <main className={`flex-1 min-w-0 h-screen min-h-0 overflow-hidden ${isDark ? '' : 'bg-[#f7f7f8]'}`}>
              <Routes>
                <Route path='/' element={<ChatBox />} />
                <Route path='/community' element={<Community />} />
              </Routes>
            </main>
          </div>
        </div>
      ) : (
        <div className='bg-gradient-to-b from-[#0B1220] via-[#0F2744] to-[#0D9488]/40 flex items-center justify-center h-screen w-screen'>
          <Login />
        </div>
      )}
    </>
  )
}

export default App
