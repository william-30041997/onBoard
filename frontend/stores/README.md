# Stores (MobX-State-Tree)

Esta pasta contém as stores do MobX-State-Tree para gerenciamento de estado da aplicação.

## Estrutura

- `rootStore.ts` - Store raiz que agrega todas as outras stores
- `authStore.ts` - Store de autenticação (usuário, sessão)
- `listStore.ts` - Store de listas de tarefas
- `taskStore.ts` - Store de tarefas individuais

## Exemplo de Store

```typescript
import { types, flow } from "mobx-state-tree"

export const ExampleStore = types
  .model("ExampleStore", {
    items: types.array(types.string),
    loading: types.optional(types.boolean, false),
  })
  .actions((self) => ({
    addItem: (item: string) => {
      self.items.push(item)
    },
    fetchItems: flow(function* () {
      self.loading = true
      try {
        // Fetch logic
      } finally {
        self.loading = false
      }
    }),
  }))
```
