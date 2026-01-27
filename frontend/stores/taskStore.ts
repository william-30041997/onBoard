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

        const root = getRoot(self) as any
        if (root?.listStore) {
          yield root.listStore.fetchListById(listId)
        }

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

    createTask: flow(function* (listId: string, data: CreateTaskFormData) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.post<Task>(`/lists/${listId}/tasks`, data)
        const newTask = TaskModel.create(response.data)
        self.tasks.set(response.data.id, newTask)

        const root = getRoot(self) as any
        if (root?.listStore) {
          yield root.listStore.fetchListById(listId)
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

        const root = getRoot(self) as any
        if (root?.listStore) {
          yield root.listStore.fetchListById(listId)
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

        const root = getRoot(self) as any
        if (root?.listStore) {
          yield root.listStore.fetchListById(listId)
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
      yield (self as any).updateTask(listId, taskId, { done: !task.done, expireAt: task.expire_at ? new Date(task.expire_at) : undefined })
    }),

    clearError() {
      self.error = null
    },
  }))

export type TaskStoreType = typeof TaskStore.Type
