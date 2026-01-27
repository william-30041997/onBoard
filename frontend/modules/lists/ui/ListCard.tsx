'use client'

import { useState } from 'react'
import { observer } from 'mobx-react-lite'
import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { useListStore } from '@/stores'
import type { ListModelType } from '@/stores/models'

interface ListCardProps {
  list: ListModelType
  isNew?: boolean
}

export const ListCard = observer(({ list, isNew = false }: ListCardProps) => {
  const listStore = useListStore()
  const [isHovered, setIsHovered] = useState(false)

  const handleToggle = async () => {
    try {
      await listStore.updateList(list.id, { done: !list.done })
    } catch (error) {}
  }

  const handleDelete = async () => {
    if (confirm('Tem certeza que deseja excluir esta lista?')) {
      try {
        await listStore.deleteList(list.id)
      } catch (error) {}
    }
  }

  const showToggle = isHovered || list.done

  return (
    <motion.div
      initial={isNew ? { opacity: 0, y: -20 } : false}
      animate={isNew ? { opacity: 1, y: 0 } : {}}
      transition={isNew ? { duration: 0.3 } : {}}
      className="group relative flex flex-col gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer w-[300px] min-w-[300px] max-w-[300px] min-h-[100px]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center justify-between w-full">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: showToggle ? 1 : 0,
            x: showToggle ? 0 : -20,
          }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 "
        >
          <Checkbox
            checked={list.done}
            onCheckedChange={handleToggle}
            onClick={(e) => e.stopPropagation()}
            className="rounded-full"
            aria-label={list.done ? 'Marcar lista como não concluída' : 'Marcar lista como concluída'}
          />
        </motion.div>

        <motion.span
          animate={{ x: isHovered && !list.done ? 10 : 0 }}
          transition={{ duration: 0.2 }}
          className={`flex-1 text-lg font-medium ${list.done ? 'line-through text-muted-foreground' : ''}`}
        >
          {list.name}
        </motion.span>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            className="h-8 w-8"
            aria-label="Excluir lista"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </motion.div>
      </div>
      
    </motion.div>
  )
})

ListCard.displayName = 'ListCard'
