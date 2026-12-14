import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({
  children,
  allowedRole,
}) {
  try {
    // GET USER FROM STORAGE
    const userData =
      localStorage.getItem('user')

    // NO USER FOUND
    if (!userData) {
      return <Navigate to="/login" replace />
    }

    // PARSE USER
    const user = JSON.parse(userData)

    // INVALID USER OBJECT
    if (!user || !user.role) {
      localStorage.removeItem('user')

      return <Navigate to="/login" replace />
    }

    // ROLE CHECK
   if (
      allowedRole &&
      !user?.permissions?.[allowedRole]
    ) {
      return <Navigate to="/login" replace />
    }

    // ACCESS GRANTED
    return children
  } catch (error) {
    console.log(
      'Protected Route Error:',
      error
    )

    // REMOVE BROKEN DATA
    localStorage.removeItem('user')

    // REDIRECT TO LOGIN
    return <Navigate to="/login" replace />
  }
}