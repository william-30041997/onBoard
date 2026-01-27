'use client'

import { useState, useEffect, useRef } from 'react'
import { observer } from 'mobx-react-lite'
import { Plus } from 'lucide-react'
import { useAuthStore, useListStore } from '@/stores'
import { ListCard } from '../ui/ListCard'
import { CreateListPopover } from '../components/CreateListPopover'
import { Button } from '@/components/ui/button'
import { useAuthModal } from '@/modules/auth'

interface ViewListProps {
  selectedListId: string | null
  onListClick: (listId: string) => void
}

export const ViewList = observer(({ selectedListId, onListClick }: ViewListProps) => {
  const authStore = useAuthStore()
  const listStore = useListStore()
  const { openModal } = useAuthModal()
  const [newListId, setNewListId] = useState<string | null>(null)
  const previousListsIdsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const currentLists = listStore.allLists
    const currentIds = new Set(currentLists.map(list => list.id))
    
    for (const list of currentLists) {
      if (!previousListsIdsRef.current.has(list.id)) {
        setNewListId(list.id)
        setTimeout(() => {
          setNewListId(null)
        }, 500)
        break
      }
    }
    
    previousListsIdsRef.current = currentIds
  }, [listStore.allLists])

  if (!authStore.isAuthenticated) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground mb-8">
          Frontend configurado com Next.js, TypeScript, Tailwind CSS, MobX e Shadcn/ui
        </p>
        <Button onClick={() => openModal()}>
          Entrar / Criar Conta
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 w-full overflow-x-none justify-start max-w-full">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Listas</h2>
        {listStore.loading ? (
          <p className="text-muted-foreground">Carregando listas...</p>
        ) : (
          <div className="space-y-2 flex items-center gap-3 w-full overflow-x-none justify-start max-w-full">
            {listStore.allLists.length === 0 ? (
              <p className="text-muted-foreground">Nenhuma lista encontrada. Crie uma nova lista!</p>
            ) : (
              listStore.allLists.map((list) => (
                <div
                  key={list.id}
                  onClick={() => onListClick(list.id)}
                  className={selectedListId === list.id ? 'ring-2 ring-primary rounded-lg' : ''}
                >
                  <ListCard list={list} isNew={newListId === list.id} />
                </div>
              ))
            )}
            
            <CreateListPopover
              trigger={
                <Button
                  variant="outline"
                  className="w-full border-dashed justify-start text-muted-foreground hover:text-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Criar Lista
                </Button>
              }
            />
          </div>
        )}
        {listStore.error && (
          <p className="text-destructive text-sm">{listStore.error}</p>
        )}
      </div>
    </div>
  )
})

ViewList.displayName = 'ViewList'
