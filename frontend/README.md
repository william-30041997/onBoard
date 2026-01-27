# TODO Frontend

Frontend da aplicação TODO List construído com Next.js, TypeScript, React, MobX, MobX-State-Tree, Tailwind CSS e Shadcn/ui.

## Stack

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **React 18** - Biblioteca UI
- **MobX** - Gerenciamento de estado reativo
- **MobX-State-Tree** - Modelagem de estado com árvore de modelos
- **Tailwind CSS** - Framework CSS utility-first
- **Shadcn/ui** - Componentes UI acessíveis

## Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Iniciar produção
npm start
```

## Estrutura de Pastas

```
frontend/
├── app/              # App Router do Next.js
│   ├── layout.tsx    # Layout raiz
│   ├── page.tsx      # Página inicial
│   └── globals.css   # Estilos globais
├── components/       # Componentes React
│   └── ui/          # Componentes Shadcn/ui
├── lib/             # Utilitários e helpers
├── stores/          # Stores MobX/MST
└── types/           # Tipos TypeScript
```

## Próximos Passos

- Configurar stores MobX-State-Tree
- Integrar com API do backend
- Implementar autenticação
- Criar componentes de UI
