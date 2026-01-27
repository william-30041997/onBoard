import { types } from 'mobx-state-tree'
import { TaskModel } from './TaskModel'

const CategoryModel = types.model('Category', {
  enum: types.maybeNull(
    types.enumeration(['Profissional', 'Vida Pessoal', 'Desenvolvimento e lazer'])
  ),
  custom: types.maybeNull(types.string),
})

export const ListModel = types.model('List', {
  id: types.identifier,
  name: types.string,
  done: types.boolean,
  categories: types.array(CategoryModel),
  created_at: types.string,
  updated_at: types.string,
  tasks: types.optional(types.array(TaskModel), []),
})

export type ListModelType = typeof ListModel.Type
