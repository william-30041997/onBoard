'use client'

import { useRegisterForm } from '@/hooks/useAuthForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { AlertCircle } from 'lucide-react'
import { FormError } from '@/components/ui/form-error'

interface RegisterFormProps {
  onSuccess?: () => void
  onSwitchToLogin?: () => void
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const { form, onSubmit, loading, error } = useRegisterForm(onSuccess)

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>Criar Conta</DialogTitle>
        <DialogDescription>
          Crie uma conta para começar a gerenciar suas tarefas
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="register-name">Nome</Label>
          <Input
            id="register-name"
            type="text"
            placeholder="Seu nome"
            {...form.register('name')}
          />

          {form.formState.errors.name && (
            <FormError message={form.formState.errors.name.message} />
          )}

        </div>

        <div className="grid gap-2">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            placeholder="seu@email.com"
            {...form.register('email')}
          />
          {form.formState.errors.email && (
            <FormError message={form.formState.errors.email.message} />
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="register-password">Senha</Label>
          <Input
            id="register-password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            {...form.register('password')}
          />
          {form.formState.errors.password && (
            <FormError message={form.formState.errors.password.message} />
          )}
        </div>

        {error && (
          <FormError message={error} />
        )}
      </div>

      <DialogFooter className="flex-col sm:flex-row gap-2">
        {onSwitchToLogin && (
          <Button
            type="button"
            variant="ghost"
            onClick={onSwitchToLogin}
            disabled={loading}
          >
            Já tenho conta
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? 'Criando...' : 'Criar conta'}
        </Button>
      </DialogFooter>
    </form>
  )
}
