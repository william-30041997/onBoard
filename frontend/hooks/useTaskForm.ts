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

export function useUpdateTaskForm(initialData?: Partial<UpdateTaskFormData>) {
  const form = useForm<UpdateTaskFormData>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      desc: initialData?.desc,
      done: initialData?.done,
      expireAt: initialData?.expireAt,
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Update task data:', data)
    }),
  }
}
