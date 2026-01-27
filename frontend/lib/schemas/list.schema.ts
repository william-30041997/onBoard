import { z } from 'zod'

// Schema para categoria (pode ser enum ou custom)
const categorySchema = z.union([
  z.object({
    enum: z.enum(['Profissional', 'Vida Pessoal', 'Desenvolvimento e lazer']),
    custom: z.undefined().optional(),
  }),
  z.object({
    enum: z.undefined().optional(),
    custom: z.string().min(1).max(20),
  }),
  z.string(), // Aceita string simples também
])

export const createListSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(50, 'Nome deve ter no máximo 50 caracteres'),
  categories: z.array(categorySchema).optional().default([]),
})

export const updateListSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  categories: z.array(categorySchema).optional(),
  done: z.boolean().optional(),
})

export type CreateListFormData = z.infer<typeof createListSchema>
export type UpdateListFormData = z.infer<typeof updateListSchema>
