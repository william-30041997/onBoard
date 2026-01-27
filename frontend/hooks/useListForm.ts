import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  createListSchema,
  updateListSchema,
  type CreateListFormData,
  type UpdateListFormData,
} from '@/lib/schemas/list.schema'

export function useCreateListForm() {
  const form = useForm<CreateListFormData>({
    resolver: zodResolver(createListSchema),
    defaultValues: {
      name: '',
      categories: [],
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Create list data:', data)
    }),
  }
}

export function useUpdateListForm(initialData?: Partial<UpdateListFormData>) {
  const form = useForm<UpdateListFormData>({
    resolver: zodResolver(updateListSchema),
    defaultValues: {
      name: initialData?.name,
      categories: initialData?.categories,
      done: initialData?.done,
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Update list data:', data)
    }),
  }
}
