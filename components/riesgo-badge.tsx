import { Badge } from '@/components/ui/badge'
import type { NivelRiesgo } from '@/types'
import { cn } from '@/lib/utils'

const riesgoLabel: Record<NivelRiesgo, string> = {
  alto: 'Alto',
  medio: 'Medio',
  normal: 'Normal',
}

const estilos: Record<NivelRiesgo, string> = {
  alto: 'border-risk-high/30 bg-risk-high/10 text-risk-high',
  medio: 'border-risk-medium/30 bg-risk-medium/10 text-risk-medium',
  normal: 'border-risk-normal/30 bg-risk-normal/10 text-risk-normal',
}

interface RiesgoBadgeProps {
  nivel: NivelRiesgo
  score?: number
  className?: string
}

export function RiesgoBadge({ nivel, score, className }: RiesgoBadgeProps) {
  const texto = score === undefined ? riesgoLabel[nivel] : `${riesgoLabel[nivel]} · ${score}`
  return (
    <Badge variant="outline" className={cn('gap-1.5 px-2.5 py-1 font-semibold', estilos[nivel], className)} aria-label={`Riesgo ${riesgoLabel[nivel]}${score === undefined ? '' : `, ${score} puntos`}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {texto}
    </Badge>
  )
}
