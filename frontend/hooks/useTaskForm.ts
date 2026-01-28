import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTaskStore } from '@/stores'
import {
  createTaskSchema,
  updateTaskSchema,
  type CreateTaskFormData,
  type UpdateTaskFormData,
} from '@/lib/schemas/task.schema'

export function useCreateTaskForm(listId: string, onSuccess?: () => void) {
  const taskStore = useTaskStore()
  
  const form = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      desc: '',
      expireAt: undefined,
    },
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      // Converter Date para ISO string se existir, caso contrário não enviar o campo
      // O backend espera expireAt como string ISO ou null (mas não undefined)
      const payload: any = {
        desc: data.desc,
      }
      
      // Só adicionar expireAt se houver valor, senão enviar null explicitamente
      if (data.expireAt) {
        payload.expireAt = data.expireAt.toISOString()
      } else {
        payload.expireAt = null
      }
      
      await taskStore.createTask(listId, payload)
      form.reset()
      onSuccess?.()
    } catch (error) {
      // Erro já está no taskStore.error
    }
  })

  return {
    form,
    onSubmit,
    loading: taskStore.loading,
    error: taskStore.error,
  }
}

export function useUpdateTaskForm(listId: string, taskId: string, initialData?: Partial<UpdateTaskFormData>, onSuccess?: () => void) {
  const taskStore = useTaskStore()
  
  const form = useForm<UpdateTaskFormData>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      desc: initialData?.desc,
      done: initialData?.done,
      expireAt: initialData?.expireAt,
    },
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      // Converter Date para ISO string se existir, caso contrário null
      const payload: any = {}
      
      if (data.desc !== undefined) {
        payload.desc = data.desc
      }
      
      if (data.done !== undefined) {
        payload.done = data.done
      }
      
      if (data.expireAt !== undefined) {
        payload.expireAt = data.expireAt ? data.expireAt.toISOString() : null
      }
      
      await taskStore.updateTask(listId, taskId, payload)
      onSuccess?.()
    } catch (error) {
      // Erro já está no taskStore.error
    }
  })

  return {
    form,
    onSubmit,
    loading: taskStore.loading,
    error: taskStore.error,
  }
}
