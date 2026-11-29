import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo'
import toast from 'react-hot-toast';
import { getErrorMessage } from '../utils/errorMessage';

const Login = () => {

    const [state, setState] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { axios, setToken, setUser } = useAppContext()

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = state === "login" ? '/api/user/login' : '/api/user/register'

        try {
            setSubmitting(true)
            const { data } = await axios.post(url, { name, email, password })
            if (data.success) {
                localStorage.setItem('token', data.token)
                setToken(data.token)
                if (data.user) setUser(data.user)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            const msg = getErrorMessage(error)
            toast.error(
              /network error/i.test(msg)
                ? 'Cannot reach Devmate server. Check your connection and try again.'
                : msg
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-gray-600 rounded-2xl shadow-xl border border-teal-100 bg-white/95 backdrop-blur">
            <div className="m-auto mb-2">
              <BrandLogo showWordmark />
            </div>
            <p className="text-xl font-medium m-auto text-[#0B1220]">
                <span className="text-teal-600">{state === "login" ? "Welcome back" : "Join Devmate"}</span>
            </p>
            {state === "register" && (
                <div className="w-full">
                    <p>Name</p>
                    <input onChange={(e) => setName(e.target.value)} value={name} placeholder="type here" className="border border-gray-200 rounded-lg w-full p-2 mt-1 outline-teal-600 focus:ring-2 focus:ring-teal-500/20" type="text" required />
                </div>
            )}
            <div className="w-full ">
                <p>Email</p>
                <input onChange={(e) => setEmail(e.target.value)} value={email} placeholder="type here" className="border border-gray-200 rounded-lg w-full p-2 mt-1 outline-teal-600 focus:ring-2 focus:ring-teal-500/20" type="email" required />
            </div>
            <div className="w-full ">
                <p>Password</p>
                <input onChange={(e) => setPassword(e.target.value)} value={password} placeholder="type here" className="border border-gray-200 rounded-lg w-full p-2 mt-1 outline-teal-600 focus:ring-2 focus:ring-teal-500/20" type="password" required minLength={6} />
            </div>
            {state === "register" ? (
                <p>
                    Already have account? <span onClick={() => setState("login")} className="text-teal-700 cursor-pointer font-medium">click here</span>
                </p>
            ) : (
                <p>
                    Create an account? <span onClick={() => setState("register")} className="text-teal-700 cursor-pointer font-medium">click here</span>
                </p>
            )}
            <button type='submit' disabled={submitting} className="bg-gradient-to-r from-teal-600 to-sky-600 hover:opacity-95 transition-all text-white w-full py-2.5 rounded-lg cursor-pointer disabled:opacity-60 font-medium">
                {submitting ? "Please wait..." : state === "register" ? "Create Account" : "Login"}
            </button>
        </form>
    )
}

export default Login
