import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuthStore } from '@/stores'
import {
  loginSchema,
  registerSchema,
  type LoginFormData,
  type RegisterFormData,
} from '@/lib/schemas/auth.schema'

export function useLoginForm(onSuccess?: () => void) {
  const authStore = useAuthStore()
  
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await authStore.login(data.email, data.password)
      onSuccess?.()
    } catch (error) {
      // Erro já está no authStore.error
    }
  })

  return {
    form,
    onSubmit,
    loading: authStore.loading,
    error: authStore.error,
  }
}

export function useRegisterForm(onSuccess?: () => void) {
  const authStore = useAuthStore()
  
  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  })

  const onSubmit = form.handleSubmit(async (data) => {
    try {
      await authStore.register(data.email, data.password, data.name)
      onSuccess?.()
    } catch (error) {
      // Erro já está no authStore.error
    }
  })

  return {
    form,
    onSubmit,
    loading: authStore.loading,
    error: authStore.error,
  }
}
