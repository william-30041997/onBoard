'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuthStore } from '@/stores'

type AuthModalMode = 'login' | 'register'

function hasSessionCookie(): boolean {
  if (typeof document === 'undefined') return false
  return document.cookie.split(';').some(cookie => 
    cookie.trim().startsWith('session_token=')
  )
}

export function useAuthModal() {
  const authStore = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<AuthModalMode>('register')
  const [isRegistering, setIsRegistering] = useState(false)
  const hasInitialized = useRef(false)

  // Verificar status inicial apenas uma vez
  useEffect(() => {
    if (!hasInitialized.current && !isRegistering) {
      hasInitialized.current = true
      if (!hasSessionCookie()) {
        setMode('register')
        setIsOpen(true)
      } else if (!authStore.isAuthenticated) {
        setMode('login')
        setIsOpen(true)
      }
    }
  }, [authStore.isAuthenticated, isRegistering])

  // Fechar modal se usuário se autenticar
  useEffect(() => {
    if (authStore.isAuthenticated && isOpen) {
      setIsOpen(false)
    }
  }, [authStore.isAuthenticated, isOpen])

  const openModal = useCallback((newMode?: AuthModalMode) => {
    if (newMode) {
      setMode(newMode)
    }
    setIsOpen(true)
    setIsRegistering(false) // Reset flag ao abrir manualmente
  }, [])

  const closeModal = useCallback(() => {
    setIsOpen(false)
    setIsRegistering(false)
    authStore.clearError()
  }, [authStore])

  const switchMode = useCallback((newMode: AuthModalMode) => {
    setMode(newMode)
    setIsRegistering(false)
    authStore.clearError()
  }, [authStore])

  const handleRegisterSuccess = useCallback(() => {
    setIsRegistering(true) // Flag para não verificar cookie novamente
    setMode('login')
    authStore.clearError()
  }, [authStore])

  const handleLoginSuccess = useCallback(() => {
    setIsOpen(false)
    setIsRegistering(false)
    authStore.clearError()
  }, [authStore])

  return {
    isOpen,
    mode,
    openModal,
    closeModal,
    switchMode,
    handleRegisterSuccess,
    handleLoginSuccess,
  }
}
