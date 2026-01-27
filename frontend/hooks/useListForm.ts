import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useListStore } from '@/stores'
import {
  createListSchema,
  updateListSchema,
  type CreateListFormData,
  type UpdateListFormData,
} from '@/lib/schemas/list.schema'

export function useCreateListForm(onSuccess?: () => void) {
  const listStore = useListStore()
  
  const form = useForm<CreateListFormData>({
    resolver: zodResolver(createListSchema),
    defaultValues: {
      name: '',
      categories: [],
    },
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await listStore.createList(data)
      form.reset()
      onSuccess?.()
    } catch (error) {
      // Erro já está no listStore.error
    }
  })

  return {
    form,
    onSubmit,
    loading: listStore.loading,
    error: listStore.error,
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
