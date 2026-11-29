import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

const Loading = () => {
  const navigate = useNavigate()
  const { fetchUser } = useAppContext()

  useEffect(() => {
    const timeout = setTimeout(async () => {
      try {
        await fetchUser()
      } finally {
        navigate('/')
      }
    }, 1200)
    return () => clearTimeout(timeout)
  }, [fetchUser, navigate])

  return (
    <div className='bg-gradient-to-b from-[#0B1220] to-[#0D9488] flex flex-col items-center justify-center gap-4 h-screen w-screen text-white text-lg'>
      <div className='w-10 h-10 rounded-full border-3 border-white border-t-transparent animate-spin'></div>
      <p className='font-[Syne] font-semibold tracking-wide'>Devmate</p>
    </div>
  )
}

export default Loading
