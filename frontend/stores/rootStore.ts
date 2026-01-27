import { types } from 'mobx-state-tree'
import { AuthStore } from './authStore'
import { ListStore } from './listStore'
import { TaskStore } from './taskStore'

export const RootStore = types.model('RootStore', {
  authStore: AuthStore,
  listStore: ListStore,
  taskStore: TaskStore,
})

export type RootStoreType = typeof RootStore.Type

let rootStoreInstance: RootStoreType | null = null

export function createRootStore(): RootStoreType {
  if (rootStoreInstance) {
    return rootStoreInstance
  }

  rootStoreInstance = RootStore.create({
    authStore: {
      user: null,
      loading: false,
      error: null,
    },
    listStore: {
      lists: {},
      loading: false,
      error: null,
      selectedListId: null,
    },
    taskStore: {
      tasks: {},
      loading: false,
      error: null,
    },
  })

  // Só carregar do localStorage no client-side
  if (typeof window !== 'undefined') {
    rootStoreInstance.authStore.loadUserFromStorage()
  }

  return rootStoreInstance
}

export function getRootStore(): RootStoreType {
  if (!rootStoreInstance) {
    return createRootStore()
  }
  return rootStoreInstance
}
