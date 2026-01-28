"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ChevronDownIcon, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { FormError } from "@/components/ui/form-error"

interface DatePickerFieldProps {
  value?: Date | null
  onChange: (date: Date | undefined) => void
  error?: string
  label?: string
  placeholder?: string
  disabled?: boolean
}

export function DatePickerField({
  value,
  onChange,
  error,
  label,
  placeholder = "Escolha uma data",
  disabled = false,
}: DatePickerFieldProps) {
  const [open, setOpen] = React.useState(false)

  const handleSelect = (date: Date | undefined) => {
    onChange(date)
    if (date) {
      setOpen(false)
    }
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(undefined)
  }

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            data-empty={!value}
            className={cn(
              "w-full justify-between text-left font-normal",
              !value && "text-muted-foreground",
              error && "border-destructive"
            )}
          >
            <span>{value ? format(value, "PPP", { locale: ptBR }) : placeholder}</span>
            <div className="flex items-center gap-1">
              {value && !disabled && (
                <button
                  type="button"
                  className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                  onClick={handleClear}
                  aria-label="Limpar data"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <ChevronDownIcon className="h-4 w-4 opacity-50" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start" sideOffset={4}>
          <Calendar
            mode="single"
            selected={value || undefined}
            onSelect={handleSelect}
            defaultMonth={value || undefined}
            disabled={disabled}
          />
        </PopoverContent>
      </Popover>
      {error && <FormError message={error} />}
    </div>
  )
}
