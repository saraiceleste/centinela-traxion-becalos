import { Check, ChevronDown, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import type { AccionSugerida } from '@/types'

interface AccionCardProps {
  accion: AccionSugerida
  onEjecutar: () => void
}

const nombresEjecutor = { auto: 'Automático', coordinador: 'Coordinador', soporte: 'Soporte' } as const

export function AccionCard({ accion, onEjecutar }: AccionCardProps) {
  const ejecutada = accion.estado === 'ejecutada'
  return (
    <Card size="sm" className={ejecutada ? 'border-risk-normal/30 bg-risk-normal/5' : undefined}>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0">
          <CardTitle className="text-sm font-semibold">{accion.titulo}</CardTitle>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{accion.descripcion}</p>
        </div>
        {ejecutada && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-risk-normal/10 px-2.5 py-1 text-xs font-semibold text-risk-normal"><Check size={13} aria-hidden="true" /> Hecha</span>}
      </CardHeader>
      <CardContent className="grid gap-3 text-xs sm:grid-cols-2">
        <div><p className="font-medium text-foreground">Ejecutor</p><p className="mt-1 text-muted-foreground">{nombresEjecutor[accion.ejecutor]} · {accion.canal}</p></div>
        <div><p className="font-medium text-foreground">Impacto esperado</p><p className="mt-1 leading-relaxed text-muted-foreground">{accion.impactoEsperado}</p></div>
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <details className="group min-w-0 text-xs">
          <summary className="flex cursor-pointer list-none items-center gap-1 font-medium text-muted-foreground hover:text-foreground focus-visible:rounded-sm">
            Ver plantilla aprobada <ChevronDown size={14} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">{accion.plantillaMensaje}</p>
        </details>
        <Button size="sm" variant={ejecutada ? 'secondary' : 'default'} disabled={ejecutada} onClick={onEjecutar} className="shrink-0">
          {ejecutada ? <><Check data-icon="inline-start" /> Ejecutada</> : <><Play data-icon="inline-start" /> Ejecutar</>}
        </Button>
      </CardFooter>
    </Card>
  )
}
