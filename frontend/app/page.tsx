'use client'

import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import { useAuthStore, useListStore } from '@/stores'
import { AuthModal, AuthModalProvider, useAuthModal } from '@/modules/auth'
import { ViewList } from '@/modules/lists'
import { Button } from '@/components/ui/button'
import { DoorOpenIcon } from 'lucide-react'

const HomeContentInner = observer(() => {
  const authStore = useAuthStore()
  const listStore = useListStore()
  const { openModal } = useAuthModal()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    if (!authStore.isAuthenticated && authStore.user === null) {
      authStore.loadUserFromStorage()
      
      if (!authStore.isAuthenticated) {
        authStore.getCurrentUser().catch(() => {
        })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (authStore.isAuthenticated) {
      listStore.fetchLists().catch(() => {
      })
    }
  }, [authStore.isAuthenticated])

  if (!mounted) {
    return (
      <main className="flex min-h-screen flex-col items-center p-8">
        <div className="z-10 max-w-6xl w-full">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                TODO List Application
              </h1>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen flex-col items-start p-0">
      <div className="w-full w-full min-h-screen max-h-screen overflow-none">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h4 className="text-4xl font-bold mb-2">
              Minhas Listas de Tarefas
            </h4>
            {authStore.isAuthenticated && (
              <span className="text-muted-foreground text-lg">
                Bem-vindo, <span className='font-semibold underline text-primary'>{authStore.user?.name}</span>
              </span>
            )}
          </div>
          {authStore.isAuthenticated && (
            <button
              onClick={async () => {
                await authStore.logout()
                openModal('login')
              }}
              className='hover:text-destructive/80 hover:cursor-pointer flex items-center gap-2'
            >
              <DoorOpenIcon className='w-6 h-6' />
              <span className='text-sm'>Sair</span>
            </button>
          )}
        </div>
        
        <ViewList />
      </div>

      {/* Modal de autenticação */}
      <AuthModal />
    </main>
  )
})

function HomeContent() {
  return (
    <AuthModalProvider>
      <HomeContentInner />
    </AuthModalProvider>
  )
}

export default HomeContent
