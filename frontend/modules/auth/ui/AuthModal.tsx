'use client'

import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { LoginForm } from '../components/LoginForm'
import { RegisterForm } from '../components/RegisterForm'
import { useAuthModalContext } from '../context/AuthModalContext'

interface AuthModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const AuthModal = observer(({ open, onOpenChange }: AuthModalProps) => {
  const {
    isOpen: internalIsOpen,
    mode,
    openModal,
    closeModal,
    switchMode,
    handleRegisterSuccess,
    handleLoginSuccess,
  } = useAuthModalContext()

  // Sincronizar com prop externa se fornecida
  useEffect(() => {
    if (open !== undefined) {
      if (open && !internalIsOpen) {
        openModal()
      } else if (!open && internalIsOpen) {
        closeModal()
      }
    }
  }, [open, internalIsOpen, openModal, closeModal])

  // Usar prop controlada ou estado interno
  const isOpen = open !== undefined ? open : internalIsOpen

  const handleOpenChange = (newOpen: boolean) => {
    if (onOpenChange) {
      onOpenChange(newOpen)
    } else {
      if (newOpen) {
        openModal()
      } else {
        closeModal()
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        {mode === 'login' ? (
          <LoginForm
            onSuccess={handleLoginSuccess}
            onSwitchToRegister={() => switchMode('register')}
          />
        ) : (
          <RegisterForm
            onSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => switchMode('login')}
          />
        )}
      </DialogContent>
    </Dialog>
  )
})

AuthModal.displayName = 'AuthModal'
