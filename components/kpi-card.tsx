import type { LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type TonoKpi = 'neutral' | 'high' | 'medium' | 'normal'

const tonos: Record<TonoKpi, string> = {
  neutral: 'bg-muted text-foreground',
  high: 'bg-risk-high/10 text-risk-high',
  medium: 'bg-risk-medium/10 text-risk-medium',
  normal: 'bg-risk-normal/10 text-risk-normal',
}

interface KpiCardProps {
  titulo: string
  valor: string | number
  detalle: string
  icono: LucideIcon
  tono?: TonoKpi
  className?: string
}

export function KpiCard({ titulo, valor, detalle, icono: Icono, tono = 'neutral', className }: KpiCardProps) {
  return (
    <Card size="sm" className={cn('min-w-0 transition-shadow hover:shadow-sm', className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
          <CardTitle className="mt-3 truncate text-3xl font-semibold tracking-tight tabular-nums">{valor}</CardTitle>
        </div>
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', tonos[tono])}>
          <Icono aria-hidden="true" size={19} />
        </span>
      </CardHeader>
      <CardContent className="text-xs leading-relaxed text-muted-foreground">{detalle}</CardContent>
    </Card>
  )
}
