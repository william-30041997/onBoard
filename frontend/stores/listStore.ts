import { types, flow, getRoot, getSnapshot } from 'mobx-state-tree'
import { ListModel } from './models/ListModel'
import apiClient from '@/lib/axios'
import type { List, ListWithTasks, CreateListFormData, UpdateListFormData } from '@/types'

export const ListStore = types
  .model('ListStore', {
    lists: types.map(ListModel),
    loading: types.optional(types.boolean, false),
    error: types.maybeNull(types.string),
    selectedListId: types.maybeNull(types.string),
  })
  .views((self) => ({
    get allLists() {
      return Array.from(self.lists.values())
    },

    get selectedList() {
      if (!self.selectedListId) return null
      return self.lists.get(self.selectedListId) || null
    },

    getListById(id: string) {
      return self.lists.get(id) || null
    },
  }))
  .actions((self) => ({
    fetchLists: flow(function* () {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.get<ListWithTasks[]>('/lists')
        self.lists.clear()
        
        // Processar cada lista e suas tasks
        const root = getRoot(self) as any
        const taskStore = root?.taskStore
        
        // Coletar todas as tasks de todas as listas
        const allTasks: any[] = []
        
        response.data.forEach((listData: ListWithTasks) => {
          // Criar a lista
          self.lists.set(listData.id, ListModel.create(listData))
          
          // Coletar tasks para adicionar depois
          if (listData.tasks && listData.tasks.length > 0) {
            allTasks.push(...listData.tasks)
          }
        })
        
        // Adicionar todas as tasks ao taskStore usando action
        // Usar yield para garantir que a action seja executada no contexto correto
        if (taskStore && allTasks.length > 0) {
          yield taskStore.addTasks(allTasks)
        }
        
        return Array.from(self.lists.values())
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch lists'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    fetchListById: flow(function* (listId: string) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.get<ListWithTasks>(`/lists/${listId}`)
        const listData = response.data
        
        // Criar/atualizar a lista
        self.lists.set(listId, ListModel.create(listData))
        
        // Adicionar tasks ao taskStore se existirem
        const root = getRoot(self) as any
        const taskStore = root?.taskStore
        
        if (taskStore && listData.tasks && listData.tasks.length > 0) {
          yield taskStore.addTasks(listData.tasks)
        }
        
        return self.lists.get(listId)
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch list'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    createList: flow(function* (data: CreateListFormData) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.post<List>('/lists', data)
        const newList = ListModel.create({ ...response.data, tasks: [] })
        self.lists.set(response.data.id, newList)
        return newList
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to create list'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    updateList: flow(function* (listId: string, data: UpdateListFormData) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.put<List>(`/lists/${listId}`, data)
        const existingList = self.lists.get(listId)
        if (existingList) {
          const currentTasks = existingList.tasks
          existingList.name = response.data.name
          existingList.done = response.data.done
          existingList.categories = response.data.categories as any
          existingList.updated_at = response.data.updated_at
          existingList.tasks = currentTasks
        } else {
          self.lists.set(listId, ListModel.create({ ...response.data, tasks: [] }))
        }
        return self.lists.get(listId)
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to update list'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    deleteList: flow(function* (listId: string) {
      self.loading = true
      self.error = null
      try {
        yield apiClient.delete(`/lists/${listId}`)
        self.lists.delete(listId)
        if (self.selectedListId === listId) {
          self.selectedListId = null
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to delete list'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    selectList(listId: string | null) {
      self.selectedListId = listId
    },

    clearError() {
      self.error = null
    },

    // Action para atualizar o status da lista baseado nas tasks
    updateListStatus(listId: string, allDone: boolean) {
      const list = self.lists.get(listId)
      if (list && list.done !== allDone) {
        list.done = allDone
      }
    },
  }))

export type ListStoreType = typeof ListStore.Type
