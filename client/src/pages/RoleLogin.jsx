import React from 'react'
import { useNavigate } from 'react-router-dom'

export default function RoleLogin() {
  const navigate = useNavigate()

  const portals = [
    {
      title: 'Dashboard',
      subtitle: 'Management & Analytics',
      icon: '📊',
      color: 'from-purple-500 to-pink-500',
      route: '/dashboard',
    },
    {
      title: 'POS',
      subtitle: 'Billing & Customer Orders',
      icon: '💳',
      color: 'from-orange-500 to-red-500',
      route: '/staff',
    },
    {
      title: 'Menu',
      subtitle: 'Manage Menu Items',
      icon: '🍔',
      color: 'from-pink-500 to-rose-500',
      route: '/menu-management',
    },
    {
      title: 'Kitchen',
      subtitle: 'Live Order Preparation',
      icon: '👨‍🍳',
      color: 'from-green-500 to-emerald-500',
      route: '/kitchen',
    },
    {
      title: 'Inventory',
      subtitle: 'Stock & Raw Material',
      icon: '📦',
      color: 'from-blue-500 to-cyan-500',
      route: '/inventory',
    },
    {
      title: 'Analytics',
      subtitle: 'Sales & Business Insights',
      icon: '📈',
      color: 'from-yellow-500 to-orange-500',
      route: '/analytics',
    },
    {
      title: 'Store Control',
      subtitle: 'Manage Features & Operations',
      icon: '🏪',
      color: 'from-indigo-500 to-violet-600',
      route: '/store-control',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-black flex items-center justify-center p-4 sm:p-6">

      <div className="w-full max-w-screen-2xl">

        {/* Header */}
        <div className="relative mb-12">

          <button
            onClick={() => navigate('/settings')}
            className="
              absolute
              right-0
              top-0
              h-14
              w-14
              rounded-2xl
              bg-zinc-900
              border
              border-zinc-800
              text-2xl
              transition-all
              duration-200
              hover:border-zinc-600
              hover:scale-105
              active:scale-90
            "
          >
            ⚙️
          </button>

          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-wide">
              KIOSKKING
            </h1>

            <p className="text-zinc-400 mt-3 text-base sm:text-lg">
              Smart Management System
            </p>
          </div>

        </div>

        {/* Portal Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
          {portals.map((portal) => (
            <button
              key={portal.title}
              onClick={() => navigate(portal.route)}
              style={{
                WebkitTapHighlightColor: 'transparent',
              }}
              className="
                group
                relative
                overflow-hidden
                rounded-3xl
                bg-zinc-900
                border
                border-zinc-800
                text-left
                cursor-pointer
                select-none

                transition-all
                duration-200

                hover:-translate-y-2
                hover:scale-[1.02]

                active:scale-[0.92]

                hover:border-zinc-600

                hover:shadow-[0_0_40px_rgba(255,255,255,0.08)]
              "
            >
              {/* Top Gradient */}
              <div
                className={`h-2 w-full bg-gradient-to-r ${portal.color}`}
              />


              <div className="p-6 sm:p-8">

                {/* Icon */}
                <div
                  className={`
                    h-16
                    w-16
                    sm:h-20
                    sm:w-20

                    rounded-2xl
                    bg-gradient-to-br
                    ${portal.color}

                    flex
                    items-center
                    justify-center

                    text-3xl
                    sm:text-4xl

                    shadow-lg
                    mb-6

                    transition-all
                    duration-200

                    group-hover:rotate-3
                    group-active:scale-75
                  `}
                >
                  {portal.icon}
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  {portal.title}
                </h2>

                {/* Subtitle */}
                <p className="text-zinc-400 text-sm sm:text-base min-h-[48px]">
                  {portal.subtitle}
                </p>

              </div>

              {/* Click Overlay */}
              <div
                className="
                  absolute
                  inset-0
                  bg-white/0
                  group-active:bg-white/10
                  transition-all
                  duration-100
                  pointer-events-none
                "
              />

              {/* Glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div
                  className={`
                    absolute
                    -top-20
                    -right-20
                    h-40
                    w-40
                    rounded-full
                    blur-3xl
                    bg-gradient-to-br
                    ${portal.color}
                    opacity-60
                  `}
                />
              </div>

            </button>
          ))}

        </div>

        {/* Roles */}
        <div className="mt-10 text-center">
          <p className="text-zinc-500 text-sm">
            Owner • Manager • Cashier • Kitchen Staff • Inventory Staff
          </p>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-zinc-600 text-sm">
          © 2026 KIOSKKING • Built for fast food operations
        </div>

      </div>

    </div>
  )
}