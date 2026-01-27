# Stores MobX-State-Tree

Stores de gerenciamento de estado usando MobX-State-Tree com integração completa às APIs do backend.

## Estrutura

### Models
- `models/UserModel.ts` - Model de usuário
- `models/ListModel.ts` - Model de lista (com tasks opcionais)
- `models/TaskModel.ts` - Model de tarefa

### Stores
- `authStore.ts` - Autenticação (login, register, logout, getCurrentUser)
- `listStore.ts` - CRUD de listas
- `taskStore.ts` - CRUD de tarefas
- `rootStore.ts` - Store raiz que agrega todos os stores

### Hooks
- `useStore.ts` - Hooks para acessar stores nos componentes (usa singleton pattern)

## Uso nos Componentes

```typescript
'use client'

import { observer } from 'mobx-react-lite'
import { useAuthStore, useListStore, useTaskStore } from '@/stores'

export const MyComponent = observer(() => {
  const authStore = useAuthStore()
  const listStore = useListStore()
  const taskStore = useTaskStore()

  // Usar stores
  if (authStore.isAuthenticated) {
    // Usuário autenticado
  }

  // Chamar actions
  const handleLogin = async () => {
    try {
      await authStore.login(email, password)
    } catch (error) {
      console.error('Login failed:', authStore.error)
    }
  }

  return <div>...</div>
})
```

## Persistência

- **AuthStore**: Salva dados do usuário no `localStorage` após login
- **Sessão**: Gerenciada via cookies (automático com Axios `withCredentials: true`)

## Sincronização

- Quando uma task é criada/atualizada/deletada, o `ListStore` é automaticamente atualizado para refletir mudanças no status da lista
- Stores se comunicam via `getRoot()` para acessar outras stores
