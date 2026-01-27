/**
 * Tipos de resposta da API
 * Baseados nos schemas Pydantic do backend
 */

export interface User {
  id: string
  email: string
  name: string
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  user_id: string
  expires_at: string
  created_at: string
}

export interface Category {
  enum?: 'Profissional' | 'Vida Pessoal' | 'Desenvolvimento e lazer'
  custom?: string
}

export interface List {
  id: string
  name: string
  done: boolean
  categories: Category[]
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  list_id: string
  desc: string
  done: boolean
  completed_at: string | null
  expire_at: string | null
  created_at: string
  updated_at: string
}

export interface ListWithTasks extends List {
  tasks: Task[]
}

export interface LoginResponse {
  user: User
  session: Session
}

export interface RegisterResponse extends User {}
