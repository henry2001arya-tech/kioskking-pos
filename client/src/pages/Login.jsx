import React, { useState } from 'react'
import api from '../api'
import { Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getLandingPage }
from '../utils/getLandingPage'

export default function Login() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState('')

  const [form, setForm] = useState({
    username: '',
    password: '',
  })

  const handleLogin = async () => {
  try {
    setLoading(true)
    setError('')

    const res = await api.post(
      '/auth/login',
      {
        username: form.username,
        password: form.password,
      }
    ) 

    const user = res.data.user
    console.log('USER DATA:', user)

    // SAVE TOKEN

    localStorage.setItem(
      'token',
      res.data.token
    )

    // SAVE USER

    localStorage.setItem(
      'user',
      JSON.stringify(user)
    )

    // ROLE REDIRECT

   const nextPage =
    getLandingPage(user)

  navigate(nextPage)
  } catch (err) {
    console.log(err)

    setError(
      err.response?.data?.message ||
      'Login failed'
    )
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-[#111827] flex items-center justify-center px-4 py-10">
      {/* Main Card */}
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
         <div className="mx-auto flex items-center justify-center">

            <img
              src="/logo.png"
              alt="KIOSKKING"
              className="h-28 w-28 object-contain drop-shadow-2xl"
            />

          </div>

          <h1 className="mt-6 text-5xl font-extrabold tracking-[5px] text-white">
            KIOSKKING
          </h1>

          <p className="mt-3 text-gray-400 tracking-[3px] uppercase text-xs">
            Smart Management System
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-[#1F2937] border border-gray-700 rounded-[32px] p-7 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white">
              Login
            </h2>

            <p className="text-gray-400 text-sm mt-2">
              Login using Username and Password
            </p>
          </div>

          {/* Form */}
          <div className="space-y-5">
            {/* Phone */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Username
              </label>

              <input
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              placeholder="Enter Username"
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value,
                })
              }
              className="w-full h-14 px-4 rounded-2xl bg-[#111827] border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
            />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  placeholder="Enter password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password: e.target.value,
                    })
                  }
                  className="w-full h-14 px-4 pr-14 rounded-2xl bg-[#111827] border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-all"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-2xl px-4 py-3">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] disabled:opacity-70 transition-all duration-200 text-white font-bold text-lg shadow-lg"
            >
              {loading
                ? 'LOGGING IN...'
                : 'LOGIN'}
            </button>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Secure Staff Access</span>

              <span>v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}