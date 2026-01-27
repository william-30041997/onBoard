import { types, flow, getRoot } from 'mobx-state-tree'
import { UserModel } from './models/UserModel'
import apiClient from '@/lib/axios'
import type { LoginResponse, RegisterResponse, User } from '@/types/api'

export const AuthStore = types
  .model('AuthStore', {
    user: types.maybeNull(UserModel),
    loading: types.optional(types.boolean, false),
    error: types.maybeNull(types.string),
  })
  .views((self) => ({
    get isAuthenticated() {
      return self.user !== null
    },
  }))
  .actions((self) => ({
    register: flow(function* (email: string, password: string, name: string) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.post<RegisterResponse>('/auth/register', {
          email,
          password,
          name,
        })
        const userData = response.data as RegisterResponse
        self.user = UserModel.create(userData)
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(userData))
        }
        return userData
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.error || error.response?.data?.details?.fields?.[0] || error.message || 'Registration failed'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    login: flow(function* (email: string, password: string) {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.post<LoginResponse>('/auth/login', {
          email,
          password,
        })
        self.user = UserModel.create(response.data.user)
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(response.data.user))
        }
        return response.data
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.error || error.message || 'Login failed'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    logout: flow(function* () {
      self.loading = true
      self.error = null
      try {
        yield apiClient.post('/auth/logout')
        self.user = null
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
        }
      } catch (error: any) {
        self.user = null
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
        }
        const errorMessage = error.response?.data?.error || error.message || 'Logout failed'
        self.error = errorMessage
      } finally {
        self.loading = false
      }
    }),

    getCurrentUser: flow(function* () {
      self.loading = true
      self.error = null
      try {
        const response = yield apiClient.get<User>('/auth/me')
        const userData = response.data as User
        self.user = UserModel.create(userData)
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(userData))
        }
        return userData
      } catch (error: any) {
        self.user = null
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
        }
        const errorMessage = error.response?.data?.error || error.message || 'Failed to get current user'
        self.error = errorMessage
        throw error
      } finally {
        self.loading = false
      }
    }),

    loadUserFromStorage() {
      // Verificar se estamos no client-side (navegador)
      if (typeof window === 'undefined') {
        return
      }
      
      try {
        const userJson = localStorage.getItem('user')
        if (userJson) {
          const userData: User = JSON.parse(userJson)
          self.user = UserModel.create(userData)
        }
      } catch (error) {
        console.error('Failed to load user from storage:', error)
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
        }
      }
    },

    clearError() {
      self.error = null
    },
  }))

export type AuthStoreType = typeof AuthStore.Type
