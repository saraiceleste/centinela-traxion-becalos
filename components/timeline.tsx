import { AlertTriangle, Check, CircleDot, ClipboardCheck } from 'lucide-react'
import type { AccionEjecutada, EventoRastreo } from '@/types'

interface TimelineProps {
  eventos: EventoRastreo[]
  accionesEjecutadas: AccionEjecutada[]
  tieneAnomaliaCierre: boolean
}

function formatearHora(fecha: string): string {
  const instante = new Date(fecha)
  if (Number.isNaN(instante.getTime())) return 'Hora no disponible'
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' }).format(instante)
}

export function Timeline({ eventos, accionesEjecutadas, tieneAnomaliaCierre }: TimelineProps) {
  const elementos = [
    ...eventos.map((evento) => ({ tipo: 'evento' as const, fecha: evento.timestamp || evento.fecha, evento })),
    ...accionesEjecutadas.map((accion) => ({ tipo: 'accion' as const, fecha: accion.ejecutadaEn, accion })),
  ].sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())

  if (elementos.length === 0) {
    return <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">Todavía no hay eventos para este envío.</p>
  }

  return (
    <ol className="ml-2 border-l border-border pl-6" aria-label="Historial cronológico del envío">
      {elementos.map((elemento, indice) => {
        const esAccion = elemento.tipo === 'accion'
        const evento = esAccion ? undefined : elemento.evento
        const esEntrega = evento ? /entregado|delivery_completed/i.test(evento.tipo) : false
        const esAnomalia = Boolean(esEntrega && tieneAnomaliaCierre)
        const esFallo = evento ? /fallido|fallo|reprogram/i.test(evento.tipo) : false
        const Icono = esAccion ? ClipboardCheck : esAnomalia || esFallo ? AlertTriangle : esEntrega ? Check : CircleDot
        const tono = esAccion ? 'bg-foreground text-background' : esAnomalia || esFallo ? 'bg-risk-high text-background' : esEntrega ? 'bg-risk-normal text-background' : 'bg-muted text-muted-foreground'
        const titulo = esAccion ? `Acción ejecutada: ${elemento.accion.titulo}` : evento?.tipo.replaceAll('_', ' ') ?? 'Evento de rastreo'
        const descripcion = esAccion ? `Registrada por ${elemento.accion.ejecutor}. Incidencia marcada como evitada.` : evento?.descripcion

        return (
          <li key={esAccion ? elemento.accion.id : elemento.evento.id} className={indice < elementos.length - 1 ? 'relative pb-7' : 'relative'}>
            <span className={`absolute -left-8 top-0.5 grid size-4 place-items-center rounded-full ring-4 ring-background ${tono}`} aria-hidden="true">
              <Icono size={9} strokeWidth={2.5} />
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-sm font-semibold capitalize">{titulo}</h3>
              {esAnomalia && <span className="inline-flex items-center gap-1 rounded-full bg-risk-high/10 px-2 py-0.5 text-xs font-medium text-risk-high"><AlertTriangle size={12} aria-hidden="true" /> Anomalía</span>}
              {esAccion && <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"><ClipboardCheck size={12} aria-hidden="true" /> Bitácora</span>}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{descripcion}</p>
            <time className="mt-2 block text-xs tabular-nums text-muted-foreground" dateTime={elemento.fecha}>{formatearHora(elemento.fecha)}</time>
          </li>
        )
      })}
    </ol>
  )
}
