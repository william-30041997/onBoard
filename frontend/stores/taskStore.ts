import { types, flow, getRoot } from 'mobx-state-tree'
import { TaskModel } from './models/TaskModel'
import apiClient from '@/lib/axios'
import type { Task, CreateTaskFormData, UpdateTaskFormData } from '@/types'

export const TaskStore = types
  .model('TaskStore', {
    tasks: types.map(TaskModel),
    loading: types.optional(types.boolean, false),
    error: types.maybeNull(types.string),
  })
  .views((self) => ({
    getTasksByListId(listId: string) {
      // Retornar array filtrado - o observer do MobX otimiza automaticamente
      // Ele só re-renderiza componentes que observam tasks desta lista específica
      return Array.from(self.tasks.values()).filter((task) => task.list_id === listId)
    },

    getTaskById(id: string) {
      return self.tasks.get(id) || null
    },
  }))
  .actions((self) => ({
    fetchTasks: flow(function* (listId: string) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.get<Task[]>(`/lists/${listId}/tasks`)
        const tasksToRemove: string[] = []
        self.tasks.forEach((task, id) => {
          if (task.list_id === listId) {
            tasksToRemove.push(id as string)
          }
        })
        tasksToRemove.forEach((id) => self.tasks.delete(id))

        response.data.forEach((taskData: Task) => {
          self.tasks.set(taskData.id, TaskModel.create(taskData))
        })

        // Não fazer fetchListById após fetchTasks para evitar re-renders desnecessários
        // As tasks já foram atualizadas no store
        return Array.from(self.tasks.values()).filter((task) => task.list_id === listId)
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch tasks'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    fetchTaskById: flow(function* (listId: string, taskId: string) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.get<Task>(`/lists/${listId}/tasks/${taskId}`)
        self.tasks.set(taskId, TaskModel.create(response.data))
        return self.tasks.get(taskId)
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch task'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    createTask: flow(function* (listId: string, data: any) {
      self.loading = true
      self.error = null
      try {
        // O payload já vem convertido do hook (expireAt como string ISO ou null)
        const response = yield apiClient.post<Task>(`/lists/${listId}/tasks`, data)
        const newTask = TaskModel.create(response.data)
        self.tasks.set(response.data.id, newTask)

        // Atualizar status da lista após criar task (backend atualiza o status)
        const root = getRoot(self) as any
        if (root?.listStore) {
          const listTasks = Array.from(self.tasks.values()).filter(t => t.list_id === listId)
          const allDone = listTasks.length > 0 && listTasks.every(t => t.done)
          // Usar a action do listStore para atualizar o status
          root.listStore.updateListStatus(listId, allDone)
        }

        return newTask
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to create task'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    updateTask: flow(function* (listId: string, taskId: string, data: UpdateTaskFormData) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.put<Task>(`/lists/${listId}/tasks/${taskId}`, data)
        const existingTask = self.tasks.get(taskId)
        if (existingTask) {
          existingTask.desc = response.data.desc
          existingTask.done = response.data.done
          existingTask.completed_at = response.data.completed_at
          existingTask.expire_at = response.data.expire_at
          existingTask.updated_at = response.data.updated_at
        } else {
          self.tasks.set(taskId, TaskModel.create(response.data))
        }

        // Não fazer fetchListById para evitar re-renders desnecessários
        // A lista será atualizada automaticamente quando necessário
        const root = getRoot(self) as any
        if (root?.listStore) {
          // Recalcular o status da lista baseado nas tasks
          const listTasks = Array.from(self.tasks.values()).filter(t => t.list_id === listId)
          const allDone = listTasks.length > 0 && listTasks.every(t => t.done)
          // Usar a action do listStore para atualizar o status
          root.listStore.updateListStatus(listId, allDone)
        }

        return self.tasks.get(taskId)
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to update task'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    deleteTask: flow(function* (listId: string, taskId: string) {
      self.loading = true
      self.error = null
      try {
        yield apiClient.delete(`/lists/${listId}/tasks/${taskId}`)
        self.tasks.delete(taskId)

        // Atualizar status da lista localmente sem fazer fetch completo
        const root = getRoot(self) as any
        if (root?.listStore) {
          const listTasks = Array.from(self.tasks.values()).filter(t => t.list_id === listId)
          const allDone = listTasks.length > 0 && listTasks.every(t => t.done)
          // Usar a action do listStore para atualizar o status
          root.listStore.updateListStatus(listId, allDone)
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to delete task'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    toggleTask: flow(function* (listId: string, taskId: string) {
      const task = self.tasks.get(taskId)
      if (!task) {
        throw new Error('Task not found')
      }
      yield (self as any).updateTask(listId, taskId, { done: !task.done })
    }),

    clearError() {
      self.error = null
    },

    // Action para adicionar tasks em lote (usado quando fetchLists retorna tasks)
    addTasks: flow(function* (tasksData: Task[]) {
      tasksData.forEach((taskData: Task) => {
        self.tasks.set(taskData.id, TaskModel.create(taskData))
      })
    }),
  }))

export type TaskStoreType = typeof TaskStore.Type
