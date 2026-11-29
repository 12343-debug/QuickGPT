import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/errorMessage";

// Production fallback keeps the live site working even if env is missing at build time
axios.defaults.baseURL =
  import.meta.env.VITE_SERVER_URL || 'https://server-psi-seven-f58bp2te5l.vercel.app';

const AppContext = createContext()

export const AppContextProvider = ({ children }) => {

    const navigate = useNavigate()
    const [user, setUser] = useState(null);
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [token, setToken] = useState(localStorage.getItem('token') || null)
    const [loadingUser, setLoadingUser] = useState(true)

    const clearSession = () => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        setChats([])
        setSelectedChat(null)
    }

    const fetchUser = async () => {
        try {
            const { data } = await axios.get('/api/user/data', { headers: { Authorization: token } })
            if (data.success) {
                setUser(data.user)
            } else {
                // Stale/local tokens fail on production — clear quietly and show login
                clearSession()
            }
        } catch (error) {
            // Expired or wrong-secret JWT — don't spam the login screen
            clearSession()
            if (error.response?.status !== 401) {
                toast.error(getErrorMessage(error))
            }
        } finally {
            setLoadingUser(false)
        }
    }

    const createNewChat = async () => {
        try {
            if (!user) return toast('Login to create a new chat')
            navigate('/')
            const { data } = await axios.post('/api/chat/create', {}, { headers: { Authorization: token } })
            if (data.success && data.chat) {
                setChats(prev => [data.chat, ...prev])
                setSelectedChat(data.chat)
            } else if (data.success) {
                await fetchUsersChats()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(getErrorMessage(error))
        }
    }

    const fetchUsersChats = async () => {
        try {
            const { data } = await axios.get('/api/chat/get', { headers: { Authorization: token } })
            if (data.success) {
                if (data.chats.length === 0) {
                    // Create one chat without recursive re-entry
                    const { data: createData } = await axios.post('/api/chat/create', {}, { headers: { Authorization: token } })
                    if (createData.success && createData.chat) {
                        setChats([createData.chat])
                        setSelectedChat(createData.chat)
                        return
                    }
                    if (createData.success) {
                        const { data: retry } = await axios.get('/api/chat/get', { headers: { Authorization: token } })
                        if (retry.success) {
                            setChats(retry.chats)
                            setSelectedChat(retry.chats[0] || null)
                        }
                        return
                    }
                    toast.error(createData.message || 'Failed to create chat')
                    setChats([])
                    setSelectedChat(null)
                    return
                }

                setChats(data.chats)
                setSelectedChat(prev => {
                    const stillExists = prev && data.chats.find(c => c._id === prev._id)
                    return stillExists || data.chats[0]
                })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(getErrorMessage(error))
        }
    }

    useEffect(() => {
        const root = document.documentElement
        if (theme === 'dark') {
            root.classList.add('dark')
            root.style.colorScheme = 'dark'
            document.body.style.backgroundColor = '#000000'
        } else {
            root.classList.remove('dark')
            root.style.colorScheme = 'light'
            document.body.style.backgroundColor = '#f7f5fb'
        }
        localStorage.setItem('theme', theme)
    }, [theme])

    useEffect(() => {
        if (user) {
            fetchUsersChats()
        } else {
            setChats([])
            setSelectedChat(null)
        }
    }, [user])

    useEffect(() => {
        if (token) {
            fetchUser()
        } else {
            setUser(null)
            setLoadingUser(false)
        }
    }, [token])

    const value = {
        navigate, user, setUser, fetchUser, chats, setChats, selectedChat, setSelectedChat, theme, setTheme, createNewChat, loadingUser, fetchUsersChats, token, setToken, axios
    }

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export const useAppContext = () => useContext(AppContext)
