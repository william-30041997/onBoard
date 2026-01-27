'use client'

import { useLoginForm } from '@/hooks/useAuthForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { FormError } from '@/components/ui/form-error'
interface LoginFormProps {
  onSuccess?: () => void
  onSwitchToRegister?: () => void
}

export function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const { form, onSubmit, loading, error } = useLoginForm(onSuccess)

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>Login</DialogTitle>
        <DialogDescription>
          Entre com sua conta para acessar suas listas de tarefas
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            placeholder="seu@email.com"
            {...form.register('email')}
          />
          {form.formState.errors.email && (
            <FormError message={form.formState.errors.email.message} />
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="login-password">Senha</Label>
          <Input
            id="login-password"
            type="password"
            placeholder="••••••••"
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
        {onSwitchToRegister && (
          <Button
            type="button"
            variant="ghost"
            onClick={onSwitchToRegister}
            disabled={loading}
          >
            Criar conta
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>
      </DialogFooter>
    </form>
  )
}
