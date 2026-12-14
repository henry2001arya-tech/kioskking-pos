import React, {
    useState,
    useEffect
  } from 'react'
import api from '../api'

export default function StoreControl() {

  const [settings, setSettings] = useState({
    kiosk_ordering_enabled: true,
    kitchen_mode: false,
    game_enabled: true
  })
  useEffect(() => {

    loadSettings()

  }, [])

  async function loadSettings() {
    try {
      const response = await api.get('/settings')
  
      setSettings(response.data)
  
    } catch (err) {
      console.error(err)
    }
  }
  const toggleSetting = async (key) => {

    const newValue = !settings[key]
  
    try {
  
      await api.put('/settings', {
        key,
        value: newValue
      })
  
      setSettings(prev => ({
        ...prev,
        [key]: newValue
      }))
  
    } catch (err) {
  
      console.error(err)
  
      alert('Failed to update setting')
    }
  }
  return (
    <div className="min-h-screen bg-zinc-950 p-6">

      <h1 className="text-3xl font-bold text-white mb-6">
        Store Control
      </h1>
      <div className="grid gap-6 lg:grid-cols-2">

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">

          <h2 className="text-xl font-semibold text-white mb-1">
            Feature Toggles
          </h2>

          <p className="text-zinc-400 text-sm mb-6">
            Enable or disable store features
          </p>

          <div className="space-y-5">

            {/* Customer Ordering */}

            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-white font-medium">
                  Customer Self Ordering
                </h3>

                <p className="text-zinc-500 text-sm">
                  Allow QR ordering from customers
                </p>
              </div>

              <button
                onClick={() =>
                  toggleSetting(
                    'kiosk_ordering_enabled'
                  )
                }
                className={`w-14 h-8 rounded-full relative transition-all ${
                  settings.kiosk_ordering_enabled
                    ? 'bg-green-500'
                    : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${
                    settings.kiosk_ordering_enabled
                      ? 'right-1'
                      : 'left-1'
                  }`}
                />
              </button>

            </div>

            <div className="border-t border-zinc-800" />

            {/* Kitchen Mode */}

            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-white font-medium">
                  Kitchen Display System
                </h3>

                <p className="text-zinc-500 text-sm">
                  Send orders directly to kitchen screen
                </p>
              </div>

              <button
                onClick={() =>
                  toggleSetting(
                    'kitchen_mode'
                  )
                }
                className={`w-14 h-8 rounded-full relative transition-all ${
                  settings.kitchen_mode
                    ? 'bg-green-500'
                    : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${
                    settings.kitchen_mode
                      ? 'right-1'
                      : 'left-1'
                  }`}
                />
              </button>

            </div>

            <div className="border-t border-zinc-800" />

            {/* Game */}

            <div className="flex items-center justify-between">

              <div>
                <h3 className="text-white font-medium">
                Game Play
                </h3>

                <p className="text-zinc-500 text-sm">
                  Enable game after successful order
                </p>
              </div>

              <button
                onClick={() =>
                  toggleSetting(
                    'game_enabled'
                  )
                }
                className={`w-14 h-8 rounded-full relative transition-all ${
                  settings.game_enabled
                    ? 'bg-green-500'
                    : 'bg-zinc-700'
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${
                    settings.game_enabled
                      ? 'right-1'
                      : 'left-1'
                  }`}
                />
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}