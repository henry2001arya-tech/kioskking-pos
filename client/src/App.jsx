import React from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import POS from './pages/POS'
import CustomerMenu from './pages/CustomerMenu'
import Game from './pages/Game'
import Inventory from './pages/Inventory'
import Login from './pages/Login'
import Kitchen from './pages/Kitchen'
import Dashboard from './pages/Dashboard'
import RoleLogin from './pages/RoleLogin'
import MenuManagement from './pages/MenuManagement'
import StoreControl from './pages/StoreControl'
import SliceFrenzy from './pages/SliceFrenzy'
import ProtectedRoute from './ProtectedRoute'
import GameZone from './pages/GameZone'
import Leaderboard from './pages/Leaderboard'

export default function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* DEFAULT */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        {/* PUBLIC */}

        <Route
          path="/customer"
          element={<CustomerMenu />}
        />

        <Route
          path="/game"
          element={<Game />}
        />
        <Route
          path="/games"
          element={<GameZone />}
        />

        <Route
          path="/games/slice-frenzy"
          element={<SliceFrenzy />}
        />

        <Route
          path="/leaderboard"
          element={<Leaderboard />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/portal"
          element={
            <ProtectedRoute>
              <RoleLogin />
            </ProtectedRoute>
          }
        />

        {/*  POS */}

        <Route
          path="/staff"
          element={
            <ProtectedRoute
              allowedRole="pos"
            >
              <POS />
            </ProtectedRoute>
          }
        />

        {/* INVENTORY */}

        <Route
          path="/inventory"
          element={
            <ProtectedRoute
              allowedRole="inventory"
            >
              <Inventory />
            </ProtectedRoute>
          }
        />

        {/* KITCHEN */}

        <Route
          path="/kitchen"
          element={
            <ProtectedRoute
              allowedRole="kitchen"
            >
              <Kitchen />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/menu-management"
          element={
            <ProtectedRoute>
              <MenuManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/store-control"
          element={
            <ProtectedRoute
              allowedRole="settings"
            >
              <StoreControl />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRole="settings">
              <div className="min-h-screen bg-black text-white p-10">
                Settings Coming Soon
              </div>
            </ProtectedRoute>
          }
        />

      </Routes>

    </BrowserRouter>
  )
}
