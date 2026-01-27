import { getRootStore } from './rootStore'

export const useStore = () => {
  return getRootStore()
}

export const useAuthStore = () => {
  return getRootStore().authStore
}

export const useListStore = () => {
  return getRootStore().listStore
}

export const useTaskStore = () => {
  return getRootStore().taskStore
}
