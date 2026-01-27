'use client'

import React, { createContext, useContext, ReactNode } from 'react'
import { observer } from 'mobx-react-lite'
import { getRootStore, type RootStoreType } from './rootStore'

const StoreContext = createContext<RootStoreType | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = getRootStore()

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const store = useContext(StoreContext)
  if (!store) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return store
}

export const useAuthStore = () => {
  const store = useStore()
  return store.authStore
}

export const useListStore = () => {
  const store = useStore()
  return store.listStore
}

export const useTaskStore = () => {
  const store = useStore()
  return store.taskStore
}
