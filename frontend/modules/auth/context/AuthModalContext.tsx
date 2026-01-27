'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useAuthModal } from '../hooks/useAuthModal'

type AuthModalContextType = ReturnType<typeof useAuthModal>

const AuthModalContext = createContext<AuthModalContextType | null>(null)

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const authModal = useAuthModal()

  return (
    <AuthModalContext.Provider value={authModal}>
      {children}
    </AuthModalContext.Provider>
  )
}

export function useAuthModalContext() {
  const context = useContext(AuthModalContext)
  if (!context) {
    throw new Error('useAuthModalContext must be used within AuthModalProvider')
  }
  return context
}
