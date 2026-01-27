import { types } from 'mobx-state-tree'
import type { Task } from '@/types/api'

export const TaskModel = types.model('Task', {
  id: types.identifier,
  list_id: types.string,
  desc: types.string,
  done: types.boolean,
  completed_at: types.maybeNull(types.string),
  expire_at: types.maybeNull(types.string),
  created_at: types.string,
  updated_at: types.string,
})

export type TaskModelType = typeof TaskModel.Type
