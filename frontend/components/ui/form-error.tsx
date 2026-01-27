import { AlertCircle } from "lucide-react";

export function FormError({message}: {message: string | undefined}) {
    return (
        <div className='flex items-center gap-2 bg-destructive/10 p-2 rounded-md w-full'>
              <AlertCircle className="w-4 h-4 text-destructive" />
              <p className="text-sm text-destructive">
                {message ?? 'Erro ao processar dados. Tente novamente.'}
              </p>
            </div>
    )
}