'use client'

import { observer } from 'mobx-react-lite'
import { useEffect, useMemo, useState } from 'react'
import { useAuthStore, useListStore } from '@/stores'
import { AuthModal, AuthModalProvider, useAuthModal } from '@/modules/auth'
import { ViewList } from '@/modules/lists'
import { DoorOpenIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import aludeLogo from './public/alude-logo.png'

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

  const notAuthenticated = useMemo(() => {
    return (
      <div className="w-full flex flex-col items-center justify-center h-screen p-0">
        <h1 className="text-4xl font-bold mb-2">
          Minha Lista de Tarefas
        </h1>
        <Button variant={"outline"} onClick={() => openModal()}> 
          Entrar / Criar Conta
        </Button>

      <AuthModal />

      <div className="w-full flex  justify-around items-center px-70 mt-15">
        <Image src={aludeLogo} alt='Alude Logo' width={100} height={100} />
        <span className='text-sm text-muted-foreground'>Projeto de OnBoarding</span>
      </div>
      </div>
    )
  }, [authStore.isAuthenticated])

  const authenticated = useMemo(() => {
    return (
      <div className="w-full flex-1 flex flex-col items-start p-0 min-h-0">
        <div className="flex items-center justify-between w-full shrink-0">
          <span className='text-3xl'> Bem-vindo, <span className='font-semibold text-primary'>{authStore.user?.name}</span></span>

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
        </div>

        <span className='text-md mt-10 mb-5 border-b border-border pb-2 w-full shrink-0'>
          Meu Board
        </span>

        <div className="w-full flex-1 min-h-0 overflow-y-auto">
          <ViewList />
        </div>

        <div className="w-full flex justify-between items-center shrink-0 pt-4 pb-2 border-t border-border mt-4">
          <Image src={aludeLogo} alt='Alude Logo' width={100} height={100} />
          <span className='text-sm text-muted-foreground'>Projeto de OnBoarding</span>
        </div>
      </div>
    )
  }, [authStore.isAuthenticated])


  if (!mounted) {
    return (
      <main className="flex min-h-screen flex-col items-center p-8">
        <div className="z-10 max-w-6xl w-full">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Minha Lista de Tarefas
              </h1>
            </div>
          </div>
        </div>
      </main>
    )
  }

  
  return (
    <main className="flex h-screen flex-col items-start p-0 max-w-7xl mx-auto pt-10 w-full overflow-hidden">
      {authStore.isAuthenticated ? authenticated : notAuthenticated}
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
