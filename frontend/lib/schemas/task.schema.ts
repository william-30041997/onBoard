import { z } from 'zod'

export const createTaskSchema = z.object({
  desc: z.string().min(1, 'Descrição é obrigatória'),
  expireAt: z.coerce.date().optional().nullable(),
})

export const updateTaskSchema = z.object({
  desc: z.string().min(1).optional(),
  done: z.boolean().optional(),
  expireAt: z.coerce.date().optional().nullable(),
})

export type CreateTaskFormData = z.infer<typeof createTaskSchema>
export type UpdateTaskFormData = z.infer<typeof updateTaskSchema>
