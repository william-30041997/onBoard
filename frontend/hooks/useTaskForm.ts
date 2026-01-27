import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  createTaskSchema,
  updateTaskSchema,
  type CreateTaskFormData,
  type UpdateTaskFormData,
} from '@/lib/schemas/task.schema'

export function useCreateTaskForm() {
  const form = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      desc: '',
      expireAt: undefined,
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Create task data:', data)
    }),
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
