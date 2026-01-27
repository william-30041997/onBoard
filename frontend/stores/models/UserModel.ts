import { types } from 'mobx-state-tree'
import type { User } from '@/types/api'

export const UserModel = types.model('User', {
  id: types.identifier,
  email: types.string,
  name: types.string,
  created_at: types.string,
  updated_at: types.string,
})

export type UserModelType = typeof UserModel.Type
