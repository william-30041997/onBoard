import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  loginSchema,
  registerSchema,
  type LoginFormData,
  type RegisterFormData,
} from '@/lib/schemas/auth.schema'

export function useLoginForm() {
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Login data:', data)
    }),
  }
}

export function useRegisterForm() {
  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit(async (data) => {
      // Lógica de submit será implementada nas stores MobX-State-Tree
      console.log('Register data:', data)
    }),
  }
}
