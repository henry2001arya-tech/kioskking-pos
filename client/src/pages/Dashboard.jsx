import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
export default function Dashboard() {
  const navigate = useNavigate()

const [showUserMenu,setShowUserMenu] =
  useState(false)

const [user] = useState(
  JSON.parse(
    localStorage.getItem('user')
  ) || null
)

  return (
    <div className="min-h-screen bg-zinc-950 p-6 text-white">
      
      <div className="mb-8 flex items-center justify-between">

  <div className="flex items-center gap-3">

    <img
      src="/logo.png"
      alt="KIOSKKING"
      className="h-12 w-12 object-contain"
    />

    <div>

      <h1 className="text-4xl font-black">
        Dashboard
      </h1>

      <p className="mt-1 text-zinc-400">
        KIOSKKING Control Center
      </p>

    </div>

  </div>

  <div className="relative">

    <button
      onClick={() =>
        setShowUserMenu(
          !showUserMenu
        )
      }
      className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white"
    >
      👤
    </button>

    {showUserMenu && (

      <div className="absolute right-0 top-14 z-50 w-72 rounded-2xl bg-white p-4 text-black shadow-2xl">

        <p className="font-bold">
          {user?.full_name}
        </p>

        <p className="text-sm text-gray-500">
          {user?.role}
        </p>

        <div className="my-3 border-t" />

        {user?.permissions?.dashboard && (

          <button
            onClick={() => {
              navigate('/dashboard')
              setShowUserMenu(false)
            }}
            className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
          >
            📊 Dashboard
          </button>

        )}

        {user?.permissions?.pos && (

          <button
            onClick={() => {
              navigate('/staff')
              setShowUserMenu(false)
            }}
            className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
          >
            🛒 POS
          </button>

        )}

        {user?.permissions?.inventory && (

          <button
            onClick={() => {
              navigate('/inventory')
              setShowUserMenu(false)
            }}
            className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
          >
            📦 Inventory
          </button>

        )}

        {user?.permissions?.kitchen && (

          <button
            onClick={() => {
              navigate('/kitchen')
              setShowUserMenu(false)
            }}
            className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
          >
            👨‍🍳 Kitchen
          </button>

        )}

        {user?.permissions?.settings && (

          <button
            onClick={() => {
              navigate('/settings')
              setShowUserMenu(false)
            }}
            className="mb-2 w-full rounded-xl bg-gray-100 p-3 text-left"
          >
            ⚙️ Settings
          </button>

        )}

        <div className="my-3 border-t" />

        <button
          onClick={() => {

            localStorage.removeItem('token')
            localStorage.removeItem('user')
            localStorage.removeItem('terminalCode')

            navigate('/login')
          }}
          className="w-full rounded-xl bg-red-500 p-3 text-white"
        >
          🔒 Logout
        </button>

      </div>

    )}

  </div>

</div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <div className="bg-zinc-900 rounded-3xl p-6">
          <p className="text-zinc-400">Sales Today</p>
          <h2 className="text-4xl font-black mt-2">
            ₹0
          </h2>
        </div>

        <div className="bg-zinc-900 rounded-3xl p-6">
          <p className="text-zinc-400">Orders Today</p>
          <h2 className="text-4xl font-black mt-2">
            0
          </h2>
        </div>

        <div className="bg-zinc-900 rounded-3xl p-6">
          <p className="text-zinc-400">Pending Orders</p>
          <h2 className="text-4xl font-black mt-2">
            0
          </h2>
        </div>

        <div className="bg-zinc-900 rounded-3xl p-6">
          <p className="text-zinc-400">Low Stock Items</p>
          <h2 className="text-4xl font-black mt-2">
            0
          </h2>
        </div>

      </div>
    </div>
  )
}